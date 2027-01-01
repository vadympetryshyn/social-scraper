# n8n-nodes-socialscraper-ai

The [Social Scraper](https://socialscraper.ai) nodes for [n8n](https://n8n.io/). Read public data from Instagram, TikTok,
YouTube, X, LinkedIn, Facebook, Reddit, Threads, Pinterest, Bluesky, Telegram and 6 more networks in one shape:
profiles, posts, comments, followers, searches, trends, transcripts and what a video shows. Start a workflow when an
account posts, a post gets comments, your words come up or a number comes to a value.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Trigger](#social-scraper-trigger) ·
[Templates](#templates) · [Resources](#resources)

## Installation

On a self-hosted n8n: **Settings → Community nodes → Install**, then `n8n-nodes-socialscraper-ai`
([community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/)).

## Credentials

1. Sign up at [socialscraper.ai](https://socialscraper.ai/signup?utm_source=n8n): a new account gets free credits, no card.
2. Make a key on [the keys page](https://socialscraper.ai/dashboard/keys) (it starts with `ssk_`). Keep both
   permissions ticked: **Read** for the reads, **Monitors** for the trigger.
3. In n8n make a **Social Scraper API** credential and paste the key.

Each call costs a few credits, shown on [the price list](https://socialscraper.ai/pricing); a failed or empty call is free.
**Account → Get Networks** gives each network's price for each read, free.

## Operations

| Resource | Operations |
| --- | --- |
| Profile | Get, Get Many (up to 100 of one network), Check Follow |
| Post | Get, Get Many (posts, reels, videos, replies, ads, stories… of an account or community), Get Files |
| Comment | Get Many (of a post, or the answers to one comment) |
| Follower | Get Many (followers, following, likers, reposters) |
| Search | Search (posts, profiles, communities, hashtags, comments, jobs, ads), Search Many Networks |
| Trend | Get Many |
| Video | Get Transcript, Watch (stills, and a model that watches it and answers your question) |
| Batch | Create (one read over thousands of links), Get, Get Many, Get Results, Stop |
| Monitor | Create, Preview, Get, Get Many, Get Events, Pause or Resume, Delete |
| Account | Get Usage, Get Networks |
| Job | Get (the answer of a long read) |

- A read takes a link, or a handle together with **Network**. The networks are read from Social Scraper live, so a new
  one shows here without a node update.
- A list comes **One Item per Row** by default. **Options → Output → Whole Answer** gives one item with `data`, `page`
  (its cursor, for the next page) and `meta` (what it cost, where it was read).
- **Limit** past one page reads page after page in one call, each paid as one, never past **Max Credits**.
- A long read (a video, a long list) waits up to **Max Wait**; if it runs longer, the step says so and **Job → Get**
  gives its answer later. Its credits are held, not lost.
- The Social Scraper node works as a tool of n8n's AI Agent: the agent picks the read and fills it in.

## Social Scraper Trigger

Watches accounts, posts or words and starts the workflow for each new post, comment, ad, follower, job, trend or
profile change, or when a number (followers, views, likes…) comes to a value. **Only When (AI)** lets AI pass on only
what fits your words, such as *someone asks which tool to use for scheduling posts*, with its reason.

Activating the workflow makes a monitor in Social Scraper, and deactivating it deletes the monitor. Each check is paid, so
**Check Every** sets the cost: 1440 minutes is one check a day. While you listen for a test event, a sample event
comes at once. Every event is signed, and one with a wrong signature is refused. The trigger needs n8n at a public
https address (n8n Cloud, or a self-hosted n8n with `WEBHOOK_URL` set).

## Templates

Ready workflows are in [`templates/`](templates): import one by pasting its JSON into an n8n canvas. Each note on
the canvas says what to fill in.

## Resources

- [Social Scraper in n8n](https://socialscraper.ai/docs/n8n)
- [API reference](https://socialscraper.ai/docs/api/reference)
- [n8n community nodes](https://docs.n8n.io/integrations/community-nodes/)
- Help: support@socialscraper.ai
