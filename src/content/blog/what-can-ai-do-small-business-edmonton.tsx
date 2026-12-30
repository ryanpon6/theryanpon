import { PostTable } from "@/components/blog/blocks";

export default function WhatCanAiDoBody() {
  return (
    <>
      <p>I've run Landscape Specialists Ltd. in Edmonton since 2009, and I still deal with quotes, follow-ups and the same customer questions that come back every week. When I started looking at AI for that work, most pages assumed I already knew the jargon. This is the plain version.</p>
      <h2>What AI is</h2>
      <p>AI stands for artificial intelligence. For a small business, it's software that can read your notes and write a first draft of a quote, a reply or a reminder. You still check the draft, fix what's wrong, and press send.</p>
      <p>A blank page is slow. A first draft you can edit is faster, as long as you still read it before it goes out in your name.</p>
      <h2>What it looks like</h2>
      <p>Here's one job, start to finish. A pipefitter walks a kitchen with a leaking shutoff, then turns his rough notes into a draft the customer can read. The notes and the draft below are an example, not a real customer.</p>
      <PostTable
        head={["Rough notes (example)", "First draft (example)"]}
        rows={[
          ["Kitchen shutoff leaking at the stem.", "Thanks for having me look at the kitchen shutoff."],
          ["Needs a new valve. About two hours.", "The leak is at the stem, so I'd replace the valve. The work is about two hours."],
          ["Customer wants it done this week. Dog in the yard.", "I can come this week. Please keep the dog inside, and I'll call when I'm on the way."],
        ]}
      />
      <p>The draft got the leak right and took "this week" from his notes, but it left the day open. He put in the morning he actually had free, kept the note about the dog, and set the price himself. Then he sent it.</p>
      <h2>What it's good at</h2>
      <ul>
        <li><strong>Quotes from your notes.</strong> You talk through the job the way you already do, and a draft comes back for you to edit.</li>
        <li><strong>Replies to repeat questions.</strong> If you've already answered "what time do you close?" ten times, the next reply can start from that answer.</li>
        <li><strong>Follow-ups.</strong> Someone asked for a price and then went quiet. A draft reminder can start from your notes, and you still decide the wording.</li>
      </ul>
      <h2>AI or automation?</h2>
      <p>AI helps when the words change from one message to the next, like a reply to a messy email. Automation is a job that runs on its own after you set the rule, like a text that goes out the day before a visit without you typing it. If the same rule works every week, you may not need AI to figure it out every week.</p>
      <h2>What to keep for yourself</h2>
      <p>Some things stay with you, even when a draft is close.</p>
      <PostTable
        head={["Leave with a person", "Why"]}
        rows={[
          ["The price", "You know the job, the risk, and what the work is worth."],
          ["A complaint or a safety call", "That needs you in the room, not a draft."],
          ["A promise you have not read", "If it goes out in your name, you own it."],
          ["Hiring, firing, or a hard no", "Those are judgment calls."],
        ]}
      />
      <p>Don't paste a customer's private details into a public chat. You should know where a name, a phone number, or an address goes before it goes anywhere.</p>
      <p>If every job is a one-off judgment call, there's less to hand off, and I'll say so.</p>
      <h2>Try one this week</h2>
      <p>Pick the one task that eats the most time and looks almost the same every week. Write down how you do it now, in the words you already use with customers. Then try a draft on that one task, on real work, for two weeks.</p>
      <p>Keep it only if you're fixing a line or two. If you're still rewriting every draft from scratch, it isn't helping, and you can stop. A good first task is often a follow-up, or the customer question you're tired of typing.</p>
      <p>If you've never heard of a CRM, read <a href="/blog/what-is-a-crm-plain-english-guide">What is a CRM? Explained for contractors and small businesses</a>.</p>
    </>
  );
}
