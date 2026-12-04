# OAuth Setup Guides

Live: https://oauth-setup-guides-mu.vercel.app (what we checked, corrected and could not verify: /checked)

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
First resolve the provider's official developer domain (one cheap search, then a small model picks a host that must appear in the results). Then Tavily search restricted to that domain, falling back to open search if fewer than 4 pages are found. Fetch up to 8 pages (capped at 9,000 characters each), check Composio's managed OAuth directory page, draft with `gemini-3.6-flash`, then a second audit pass (`gemini-3.5-flash-lite`) removes or downgrades claims no fetched page supports. Code then enforces the rules the model can get wrong: labels must match a fetched source URL, "estimated" is blocked for approval waits, unknown apps return a "not found" guide.

## Key decisions
- Free stack only: Gemini free tier, Tavily free plan (1,000 credits a month), Vercel Hobby, Vercel Blob free tier. No card anywhere.
- Public pages only. The agent never logs in anywhere, and the input box warns users not to enter credentials or private URLs.
- Abuse limits: input validation (private, local and non-http addresses rejected), per-IP rate limit, bounded search and fetch calls per guide.
- Honesty over completeness: "Not published" and "unverified" are valid answers.

## Measured results (live, Dec 2026)
| App | Time | Documented claims (provider-domain sources) | Outcome |
|---|---|---|---|
| GitHub | 103s | 21 (docs.github.com) | Guide. Audit removed one non-official source. Registration then tested for real. |
| Gmail | 60s | 21 (developers.google.com) | Guide. First version found only third-party pages (0 Documented). Fixed by the official-domain step below. |
| Razorpay | 43s | 15 (razorpay.com and a Razorpay-owned non-prod docs host) | Guide, two paths. |
| Zoom | 70s | 16 (developers.zoom.us; 3 forum-post claims downgraded) | Guide, two paths. One earlier live attempt failed with a generic error. |
| Notion | 68s | 20 (developers.notion.com) | Guide. |
| HubSpot | 73s | 15 (developers.hubspot.com) | Guide. |
| Meta | 98s | 19 (developers.facebook.com) | Guide. First live try found 0 official pages: open search returned only third-party sites, so the domain step failed. Fixed with a verified fallback (see below). |
| LinkedIn | 19s | 7 (learn.microsoft.com, where LinkedIn's docs live) | Guide. First attempt failed on a malformed model answer; fixed with a tolerant normalizer. |
| X | 26s | 14 (docs.x.com) | Guide, input "x.com". |
| Stripe, Mercury | 43s, about 40s | not re-audited | Generated live earlier, before the official-domain step. |
| "asdfqwerty zzzxx" | 27s | n/a | Honest "not found" guide. |
| `http://localhost:3000/secret` | instant | n/a | Rejected by validation. |

## What was learned
- Failure found by a tester on Meta: the official-domain step relied on open search results, which for Meta contained no Meta pages. Fix: if no official host is in the results, the model proposes hosts and a candidate is accepted only if a search restricted to it returns at least 2 pages from that host. Meta then read 8 developers.facebook.com pages.
- Failure found: the model's audit log claimed labels were upgraded to Documented for third-party pages. That text is now stripped in code and replaced by a deterministic note of how many claims were downgraded. Generated guides can never carry Tested. Steps with no source link carry a note saying why.
- Single-character names such as X are now accepted.
- Corrected: the model first output free-text where the schema wanted structured claims, so Gmail failed. A tolerant normalizer fixed it.
- Corrected: the audit pass removed a non-official source from the GitHub guide.
- Found on review: five GitHub first-connection claims cited an archived GitHub Enterprise Server 2.1 page. Re-read the current page, re-pointed them, and fixed one claim that had changed (callback subdirectories need wildcard matching).
- The Composio directory check often returns "not mentioned". Absence from that page proves nothing, so it is always labelled Unverified (enforced in code and in all seeded guides).
- Gmail's first version found only third-party pages and had 0 Documented claims. After the official-domain step it has 21 (developers.google.com).
- Community forum pages (e.g. devforum.zoom.us) are user posts, so they never earn Documented either.
- Corrected after review: Gmail's review-time claim and the "not in Composio directory" claims were first labelled Documented. Both are now Unverified.
- Approval waits are almost never published. Gmail's came only from a third-party page. Other guides say "Not published".

## Limitations
- Free Gemini latency: guides take 30 to 110 seconds.
- Transient model errors can fail a run. The server retries once automatically; a live Shopify request still failed once after 96s (not reproduced locally, where it took 29s, cause unknown since only server logs would show it). Retry the request.
- Rate limiting is in-memory per serverless instance, so it is best-effort, not a hard guarantee. A shared store would fix it.
- Reads public pages only. Console-only steps and app-review outcomes are not visible to it.
- Only GitHub registration was tested hands-on. Everything else is documented or unverified.
- Generated guides are public and shareable by link (each guide has a Share button). No accounts.
- Only one provider action was attempted hands-on (GitHub registration). The rest is reading public pages, labelled Documented or Unverified.
