import type { ReactNode } from "react";
import { CHAPTERS } from "./chapters";

export function PhotoScenes({ focus, readout }: { focus: number; readout?: ReactNode }) {
  const chapter = CHAPTERS[focus];

  return (
    <div className="scene-frame">
      {CHAPTERS.map((item, index) => (
        <div className="scene-motion" key={item.id}>
          <img
            className={index === focus ? "is-on" : ""}
            src={item.image}
            alt={index === focus ? item.alt : ""}
            style={{ objectPosition: item.position }}
            width={1280}
            height={720}
            decoding="async"
          />
        </div>
      ))}
      <p className="scene-badge" key={chapter.badge}>
        {chapter.badge}
      </p>
      {readout}
    </div>
  );
}
