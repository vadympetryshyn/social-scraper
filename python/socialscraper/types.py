"""Written by sdk/generate.py from the API's openapi.json. Do not edit."""
from __future__ import annotations

from typing import Any, Literal, TypedDict

__all__ = [
    "Network", "AccountId", "AccountState", "AiLabel", "AlertAnswer", "AlertOut", "AlertsAnswer", "Applied", "Author", "BatchAnswer",
    "BatchItemOut", "BatchItemsAnswer", "BatchOptions", "BatchOut", "BatchesAnswer", "Capabilities", "Changed", "Choice", "Comment",
    "Counts", "DayOfUse", "Description", "Error", "EventOut", "Events", "EventsMeta", "File", "FilterOffer", "Frame", "GetMediaAnswer",
    "GetPostAnswer", "GetProductAnswer", "GetProfileAnswer", "GetProfilesAnswer", "GetRelationAnswer", "GetTranscriptAnswer",
    "GetTrendingAnswer", "GetVideoAnswer", "Interest", "Job", "JobAnswer", "Leg", "Link", "ListCommentsAnswer", "ListConnectionsAnswer",
    "ListPostsAnswer", "ManyAnswer", "Media", "Meta", "Metrics", "Missing", "Named", "Number", "Offer", "Page", "PlaceOut", "Point",
    "Post", "PostFiles", "Preview", "PreviewAnswer", "Previewed", "Problem", "Product", "Profile", "Quote", "Reach", "Relation",
    "Sample", "Scene", "SearchAnswer", "Segment", "Spent", "TestAnswer", "TopUpLink", "TopUpLinkAnswer", "Transcript", "Trend", "Tried",
    "Usage", "Variant", "Video",
]

Network = Literal[
    "x", "threads", "instagram", "tiktok", "facebook", "linkedin", "youtube", "pinterest", "reddit", "bluesky", "mastodon", "telegram",
    "discord", "truthsocial", "twitch", "snapchat", "hackernews",
]


class AccountId(TypedDict):
    type: Literal["account_id"]
    network: Network
    #: The network's own stable id. As a `target` it goes as it is on Bluesky, and on X as x.com/i/user/<id>.
    id: str
    #: When the follow was made, on Bluesky.
    followed_at: str | None
    #: The follow's own record, on Bluesky: what its owner deletes to unfollow.
    follow_id: str | None


class AccountState(TypedDict):
    type: Literal["account_state"]
    network: Network
    #: The account as it was asked for: its number on X, its did or handle on Bluesky.
    id: str
    #: `unavailable`: the network shows no such account and does not say why.
    state: Literal["live", "protected", "suspended", "deactivated", "not_found", "unavailable"]
    #: Of a live or protected account.
    profile: Profile | None


class AiLabel(TypedDict):
    #: Who put it there: `creator`, the author's own disclosure; `network`, the network, from what it found in the file or detected
    #: itself. Null: the network shows the label but does not say who put it (Instagram, Threads, YouTube, X).
    by: Literal["creator", "network"] | None
    #: The network's own name or code of it, as it gives it: TikTok `aigcLabelType:1` ("Creator labeled as AI-generated"),
    #: `aigcLabelType:2` and `moderationAigcLabelType:1` ("Contains AI-generated media"); Instagram and Threads the label's words ("AI
    #: content"); YouTube "Made with AI"; X `has_ai_generated_media`; Facebook `was_self_disclosed_as_ai_generated` or
    #: `was_detected_as_ai_generated`.
    kind: str


class AlertAnswer(TypedDict):
    data: AlertOut


class AlertOut(TypedDict):
    id: str
    name: str
    watch: Literal["posts", "replies", "comments", "ads", "followers", "following", "profile", "numbers", "accounts", "jobs", "trends", "problems"]
    region: str | None
    places: list[PlaceOut]
    condition: str | None
    #: The language AI writes in for this monitor: its reasons, the themes of trends in a subject, a report of problems.
    condition_language: str | None
    breakout: float | None
    reach: Reach | None
    look: bool
    write: str | None
    transcript: bool
    every_minutes: int
    hour: int
    timezone: str
    email: bool
    telegram: bool
    slack_url: str | None
    discord_url: str | None
    webhook_url: str | None
    #: Signs each POST by the Standard Webhooks scheme.
    webhook_secret: str | None
    state: Literal["active", "paused"]
    #: `done`: every number it waited for has come. Give it a new `reach` to start it again.
    paused_why: Literal["owner", "credits", "gone", "admin", "done"] | None
    #: With `admin`: why we paused it.
    paused_note: str | None
    checked_at: str | None
    next_check_at: str | None
    #: What one check of all its places costs, whether it finds something new or not. A failed one is free.
    check_credits: int
    #: A search's filters: only posts that meet them are told and charged.
    filters: dict[str, str | int | bool]
    #: Handles whose posts never come.
    mute: list[str]
    created_at: str


