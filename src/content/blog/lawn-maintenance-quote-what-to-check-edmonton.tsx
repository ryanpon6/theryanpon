import { PostTable } from "@/components/blog/blocks";

export default function LawnQuoteBody() {
  return (
    <>
      <p>I've run Landscape Specialists in Edmonton since 2009, and this winter I've been setting up our lawn maintenance for next season. Pricing it forced me to write down every line a homeowner should see. Here's that list, so you can hold any company to it, including mine.</p>
      <h2>1. What's in a single visit</h2>
      <p>"Lawn cutting" means different things to different crews. Your quote should say which of these are included every visit:</p>
      <ul>
        <li><strong>Mow.</strong> The whole lawn, front and back, or only the front?</li>
        <li><strong>Trim.</strong> String trimming along fences, beds, the house and trees.</li>
        <li><strong>Bagging.</strong> Are clippings bagged and hauled away, or mulched back into the lawn? I price these as two different services, because bagging takes longer.</li>
        <li><strong>Cleanup.</strong> Clippings blown off the driveway, walks and patio.</li>
      </ul>
      <p>If a quote just says "mowing" with a price, ask. A cheaper number often means something you expected isn't included.</p>
      <h2>2. How often, and what happens in between</h2>
      <p>Most companies offer weekly, every two weeks or monthly. For most homes I recommend every two weeks as the default.</p>
      <p>The question to ask is what happens when the grass outgrows the schedule, like after a stretch of rain, or when you have an event coming up. In my setup, a contracted homeowner can book a one-time extra cut without changing their contract. Ask any company you're comparing whether they do the same, and whether an overgrown lawn costs extra on the next visit.</p>
      <h2>3. What costs extra</h2>
      <p>Seasonal work is usually priced separately from the regular visit. Make sure the quote names each one, or says clearly that it isn't included:</p>
      <PostTable
        head={["Service", "Ask"]}
        rows={[
          ["Spring cleanup", "Included, extra, or not offered?"],
          ["Fall cleanup", "Leaves, last cut, or both?"],
          ["Aeration", "Priced per visit or per season?"],
          ["Dethatching", "Is it recommended for your lawn?"],
        ]}
      />
      <p>Lawn size matters too. I price by lawn-size tiers, so a small front yard and a big corner lot aren't charged the same. A quote should be based on your actual yard, measured in person or from a map, not a guess over the phone.</p>
      <h2>4. Notice and schedule changes</h2>
      <p>This is the part most homeowners never ask about until something goes wrong. Your quote or contract should answer:</p>
      <ul>
        <li><strong>How much notice do you need to give to change or skip a date?</strong> In my setup, homeowners get 48 hours to change dates.</li>
        <li><strong>What happens on a late change or cancel?</strong> Mine carries a trip fee, because the crew is already routed to you.</li>
        <li><strong>Will you be told if the crew moves your day?</strong> Ours sends an automatic text or email when your day moves.</li>
      </ul>
      <p>Clear rules both ways are a good sign. A company that can tell you exactly how changes work has thought about running a schedule.</p>
      <h2>5. Who is actually on your property</h2>
      <p>Ask who does the work. A lot of lawn companies, including mine, work with independent crews. That's normal. What matters is that every crew is covered. Every crew in our network must carry its own WCB coverage and insurance. Ask any company you hire to confirm theirs in writing.</p>
      <h2>For multi-family properties</h2>
      <p>Everything above applies to multi-family properties too, building by building. Ask for a written scope for each building, not one line for the whole property, and the same notice and insurance answers for each.</p>
    </>
  );
}
