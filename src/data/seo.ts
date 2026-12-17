// Shared SEO facts used by the JSON-LD on every page, so the pages never disagree.
// Rules: no phone number, no street address, no prices except the Company Review.

export const SITE = "https://theryanpon.com/";

// In person: Edmonton and the towns around it. Calgary: mostly remote.
export const SERVICE_AREAS = [
  "Edmonton",
  "Calgary",
  "St. Albert",
  "Sherwood Park",
  "Spruce Grove",
  "Leduc",
  "Nisku",
] as const;

export const AREA_SERVED = [
  ...SERVICE_AREAS.map((name) => (name === "Nisku" ? { "@type": "Place", name } : { "@type": "City", name })),
  { "@type": "AdministrativeArea", name: "Alberta" },
];

export const PRACTICE_DESCRIPTION =
  "Edmonton contractor since 2009. Ryan Pon builds websites that get found on Google and custom CRMs for trade, landscaping and service contractors across Edmonton, Calgary and Alberta, starting with a Company Review.";

export const PERSON_JOB_TITLE = "Contractor website and custom CRM builder";

export const SAME_AS = [
  "https://www.linkedin.com/in/theryanpon",
  "https://www.instagram.com/ryan_keaton_pon/",
  "https://www.facebook.com/ryan.pon.1",
  "https://x.com/ryanpon",
  "https://landscapespecialists.ca/",
  "https://blabara.com/",
  "https://nextaibreakout.com/",
  "https://github.com/ryanpon6",
];

export const EDMONTON_ADDRESS = {
  "@type": "PostalAddress",
  addressLocality: "Edmonton",
  addressRegion: "AB",
  addressCountry: "CA",
} as const;