class AlertsAnswer(TypedDict):
    data: list[AlertOut]


class Applied(TypedDict):
    #: Applied by the network: complete.
    native: list[str]
    #: Applied by the network in a coarser form, then cut exactly by us.
    narrowed: list[str]
    #: Applied by us to the rows read: a short page is not the end of the list.
    ours: list[str]
    #: Rows read to find this page.
    scanned: int
    #: A search that read the author's own posts, newest first: it has read back to this moment. Older ones come with the cursor. Null:
    #: the network searched them all itself.
    reached: str | None


class Author(TypedDict):
    id: str | None
    handle: str | None
    name: str | None
    url: str | None
    avatar_url: str | None
    verified: bool | None
    #: The author's followers when it was read, where the network gives them with the post.
    followers: int | None


class BatchAnswer(TypedDict):
    data: BatchOut


class BatchItemOut(TypedDict):
    #: Its place in `targets`, from 0.
    position: int
    target: str
    network: Network | None
    status: Literal["waiting", "running", "ok", "failed", "skipped"]
    #: Why it was skipped.
    why: str | None
    #: What the operation gives for one target.
    data: Profile | list[Post] | Post | list[Comment] | Video | None
    #: A list goes on: ask the operation itself with this `cursor`, and the same options.
    page: Page | None
    meta: Meta | None
    #: A failed target is free: send it again when `retryable`.
    error: Error | None


class BatchItemsAnswer(TypedDict):
    data: list[BatchItemOut]
    page: Page


class BatchOptions(TypedDict, total=False):
    #: For `list_posts`.
    kind: Literal["replies", "reposts", "reels", "videos", "shorts", "streams", "ads", "archived_posts", "archived_replies", "all_posts", "community_posts", "media", "highlights", "stories", "tagged"] | None
    #: For `list_posts` and `list_comments`; `popular` and `longest_running` for a Facebook page's ads.
    sort: Literal["new", "top", "hot", "popular", "longest_running"] | None
    #: For `list_posts`: only what was posted from this day or moment (UTC) on.
    since: str | None
    #: For lists: most items of each target, 20 when left out. Each gives one page.
    limit: int | None
    #: For `get_profile` and `get_post`.
    completeness: Literal["fast", "full"] | None


class BatchOut(TypedDict):
    id: str
    operation: Literal["get_profile", "get_post", "list_posts", "list_comments", "get_transcript"]
    #: `paused`: the credits ran out. It goes on by itself once there are more, and ends after a day without them.
    state: Literal["running", "paused", "ended"]
    #: Why it is paused, or ended before every target was read.
    why: str | None
    #: The most it can cost: the sum of its targets' prices when it was sent.
    quote: int
    #: What the targets read so far cost. Failed, empty and skipped ones are free.
    credits_charged: int
    #: Held for the targets being read now.
    credits_held: int
    #: How many targets are in each status.
    targets: Counts
    webhook_url: str | None
    #: Its event, sent once it has ended.
    webhook: Literal["pending", "sent", "failed"] | None
    #: Signs the event by the Standard Webhooks scheme. Told only in the answer to the call that sends the batch.
    webhook_secret: str | None
    created_at: str
    ended_at: str | None
    #: Its answers are kept until then, 24 hours from its end.
    expires_at: str | None


class BatchesAnswer(TypedDict):
    data: list[BatchOut]
    page: Page


class Capabilities(TypedDict):
    #: Network -> operation -> what it takes there and costs.
    data: dict[str, dict[str, Offer]]


class Changed(TypedDict):
    what: Literal["name", "bio", "links", "verified", "live"]
    was: str | bool | list[str]
    now: str | bool | list[str]


