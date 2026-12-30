export const HOUR_PILLS = [
  { value: 0, label: "0h" },
  { value: 1, label: "1h" },
  { value: 2, label: "2h" },
  { value: 3, label: "3h" },
  { value: 4, label: "4h+" },
] as const;

export type HourPick = (typeof HOUR_PILLS)[number]["value"];

export const SEASONAL_WEEKS = 26;
export const YEAR_ROUND_WEEKS = 50;

export const FINAL_SAY = "You keep final say. Nothing goes out without your OK.";

export const CHAPTERS = [
  {
    id: "crews",
    index: "01",
    short: "Crews",
    kicker: "Everything the crew needs for the day",
    title: "Every crew leaves with the job.",
    body: "Site, material list, and the drawing go with each crew. The client gets a heads-up. You still look it over before it goes.",
    badge: "7:00 AM · Job site",
    image: "/section2/s2-crews.jpg",
    alt: "Sunrise over a truck dashboard with a clipboard and rolled drawings, looking out at a job site",
    position: "50% 58%",
  },
  {
    id: "payroll",
    index: "02",
    short: "Payroll",
    kicker: "Payroll, timesheets & unpaid invoices",
    title: "The money desk, before you sign.",
    body: "Hours get checked before payday. A late invoice gets a nudge. You still catch the mistake before it goes out. You're not an accountant. You don't have to be.",
    badge: "9:17 PM · Office",
    image: "/section2/s2-payroll.jpg",
    alt: "A quiet desk at night with a lamp, a closed notebook, and a neat stack of folders",
    position: "50% 46%",
  },
  {
    id: "clients",
    index: "03",
    short: "Clients",
    kicker: "Clients, arrival times & meetings",
    title: "They stop guessing what time.",
    body: "When a client asks what time tomorrow, the answer is ready in your words. A meeting only lands when you are actually free.",
    badge: "10:15 AM · On site",
    image: "/section2/s2-clients.jpg",
    alt: "Over the shoulder of someone checking a phone while a landscaping crew works a front walk",
    position: "58% 42%",
  },
  {
    id: "scale",
    index: "04",
    short: "Scale",
    kicker: "Scale / your time back",
    title: "Grow the work. Keep the last word.",
    body: "Take on more without being the one who does every small thing after the crew goes home. The morning is for a look, not a late night.",
    badge: "6:45 AM · Morning back",
    image: "/section2/s2-scale.jpg",
    alt: "Early morning light on a kitchen table with an espresso and a closed notebook",
    position: "50% 62%",
  },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];

export type HourMap = Record<ChapterId, HourPick>;

export function emptyHours(): HourMap {
  return { crews: 0, payroll: 0, clients: 0, scale: 0 };
}

export function weekHours(hours: HourMap) {
  return CHAPTERS.reduce((sum, chapter) => sum + hours[chapter.id], 0);
}

export function yearHours(week: number, weeks: number = YEAR_ROUND_WEEKS) {
  return week * weeks;
}

export function hourUnit(value: number) {
  return value === 1 ? "hr" : "hrs";
}
