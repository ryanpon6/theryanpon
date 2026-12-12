import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { BUSINESS_TYPES, sendFitQuestion } from "@/lib/review-mail";
import { LiquidCheck, LiquidFx, LiquidRing, type FxState } from "@/components/LiquidFx";
import "@/fix.css";
import "@/contractors.css";
import "@/small-business.css";
import "@/styles/liquid-glass.css";

const SITE = "https://theryanpon.com/";
const PAGE = `${SITE}ai-for-small-business`;
const UPDATED = "December 12, 2026";

const AREAS = ["Edmonton", "St. Albert", "Sherwood Park", "Spruce Grove", "Leduc", "Alberta"] as const;

const SAME_AS = [
  "https://www.linkedin.com/in/theryanpon",
  "https://www.instagram.com/ryan_keaton_pon/",
  "https://www.facebook.com/ryan.pon.1",
  "https://x.com/ryanpon",
  "https://landscapespecialists.ca/",
  "https://blabara.com/",
  "https://nextaibreakout.com/",
  "https://github.com/ryanpon6",
];

const TASKS = [
  {
    title: "Repeat customer questions",
    body: "The answer you have already given ten times this week can go out in your words. You still read anything that is not the usual question. The time you get back is the time you spent starting from a blank reply.",
  },
  {
    title: "Quotes and emails from your notes",
    body: "You talk through the job the way you already do. A draft quote or a draft email comes back for you to edit and send. You still set the price and you still press send.",
  },
  {
    title: "Follow-ups",
    body: "People who asked for a price and then went quiet get a reminder on a schedule you choose. Fewer of them fall through the cracks because the week got busy.",
  },
  {
    title: "Booking",
    body: "A customer picks a time that is actually open, instead of a chain of texts to find one. You still decide which hours are on offer.",
  },
  {
    title: "Timesheets and receipts",
    body: "Hours and receipts land in one place as the work happens. Month-end stops being a Sunday of adding them up by hand.",
  },
  {
    title: "One place for customer info",
    body: "The quote, the notes, and the last conversation sit on the same customer. They are not split across texts, paper, and someone's memory.",
  },
] as const;

const TYPES = [
  {
    title: "Office and admin",
    body: "The same email gets written all week: a follow-up, a “we received this,” a reminder that something is due. Those drafts can start from your notes. You still send them. The time you get back is the blank page.",
  },
  {
    title: "Realtor",
    body: "A buyer asks the same few questions about a listing, and a lead from last Tuesday never got a second call. The first reply can be drafted from your listing notes, and the quiet leads can get a follow-up you scheduled. You still give the advice and you still set the price.",
  },
  {
    title: "Health and wellness clinic",
    body: "People call to book, ask what to bring, and miss the reminder. Openings you actually have can be offered, and a reminder can go out before the visit. The care stays with you. This is the front desk, not the treatment.",
  },
  {
    title: "Retail shop",
    body: "“Do you have this?” and “what time do you close?” fill the phone while you are with someone in the store. Those answers can come from what you already wrote down. A receipt can be filed when it arrives, instead of living in a box until month-end.",
  },
  {
    title: "Local service business",
    body: "A route, a cleaning, a repair call: tomorrow’s stops, the “we’re on our way,” and the invoice after the visit. Notes from the visit can become the invoice. The person doing the work can see tomorrow without a late phone call.",
  },
  {
    title: "Trades",
    body: "Quotes, timesheets, the crew’s day, and the “where’s my job at?” call. That is the work I already do with contractors.",
    href: "/ai-for-contractors",
    link: "See AI for contractors",
  },
] as const;

const PROOF = [
  { title: "Timesheets", before: "[Ryan supplies real numbers]", after: "[Ryan supplies real numbers]" },
  { title: "Follow-ups", before: "[Ryan supplies real numbers]", after: "[Ryan supplies real numbers]" },
  { title: "Receipts", before: "[Ryan supplies real numbers]", after: "[Ryan supplies real numbers]" },
] as const;

