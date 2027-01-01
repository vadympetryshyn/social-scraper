# Social Scraper: social media MCP server, agent skills and clients

Your AI agent reads public social media: posts, comments, profiles, search, ads and the words of a video, from 17 networks in one shape. Skills for Claude Code, Codex, Cursor and others, and Python and JavaScript clients for [Social Scraper](https://socialscraper.ai/?utm_source=github).

## MCP server for LinkedIn, Instagram, TikTok, Reddit, X and YouTube

Social Scraper is a hosted MCP server: `https://api.socialscraper.ai/mcp`. There is nothing to run yourself. Claude, ChatGPT, Claude Code, Codex, Cursor and any other MCP client connect to it, and you sign in once in the browser ([how](https://socialscraper.ai/docs/mcp?utm_source=github)). It reads only what a network shows to the public, needs no account on that network and posts nothing.

| Network | What your AI can read | Limits and prices |
|---|---|---|
| LinkedIn | People, companies, posts, the first comments, jobs and ads | [LinkedIn MCP server](https://socialscraper.ai/networks/linkedin?utm_source=github) |
| Instagram | Accounts, posts, reels, comments, transcripts and frames of a video | [Instagram MCP server](https://socialscraper.ai/networks/instagram?utm_source=github) |
| TikTok | Accounts, videos, comments, search, transcripts and frames of a video | [TikTok MCP server](https://socialscraper.ai/networks/tiktok?utm_source=github) |
| Reddit | Subreddits, people, posts, comment threads, search | [Reddit MCP server](https://socialscraper.ai/networks/reddit?utm_source=github) |
| X (Twitter) | Accounts, posts, replies, followers, search, trends | [X MCP server](https://socialscraper.ai/networks/x?utm_source=github) |
| YouTube | Channels, videos, comments, search, transcripts and frames of a video | [YouTube MCP server](https://socialscraper.ai/networks/youtube?utm_source=github) |

Also Facebook, Threads, Pinterest, Bluesky, Mastodon, Telegram, Discord, Twitch, Snapchat, Truth Social and Hacker News: [all 17 networks](https://socialscraper.ai/networks?utm_source=github). To write to your own accounts, or read your own inbox, you need another server.

## Skills

```bash
npx skills add vadympetryshyn/social-scraper
```

Then set a key: `export SOCIALSCRAPER_API_KEY=ssk_...`. [A new account](https://socialscraper.ai/signup?utm_source=github) gets 100 credits, no card. After that 1,000 credits are $1, and a failed or empty call is free.

| Skill | Ask your agent | What one real run took |
|---|---|---|
| [`video-notes`](skills/video-notes) | "I have no time to watch this. What are the main points?" | 7-minute YouTube video, notes with times: 4 credits |
| [`comment-insights`](skills/comment-insights) | "What do people complain about and ask under this video?" | 100 comments and six discussions: about 50 credits |
| [`competitor-watch`](skills/competitor-watch) | "What did these three post in two weeks, and what worked best?" | 3 companies on X and Instagram: 51 credits |
| [`brand-mentions`](skills/brand-mentions) | "What did people say about us lately? Anything to answer?" | Six networks, two weeks: about 36 credits |
| [`facebook-ads-teardown`](skills/facebook-ads-teardown) | "Tear down the Facebook ads this company runs." | 94 ads sorted into 21 ideas: about 35 credits |
| [`social-scraper`](skills/social-scraper) | "Read this post / account / subreddit for me." | Most calls: 2 to 10 credits |

Runs of 27 December 2026 with Claude Code. Yours depend on how much is read. One skill only: add `--skill video-notes`.

In Claude Code, the skills and the MCP server together, with no key to set: `/plugin install social-scraper --marketplace vadympetryshyn/social-scraper`.

**Gemini CLI**, the skills and the MCP server together, with no key to set. Install, start `gemini`, then sign in once with `/mcp auth social-scraper`. Gemini CLI itself runs on a paid Gemini API key or an Enterprise licence:

```bash
gemini extensions install https://github.com/vadympetryshyn/social-scraper
```

**Grok Build**, the skills and the MCP server together: install, start `grok`, type `/mcps`, move to social-scraper and press `i` to sign in.

```bash
grok plugin install vadympetryshyn/social-scraper --trust
```

**OpenClaw**: the same skills are on [ClawHub](https://clawhub.ai/vadympetryshyn): `openclaw skills install @vadympetryshyn/social-scraper`. The MCP server beside them: [how](https://socialscraper.ai/connect/openclaw?utm_source=github).

**Grok Bot**: [connect Social Scraper](https://socialscraper.ai/connect/grok-bot?utm_source=github), then add a ready bot: [Rival Ads Digest](https://x.ai/bot/HZXhbfbKlLR7lxbA-qOiz), [Viral Video Watch](https://x.ai/bot/x1106W84DY9aggel8l_kr), [Brand Mention Watch](https://x.ai/bot/dkoR8eV-drHxkl_dA8-IO), [Reddit Buyer Watch](https://x.ai/bot/_t1CRNQi3pM5T8MsMrNXu) or [Creator Finder](https://x.ai/bot/EopS46ckPFxfFsij1uC7b).

**Cline**: run these two. In the menu that opens choose Authorize OAuth, then social-scraper, and sign in in your browser.

```bash
cline mcp add social-scraper https://api.socialscraper.ai/mcp --transport http --yes
cline mcp
```

## n8n workflows

Three ready workflows on n8n's own nodes, nothing to install. Open one, press **Copy raw file**, and paste it on the empty canvas of a new n8n workflow; the yellow note beside it says what to fill in. [Guide](https://socialscraper.ai/docs/n8n?utm_source=github).

| Workflow | What it does | What one run took |
|---|---|---|
| [Comments to Google Sheets](n8n/comments-to-google-sheets.json) | Up to 100 comments of a post or video, a row each | 100 YouTube comments: 10 credits |
| [Competitors' posts to Slack](n8n/competitor-posts-to-slack.json) | Each morning, the new posts of the accounts you list in one message | 3 accounts: 6 credits |
| [Video to notes](n8n/video-link-to-notes.json) | A form takes a video link, OpenAI writes notes with times | 15-minute YouTube video: 4 credits |

## Clients

- [`python/`](python): the Python client, 3.9 or later: `pip install socialscraper-ai`.
- [`javascript/`](javascript): the JavaScript client, typed, Node 20 or later: `npm install social-scraper`.

[Get a key](https://socialscraper.ai/dashboard/keys) · [API reference](https://socialscraper.ai/docs/api) · [Prices](https://socialscraper.ai/pricing) · support@socialscraper.ai

The methods and types follow the API's own description, <https://api.socialscraper.ai/openapi.json>. MIT licence.
