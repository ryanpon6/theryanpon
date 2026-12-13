export type MockupId = 1 | 2;

const MODES: { id: MockupId; short: string; full: string }[] = [
  { id: 1, short: "UI Cards", full: "Mockup 1 · Realistic UI Cards" },
  { id: 2, short: "Photo Scenes", full: "Mockup 2 · Photorealistic Scenes" },
];

export function MockupDock({
  active,
  playing,
  onSelect,
  onPlay,
}: {
  active: MockupId;
  playing: boolean;
  onSelect: (id: MockupId) => void;
  onPlay: () => void;
}) {
  return (
    <div className="s2-dock" role="navigation" aria-label="Section 2 mockups">
      <div className="s2-dock-switch" role="tablist" aria-label="Choose a mockup">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            role="tab"
            aria-selected={active === mode.id}
            aria-label={mode.full}
            className={active === mode.id ? "is-on" : ""}
            onClick={() => onSelect(mode.id)}
          >
            <span className="s2-dock-short">{mode.short}</span>
            <span className="s2-dock-full">{mode.full}</span>
          </button>
        ))}
      </div>
      <button type="button" className="s2-play" aria-pressed={playing} onClick={onPlay}>
        {playing ? (
          <span className="s2-pause" aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 12 14" aria-hidden="true">
            <path d="M1 1.2v11.6L11 7 1 1.2Z" />
          </svg>
        )}
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}
