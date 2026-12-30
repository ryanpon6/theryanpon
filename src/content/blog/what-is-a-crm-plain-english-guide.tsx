import { Callout, PostTable } from "@/components/blog/blocks";

export default function WhatIsACrmBody() {
  return (
    <>
      <p>When I started looking at software for my company, every page assumed I already knew what a CRM was. I did not. I had to Google it, then Google half the words on the next page. If that has happened to you, this is the plain version I wish someone had handed me.</p>
      <p>I have run Landscape Specialists Ltd. in Edmonton since 2009. For a long time our customer notes lived in texts, a spreadsheet, and paper. That is normal. It is also how a name, a quote, or an unpaid bill goes missing.</p>
      <h2>What the letters mean</h2>
      <p>CRM stands for Customer Relationship Management. That name sounds like a sales department in a tall building. For a contractor or a small shop, it is simpler than that.</p>
      <p>A CRM is one app that keeps your customers, quotes, jobs and invoices together, instead of texts, spreadsheets and paper.</p>
      <p>A quote is the price you offer before the work. A job is the work itself, once they say yes. An invoice is the bill you send after the work. A customer is anyone who has asked you for a price, booked you, or paid you. The CRM is the one place those four things sit together, under that person's name.</p>
      <Callout title="The short version.">If you can find the person, the price you gave them, the day you are going, and whether they paid, in one place, you already understand a CRM.</Callout>
      <h2>What it looks like without one</h2>
      <p>Most small companies already keep this information. It is just scattered.</p>
      <p>A customer texts you on Tuesday. You write the address on a scrap of paper. You price the job in your head, or in a spreadsheet. A spreadsheet is a grid of rows and columns on a computer, like Excel. You send the quote by email. The job happens. The invoice sits in a folder, or in a pile on the truck seat. Two weeks later they ask if you got the payment, and you are hunting through three places to answer.</p>
      <p>None of that means you are bad at business. It means the notes live wherever they landed that day.</p>
      <p>I used to write a quote on paper and leave it on the door. Then I kept a stack of copies and hoped someone would call.</p>
      <h2>What goes on one customer card</h2>
      <p>Think of one card for each customer. On that card you keep:</p>
      <ul>
        <li><strong>Who they are.</strong> Name, phone, email, and the address of the job.</li>
        <li><strong>What they asked for.</strong> The work, in the words they used.</li>
        <li><strong>The quote.</strong> What you offered, and whether they said yes, no, or nothing yet.</li>
        <li><strong>The job.</strong> When you are going, and any notes the crew needs.</li>
        <li><strong>The invoice.</strong> What you billed, and whether it is paid.</li>
        <li><strong>The last conversation.</strong> So the next person who talks to them is not starting from zero.</li>
      </ul>
      <p>When they text again next spring, you open the card. You are not scrolling a year of messages to find the gate code.</p>
      <h2>A week in a trade, a sales job, or a small shop</h2>
      <p>Say you fit pipe, or you sell for a small company, or you own a shop in Edmonton.</p>
      <p>Monday, someone asks for a price. You write the quote.</p>
      <p>Wednesday, they have not answered. You meant to follow up. A follow-up is checking back with someone who asked for a price and then went quiet. The day got away.</p>
      <p>Friday, a different customer asks when you can come. You check a paper calendar, a group text, and your memory.</p>
      <p>Sunday night, you try to remember who still owes you, and whose timesheet is still sitting in a truck.</p>
      <p>A CRM will not swing a wrench, close a sale, or run the till. It can show you the open quotes, the jobs on the calendar, and the invoices that are still unpaid, on one screen. That is the whole point.</p>
      <PostTable
        head={["Without a CRM", "With a CRM"]}
        rows={[
          ["The quote is in a text thread.", "The quote sits on the customer card."],
          ["The schedule is on paper or in someone's head.", "The job has a day, and the notes are with it."],
          ["The invoice is in a folder or an email.", "The bill sits with the same customer."],
          ["Only one person knows the story.", "Anyone you trust can open the same card."],
        ]}
      />
      <h2>Notebook, spreadsheet, or CRM?</h2>
      <p>A notebook works when you have a handful of customers and you are the only person who needs the notes.</p>
      <p>A spreadsheet works for a while too. The trouble starts when two people need the same list, or when the quote is in one file, the schedule is in another, and the invoice is in a third. Someone updates one copy. Someone else is still looking at last week's copy.</p>
      <p>You probably want a CRM when:</p>
      <ul>
        <li>Customers come back, or you hope they will.</li>
        <li>Someone besides you needs to see the same notes.</li>
        <li>Quotes, jobs, or invoices are starting to slip.</li>
        <li>You are tired of being the only person who knows where everything is.</li>
      </ul>
      <p>If you are brand new, with a few jobs a month, a notebook can still be the right tool. Learn how you actually work first. The software should fit that.</p>
      <h2>What a CRM is not</h2>
      <p>It is not a robot that runs the company.</p>
      <p>It is not a promise that every lead will buy. A lead is a person who asked about the work and has not hired you yet.</p>
      <p>It is not a replacement for picking up the phone.</p>
      <p>Software can hold the list. You still decide the price, the schedule, and what you say to the customer. I do not guarantee a result from any tool. A tidy list still needs a person who answers it.</p>
      <p>Some CRMs are huge. They try to fit every industry, so you pay for screens you never open. I wrote about that in <a href="/blog/why-im-building-my-own-crm">Why I Built My Own CRM Instead of Using an All-in-One</a>.</p>
      <h2>Where AI fits, in one sentence</h2>
      <p>AI stands for artificial intelligence. AI is software that can read and write. It writes the first draft of a quote, email or reminder. You check it and press send.</p>
      <p>A CRM holds the facts. AI can help draft the words. They are not the same thing. A CRM can work with no AI in it at all. I explain what AI can and cannot do in <a href="/blog/what-can-ai-do-small-business-edmonton">What can AI actually do for a small business in Edmonton?</a></p>
      <h2>If you want a next step</h2>
      <p>If you run a trade and you want this explained against your own week, start with <a href="/ai-for-contractors">AI for contractors</a>. If a Company Review is the right first look, that page has the details. The review is $795 + GST. I look at how the company runs and write down what to fix first. I will tell you if a notebook is still enough.</p>
      <p>If you are newer to the AI side than the CRM side, read <a href="/blog/what-can-ai-do-small-business-edmonton">the plain-English AI post</a> next.</p>
    </>
  );
}
