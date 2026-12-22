import { Callout, PostTable } from "@/components/blog/blocks";

export default function RentVsOwnBody() {
  return (
    <>
      <h2>The post that got me thinking</h2>
      <p>A business owner I saw on X said a bot in his team chat runs his staff's shift scheduling. He said it costs him about $200 a month in AI credit.</p>
      <p>Good for him. He found a real problem, scheduling, and he got it off his plate. That's more than most owners do. After-dinner paperwork was one of my own worst jobs for years.</p>
      <p>My first thought was that he could own that tool instead of renting it.</p>
      <h2>The math on $200 a month</h2>
      <p>Here's what that one post adds up to. These numbers are illustrative, based only on the $200 a month he mentioned, and they don't include tax or any price changes.</p>
      <PostTable
        head={["Time", "Cost at $200 a month"]}
        rows={[
          ["1 month", "$200"],
          ["1 year", "$2,400"],
          ["3 years", "$7,200"],
          ["5 years", "$12,000"],
        ]}
      />
      <p>$200 a month is easy to say yes to. $7,200 is a different conversation.</p>
      <p>The other thing to know is how that bill works. AI credit is usually paid by use. Every time the bot builds a schedule, it uses credit. Next week it does the same thinking over again and bills you again. A busy month can cost more than a slow one.</p>
      <p>A shift schedule doesn't always need AI to think about it every week. Most of it is rules. Who can work which days, who's off, how many people each shift needs, who can't work together. Rules like that can be written into a tool once. Then the tool just runs them.</p>
      <Callout title="The one thing to remember.">If a job follows the same rules every week, you may not need to pay AI to figure it out every week.</Callout>
      <h2>Who owns the rules and the data</h2>
      <p>When you rent a tool, your setup lives in someone else's account. That includes your staff list, your availability rules, every schedule you've ever made and the way you like things done.</p>
      <p>That's fine until you want to leave. Before you get too deep into any rented tool, ask:</p>
      <ul>
        <li>Can I export all of my data, in a file I can open?</li>
        <li>If I stop paying, what happens to my schedules and history?</li>
        <li>Are my rules written down anywhere I can see them, or only inside the bot?</li>
      </ul>
      <p>With a tool built for you, the answer is simple. The data is yours, you can use the tool for life, and there's no monthly fee from me.</p>
      <h2>Prices and models change without asking you</h2>
      <p>When you rent, the provider controls things you can't.</p>
      <p>AI providers update their models and their price lists. When they do, you get the change. Sometimes it's better. Sometimes a tool that worked fine starts giving you different answers. Sometimes the bill goes up.</p>
      <p>That's not anyone doing something wrong. It's just how renting works. You're on their schedule, not yours.</p>
      <p>The longer you rent, the harder it gets to switch. Your team learns the tool, your process changes to fit it, and more of your history sits inside it. That's vendor lock-in, and it usually doesn't feel like a problem until the day you want out.</p>
      <h2>When renting is the right call</h2>
      <p>I'm not against renting. I'd tell a client to rent in plenty of cases:</p>
      <ul>
        <li><strong>You're still testing.</strong> If you don't know yet whether a bot will help, rent one for a few months and find out. That's a cheap way to learn.</li>
        <li><strong>The tool saves more than it costs.</strong> If $200 a month saves a manager 10 hours a month, that's a good deal today.</li>
        <li><strong>Your process changes every month.</strong> A custom build makes the most sense once you know how you actually work.</li>
        <li><strong>Nobody would look after it.</strong> A built tool still needs someone to call when your rules change.</li>
        <li><strong>An off-the-shelf app already fits.</strong> If a normal app does 95% of what you need, use it.</li>
      </ul>
      <p>Owning isn't free either. Somebody has to build it right, and it has to be set up around how your crew already works. My goal when I build for another company is that once it's set up, it doesn't add new costs to the business.</p>
      <h2>How I'd decide</h2>
      <p>Ask yourself 3 questions:</p>
      <ol>
        <li>Does this job follow the same rules most weeks?</li>
        <li>Will I still be doing it this way in 2 years?</li>
        <li>Would I care if the tool and my history disappeared tomorrow?</li>
      </ol>
      <p>If you said yes to all 3, it's worth pricing a build against 3 years of rent. If you said no to the first two, keep renting and revisit it later.</p>
    </>
  );
}
