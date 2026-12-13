import { useState } from "react";

const CHECKS = ["Timesheets checked", "Crew packs ready", "ETAs drafted", "AR nudges queued"] as const;

export function UiCards({ focus }: { focus: number }) {
  const [approved, setApproved] = useState(false);

  return (
    <div className="ui-stack" style={{ ["--focus" as string]: focus }}>
      <article className={`ui-card${focus === 0 ? " is-front" : ""}`} style={cardStyle(0, focus)} aria-hidden={focus !== 0} inert={focus === 0 ? undefined : true}>
        <header className="ui-top">
          <span className="ui-time">7:00 AM</span>
          <span className="ui-kind">Crew pack</span>
        </header>
        <h3>7:00 AM Crew Pack</h3>
        <p className="ui-address">
          18 Willow Bend
          <small>South lot</small>
        </p>
        <ul className="ui-checks ui-checks-row">
          <li>Edging</li>
          <li>Soil</li>
          <li>Plants</li>
        </ul>
        <div className="ui-row">
          <span className="ui-badge">Site drawing</span>
          <span className="ui-wait">Client heads-up ready · Waiting for OK</span>
        </div>
      </article>

      <article className={`ui-card${focus === 1 ? " is-front" : ""}`} style={cardStyle(1, focus)} aria-hidden={focus !== 1} inert={focus === 1 ? undefined : true}>
        <header className="ui-top">
          <span className="ui-time">Weekly</span>
          <span className="ui-kind">Money desk</span>
        </header>
        <h3>Weekly Check</h3>
        <div className="ui-flag">
          <span>Flagged</span>
          <b>Crew B · 1.5h gap</b>
        </div>
        <ul className="ui-lines">
          <li>
            <b>Pay run pre-check · not sent</b>
          </li>
          <li>
            <b>45 days · nudge queued for OK</b>
          </li>
        </ul>
      </article>

      <article className={`ui-card${focus === 2 ? " is-front" : ""}`} style={cardStyle(2, focus)} aria-hidden={focus !== 2} inert={focus === 2 ? undefined : true}>
        <header className="ui-top">
          <span className="ui-time">10:15 AM</span>
          <span className="ui-kind">Clients</span>
        </header>
        <h3>ETA & Calendar</h3>
        <p className="ui-draft">On site tomorrow morning. Same crew as last week.</p>
        <div className="ui-slot">
          <span className="ui-dot" aria-hidden="true" />
          <b>Thu 10:30 AM · Open</b>
        </div>
      </article>

      <article className={`ui-card ui-card-brief${focus === 3 ? " is-front" : ""}`} style={cardStyle(3, focus)} aria-hidden={focus !== 3} inert={focus === 3 ? undefined : true}>
        <header className="ui-top">
          <span className="ui-time">6:45 AM</span>
          <span className="ui-kind">Owner</span>
        </header>
        <h3>6:45 AM Owner Brief</h3>
        <ul className="ui-done">
          {CHECKS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <button
          type="button"
          className={`ui-approve${approved ? " is-in" : ""}`}
          aria-pressed={approved}
          onClick={() => setApproved((value) => !value)}
        >
          {approved ? "Approved" : "Approve"}
        </button>
        <p className="ui-approve-note">{approved ? "Stays with you. Nothing went out." : "Nothing goes out until you press this."}</p>
      </article>
    </div>
  );
}

function cardStyle(index: number, focus: number) {
  return {
    ["--d" as string]: index - focus,
    zIndex: 20 - Math.abs(index - focus),
  };
}
