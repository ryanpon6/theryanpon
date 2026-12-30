import { Callout, Figure, PostTable } from "@/components/blog/blocks";

export default function WhatIsACrmBody() {
  return (
    <>
      <p>When I first got into this stuff, every website assumed I already knew what a CRM was. I didn't. I felt dumb and embarrassed, and I had to Google it before I could see why anyone would want one.</p>
      <p>So here's the answer I was looking for, from one contractor to another.</p>
      <h2>What a CRM is</h2>
      <p>A CRM is one app that holds your customers, quotes, jobs and invoices. It takes over from the texts, the spreadsheet and the paper on your dash.</p>
      <p>The letters stand for customer relationship management. You can forget that part. "A customer list that remembers everything" is closer.</p>
      <Callout title="You already have one.">If you have repeat customers, you already run a CRM. It's just spread across your phone, your truck and your head.</Callout>
      <h2>What one looks like</h2>
      <p>This is a visit page from the app I built for my own lawn crews. The customer and the address are made up.</p>
      <div style={{ maxWidth: 320 }}>
        <Figure
          src="/img/lawn-visit-before-after-photo-proof.webp"
          alt="CRM visit page on a phone showing a customer's address, gate code, dog warning, before and after photos and a job checklist"
          width={780}
          height={1688}
          caption="My own lawn CRM, with demo data."
        />
      </div>
      <p>The address, the gate code, the dog, the photos and the list of what has to get done are all on one page. The crew doesn't need to phone the office for any of it.</p>
      <h2>The same phone call, with and without one</h2>
      <p>Say a customer from last spring calls and asks, "Same price as last time?"</p>
      <p><strong>Without a CRM,</strong> you tell her you'll call back. Then you scroll through old texts, check the truck for the paper copy, and take your best guess.</p>
      <p><strong>With a CRM,</strong> you type her name. Last year's price, the day you were there and whether she paid are all on the same page, so you can answer while she's still on the phone.</p>
      <h2>Try it on paper tonight</h2>
      <p>You don't have to buy anything to find out if you need one. Write down your last 10 customers. Beside each name, fill in these four things without calling anyone:</p>
      <ol>
        <li>What you quoted them.</li>
        <li>The day you did the work, or the day you're going.</li>
        <li>Whether they've paid.</li>
        <li>The last thing you told them.</li>
      </ol>
      <p>If that was easy, keep your notebook. If you had to dig through three different places, that digging is the job a CRM takes off you.</p>
      <h2>When a notebook is still fine</h2>
      <p>If you're new, you work alone and you only have a handful of customers, a notebook or a spreadsheet will carry you. Learn how you like to work first.</p>
      <p>It's time to look at a CRM when:</p>
      <ul>
        <li>Someone besides you needs the same information.</li>
        <li>You forgot to call somebody back about a quote.</li>
        <li>You found an unpaid invoice by accident.</li>
        <li>You're the only person who knows where everything is.</li>
      </ul>
      <h2>What to ask before you buy one</h2>
      <PostTable
        head={["Ask this", "Here's why"]}
        rows={[
          ["Is it monthly, per person, or one price?", "Paying per person adds up as your crew grows."],
          ["Can my crew use it on a phone?", "If they won't open it, you'll be the one filling it in."],
          ["Can I take my customer list with me?", "It's your list. You should be able to download it and leave."],
          ["Who sets it up?", "An empty CRM helps nobody. Someone has to load your customers and prices."],
        ]}
      />
      <p>I used a big all-in-one CRM for about two years and never opened most of it. Here's <a href="/blog/why-im-building-my-own-crm">why I built my own instead</a>.</p>
      <h2>Does it need AI?</h2>
      <p>No. A CRM holds the facts. AI can use those facts to write a first draft, like a note to someone who hasn't answered your quote. You read it, fix it and send it. Here's <a href="/blog/what-can-ai-do-small-business-edmonton">what AI can and can't do for a small business</a>.</p>
    </>
  );
}
