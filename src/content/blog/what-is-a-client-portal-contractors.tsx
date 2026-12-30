import { Callout, PostTable } from "@/components/blog/blocks";

export default function WhatIsAClientPortalBody() {
  return (
    <>
      <p>I run Landscape Specialists in Edmonton, where the builders we work for can track their lots on our portal instead of phoning me.</p>
      <h2>What a portal does</h2>
      <p>With a client portal, the people who hire you get access to a private website where they can look up their jobs. Your office and crew still have their own records, and the customer only gets to see the part you've chosen to share.</p>
      <h2>What it could look like on one lot</h2>
      <p>Here's an example of one lot in a wet Alberta spring. The lot and the details are made up.</p>
      <p>On Monday, your crew starts rough grading and marks it as started. Wednesday brings a hard rain, so they leave the site and note that it's too wet to finish. The builder's site super opens the page on her phone that afternoon and sees why the crew left. On Friday, the crew finishes the grade and adds a photo, and she can see the lot is ready without calling you.</p>
      <PostTable
        head={["What she'd see on Wednesday (demo data)", "Details (demo data)"]}
        rows={[
          ["Lot", "Lot 12"],
          ["Work", "Rough grading started Monday"],
          ["Hold-up", "Too wet after Wednesday's rain"],
          ["Next visit", "Friday, if the ground dries out"],
        ]}
      />
      <p>If Wednesday's delay never made it onto the page, she'd be calling you anyway. So pick someone who'll update it while they're still on site.</p>
      <h2>What should the customer see?</h2>
      <p>Start with the questions they already ask you. They might ask what's done, what's next, and why something has slipped. Leave your crew's pay, your margins and your internal notes on your own side.</p>
      <Callout title="Check it as your customer.">Before you give a customer access, open the page the way they'll see it. They should only find their own jobs, with no other customer's name, address or phone number.</Callout>
      <h2>How does it fit with the software you have?</h2>
      <p>A CRM is one app that keeps your customers, quotes, jobs and invoices together, instead of texts, spreadsheets and paper. If you're new to that, start with <a href="/blog/what-is-a-crm-plain-english-guide">What is a CRM? Explained for contractors and small businesses</a>. A portal can show your customers a small piece of the same information, which saves you from typing it twice.</p>
      <p>I wrote about <a href="/blog/why-im-building-my-own-crm">why I built my own CRM</a> after using an all-in-one for about two years. Check whether the app you already use has one before you pay to have something built. If you're weighing a monthly fee against owning it, read <a href="/blog/rent-vs-own-ai-tool-small-business">my comparison of renting and owning business tools</a>.</p>
      <h2>Try it on paper tonight</h2>
      <p>You can test the idea with a pen and paper before you spend a dime. Look through your last week of customer texts and emails, and write down each question someone asked about how their job was going.</p>
      <ol>
        <li>Pick one open job and write the answers to those questions on a sheet of paper.</li>
        <li>Circle anything your crew already records, like a photo or a finished task.</li>
        <li>Cross out anything you'd rather keep inside your company.</li>
        <li>Email that one customer what's left, and ask if it answered their question.</li>
      </ol>
      <p>If you had to phone your crew to answer half of it, start by getting those updates written down on site. Once they're written down, you can also text customers automatically whenever the work changes. AI is software that can read and write. It writes the first draft of a quote, email or reminder, and you check it and press send. A fixed message like an automatic text only needs a simple rule. I explain the difference in <a href="/blog/what-can-ai-do-small-business-edmonton">What can AI actually do for a small business in Edmonton?</a></p>
      <h2>When can you skip it?</h2>
      <p>If you've only got a handful of jobs going and a quick text keeps everyone happy, you don't need a portal. It's also a poor fit if nobody has time to keep it current, because an old update will send people straight back to calling you.</p>
    </>
  );
}
