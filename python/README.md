# Social Scraper for Python

Public social media from 17 networks in one shape: profiles, posts, comments, search, transcripts and video. Python 3.9 or later, nothing else to install.

```sh
pip install https://github.com/vadympetryshyn/social-scraper/releases/download/v0.1.1/social_scraper-0.1.1-py3-none-any.whl
```

```python
from socialscraper import Client

client = Client()  # SOCIALSCRAPER_API_KEY, or api_key=

print(client.get_profile("https://bsky.app/profile/bsky.app")["data"]["followers"])

for post in client.each("list_posts", "https://www.instagram.com/nike", kind="reels", most=30):
    print(post["url"], post["metrics"]["views"])
```

- **Lists.** `each` gives items one by one, at most `most` (100). `pages` gives whole answers. A page is a call and costs as one; none past the last item you need is read.
- **Many targets.** `client.create_batch("get_profile", [url, url], max_credits=20)` reads up to 100 in one call. Ask `client.get_batch(id)` until its `state` is `ended`, then `client.each("list_batch_items", id)` gives each target's answer or error. It costs what its targets cost, and never more than `max_credits`.
- **Long calls** are waited for, up to `Client(wait=900)` seconds. Then `StillRunning` has a `job_id`: `client.get_job(job_id)` gives the answer later, free, for a day.
- **Errors** are `SocialScraperError` with a `code` to decide by, a `status`, `details` and a `request_id`. A busy answer is asked again for you, and paid for once; when `details.retry_after` is longer than `wait`, you get the error at once. Failed calls are free.
- **Webhooks.** `verify_webhook(secret, headers, body)` gives the event, or raises `ValueError` when we did not send it.
- A value that is not known is `None`, never 0; `answer["meta"]["missing"]` says why.

[Get a key](https://socialscraper.ai/dashboard/keys) · [API reference](https://socialscraper.ai/docs/api) · [Prices](https://socialscraper.ai/pricing)
