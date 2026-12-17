#!/usr/bin/env node
/**
 * Put the theryanpon.com share card back into scripts/grok-pwa-shared.mjs
 * after a Grok App Builder platform refresh overwrites that file.
 *
 * A refresh drops `siteCanonicalUrl` and the `twitter:image` line, so
 * grokOgHeadTags emits og:image on the *.grok.me host, omits og:url and
 * twitter:image, and adds x:game tags whenever a banner is set. This module
 * is repo-owned (the platform does not ship it) and patches the refreshed
 * function in place. It is idempotent: a file that already emits the custom
 * domain card is left unchanged.
 *
 * Minor formatting and additive edits in an upstream grokOgHeadTags are
 * preserved. If the function shape cannot be recognized, the file is left
 * untouched and the process exits with an actionable message.
 * scripts/check-share-card.mjs then loads the healed module and checks the
 * tags it actually emits.
 */
import { readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SHARED_REL = join("scripts", "grok-pwa-shared.mjs");

const CANONICAL_FN = `/**
 * Absolute https canonical URL from site.json \`url\`, or "" when unset/invalid.
 * theryanpon.com: this pins og:url and the og:image host to the custom domain
 * instead of the *.grok.me host. Keep it (scripts/check-share-card.mjs).
 * scripts/heal-share-card.mjs restores this function when a platform refresh
 * removes it.
 */
export function siteCanonicalUrl(site = {}) {
  const raw = String(site.url ?? "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
}`;

const REGEX_PREFIX = new Set([
  "return",
  "throw",
  "case",
  "else",
  "do",
  "typeof",
  "void",
  "delete",
  "in",
  "of",
  "yield",
  "await",
  "instanceof",
  "new",
]);
const REGEX_CHARS = "([{:;,=!?&|~^+-*%<>";

/**
 * Walk JavaScript source, calling visit(index, char, kind) for characters
 * that are real code. Template interpolations are code; their closing `}`
 * is reported as "expr-end" so a bracket matcher does not treat it as a block.
 * visit returning false stops the walk.
 */
function walkCode(source, from, to, visit) {
  const end = to ?? source.length;
  const stack = [{ type: "code" }];
  let prevToken = "";
  let ident = "";

  const flushIdent = () => {
    if (!ident) return;
    prevToken = ident;
    ident = "";
  };
  const top = () => stack[stack.length - 1];

  for (let i = from; i < end; i++) {
    const c = source[i];
    const n = source[i + 1];
    const mode = top().type;

    if (mode === "line") {
      if (c === "\n") stack.pop();
      continue;
    }
    if (mode === "block") {
      if (c === "*" && n === "/") {
        stack.pop();
        i++;
      }
      continue;
    }
    if (mode === "squote" || mode === "dquote") {
      if (c === "\\") {
        i++;
        continue;
      }
      if ((mode === "squote" && c === "'") || (mode === "dquote" && c === '"')) stack.pop();
      continue;
    }
    if (mode === "template") {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === "`") {
        stack.pop();
        prevToken = "`";
        continue;
      }
      if (c === "$" && n === "{") {
        stack.push({ type: "expr", objectDepth: 0 });
        i++;
        continue;
      }
      continue;
    }
    if (mode === "regex") {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === "[") {
        stack.push({ type: "rclass" });
        continue;
      }
      if (c === "/") {
        stack.pop();
        prevToken = "/";
      }
      continue;
    }
    if (mode === "rclass") {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === "]") stack.pop();
      continue;
    }

    if (c === "/" && n === "/") {
      flushIdent();
      stack.push({ type: "line" });
      i++;
      continue;
    }
    if (c === "/" && n === "*") {
      flushIdent();
      stack.push({ type: "block" });
      i++;
      continue;
    }
    if (c === "'") {
      flushIdent();
      stack.push({ type: "squote" });
      continue;
    }
    if (c === '"') {
      flushIdent();
      stack.push({ type: "dquote" });
      continue;
    }
    if (c === "`") {
      flushIdent();
      stack.push({ type: "template" });
      continue;
    }
    if (c === "/" && canStartRegex(prevToken, ident)) {
      flushIdent();
      stack.push({ type: "regex" });
      continue;
    }

    if (c === "{" && mode === "expr") {
      flushIdent();
      top().objectDepth++;
      if (visit(i, c, "code") === false) return;
      prevToken = "{";
      continue;
    }
    if (c === "}" && mode === "expr") {
      flushIdent();
      if (top().objectDepth > 0) {
        top().objectDepth--;
        if (visit(i, c, "code") === false) return;
      } else {
        stack.pop();
        if (visit(i, c, "expr-end") === false) return;
      }
      prevToken = "}";
      continue;
    }

    if (/[A-Za-z0-9_$]/.test(c)) {
      ident += c;
      if (visit(i, c, "code") === false) return;
      continue;
    }
    flushIdent();
    if (!/\s/.test(c)) prevToken = c;
    if (visit(i, c, "code") === false) return;
  }
}

