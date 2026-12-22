import { Children, isValidElement, type ReactNode } from "react";
import { bodyOf } from "@/content/blog";

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Words a post body shows: its text, plus the callout titles and table cells passed as props. */
function wordsIn(node: ReactNode): number {
  if (typeof node === "string" || typeof node === "number") return countWords(String(node));
  let total = 0;
  Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") total += countWords(String(child));
    if (!isValidElement<Record<string, unknown>>(child)) return;
    const { children, title, caption, head, rows } = child.props;
    total += wordsIn(children as ReactNode);
    total += [title, caption, head, rows].flat(2).reduce<number>(
      (sum, value) => sum + (typeof value === "string" ? countWords(value) : 0),
      0,
    );
  });
  return total;
}

/** Bodies are plain functions with no hooks, so their text can be read without rendering. */
export function readMinutes(slug: string): number {
  const body = bodyOf(slug) as () => ReactNode;
  return Math.max(1, Math.ceil(wordsIn(body()) / 200));
}