class Choice(TypedDict):
    #: For a search, its `kind`. For posts, whose: `profiles` or `communities`; or the `kind` that narrows them: `replies`, `reposts`,
    #: `reels`, `videos`, `shorts`, `streams`, `community_posts`, `ads`, `archived_posts` or `archived_replies`. For followers: the
    #: lists of ids alone, and the whole lists. For trends: the network's lists.
    kind: str | None
    sort: list[str]
    #: What one call of this choice costs; of a whole list, the least.
    credits: int
    #: Of a whole list: what a thousand people, or posts, of it cost. Only those received are paid for.
    credits_per_1000: int | None
    #: For a search: the filters this kind takes here.
    filters: dict[str, FilterOffer]
    #: A sort given only when the call carries more: a filter to give, or `full_name`, words that are a person's first and last name.
    needs: dict[str, list[str]]
    #: A monitor can watch the newest of these posts here: an account's or a community's, or a search's.
    watch: bool


class Comment(TypedDict):
    #: What row this is: `post`, `profile`, `comment`, `trend` or `job`.
    type: Literal["comment"]
    network: Network
    id: str
    post_id: str | None
    #: The comment it answers; null for a comment on the post itself.
    parent_id: str | None
    depth: int
    url: str | None
    author: Author | None
    text: str | None
    created_at: str | None
    media: list[Media]
    metrics: Metrics
    pinned: bool
    extra: dict[str, Any]


class Counts(TypedDict):
    waiting: int
    running: int
    ok: int
    failed: int
    skipped: int


class DayOfUse(TypedDict):
    day: str
    #: `alert_post`: posts that monitors found, `alert_ai`: posts AI read for them, `alert_check`: checks of their places.
    operation: str
    calls: int
    credits: int
    failed: int


class Description(TypedDict):
    #: What the video is, what happens in it and its tone.
    summary: str
    scenes: list[Scene]
    #: The user's ask of the video, as it was sent in `question`.
    question: str | None
    #: The model's answer to `question`, from the whole video seen and heard.
    answer: str | None


class Error(TypedDict):
    #: Decide by this one: it never changes.
    code: str
    message: str
    retryable: bool
    details: dict[str, Any] | None
    request_id: str | None


class EventOut(TypedDict):
    #: Whether it meets what the monitor asks for. Null: nothing was asked, or AI could not answer.
    matched: bool | None
    #: Why, in one sentence.
    reason: str | None
    #: What AI wrote, as `write` asked.
    note: str | None
    #: How many times the account's usual views or likes it got.
    times_usual: float | None
    id: str
    alert_id: str
    alert: str
    #: What was found; `number`: it was reached; `profile`: it changed. `gap`, `limit` and `paused` are notices, free of charge.
    type: Literal["post", "comment", "account", "job", "trend", "problem", "number", "profile", "gap", "limit", "paused"]
    created_at: str
    post: Post | None
    #: The comment, account, job, trend or problem found.
    item: Any | None
    number: Number | None
    #: What of a profile changed.
    changes: list[Changed]
    #: The account or post a number or a change is of.
    url: str | None
    transcript: str | None
    message: str | None
    #: Each channel with its state: pending, sent or failed.
    sent: dict[str, str]


class Events(TypedDict):
    data: list[EventOut]
    page: Page
    meta: EventsMeta


class EventsMeta(TypedDict):
    #: Events on this page not shown: a post an older version kept that cannot be read now.
    left_out: int


class File(TypedDict):
    type: Literal["image", "video", "audio"]
    #: Our copy. Anyone who has the link can open it until `expires_at`: an hour. It may answer with a redirect: follow it.
    url: str
    mime: str
    size_bytes: int
    #: Of a video.
    duration_s: float | None
    expires_at: str


class FilterOffer(TypedDict):
    #: The values it takes. Null: any value.
    values: list[str] | None
    #: How it is applied: by the network, by the network coarsely then by us exactly, or by us on the rows read.
    applied: list[Literal["native", "narrowed", "ours"]]


class Frame(TypedDict):
    at_s: float
    #: Our copy, for whoever has the link, until `expires_at`: an hour.
    url: str
    expires_at: str | None


class GetMediaAnswer(TypedDict):
    data: PostFiles
    page: Page | None
    meta: Meta


class GetPostAnswer(TypedDict):
    data: Post
    page: Page | None
    meta: Meta


class GetProductAnswer(TypedDict):
    data: Product
    page: Page | None
    meta: Meta


