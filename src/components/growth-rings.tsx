import { useEffect, useRef } from "react";
import markup from "@/growth-rings.html?raw";

export function GrowthRings() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.innerHTML = markup;
    const source = root.querySelector("script");
    if (!source?.textContent) return;
    const run = document.createElement("script");
    run.textContent = source.textContent;
    document.body.appendChild(run);
    return () => {
      run.remove();
      root.innerHTML = "";
    };
  }, []);

  return <div ref={ref} />;
}
