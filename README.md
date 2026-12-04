# OAuth Setup Guides

Live: https://oauth-setup-guides-mu.vercel.app

Type an app name or website. An agent reads public developer pages and writes a guide: whether you need your own OAuth app, how long it takes, what can block you, and ready-to-use assets (config block, scope justification, support email). Every claim carries an evidence label and a source link.

## Evidence labels
- **Tested**: we did it on a real account. Only the GitHub OAuth app registration (4 Dec 2026, about 1 minute, no review, no secret created).
- **Documented**: a page on the provider's own domain that we actually read says so (linked). Third-party pages (Apideck, Nylas and similar) never earn this label, enforced in code (`lib/labels.ts`).
- **Estimated**: developer effort only. Never used for approval waits.
- **Unverified**: no supplied page supports it. Approval waits default to "Not published".

## Setup
```
npm install
cp .env.example .env.local   # GEMINI_API_KEY, TAVILY_API_KEY, optional BLOB_READ_WRITE_TOKEN
npm run dev
```
Keys are server-side env vars only. Without BLOB_READ_WRITE_TOKEN, guides are stored in `.guides-local/`. Library guides ship in `seed/`.

## How it works
Tavily search for official developer docs, fetch up to 8 to 9 pages (capped at 9,000 characters each), check Composio's managed OAuth directory page, draft with `gemini-3.6-flash`, then a second audit pass (`gemini-3.5-flash-lite`) removes or downgrades claims no fetched page supports. Code then enforces the rules the model can get wrong: labels must match a fetched source URL, "estimated" is blocked for approval waits, unknown apps return a "not found" guide.

## Key decisions
- Free stack only: Gemini free tier, Tavily free plan (1,000 credits a month), Vercel Hobby, Vercel Blob free tier. No card anywhere.
- Public pages only. The agent never logs in anywhere, and the input box warns users not to enter credentials or private URLs.
- Abuse limits: input validation (private, local and non-http addresses rejected), per-IP rate limit, bounded search and fetch calls per guide.
- Honesty over completeness: "Not published" and "unverified" are valid answers.

## Measured results (live, Dec 2026)
| App | Time | Outcome |
|---|---|---|
| GitHub | 103s | Guide. Audit removed one non-official source. Registration then tested for real. |
| Gmail | 50s | Guide. Review wait (3-5 days, 4-6 weeks) comes from Apideck, a third-party page, so it is labelled Unverified, not Documented. |
| Razorpay | 43s | Guide with two paths (partner dashboard, MCP dynamic registration). |
| Zoom | 38s | Guide, two paths. One live attempt failed with a generic error, a retry worked (cause not diagnosed). |
| Notion | 43s | Guide. |
| HubSpot | 37s | Guide. |
| Stripe | 43s | Guide. |
| "asdfqwerty zzzxx" | 27s | Honest "not found" guide. Step labels were too confident; prompt tightened afterward. |
| `http://localhost:3000/secret` | instant | Rejected by validation. |

## What was learned
- Corrected: the model first output free-text where the schema wanted structured claims, so Gmail failed. A tolerant normalizer fixed it.
- Corrected: the audit pass removed a non-official source from the GitHub guide.
- The Composio directory check often returns "not mentioned". Absence from that page proves nothing, so it is always labelled Unverified (enforced in code and in all seeded guides).
- Audit of labels: all 26 Documented claims in the Gmail guide were downgraded to Unverified because the search returned only third-party pages. Only the GitHub and Razorpay guides keep Documented claims from provider pages.
- Corrected after review: Gmail's review-time claim and the "not in Composio directory" claims were first labelled Documented. Both are now Unverified.
- Approval waits are almost never published. Gmail's came only from a third-party page. Other guides say "Not published".

## Limitations
- Free Gemini latency: guides take 30 to 110 seconds.
- Transient model errors can fail a run. Retry.
- Rate limiting is in-memory per serverless instance, so it is best-effort, not a hard guarantee. A shared store would fix it.
- Reads public pages only. Console-only steps and app-review outcomes are not visible to it.
- Only GitHub registration was tested hands-on. Everything else is documented or unverified.
- Generated guides are public and shareable by link. No accounts.
