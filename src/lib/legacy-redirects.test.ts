import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  LEGACY_REDIRECT_ROOTS,
  redirectTarget,
  redirectsFileLines,
} from "./legacy-redirects.ts";

test("public/_redirects is the 57 Squarespace 301s", () => {
  const expected = redirectsFileLines();
  const onDisk = readFileSync(new URL("../../public/_redirects", import.meta.url), "utf8")
    .trimEnd()
    .split("\n");
  assert.deepEqual(onDisk, expected);
  const rules = onDisk.filter((line) => line && !line.startsWith("#"));
  assert.equal(rules.length, 57);
  assert.equal(LEGACY_REDIRECT_ROOTS.length * 3, 57);
  for (const root of LEGACY_REDIRECT_ROOTS) {
    assert.ok(rules.includes(`/${root} / 301`));
    assert.ok(rules.includes(`/${root}/ / 301`));
    assert.ok(rules.includes(`/${root}/* / 301`));
  }
});

test("legacy paths 301 to / and www keeps the path", () => {
  assert.equal(
    redirectTarget("http://127.0.0.1:8787/portraits"),
    "http://127.0.0.1:8787/",
  );
  assert.equal(
    redirectTarget("http://127.0.0.1:8787/landscape/"),
    "http://127.0.0.1:8787/",
  );
  assert.equal(
    redirectTarget("https://theryanpon.com/contact/old?x=1"),
    "https://theryanpon.com/",
  );
  assert.equal(
    redirectTarget("https://theryanpon.com/store/item"),
    "https://theryanpon.com/",
  );
  assert.equal(redirectTarget("https://theryanpon.com/about"), null);
  assert.equal(
    redirectTarget("http://127.0.0.1:8787/about?x=1", "www.theryanpon.com"),
    "https://theryanpon.com/about?x=1",
  );
  assert.equal(
    redirectTarget("http://127.0.0.1:8787/welding/arc", "www.theryanpon.com"),
    "https://theryanpon.com/",
  );
  assert.equal(
    redirectTarget("https://www.theryanpon.com/privacy"),
    "https://theryanpon.com/privacy",
  );
});