class GetProfileAnswer(TypedDict):
    data: Profile
    page: Page | None
    meta: Meta


class GetProfilesAnswer(TypedDict):
    data: list[AccountState]
    page: Page | None
    meta: Meta


class GetRelationAnswer(TypedDict):
    data: Relation
    page: Page | None
    meta: Meta


class GetTranscriptAnswer(TypedDict):
    data: Video
    page: Page | None
    meta: Meta


class GetTrendingAnswer(TypedDict):
    data: list[Trend]
    page: Page | None
    meta: Meta


class GetVideoAnswer(TypedDict):
    data: Video
    page: Page | None
    meta: Meta


class Interest(TypedDict):
    #: The month, such as 2026-03.
    month: str
    #: 0 to 100: the mean of its weeks, where 100 is the busiest week of the busiest search in the same answer, so its rows compare with
    #: each other.
    interest: int


class Job(TypedDict):
    #: What row this is: `post`, `profile`, `comment`, `trend` or `job`.
    type: Literal["job"]
    network: Network
    id: str
    url: str | None
    title: str | None
    company: Author | None
    location: str | None
    posted_at: str | None
    remote: bool | None
    #: Seniority, as the network names it.
    level: str | None
    #: Full-time, part-time, contract, as the network names it.
    employment: str | None
    extra: dict[str, Any]


class JobAnswer(TypedDict):
    data: Profile | list[AccountState] | list[Post] | Post | Product | list[Comment] | list[Profile] | list[AccountId] | Relation | list[Trend] | list[Job] | Video | PostFiles
    page: Page | None
    meta: Meta


class Leg(TypedDict):
    #: `skipped`: this search is not offered there; free. `pending`: still running: read it at /v1/jobs/{job_id}.
    status: Literal["ok", "skipped", "failed", "pending"]
    #: What this network's page cost.
    credits: int | None
    data: list[Any] | None
    #: Goes on, on this network alone: GET /v1/search with network and cursor.
    next_cursor: str | None
    meta: Meta | None
    #: Why it was skipped.
    why: str | None
    #: A failed network may answer when asked again.
    retry: bool | None
    error: Error | None
    job_id: str | None
    #: Held for a pending network until it ends.
    credits_held: int | None


class Link(TypedDict):
    url: str
    title: str | None


class ListCommentsAnswer(TypedDict):
    data: list[Comment]
    page: Page | None
    meta: Meta


class ListConnectionsAnswer(TypedDict):
    data: list[Profile] | list[AccountId]
    page: Page | None
    meta: Meta


class ListPostsAnswer(TypedDict):
    data: list[Post]
    page: Page | None
    meta: Meta


class ManyAnswer(TypedDict):
    results: dict[str, Leg]
    #: What the networks that answered cost.
    credits_charged: int
    #: Held for the pending ones; each settles by itself.
    credits_held: int
    #: The most it could have cost: the sum of the networks searched. Skipped, failed and empty ones are free.
    quote: int
    #: Sent with an Idempotency-Key: this search's own id. Each network's call has its own in `meta.request_id` or `error.request_id`.
    request_id: str | None


class Media(TypedDict):
    type: Literal["image", "video", "gif", "audio"]
    #: The file at the network. Such links expire; get_media keeps a copy.
    url: str | None
    #: The same video in 1080p or less, when `url` is larger than that.
    small_url: str | None
    preview_url: str | None
    width: int | None
    height: int | None
    duration_s: float | None
    alt: str | None


class Meta(TypedDict):
    #: Where the data was read.
    source: str
    #: When it was read at the network, not when it was served.
    fetched_at: str
    cached: bool
    complete: bool
    missing: list[Missing]
    #: True: `completeness=full` would ask another source for what is missing.
    can_fill: bool
    #: What this call cost you.
    credits: int
    request_id: str
    #: A search with filters: how each was applied. Null: none was given.
    filters: Applied | None
    #: `approximate`: asked newest first, and the network gave a ranked sample that was put in time order. `among_read`: ads sorted
    #: longest_running, Snapchat's sorted popular (by times seen), or posts sorted popular where the network has no such order (its top
    #: ones, most viewed or liked first), ordered among the pages read, not the whole network. Null: the order asked for.
    order: Literal["approximate", "among_read"] | None
    #: Of a call with `total` or `until`: how many pages it read, each paid as one.
    pages: int | None
    #: Of a call for posts with `total` or `until`: it has read back to this moment.
    reached: str | None
    #: Rows left out of this view, such as those with no public address.
    left_out: int | None
    #: Of trends in a subject: the posts its themes were found among.
    sample: Sample | None


