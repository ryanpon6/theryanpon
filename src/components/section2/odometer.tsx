export function Odometer({ value, places }: { value: number; places: number }) {
  const safe = Math.max(0, Math.min(10 ** places - 1, Math.round(value)));
  const chars = String(safe).padStart(places, "0").slice(-places).split("");
  const significant = String(safe).length;

  return (
    <span className="roll" aria-hidden="true">
      {chars.map((char, index) => {
        const ghost = index < places - significant;
        return (
          <span className={`roll-col${ghost ? " is-ghost" : ""}`} key={index}>
            <span className="roll-strip" style={{ transform: `translateY(-${char}em)` }}>
              {Array.from({ length: 10 }, (_, digit) => (
                <span key={digit}>{digit}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