function canStartRegex(prevToken, identInProgress) {
  if (identInProgress) return false;
  if (!prevToken) return true;
  if (REGEX_PREFIX.has(prevToken)) return true;
  return prevToken.length === 1 && REGEX_CHARS.includes(prevToken);
}

function matchBracket(source, openIndex) {
  const pairs = { "(": ")", "{": "}", "[": "]" };
  const open = source[openIndex];
  const close = pairs[open];
  if (!close) return -1;
  let depth = 0;
  let found = -1;
  walkCode(source, openIndex, source.length, (i, ch, kind) => {
    if (kind === "expr-end") return;
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) {
        found = i;
        return false;
      }
    }
  });
  return found;
}

function nextCodeSemicolon(source, from) {
  let found = -1;
  walkCode(source, from, source.length, (i, ch, kind) => {
    if (kind !== "expr-end" && ch === ";") {
      found = i;
      return false;
    }
  });
  return found;
}

function isCodeIndex(source, index) {
  let yes = false;
  walkCode(source, 0, index + 1, (i, _ch, kind) => {
    if (i === index && kind !== "expr-end") yes = true;
  });
  return yes;
}

/** True when index sits inside a // or block comment, not a string or template. */
function isInComment(source, index) {
  const stack = [{ type: "code" }];
  const top = () => stack[stack.length - 1];
  for (let i = 0; i <= index && i < source.length; i++) {
    const c = source[i];
    const n = source[i + 1];
    const mode = top().type;
    if (i === index) return mode === "line" || mode === "block";
    if (mode === "line") {
      if (c === "\n") stack.pop();
      continue;
    }
    if (mode === "block") {
      if (c === "*" && n === "/") {
        stack.pop();
        i++;
      }
      continue;
    }
    if (mode === "squote" || mode === "dquote" || mode === "template" || mode === "regex" || mode === "rclass") {
      // Strings and templates are not comments. Skip with the same rules as walkCode
      // only far enough to keep comment detection honest for indexes before them.
      if (mode === "squote" || mode === "dquote") {
        if (c === "\\") {
          i++;
          continue;
        }
        if ((mode === "squote" && c === "'") || (mode === "dquote" && c === '"')) stack.pop();
        continue;
      }
      if (mode === "template") {
        if (c === "\\") {
          i++;
          continue;
        }
        if (c === "`") stack.pop();
        else if (c === "$" && n === "{") {
          stack.push({ type: "expr", objectDepth: 0 });
          i++;
        }
        continue;
      }
      if (mode === "regex") {
        if (c === "\\") {
          i++;
          continue;
        }
        if (c === "[") stack.push({ type: "rclass" });
        else if (c === "/") stack.pop();
        continue;
      }
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === "]") stack.pop();
      continue;
    }
    if (mode === "expr") {
      if (c === "{") top().objectDepth++;
      else if (c === "}") {
        if (top().objectDepth > 0) top().objectDepth--;
        else stack.pop();
      } else if (c === "'") stack.push({ type: "squote" });
      else if (c === '"') stack.push({ type: "dquote" });
      else if (c === "`") stack.push({ type: "template" });
      else if (c === "/" && n === "/") stack.push({ type: "line" });
      else if (c === "/" && n === "*") stack.push({ type: "block" });
      continue;
    }
    if (c === "/" && n === "/") {
      stack.push({ type: "line" });
      i++;
      continue;
    }
    if (c === "/" && n === "*") {
      stack.push({ type: "block" });
      i++;
      continue;
    }
    if (c === "'") stack.push({ type: "squote" });
    else if (c === '"') stack.push({ type: "dquote" });
    else if (c === "`") stack.push({ type: "template" });
    else if (c === "{") {
      /* code brace */
    } else if (c === "}") {
      /* code brace */
    }
  }
  return false;
}

