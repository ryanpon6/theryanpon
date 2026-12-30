# Blog writing guide for theryanpon.com

Read this before writing or editing any post. The model post is `src/content/blog/what-is-a-crm-plain-english-guide.tsx`. Match how it sounds.

## Who is reading
A tradesperson or small business owner, on a phone, who is good at their job and new to tech. They should never feel dumb, and never feel talked down to.

## The rules

1. **Explain tech words, not trade words.** Explain CRM, AI, automation, SEO and dashboard. Never explain customer, quote, job, invoice, follow-up, lead or timesheet. They use those every day.
2. **Write the way Ryan talks.** Use contractions: I didn't, it's, you're, don't. If a line sounds like a manual when you read it aloud, rewrite it.
3. **Vary the sentences.** No long runs of short, flat ones. Bad: "That is normal. It is also how a quote goes missing."
4. **Show it.** Every "what is" post needs one real picture of the thing. Use Ryan's own screenshots with demo data, and say it's demo data.
5. **Tell one small scene.** One phone call or one job, start to finish. Not three job types squeezed into one paragraph.
6. **Give them something to do tonight, for free.** The reader should gain something even if they never hire Ryan.
7. **Say each thing once.** Define a term in the Quick answer and once in the body. "From the field" must add a new, true detail. It can't repeat the intro.
8. **Don't sell in the body.** The template already adds "Working with me" and a booking box. No "next step" section in the post.
9. **Say when they don't need it.** Once, plainly. Skip lines like "I do not guarantee a result."
10. **Answer the money question** in the FAQ without giving prices. The only public price is the Company Review: $795 + GST.
11. **Never invent Ryan's story.** Personal facts come from the site, an older post, or Ryan. If a story would help and you don't have one, ask him. Don't fill the gap.
12. **Cut these:** "None of that is magic", "That is the whole point", "This is the part the ads skip", "It is not a robot", and lists of what something is not.

## Length and layout
- 500 to 800 words in the body. Put the answer first.
- Headings are things a reader would ask or do, such as "What one looks like" or "What to ask before you buy one".
- One callout and one table at most.
- No em or en dashes. Canadian spelling. No competitor names in new posts.

## Google
- `seoTitle` names the reader: "What Is a CRM? Explained for Contractors", not "for Beginners".
- One post answers one question. Link to the other posts once each.
- Never change a live post's slug.
- Never date a post in the future. Update `dateModified` when the words change.
- Sources are real sources. Don't cite our own homepage for a definition.

## Before opening the PR
- Read it aloud once.
- Count the contractions. Fewer than 10 in a full post means it's too stiff.
- Name the source for every sentence about Ryan's past.
- Ask: could a pipefitter explain this to his boss after one read?
- `npm run test:blog`, `npm run typecheck` and `npm run build` all pass.
