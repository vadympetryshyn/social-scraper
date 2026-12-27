# Social Scraper plugin for Hermes Agent

Lets [Hermes Agent](https://hermesagent.com) read public social media: posts, comments, profiles, search results and the words of a video, from 17 networks in one shape. It connects Hermes to [Social Scraper](https://socialscraper.ai/?utm_source=hermes)'s hosted MCP server ([how it works](https://socialscraper.ai/docs/mcp?utm_source=hermes)).

## What you can ask

- "What is said in this video? Give me the main points."
- "What do people complain about in the comments under this post?"
- "What did these three accounts post this week, and what worked best?"
- "Tell me when this account posts about prices."

The networks: X, Instagram, TikTok, YouTube, LinkedIn, Facebook, Threads, Reddit, Pinterest, Bluesky, Mastodon, Telegram, Discord, Twitch, Snapchat, Truth Social and Hacker News. Not every network offers everything: the `list_networks` tool says what each one gives and for how many credits, and is free.

## Install

You need a [Social Scraper account](https://socialscraper.ai/signup?utm_source=hermes). It starts with 100 credits, no card. After that 1,000 credits are $1.

From the Hermes plugin catalog, once the entry is merged:

```bash
hermes plugins install social-scraper
hermes plugins enable social-scraper
```

Then sign in, and start a new Hermes session:

```bash
hermes mcp login social-scraper
```

## Before you install

- The package is configuration only: `plugin.json` and `mcp.json`. It ships no code, installs no dependencies and runs no shell commands.
- Every tool call goes to `https://api.socialscraper.ai/mcp` and reaches your own Social Scraper account. The server decides the tool list at run time, so the pinned commit does not cover it.
- Calls spend your credits. Most cost 2 to 10; the words and frames of a long video cost more. A call that fails or finds nothing is free.
- An alert keeps checking, and spending credits, until you pause or delete it.
- The server is marked `untrusted`, so Hermes asks before a call that changes something (making, editing or deleting an alert) and refuses it in unattended runs. Calls that only read run without asking, and they spend credits.
- It reads public data only. It posts nothing and asks for no social account.
- Hermes stores the OAuth tokens. The package sends no telemetry.

## Support

[support@socialscraper.ai](mailto:support@socialscraper.ai)

MIT. The licence covers this package, not the Social Scraper service.