class Metrics(TypedDict):
    likes: int | None
    comments: int | None
    #: Reposts, retweets or shares.
    shares: int | None
    quotes: int | None
    views: int | None
    saves: int | None
    #: Upvotes minus downvotes, on Reddit.
    score: int | None


class Missing(TypedDict):
    #: What is unknown or not as asked, such as `bio`, `metrics.views`, `more_posts` or `sort`.
    field: str
    #: Why, for a program: `hidden_by_network`, `not_in_source`, `no_captions`, `could_not_hear`, `first_screen_only`,
    #: `source_stops_here`, `fewer_than_counted`, `outside_index`, `newest_not_top`, `not_by_time`, `not_by_rank`, `near_words`,
    #: `no_public_address`, `not_fetched`, `not_on_network`, `archive_behind`, `past_limit`, `unseen_words`, `one_page`,
    #: `since_not_reached`, `network_caps_search`, `country_instead`; and why a call with `total` stopped short: `past_max_credits`,
    #: `past_time`, `page_failed`, `past_cost`, `insufficient_credits`, `key_cap_reached`.
    code: str
    #: The same in words.
    reason: str


class Named(TypedDict):
    name: str
    url: str | None


class Number(TypedDict):
    metric: str
    #: What it came to.
    goal: int
    #: What it is now.
    value: int
    was: int | None


class Offer(TypedDict):
    available: bool
    #: What one call costs with the defaults; each choice says its own.
    credits: int
    #: The `sort`s it takes, for each `kind`.
    choices: list[Choice]
    #: It takes a `region`.
    regions: bool


class Page(TypedDict):
    cursor: str | None
    has_more: bool


class PlaceOut(TypedDict):
    network: Network
    kind: Literal["account", "post", "search", "trends"]
    #: The URL watched, or the words searched for.
    watching: str
    checked_at: str | None
    #: Why its last check failed, while it does.
    problem: str | None
    #: What the checks cannot see there: a network may show only a part of a post's comments.
    note: str | None
    #: About how many posts are made there in a day. 0: fewer than one.
    posts_a_day: int | None
    #: With watch=numbers: what it was when last read.
    number: int | None
    #: The number it waited for has come: this place is read no more.
    reached: bool


class Point(TypedDict):
    #: The day, such as 2026-12-30.
    date: str
    #: 0 to 100, where 100 is its busiest day of the window.
    value: float


class Post(TypedDict):
    #: What row this is: `post`, `profile`, `comment`, `trend` or `job`.
    type: Literal["post"]
    network: Network
    id: str
    #: Null: the network gives it no public address.
    url: str | None
    #: `ad`: an advertisement from an ad library; `extra` holds started_at, active, platforms and page.
    kind: Literal["post", "repost", "reply", "video", "short", "article", "ad"]
    author: Author | None
    title: str | None
    text: str | None
    created_at: str | None
    language: str | None
    media: list[Media]
    links: list[Link]
    hashtags: list[str]
    mentions: list[str]
    metrics: Metrics
    #: The subreddit, group or channel it was posted in.
    community: str | None
    pinned: bool
    reply_to_id: str | None
    quoted: Post | None
    #: The original, when this is a repost.
    reposted: Post | None
    #: The "made with AI" label the network itself shows on the post, where it shows one. Given on TikTok, Instagram, Threads, X and
    #: Facebook, and on YouTube for one video asked by get_post; not by every reader of them, so a list or a search may lack it. Null:
    #: no label, or none this reader sees. Null never means the post was not made with AI: most AI-made posts carry no label.
    ai_label: AiLabel | None
    extra: dict[str, Any]


class PostFiles(TypedDict):
    network: Network
    id: str
    #: None where the network gives the post no public address, such as a pin found by a Pinterest search.
    url: str | None
    files: list[File]


class Preview(TypedDict):
    posts: list[Previewed]
    #: How many posts, comments, accounts and so on were looked at.
    read: int
    #: What this look cost.
    credits: int
    places: list[PlaceOut]
    check_credits: int