function findFunction(source, name) {
  const re = new RegExp("(?:export\\s+)?(?:async\\s+)?function\\s+" + name + "\\s*\\(", "g");
  let match;
  while ((match = re.exec(source))) {
    const keywordAt = match.index + match[0].lastIndexOf("function");
    if (!isCodeIndex(source, keywordAt)) continue;
    const parenStart = match.index + match[0].lastIndexOf("(");
    const parenEnd = matchBracket(source, parenStart);
    if (parenEnd < 0) return { error: "unclosed-params" };
    let i = parenEnd + 1;
    while (i < source.length && /\s/.test(source[i])) i++;
    if (source.startsWith("//", i)) {
      const nl = source.indexOf("\n", i);
      i = nl < 0 ? source.length : nl + 1;
      while (i < source.length && /\s/.test(source[i])) i++;
    }
    if (source[i] !== "{") return { error: "no-body" };
    const bodyEnd = matchBracket(source, i);
    if (bodyEnd < 0) return { error: "unclosed-body" };
    return { start: match.index, bodyStart: i, bodyEnd, end: bodyEnd + 1 };
  }
  return null;
}

function lineIndent(source, index) {
  const lineStart = source.lastIndexOf("\n", index) + 1;
  const m = /^[ \t]*/.exec(source.slice(lineStart));
  return m ? m[0] : "";
}

function skipWsAndComments(source, index) {
  let i = index;
  while (i < source.length) {
    if (/\s/.test(source[i])) {
      i++;
      continue;
    }
    if (source.startsWith("//", i)) {
      const nl = source.indexOf("\n", i + 2);
      i = nl < 0 ? source.length : nl + 1;
      continue;
    }
    if (source.startsWith("/*", i)) {
      const end = source.indexOf("*/", i + 2);
      i = end < 0 ? source.length : end + 2;
      continue;
    }
    break;
  }
  return i;
}

function findIfStatements(source) {
  const ifs = [];
  const re = /\bif\b/g;
  let match;
  while ((match = re.exec(source))) {
    if (!isCodeIndex(source, match.index)) continue;
    const after = skipWsAndComments(source, match.index + 2);
    if (source[after] !== "(") continue;
    const parenEnd = matchBracket(source, after);
    if (parenEnd < 0) continue;
    const condition = source.slice(after + 1, parenEnd);
    const bodyAt = skipWsAndComments(source, parenEnd + 1);
    if (source[bodyAt] === "{") {
      const bodyEnd = matchBracket(source, bodyAt);
      if (bodyEnd < 0) continue;
      ifs.push({
        condition,
        parenStart: after,
        parenEnd,
        bodyStart: bodyAt,
        bodyEnd,
      });
      continue;
    }
    const semi = nextCodeSemicolon(source, bodyAt);
    if (semi < 0) continue;
    ifs.push({
      condition,
      parenStart: after,
      parenEnd,
      bodyStart: bodyAt,
      bodyEnd: semi,
    });
  }
  return ifs;
}

function indexesOf(source, needle) {
  const out = [];
  let from = 0;
  while (from < source.length) {
    const at = source.indexOf(needle, from);
    if (at < 0) break;
    if (!isInComment(source, at)) out.push(at);
    from = at + needle.length;
  }
  return out;
}

function gamePushIndexes(source) {
  return indexesOf(source, "x:game:image");
}

function guardingIf(ifs, index) {
  const owners = ifs.filter((block) => index > block.bodyStart && index < block.bodyEnd);
  owners.sort((a, b) => b.bodyStart - a.bodyStart);
  return owners[0] ?? null;
}

function conditionGuardsGame(condition) {
  return /site\.type/.test(condition) && /x:game/.test(condition);
}

function unguardedGameIfs(source) {
  const ifs = findIfStatements(source);
  const seen = new Set();
  const out = [];
  for (const at of gamePushIndexes(source)) {
    const block = guardingIf(ifs, at);
    if (!block || conditionGuardsGame(block.condition)) continue;
    if (seen.has(block.parenStart)) continue;
    seen.add(block.parenStart);
    out.push(block);
  }
  return out;
}

