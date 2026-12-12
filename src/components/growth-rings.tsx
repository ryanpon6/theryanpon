import { useEffect, useRef } from "react";
import markup from "@/growth-rings.html?raw";

// The animation script stays client-only. The section text is in the HTML the server sends.
const html = markup.replace(/<script>[\s\S]*?<\/script>/, "");
const scriptBody = markup.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";

export function GrowthRings() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scriptBody || !ref.current) return;
    const run = document.createElement("script");
    run.textContent = scriptBody;
    document.body.appendChild(run);
    return () => {
      run.remove();
    };
  }, []);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