class PreviewAnswer(TypedDict):
    data: Preview


class Previewed(TypedDict):
    #: Whether it meets what the monitor asks for. Null: nothing was asked, or AI could not answer.
    matched: bool | None
    #: Why, in one sentence.
    reason: str | None
    #: What AI wrote, as `write` asked.
    note: str | None
    #: How many times the account's usual views or likes it got.
    times_usual: float | None
    post: Post | None
    #: What it is when it is no post: a comment, a profile, a trend, a job or a problem.
    item: Any | None


class Problem(TypedDict):
    type: Literal["problem"]
    name: str
    #: Who has it, what goes wrong and what it costs them.
    summary: str
    #: How many different people's posts tell of it, or the answers under them.
    people: int
    #: In how many posts it stands.
    posts: int
    #: Comments under those posts in all.
    comments: int
    #: In how many of this monitor's reports it stood, this one counted: 1 is new.
    reports: int
    #: What they do about it today, and where that falls short.
    now: str | None
    networks: list[Network]
    #: Their own words, up to three.
    quotes: list[Quote]
    #: Where they say a sum: what they paid, lost or would pay.
    money: list[Quote]
    #: How many posts the report was made of.
    read: int


class Product(TypedDict):
    #: What row this is: `product`.
    type: Literal["product"]
    network: Network
    id: str
    url: str
    #: The storefront it was read in, two letters, such as GB: prices and stock are that one's.
    country: str | None
    title: str | None
    brand: str | None
    description: str | None
    #: Of every price, such as GBP.
    currency: str | None
    #: The lowest price of its variants now.
    price: float | None
    #: The highest, where its variants differ.
    max_price: float | None
    #: The lowest before a discount, where there is one.
    original_price: float | None
    #: How many were sold, as the storefront counts them.
    sold: int | None
    #: Of 5.
    rating: float | None
    reviews: int | None
    in_stock: bool | None
    #: Of all its variants together.
    stock: int | None
    images: list[Media]
    #: Its categories, broadest first.
    category: list[str]
    #: What the shop says of it by name, such as {"Material": "Plastic"}.
    specs: dict[str, str]
    variants: list[Variant]
    #: The shop that sells it: `followers` are the shop's.
    seller: Author | None
    #: What one storefront gives beside: the shop's rating, products and sales, shipping, the discount.
    extra: dict[str, Any]


class Profile(TypedDict):
    #: What row this is: `post`, `profile`, `comment`, `trend` or `job`.
    type: Literal["profile"]
    network: Network
    kind: Literal["person", "organization", "community", "channel", "server", "account"]
    #: The network's own stable id.
    id: str | None
    handle: str | None
    name: str | None
    url: str
    #: Empty string: the profile has none. Null: unknown.
    bio: str | None
    avatar_url: str | None
    banner_url: str | None
    #: Followers, subscribers or members.
    followers: int | None
    following: int | None
    posts: int | None
    #: Likes received over all posts, where the network counts them.
    likes: int | None
    views: int | None
    verified: bool | None
    private: bool | None
    location: str | None
    category: str | None
    created_at: str | None
    links: list[Link]
    #: What only this network has, such as karma or company size.
    extra: dict[str, Any]


class Quote(TypedDict):
    text: str
    #: The post or the comment it stands in.
    url: str | None
    network: Network
    author_id: str | None
    #: Who wrote it.
    handle: str | None


class Reach(TypedDict):
    #: Of an account: followers, following, posts, total_views, total_likes. Of a post: views, likes, comments, shares.
    metric: Literal["followers", "following", "posts", "total_views", "total_likes", "views", "likes", "comments", "shares"]
    value: int
    #: `down`: tell when it falls below.
    direction: Literal["up", "down"]
    #: Tell at each further `value` too: every 1,000 followers. Else once, and the monitor is done.
    every: bool


class Relation(TypedDict):
    type: Literal["relation"]
    network: Network
    #: The id of `target`.
    id: str | None
    #: The id of `other`.
    other_id: str | None
    #: `target` follows `other`.
    follows: bool | None
    #: `other` follows `target`.
    followed_by: bool | None


class Sample(TypedDict):
    #: The posts read were posted from then on.
    since: str
    #: Posts the network gave for the words.
    read: int
    #: Of them, those of the window, over the network's floor of views and of the country asked: what the themes count.
    kept: int