function hasCanonicalFunction(source) {
  return /function\s+siteCanonicalUrl\s*\(/.test(source);
}

function hasCanonicalCall(core) {
  return /siteCanonicalUrl\s*\(/.test(core);
}

function hostUsesCanonical(core) {
  return (
    /new\s+URL\s*\(\s*canonical\s*\)\s*\.host/.test(core) ||
    /new\s+URL\s*\(\s*siteCanonicalUrl\s*\(/.test(core)
  );
}

function hasOgUrl(core) {
  return /og:url["']/.test(core);
}

function hasTwitterImage(core) {
  return /twitter:image["']/.test(core);
}

function listNeeds(source, core) {
  const needs = [];
  if (!hasCanonicalFunction(source)) needs.push("fn");
  if (!hasCanonicalCall(core)) needs.push("const");
  if (!hostUsesCanonical(core)) needs.push("host");
  if (!hasOgUrl(core)) needs.push("ogurl");
  if (!hasTwitterImage(core)) needs.push("twitter");
  if (unguardedGameIfs(core).length > 0) needs.push("game");
  // x:game:image emitted with no surrounding if at all is also unguarded.
  if (!needs.includes("game") && gamePushIndexes(core).length > 0) {
    const ifs = findIfStatements(core);
    const naked = gamePushIndexes(core).some((at) => !guardingIf(ifs, at));
    if (naked) needs.push("game");
  }
  return needs;
}

const HOST_RE =
  /^([ \t]*)(?:const|let|var)\s+publicHost\s*=\s*(?:\/\/[^\n]*\n[ \t]*|\/\*[\s\S]*?\*\/\s*)*resolvePublicHost\s*\(\s*([A-Za-z_$][\w$]*)\s*\)\s*;/m;

function publicHostAssignment(core) {
  return HOST_RE.exec(core);
}

function anyPublicHostLine(core) {
  return /^([ \t]*)(?:const|let|var)\s+publicHost\b/m.exec(core);
}

function tagsArrayInsertAt(core) {
  const m = /(?:const|let|var)\s+tags\s*=\s*\[/.exec(core);
  if (!m) return null;
  const bracket = m.index + m[0].lastIndexOf("[");
  const close = matchBracket(core, bracket);
  if (close < 0) return null;
  let i = close + 1;
  while (i < core.length && /\s/.test(core[i])) i++;
  if (core[i] === ";") i++;
  return { end: i, indent: lineIndent(core, m.index) };
}

function metaPushStatement(source, prop) {
  let from = 0;
  while (from < source.length) {
    const at = source.indexOf(prop, from);
    if (at < 0) return null;
    if (prop === "og:image" && source[at + prop.length] === ":") {
      from = at + prop.length;
      continue;
    }
    if (isInComment(source, at)) {
      from = at + prop.length;
      continue;
    }
    const push = source.lastIndexOf("tags.push", at);
    if (push < 0 || at - push > 500) return null;
    const semi = nextCodeSemicolon(source, push);
    if (semi < 0) return null;
    return {
      start: push,
      end: semi + 1,
      indent: lineIndent(source, push),
      text: source.slice(push, semi + 1),
    };
  }
  return null;
}

function imageVariable(stmtText, core) {
  const escaped = stmtText.match(/escapeHtml\(\s*([A-Za-z_$][\w$]*)\s*\)/);
  if (escaped) return escaped[1];
  const interp = stmtText.match(/\$\{\s*([A-Za-z_$][\w$]*)\s*\}/);
  if (interp) return interp[1];
  const decl = core.match(/\b(?:let|const|var)\s+(image\w*)\s*=/);
  return decl ? decl[1] : null;
}

function explain(issues) {
  return [
    "could not restore the theryanpon.com share card in scripts/grok-pwa-shared.mjs.",
    "A Grok platform refresh removed the custom-domain tags, and grokOgHeadTags could not be patched automatically.",
    ...issues.map((issue) => "- " + issue),
    "Put these back in grokOgHeadTags, then re-run npm run check:share-card:",
    '- export function siteCanonicalUrl(site) — https URL from site.json "url", or ""',
    "- const canonical = siteCanonicalUrl(site)",
    "- const publicHost = canonical ? new URL(canonical).host : resolvePublicHost(host)",
    '- <meta property="og:url" content="${escapeHtml(canonical)}"> when canonical is set',
    '- <meta name="twitter:image" content="${escapeHtml(image)}"> beside og:image',
    '- x:game:image only when site.type is "x:game"',
    "Do not delete scripts/check-share-card.mjs or remove it from npm run build.",
  ].join("\n");
}

function fail(source, message) {
  return { ok: false, changed: false, source, message };
}

function applyEdits(source, edits) {
  const ordered = [...edits].sort((a, b) => b.start - a.start || b.end - a.end);
  let next = source;
  for (const edit of ordered) {
    next = next.slice(0, edit.start) + edit.text + next.slice(edit.end);
  }
  return next;
}

function editsOverlap(edits) {
  const ranges = edits.map((edit) => [edit.start, edit.end]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) {
    if (ranges[i][0] < ranges[i - 1][1]) return true;
  }
  return false;
}

function planEdits(core, needs) {
  const edits = [];
  const issues = [];
  const need = new Set(needs);

  if (need.has("host") || need.has("const")) {
    const assignment = publicHostAssignment(core);
    if (need.has("host")) {
      if (!assignment) {
        issues.push(
          "could not find `publicHost = resolvePublicHost(...)` inside grokOgHeadTags to point at the custom domain",
        );
      } else {
        const indent = assignment[1] ?? "";
        const arg = assignment[2];
        const lines = [];
        if (need.has("const")) {
          lines.push(`${indent}// Custom domain: site.json \`url\` pins og:url and the og:image host.`);
          lines.push(`${indent}const canonical = siteCanonicalUrl(site);`);
        }
        lines.push(
          `${indent}const publicHost = canonical ? new URL(canonical).host : resolvePublicHost(${arg});`,
        );
        edits.push({
          start: assignment.index,
          end: assignment.index + assignment[0].length,
          text: lines.join("\n"),
        });
      }
    } else if (need.has("const")) {
      const line = anyPublicHostLine(core);
      if (!line) {
        issues.push("could not find a publicHost assignment to attach siteCanonicalUrl(site) to");
      } else {
        const indent = line[1] ?? "";
        const text =
          `${indent}// Custom domain: site.json \`url\` pins og:url and the og:image host.\n` +
          `${indent}const canonical = siteCanonicalUrl(site);\n`;
        edits.push({ start: line.index, end: line.index, text });
      }
    }
  }

  if (need.has("ogurl")) {
    const tags = tagsArrayInsertAt(core);
    const title = metaPushStatement(core, "og:title");
    const card = metaPushStatement(core, "twitter:card");
    const anchor = tags || title || card;
    if (!anchor) {
      issues.push("could not find the tags array (or og:title / twitter:card) to insert og:url");
    } else {
      const indent = anchor.indent ?? "";
      const text =
        `\n${indent}if (canonical) {\n` +
        `${indent}  tags.push(\`<meta property="og:url" content="\${escapeHtml(canonical)}">\`);\n` +
        `${indent}}`;
      edits.push({ start: anchor.end, end: anchor.end, text });
    }
  }

  if (need.has("twitter")) {
    const imageStmt = metaPushStatement(core, "og:image");
    const anchor = metaPushStatement(core, "og:image:height") || imageStmt;
    if (!anchor || !imageStmt) {
      issues.push("could not find the og:image tags.push(...) to attach twitter:image");
    } else {
      const imageVar = imageVariable(imageStmt.text, core);
      if (!imageVar) {
        issues.push(
          "could not find the image variable on the og:image tag (expected escapeHtml(image) or a variable named image)",
        );
      } else {
        const text = `\n${anchor.indent}tags.push(\`<meta name="twitter:image" content="\${escapeHtml(${imageVar})}">\`);`;
        edits.push({ start: anchor.end, end: anchor.end, text });
      }
    }
  }

  if (need.has("game")) {
    const blocks = unguardedGameIfs(core);
    const naked =
      blocks.length === 0 &&
      gamePushIndexes(core).some((at) => !guardingIf(findIfStatements(core), at));
    if (blocks.length === 0) {
      issues.push(
        naked
          ? 'grokOgHeadTags emits x:game:image outside an if, so it cannot be limited to site.type "x:game"'
          : 'grokOgHeadTags emits x:game:image without a recognizable banner if to limit to site.type "x:game"',
      );
    } else {
      for (const block of blocks) {
        const trimmed = block.condition.trim();
        if (!trimmed) {
          issues.push("found an empty if around x:game:image");
          continue;
        }
        edits.push({
          start: block.parenStart + 1,
          end: block.parenEnd,
          text: `${trimmed} && String(site.type ?? "").toLowerCase() === "x:game"`,
        });
      }
    }
  }

  if (issues.length) return { error: explain(issues) };
  if (editsOverlap(edits)) {
    return {
      error: explain([
        "the refreshed grokOgHeadTags anchors overlap, so the patch would be ambiguous",
      ]),
    };
  }
  return { edits };
}

function stillBroken(source) {
  const fn = findFunction(source, "grokOgHeadTags");
  if (!fn || fn.error) return "grokOgHeadTags could not be read back after the patch";
  const core = source.slice(fn.bodyStart + 1, fn.bodyEnd);
  const needs = listNeeds(source, core);
  if (needs.length) return "the patch left the share card incomplete (" + needs.join(", ") + ")";
  const fnCount = source.match(/function\s+siteCanonicalUrl\s*\(/g)?.length ?? 0;
  if (fnCount !== 1) return "siteCanonicalUrl was not restored exactly once";
  const headCount = source.match(/function\s+grokOgHeadTags\s*\(/g)?.length ?? 0;
  if (headCount !== 1) return "grokOgHeadTags was duplicated or removed";
  return null;
}

/**
 * @param {string} source
 * @returns {{ ok: boolean, changed: boolean, source: string, message: string }}
 */
export function healShareCardSource(source) {
  if (typeof source !== "string" || !source.trim()) {
    return fail(source ?? "", explain(["scripts/grok-pwa-shared.mjs is empty"]));
  }
  const fn = findFunction(source, "grokOgHeadTags");
  if (!fn) {
    return fail(
      source,
      explain(["scripts/grok-pwa-shared.mjs has no grokOgHeadTags function"]),
    );
  }
  if (fn.error) {
    return fail(
      source,
      explain([
        "found grokOgHeadTags but could not parse its parameters or body (" +
          fn.error +
          "). The platform rewrite is too different to patch safely",
      ]),
    );
  }
  const core = source.slice(fn.bodyStart + 1, fn.bodyEnd);
  const needs = listNeeds(source, core);
  if (needs.length === 0) {
    return { ok: true, changed: false, source, message: "" };
  }
  const plan = planEdits(core, needs.filter((item) => item !== "fn"));
  if (plan.error) return fail(source, plan.error);
  const nextCore = applyEdits(core, plan.edits);
  let next = source.slice(0, fn.bodyStart + 1) + nextCore + source.slice(fn.bodyEnd);
  if (!hasCanonicalFunction(next)) {
    next = next.slice(0, fn.start) + CANONICAL_FN + "\n\n" + next.slice(fn.start);
  }
  const problem = stillBroken(next);
  if (problem) {
    return fail(source, explain([problem]));
  }
  return { ok: true, changed: next !== source, source: next, message: "" };
}

/** Read `filePath`, restore the share card when it is missing, and write only when bytes change. */
export function healShareCardFile(filePath) {
  const before = readFileSync(filePath, "utf8");
  const result = healShareCardSource(before);
  if (!result.ok || !result.changed) return result;
  const tmp = filePath + ".heal-tmp";
  try {
    writeFileSync(tmp, result.source);
    renameSync(tmp, filePath);
  } catch (err) {
    try {
      unlinkSync(tmp);
    } catch {
      // The temp file may not exist if writeFileSync failed first.
    }
    throw err;
  }
  return result;
}

export function defaultSharedPath() {
  return join(dirname(fileURLToPath(import.meta.url)), "..", SHARED_REL);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const target = process.argv[2] ? process.argv[2] : defaultSharedPath();
  let result;
  try {
    result = healShareCardFile(target);
  } catch (err) {
    console.error("heal-share-card: " + (err?.message || err));
    process.exit(1);
  }
  if (!result.ok) {
    console.error("heal-share-card: " + result.message);
    process.exit(1);
  }
  if (result.changed) {
    console.log("heal-share-card: restored siteCanonicalUrl and twitter:image in " + target);
  } else {
    console.log("heal-share-card: share card already present in " + target);
  }
}
