# Social Scraper for JavaScript

Public social media from 17 networks in one shape: profiles, posts, comments, search, transcripts and video. Node 20 or later, typed, nothing else to install. Keep your key on a server, never in a web page.

```sh
npm install social-scraper
```

```js
import { Client } from 'social-scraper';

const client = new Client(); // SOCIALSCRAPER_API_KEY, or { apiKey }

console.log((await client.getProfile({ target: 'https://bsky.app/profile/bsky.app' })).data.followers);

for await (const post of client.each('listPosts', { target: 'https://www.instagram.com/nike', kind: 'reels' }, { most: 30 })) {
  console.log(post.url, post.metrics.views);
}
```

- **Lists.** `each` gives items one by one, at most `most` (100). `pages` gives whole answers. A page is a call and costs as one; none past the last item you need is read.
- **Many targets.** `client.createBatch({ operation: 'get_profile', targets: [url, url], max_credits: 20 })` reads up to 100 in one call. Ask `client.getBatch({ batch_id })` until its `state` is `ended`, then `client.each('listBatchItems', { batch_id })` gives each target's answer or error. It costs what its targets cost, and never more than `max_credits`.
- **Long calls** are waited for, up to `new Client({ wait: 900 })` seconds. Then `StillRunning` has a `jobId`: `client.getJob({ job_id })` gives the answer later, free, for a day. An error that came while the answer was waited for has the `jobId` too: the work goes on, and is paid for when it ends. The same call made again on the same client goes on with that work and pays for nothing twice.
- **Errors** are `SocialScraperError` with a `code` to decide by, a `status`, `details` and a `requestId`. A busy answer is asked again for you after the pause the server asks for, and paid for once; when that pause is over 30 s or past `wait`, you get the error at once, with `retryAfter` in seconds. Failed calls are free.
- **Webhooks.** `verifyWebhook(secret, headers, body)` gives the event, or throws when we did not send it.
- A value that is not known is `null`, never 0; `answer.meta.missing` says why.

[Get a key](https://socialscraper.ai/dashboard/keys) · [A key for an AI agent, by email](https://socialscraper.ai/auth.md) · [API reference](https://socialscraper.ai/docs/api) · [Prices](https://socialscraper.ai/pricing)