class Scene(TypedDict):
    start_s: float
    end_s: float | None
    #: What is seen, any text on screen, and the sound where it changes.
    shows: str


class SearchAnswer(TypedDict):
    data: list[Post] | list[Profile] | list[Comment] | list[Trend] | list[Job]
    page: Page | None
    meta: Meta


class Segment(TypedDict):
    start_s: float
    end_s: float | None
    text: str


class Spent(TypedDict):
    #: Credits left.
    balance: int
    last_30_days: list[DayOfUse]


class TestAnswer(TypedDict):
    #: One for each of the monitor's channels.
    data: list[Tried]


class TopUpLink(TypedDict):
    #: Stripe's payment page. Give it to who pays: they need no account here, and type their own email for the invoice.
    url: str
    #: What it asks for, before any tax. A first top-up's discount, where the account has one, is taken off.
    amount_usd: float
    #: What comes to this account once it is paid.
    credits: int
    expires_at: str
    #: True: an earlier link of this account at a discount was closed for this one.
    replaced: bool


class TopUpLinkAnswer(TypedDict):
    data: TopUpLink


class Transcript(TypedDict):
    #: False: the video was listened to and no words are said in it.
    speech: bool
    #: The author's captions, the network's automatic ones, or our own speech recognition.
    source: Literal["captions", "automatic_captions", "recognition"] | None
    language: str | None
    text: str
    segments: list[Segment]


class Trend(TypedDict):
    #: What row this is: `post`, `profile`, `comment`, `trend` or `job`.
    type: Literal["trend"]
    network: Network
    #: What it is: `topic` (a network's topic, or a theme grouped from posts on a subject), `hashtag`, `sound`, `search` (a phrase
    #: people search), `post` (one post, where the list is of posts) or `stream`.
    kind: Literal["topic", "hashtag", "sound", "search", "post", "stream"] | None
    name: str
    url: str | None
    description: str | None
    #: A theme's one line of what people post in it, written by a model from its posts.
    summary: str | None
    #: How many posts carry it: the network's count, or for a theme, of the posts read in the window.
    posts: int | None
    #: How many times its posts were seen in all, where the network counts it (TikTok's hashtags), or for a theme, the views of its
    #: posts read.
    views: int | None
    #: For a theme on a network that counts no views, the likes of its posts read; points on Reddit and Hacker News.
    likes: int | None
    #: Its change over the window in percent, where the network measures it.
    growth: float | None
    #: Where it stands, only where the network measures it.
    stage: Literal["rising", "peak", "steady", "falling"] | None
    #: The network's categories it ranks in: TikTok Creative Center's industries.
    industry: list[str]
    #: Its popularity day by day over the window, oldest first, where the network gives it.
    curve: list[Point]
    #: Views an hour since posting, where the network counts views: the median of a theme's posts read, or of the one post.
    speed: float | None
    #: When its newest post read was posted.
    latest_at: str | None
    #: A theme's leading hashtag among its posts.
    hashtag: Named | None
    #: A sound two or more of a theme's posts use.
    sound: Named | None
    #: Accounts the network names as its top creators.
    creators: list[Author]
    rank: int | None
    post: Post | None
    #: Up to three posts that carry it, the fastest first.
    examples: list[Post]
    #: A search's interest month by month over two years, oldest first, where the network gives it: Pinterest's searches found with
    #: kind=hashtags.
    history: list[Interest]


class Tried(TypedDict):
    channel: Literal["email", "telegram", "slack", "discord", "webhook"]
    #: It was taken there.
    delivered: bool
    #: The status it answered with, if it answered.
    status: int | None
    error: str | None


class Usage(TypedDict):
    data: Spent


class Variant(TypedDict):
    id: str | None
    #: What sets it apart, such as {"Color": "Black", "Size": "M"}.
    options: dict[str, str]
    price: float | None
    #: Before a discount, where there is one.
    original_price: float | None
    stock: int | None
    image_url: str | None


class Video(TypedDict):
    network: Network
    id: str
    #: None where the network gives the post no public address, such as a pin found by a Pinterest search.
    url: str | None
    title: str | None
    author: Author | None
    duration_s: float | None
    width: int | None
    height: int | None
    transcript: Transcript | None
    frames: list[Frame]
    #: What a model saw and heard watching the whole video, when asked for with `describe`.
    description: Description | None
