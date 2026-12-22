import { PostTable } from "@/components/blog/blocks";

export default function CrmBody() {
  return (
    <>
      <h2>Two years on HighLevel</h2>
      <p>In 2022 and 2023 I also did solar sales online for USA companies, and the CRM I worked in every day was HighLevel. I used it on my own account, because we managed our own clients and leads. I used it for about two years.</p>
      <p>It's a powerful tool. It does pipelines, texting, email, calendars, funnels, automations and a lot more. That's also the problem. Most of those features I never opened. The parts I did use, I had to shape my day around, because the software was built for every kind of business at once.</p>
      <p>That's not a knock on HighLevel. If your bottleneck is answering leads fast and following up, and you have someone who will build and look after the automations every week, it can fit. Contractor-focused reviews I've read say much the same: good for lead follow-up, weaker if your real problem is scheduling crews and invoicing.</p>
      <h2>What a contractor actually needs from a CRM</h2>
      <p>When I sat down to plan a CRM for my own company, I didn't start with a feature list. I started with my week. What do I, my office and my crews actually do every day, and where does it fall apart?</p>
      <p>For a lawn maintenance setup, that came down to a short list:</p>
      <ul>
        <li><strong>Who is going where, and when.</strong> Every visit on a schedule the crew can see on their phone.</li>
        <li><strong>What the crew gets paid.</strong> A fixed pay per visit by lawn size, so nobody is negotiating on the driveway.</li>
        <li><strong>What the crew doesn't need to see.</strong> In my setup, crews never see the homeowner's price or contact details.</li>
        <li><strong>What the homeowner needs to know.</strong> If a crew moves their day, the homeowner gets an automatic text or email.</li>
        <li><strong>The rules.</strong> Homeowners get 48 hours to change a date. Late changes get the same trip fee as a late cancel.</li>
      </ul>
      <p>None of that is exotic. But try to set it up in a general CRM and you end up stacking workarounds, custom fields and paid add-ons to get something that still doesn't quite match how your crew works.</p>
      <h2>Why I built it around my company</h2>
      <p>The lawn CRM I built for Landscape Specialists has one admin side for me and a private portal for each crew. Each portal is meant to be the only app that crew needs all day. Crews can hide optional features they don't use, and the required ones stay locked on. One master version updates every portal, so I fix something once and everybody gets it.</p>
      <p>It's ready now, and I'm testing it and using it for clients I've booked for 2027. I've already set up a crew for my showhomes maintenance, and I'm looking for other contractors to use my CRM. I'll write about what works and what doesn't as the season goes on.</p>
      <p>The point isn't that my CRM is better than HighLevel at everything. It isn't trying to be. It's better at one thing: running my company the way my company runs.</p>
      <h2>Questions to ask before you pick a CRM</h2>
      <p>Whether you go all-in-one, field service software or custom, ask these first:</p>
      <PostTable
        head={["Question", "Why it matters"]}
        rows={[
          ["What do my crews do every day?", "The CRM should fit that, not the other way around."],
          ["Which features will I use weekly?", "Everything else is cost and clutter."],
          ["Who sets it up and looks after it?", "An unowned system turns into one more login nobody opens."],
          ["What does it cost after year one?", "Subscriptions, usage fees and add-ons add up."],
          ["Who owns my customer data if I leave?", "You should always be able to export your own customers and jobs."],
        ]}
      />
      <p>If your answers point to a simple job, a simple tool is fine. If your process is the thing that makes your company good, the software should be built around it.</p>
      <h2>When a custom CRM is not the answer</h2>
      <p>I'd be lying if I said custom is right for everyone. If you're brand new, with a handful of customers, a spreadsheet and a calendar will carry you for a while. Learn your process first, then build around it. The owners I think get the most out of a custom build are a few years in, know exactly where their week leaks, and are tired of paying for software they work around.</p>
      <p>A custom build is also newer and smaller than the big platforms. There's no giant app marketplace. You're relying on the person who built it to support it, so pick someone who still runs a crew and answers their own phone.</p>
    </>
  );
}
