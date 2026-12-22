import type { ReactNode } from "react";

/** The building blocks a post body can use. Anything else is plain h2, p, ul and ol. */

export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="post-callout">
      <p>
        {title ? <strong>{title} </strong> : null}
        {children}
      </p>
    </aside>
  );
}

export function PostTable({
  head,
  rows,
}: {
  head: readonly [string, string];
  rows: readonly (readonly [string, string])[];
}) {
  return (
    <table className="post-table">
      <thead>
        <tr>
          <th scope="col">{head[0]}</th>
          <th scope="col">{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([left, right]) => (
          <tr key={left}>
            <th scope="row">{left}</th>
            <td>{right}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** `alt` is required and an empty string is a type error. */
export function Figure<Alt extends string>({
  src,
  alt,
  width,
  height,
  caption,
  concept = false,
}: {
  src: string;
  alt: Alt extends "" ? never : Alt;
  width: number;
  height: number;
  caption?: string;
  concept?: boolean;
}) {
  return (
    <figure className="post-figure">
      <div className="post-shot">
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
        {concept ? <span className="concept-tag">Concept render</span> : null}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