const WONT = [
  "A price, a promise, or an apology you have not read.",
  "Anything you cannot check against your own notes or a document you trust.",
  "A decision that needs you in the room: hiring, a complaint, or a safety call.",
  "A guess dressed up as a fact about your customer.",
];

const STEPS = [
  "Pick the one task that eats the most time and looks almost the same every time.",
  "Write down how you do it now, in the words you already use with customers.",
  "We set up that one task, and you run it on real work for a short stretch.",
  "Keep it if it gives time back. Then we look at the next task, not ten at once.",
];

const FAQ = [
  [
    "Can AI help a business like mine?",
    "Yes, if the work repeats. A business that answers the same questions, sends the same kind of quote, or chases the same follow-ups can hand those tasks off. If every job is a one-off judgment call, there is less to hand off, and I will say so.",
  ],
  [
    "Where do I start?",
    "Start with one task: the one that eats the most time and looks the same every week. We set that up and see if it gives time back before we touch anything else.",
  ],
  [
    "Do I need to be good with computers?",
    "No. If you can text, you can use what I set up. I walk you through it, one-on-one.",
  ],
  [
    "What can AI handle for me?",
    "The repetitive desk work: repeat customer questions, quotes and emails from your notes, follow-ups, booking, timesheets and receipts, and keeping each customer’s info in one place. It does not make the judgment calls.",
  ],
  [
    "What does it cost?",
    "The review is a Fixed-price review, so you know the price before you book anything bigger. [price + GST, or what drives cost] What you pay follows how many tasks we set up and how many people touch them. Once you are set up, my goal is that you are not paying me a new monthly bill.",
  ],
  [
    "How long does it take?",
    "One repeating task is usually running within a few weeks. A whole company is not a weekend job. I tell you the timing before you commit to a Fixed-price review or to any setup.",
  ],
  [
    "Will it replace my staff?",
    "No. It changes what people spend their time on. The repetitive work leaves the desk. The customer conversations and the judgment stay with people.",
  ],
  [
    "Is my customer information safe?",
    "You should know where a customer’s name goes before it goes anywhere. I will tell you what is stored, who can see it, and what stays with you. Do not paste a customer’s private details into a public chat. You still need a reason to have the information, and you need to be able to say where it went.",
  ],
  [
    "How will I know it's working?",
    "Pick one number before you start: hours a week on that task, or how many follow-ups get missed. If that number does not move, it is not working, and we stop or change it.",
  ],
  [
    "Do you only work in Edmonton?",
    "I am based in Edmonton, and I also work with owners in St. Albert, Sherwood Park, Spruce Grove, Leduc, and the rest of Alberta. [Ryan's service area answer] Edmonton-area owners can sit with me in person. Farther out, we do it by video.",
  ],
] as const;

const PRACTICE = {
  "@type": "ProfessionalService",
  "@id": `${SITE}#practice`,
  name: "Ryan Pon",
  url: SITE,
  email: "hello@theryanpon.com",
  image: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
  description:
    "Edmonton business owner since 2009. I help small businesses hand off quotes, follow-ups, booking and paperwork to AI, tested on my own company first.",
  founder: { "@id": `${SITE}#ryan` },
  provider: { "@id": `${SITE}#ryan` },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Edmonton",
    addressRegion: "AB",
    addressCountry: "CA",
  },
  areaServed: AREAS.map((name) =>
    name === "Alberta" ? { "@type": "AdministrativeArea", name } : { "@type": "City", name },
  ),
};

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${PAGE}#webpage`,
      url: PAGE,
      name: "AI for Small Business in Edmonton | Ryan Pon",
      description:
        "Can AI actually help your business? A plain-English answer from an Edmonton owner who tested it on his own company. Ask a quick question or book a Fixed-price review.",
      dateModified: "2026-12-12",
      inLanguage: "en-CA",
      isPartOf: { "@id": `${SITE}#website` },
      about: { "@id": `${SITE}#practice` },
      mainEntity: { "@id": `${SITE}#practice` },
    },
    PRACTICE,
    {
      "@type": "Person",
      "@id": `${SITE}#ryan`,
      name: "Ryan Pon",
      url: SITE,
      email: "mailto:hello@theryanpon.com",
      jobTitle: "Web designer and AI automation consultant",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Edmonton",
        addressRegion: "AB",
        addressCountry: "CA",
      },
      sameAs: SAME_AS,
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE}#faq`,
      mainEntity: FAQ.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "AI for small business", item: PAGE },
      ],
    },
  ],
};

