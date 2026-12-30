import { Callout, PostTable } from "@/components/blog/blocks";

export default function WhatCanAiDoBody() {
  return (
    <>
      <p>People hear AI and picture a robot running the shop while they sit down. That is not what I mean when I talk about AI for a small business in Edmonton.</p>
      <p>I have run Landscape Specialists Ltd. here since 2009. I still deal with quotes, schedules, follow-ups, invoices, and the same customer questions that come back every week. When I started looking at this stuff, most pages assumed I already knew the jargon. This post is the plain version.</p>
      <h2>What AI means here</h2>
      <p>AI stands for artificial intelligence. AI is software that can read and write. It writes the first draft of a quote, email or reminder. You check it and press send.</p>
      <p>That is the useful part for a small company. Not a machine that thinks like a person. Not a promise that the office runs itself. A first draft, on work you already do, that you still have to read.</p>
      <Callout title="The one thing to remember.">AI can start the writing. You still check it, and you still press send.</Callout>
      <h2>What it can help with</h2>
      <p>AI is most useful when the job looks almost the same every time. Here is what that looks like in a trade, a sales week, or a small shop.</p>
      <ul>
        <li><strong>Quotes from your notes.</strong> You talk through the job the way you already do. A draft quote comes back. You set the price. You edit anything that is wrong. Then you send it.</li>
        <li><strong>Emails and texts.</strong> The "we got your message," the "here is the time we can come," the "just checking you saw the quote." Those drafts can start from notes you already have.</li>
        <li><strong>Follow-ups.</strong> A follow-up is checking back with someone who asked for a price and then went quiet. A reminder can be drafted, or set to go out on a day you choose. You still decide the wording.</li>
        <li><strong>Repeat customer questions.</strong> What time do you close? Do you come to St. Albert? What should I do before the crew arrives? If you have already answered it ten times, a draft can start from the answer you already wrote.</li>
        <li><strong>Scheduling notes.</strong> Tomorrow's stops, a moved visit, a reminder the day before. The calendar still needs a person who knows which hours are real.</li>
        <li><strong>Timesheets, receipts, and invoices.</strong> A timesheet is the record of hours worked. An invoice is the bill after the work. Hours and receipts can land in one place. Notes from the visit can become a draft invoice. You still check the numbers.</li>
      </ul>
      <p>None of that is magic. It is the blank page, taken off your night.</p>
      <p>A pipefitter can talk through a repair, get a draft quote, and still walk the job before the number goes out. A person in sales can get a draft follow-up for a quiet lead, then change the tone so it sounds like them. A shop owner can start from the closing-time answer they already wrote, instead of typing it again while someone waits at the counter. In each case the software starts the words. The person still decides.</p>
      <h2>What automation means</h2>
      <p>Automation is a job that runs on its own after you set the rule. A reminder that goes out on Tuesday without you typing it is automation. A text that tells a customer their day moved is automation.</p>
      <p>Some automation uses AI. Some does not. A rule like "send this reminder 24 hours before the visit" does not need AI to think about it every week. AI is more useful when the words change, like a reply to a messy email.</p>
      <p>If a job follows the same rules every week, you may not need AI to figure it out every week. You need the rule written down, and someone who checks that it still makes sense.</p>
      <h2>What AI will not do</h2>
      <p>This is the part the ads skip.</p>
      <p>AI will not run the company. It will not replace your judgment. It will not know your customer the way you do. It can write a sentence that sounds sure and is still wrong. That is why you read it before it goes out.</p>
      <PostTable
        head={["Leave with a person", "Why"]}
        rows={[
          ["The price", "You know the job, the risk, and what the work is worth."],
          ["A complaint or a safety call", "That needs you in the room, not a draft."],
          ["A promise you have not read", "If it goes out in your name, you own it."],
          ["Hiring, firing, or a hard no", "Those are judgment calls."],
        ]}
      />
      <p>I do not guarantee that AI will save you a set number of hours. Every company is different. If a task does not repeat, there is less to hand off, and I will say so.</p>
      <p>Do not paste a customer's private details into a public chat. You should know where a name, a phone number, or an address goes before it goes anywhere.</p>
      <h2>Where a CRM fits</h2>
      <p>A CRM is one app that keeps your customers, quotes, jobs and invoices together, instead of texts, spreadsheets and paper. CRM stands for Customer Relationship Management.</p>
      <p>AI writes drafts. A CRM holds the facts those drafts should come from. If the quote, the notes, and the last conversation are scattered, the draft is guessing. If you have never heard of a CRM, start with <a href="/blog/what-is-a-crm-plain-english-guide">What is a CRM? A plain-English guide for contractors and small businesses</a>.</p>
      <h2>How I would start</h2>
      <p>Do not try to change the whole company in a weekend.</p>
      <ol>
        <li>Pick the one task that eats the most time and looks almost the same every week.</li>
        <li>Write down how you do it now, in the words you already use with customers.</li>
        <li>Try a draft on that one task, on real work, for a short stretch.</li>
        <li>Keep it if it gives time back. Then look at the next task, not ten at once.</li>
      </ol>
      <p>A good first task is often follow-ups, or the customer question you are tired of typing. A bad first task is "run the business."</p>
      <p>Give it a couple of weeks of real work. If you are still rewriting every draft from scratch, it is not helping, and you can stop. If the drafts are close, and you are only fixing a line or two, that is a fair sign it is worth keeping on that one task.</p>
      <h2>If you want a next step</h2>
      <p>If you want this explained against your own week, start with <a href="/ai-for-small-business">AI for small business</a>. If a Company Review is the right first look, that page has the details. The review is $795 + GST. I look at how the company runs and write down what to fix first, and what to leave alone.</p>
      <p>If you have never heard of a CRM, read <a href="/blog/what-is-a-crm-plain-english-guide">the CRM post</a> next.</p>
    </>
  );
}
