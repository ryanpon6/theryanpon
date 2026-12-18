import { useEffect, useRef } from "react";

const INTRO_CALL_URL = "https://calendar.app.google/cfsYFSBQNRQQZTgU7";

export function ReviewThanks() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="review-thanks-block">
      <p className="review-pill">Sent</p>
      <h2 ref={headingRef} tabIndex={-1}>
        Thanks, got it.
      </h2>
      <p className="review-book-copy">
        Want to skip the email back-and-forth? Pick a 15-minute intro call time below, or I'll reply
        within 1 business day.
      </p>
      <a className="review-book" href={INTRO_CALL_URL} target="_blank" rel="noopener noreferrer">
        Book a 15-Minute Intro Call
      </a>
    </div>
  );
}