function Text({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, index) =>
    part.startsWith("[") && part.endsWith("]") ? (
      <span key={index} className="todo">
        {part}
      </span>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("in");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

function FitForm() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [fx, setFx] = useState<FxState>("idle");
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (fx === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const contact = String(data.get("contact") ?? "").trim();
    const businessType = String(data.get("businessType") ?? "").trim();
    const timeSink = String(data.get("timeSink") ?? "").trim();
    const companyFax = String(data.get("companyFax") ?? "");
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const phone = contact.replace(/\D/g, "").length >= 7;
    const next: Record<string, string> = {};
    if (!name) next.name = "Add your name.";
    if (!email && !phone) next.contact = "Add an email or a phone number.";
    if (!businessType) next.businessType = "Pick a type of business.";
    if (!timeSink) next.timeSink = "Tell me what eats most of your time.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;
    setPending(true);
    setFx("sending");
    const t0 = performance.now();
    try {
      const result = await sendFitQuestion({ data: { name, contact, businessType, timeSink, companyFax } });
      const left = 1200 - (performance.now() - t0);
      if (left > 0) await new Promise((resolve) => setTimeout(resolve, left));
      if (result.ok) {
        setFx("sent");
        setSent(true);
        return;
      }
      setFx("error");
      setFormError("send");
      setTimeout(() => setFx((state) => (state === "error" ? "idle" : state)), 600);
    } catch {
      const left = 1200 - (performance.now() - t0);
      if (left > 0) await new Promise((resolve) => setTimeout(resolve, left));
      setFx("error");
      setFormError("send");
      setTimeout(() => setFx((state) => (state === "error" ? "idle" : state)), 600);
    } finally {
      setPending(false);
    }
  }

  const label = sent ? "Sent" : pending ? "Sending" : "Send the question";

  return (
    <form className="review sb-fit" id="ask-form" onSubmit={onSubmit} noValidate>
      <p className="review-pill">Step 1</p>
      <h2>Not sure yet? Ask if AI fits your business.</h2>
      <p className="review-lead">No meeting. I read it myself and tell you straight whether it fits.</p>
      <p className="review-mail">
        Or email <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>
      </p>
      <label>
        Name
        <input name="name" autoComplete="name" required aria-invalid={errors.name ? true : undefined} />
        {errors.name ? <small>{errors.name}</small> : null}
      </label>
      <label>
        Email or phone
        <input name="contact" autoComplete="email" required aria-invalid={errors.contact ? true : undefined} />
        {errors.contact ? <small>{errors.contact}</small> : null}
      </label>
      <label>
        Type of business
        <select name="businessType" defaultValue="" required aria-invalid={errors.businessType ? true : undefined}>
          <option value="">Choose one</option>
          {BUSINESS_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors.businessType ? <small>{errors.businessType}</small> : null}
      </label>
      <label>
        What eats most of your time?
        <textarea name="timeSink" rows={4} required aria-invalid={errors.timeSink ? true : undefined} />
        {errors.timeSink ? <small>{errors.timeSink}</small> : null}
      </label>
      <label className="review-hp" aria-hidden="true">
        Company fax
        <input name="companyFax" tabIndex={-1} autoComplete="off" />
      </label>
      {formError ? (
        <p className="review-error" role="alert">
          That didn't send. Please try again, or email me at <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>.
        </p>
      ) : null}
      <button className="review-send lg-btn" type="submit" disabled={pending || sent} data-state={fx} aria-busy={fx === "sending"}>
        <LiquidFx />
        <span className="lg-label" key={label}>
          {label}
        </span>
        <span className="lg-orb" aria-hidden="true">
          <span className="lg-arr">→</span>
          <LiquidRing />
          <LiquidCheck />
        </span>
      </button>
      <span className="lg-sr" role="status" aria-live="polite">
        {fx === "sent" ? "Sent" : ""}
      </span>
      <p className="review-note" role="status">
        <Text text="Thanks. I'll reply personally within [X] business days." />
      </p>
      <p className="review-note">
        I'll only use this to reply to you. <a href="/privacy">See the privacy page.</a>
      </p>
    </form>
  );
}

export function SmallBusinessPage() {
  const year = new Date().getFullYear();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fix sb">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />

      <header className={`top${scrolled ? " scrolled" : ""}`}>
        <div className="wrap">
          <a className="logo" href="/">
            ryan pon
          </a>
          <ul className="nav">
            <li className="hide-m">
              <a href="#plate">What it takes on</a>
            </li>
            <li className="hide-m">
              <a href="#yours">Your business</a>
            </li>
            <li className="hide-m">
              <a href="#company">My company</a>
            </li>
            <li className="hide-m">
              <a href="#faq">FAQ</a>
            </li>
          </ul>
          <a className="pill" href="#ask">
            Ask if it fits
          </a>
        </div>
      </header>

      <main>
        <section className="sb-hero" aria-labelledby="sb-title">
          <div className="wrap">
            <p className="kick">Edmonton · Business owner since 2009</p>
            <h1 id="sb-title">Can AI actually help my business?</h1>
            <p className="sb-updated">{`Last updated ${UPDATED}.`}</p>
            <p className="sb-answer">
              Yes, when the same task keeps landing on someone’s desk. It will not run the company, and it will not replace your judgment. I have run a business in Edmonton since 2009, and I tried this on my own paperwork before I offered it to anyone else.
            </p>
          </div>
        </section>

        <div className="marquee sb-marquee" aria-hidden="true">
          <div className="track">
            {[...TASKS, ...TASKS].map((task, index) => (
              <span key={`${task.title}-${index}`}>
                {task.title} <em>✦</em>
              </span>
            ))}
          </div>
        </div>

        <section id="plate">
          <div className="wrap">
            <Reveal>
              <p className="kick">The work</p>
              <h2>What AI can take off your plate</h2>
              <p className="ct-lede">
                It can take the repetitive desk work: the questions, the quotes, the follow-ups, the booking, the timesheets, the receipts, and the hunt for a customer’s last note.
              </p>
            </Reveal>
            <Reveal className="sb-tasks">
              {TASKS.map((task) => (
                <article key={task.title} className="sb-task">
                  <h3>{task.title}</h3>
                  <p>{task.body}</p>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="yours">
          <div className="wrap">
            <Reveal>
              <p className="kick">A business like yours</p>
              <h2>What it looks like in a business like yours</h2>
              <p className="ct-lede">
                The usual reason owners skip this is “it isn’t for a business like mine.” Here is what it looks like in six kinds of business. The job changes. The idea does not: one repeating task, in your words.
              </p>
            </Reveal>
            <Reveal className="sb-types">
              {TYPES.map((type) => (
                <article key={type.title} className="sb-type">
                  <h3>{type.title}</h3>
                  <p>
                    {type.body}{" "}
                    {"href" in type ? (
                      <a href={type.href}>{type.link}</a>
                    ) : null}
                  </p>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="company">
          <div className="wrap">
            <Reveal>
              <p className="kick">Proof, from my own company</p>
              <h2>What I changed in my own company</h2>
              <p className="ct-lede">
                Three before-and-afters from the company I run. Small, real numbers only. <Text text="[Ryan supplies real numbers]" />
              </p>
            </Reveal>
            <Reveal className="sb-proof">
              {PROOF.map((item) => (
                <article key={item.title} className="sb-ba">
                  <h3>{item.title}</h3>
                  <dl>
                    <dt>Before</dt>
                    <dd>
                      <Text text={item.before} />
                    </dd>
                    <dt>After</dt>
                    <dd>
                      <Text text={item.after} />
                    </dd>
                  </dl>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="wont">
          <div className="wrap">
            <Reveal>
              <p className="kick">The limits</p>
              <h2>What AI won’t do</h2>
              <p className="ct-lede">
                It drafts and it reminds. It does not check itself, and it does not own what goes out under your name. Here is what I would tell you not to use it for.
              </p>
              <ul className="sb-no">
                {WONT.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section id="start">
          <div className="wrap">
            <Reveal>
              <p className="kick">Where to start</p>
              <h2>Start with one task</h2>
              <p className="ct-lede">Pick one repeating job. Get that working. Then decide if there is a second.</p>
              <ol className="sb-steps">
                {STEPS.map((step, index) => (
                  <li key={step}>
                    <b>0{index + 1}</b>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        <section id="why">
          <div className="wrap">
            <Reveal className="sb-why">
              <div>
                <p className="kick">Why me</p>
                <h2>
                  Seventeen years in Edmonton. <span className="mark">One person.</span>
                </h2>
              </div>
              <div>
                <p className="lead">If you can text, you can use it. You work with me, one-on-one, from the first question through the setup.</p>
                <p>
                  I have run an Edmonton business since 2009. I tested this on my own company before I offered it. Summers I build. Winters I rethink. Winter is when I take on setup work, so you can line it up with your own slow season.
                </p>
                <p>
                  I’m Ryan Pon. I help owners who are still in the day-to-day. The first step is the question on this page. If you already want a look at the whole company, book a Fixed-price review. Email{" "}
                  <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>.
                </p>
                <p>
                  I work in Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc, and Alberta. <Text text="[confirm list]" /> I can sit with you in Edmonton. Farther out, we do it by video.
                </p>
                <p>
                  The same name and the same city are on landscapespecialists.ca, blabara.com, LinkedIn, and X @ryanpon. <Text text="[confirm URLs]" />
                </p>
                <ul className="sb-promises">
                  <li>Seventeen years running an Edmonton business</li>
                  <li>Tested on my own company first</li>
                  <li>One-on-one, start to finish</li>
                  <li>If you can text, you can use it</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="sb-next" id="ask">
          <div className="wrap sb-next-grid">
            <FitForm />
            <aside className="sb-step2">
              <p className="kick">Step 2</p>
              <h2>Ready to dig in? Book a Fixed-price review</h2>
              <p>
                You fill out a short questionnaire. I sit with you in Edmonton, or we talk by video. You get a plain-English list of what to fix first, what it should save, and what to leave alone. <Text text="[price + GST]" />
              </p>
              <a className="pill" href="/ai-for-contractors#review">
                Book a Fixed-price review <span aria-hidden="true">→</span>
              </a>
              <a className="mail" href="mailto:hello@theryanpon.com">
                hello@theryanpon.com
              </a>
            </aside>
          </div>
        </section>

        <section id="faq">
          <div className="wrap">
            <Reveal>
              <p className="kick">Frequently asked questions</p>
              <h2>Straight answers.</h2>
              <div className="sb-faq">
                {FAQ.map(([question, answer]) => (
                  <article key={question}>
                    <h3>{question}</h3>
                    <p>
                      <Text text={answer} />
                    </p>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>© {year} Ryan Pon · Edmonton, Alberta</span>
          <nav aria-label="Elsewhere">
            <a href="/">About Ryan</a>
            <a href="/ai-for-small-business">AI for small business</a>
            <a href="/ai-for-contractors">AI for contractors</a>
            <a href="https://landscapespecialists.ca/" target="_blank" rel="noreferrer">
              Landscape Specialists
            </a>
            <a href="https://blabara.com/" target="_blank" rel="noreferrer">
              Blabara
            </a>
            <a href="/privacy">Privacy</a>
            <a href="https://www.linkedin.com/in/theryanpon" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
