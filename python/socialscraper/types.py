"""Written by sdk/generate.py from the API's openapi.json. Do not edit."""
from __future__ import annotations

from typing import Any, Literal, TypedDict

__all__ = [
    "Network", "AccountId", "AccountState", "Applied", "Author", "BatchAnswer", "BatchItemOut", "BatchItemsAnswer", "BatchOptions",
    "BatchOut", "BatchesAnswer", "Capabilities", "Choice", "Comment", "Counts", "DayOfUse", "Description", "Error", "EventOut",
    "Events", "EventsMeta", "File", "FilterOffer", "Frame", "GetMediaAnswer", "GetPostAnswer", "GetProfileAnswer", "GetProfilesAnswer",
    "GetRelationAnswer", "GetTranscriptAnswer", "GetTrendingAnswer", "GetVideoAnswer", "Job", "JobAnswer", "Leg", "Link",
    "ListCommentsAnswer", "ListConnectionsAnswer", "ListPostsAnswer", "ManyAnswer", "Media", "Meta", "Metrics", "Missing",
    "MonitorAnswer", "MonitorOut", "MonitorsAnswer", "Offer", "Page", "Post", "PostFiles", "Profile", "Relation", "Relevance", "Scene",
    "SearchAnswer", "Segment", "Spent", "TestAnswer", "Transcript", "Trend", "Tried", "Usage", "Video",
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
    data: Profile | list[Post] | Post | list[Comment] | None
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
    kind: Literal["replies", "reposts", "reels", "shorts", "streams", "ads", "archived_posts", "archived_replies", "all_posts"] | None
    #: For `list_posts` and `list_comments`.
    sort: Literal["new", "top", "hot"] | None
    #: For `list_posts`: only what was posted from this day or moment (UTC) on.
    since: str | None
    #: For lists: most items of each target, 20 when left out. Each gives one page.
    limit: int | None
    #: For `get_profile` and `get_post`.
    completeness: Literal["fast", "full"] | None


class BatchOut(TypedDict):
    id: str
    operation: Literal["get_profile", "get_post", "list_posts", "list_comments"]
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


class Capabilities(TypedDict):
    #: Network -> operation -> what it takes there and costs.
    data: dict[str, dict[str, Offer]]


class Choice(TypedDict):
    #: For a search, its `kind`. For posts, whose: `profiles` or `communities`; or the `kind` that narrows them: `replies`, `reposts`,
    #: `reels`, `shorts`, `streams`, `ads`, `archived_posts` or `archived_replies`. For followers: the lists of ids alone, and the whole
    #: lists.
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
    #: `monitor`: posts that monitors found.
    operation: str
    calls: int
    credits: int
    failed: int


class Description(TypedDict):
    #: What the video is, what happens in it and its tone.
    summary: str
    scenes: list[Scene]


class Error(TypedDict):
    #: Decide by this one: it never changes.
    code: str
    message: str
    retryable: bool
    details: dict[str, Any] | None
    request_id: str | None


class EventOut(TypedDict):
    id: str
    monitor_id: str
    monitor: str
    type: Literal["new_post", "gap", "limit", "paused"]
    created_at: str
    post: Post | None
    relevance: Relevance | None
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
    data: Profile | list[AccountState] | list[Post] | Post | list[Comment] | list[Profile] | list[AccountId] | Relation | list[Trend] | list[Job] | Video | PostFiles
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
    #: `approximate`: asked newest first, and the network gave a ranked sample that was put in time order. Null: the order asked for.
    order: Literal["approximate"] | None
    #: Rows left out of this view, such as those with no public address.
    left_out: int | None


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
    #: `source_stops_here`, `fewer_than_counted`, `outside_index`, `newest_not_top`, `not_by_time`, `not_by_rank`, `no_public_address`,
    #: `not_fetched`, `not_on_network`, `archive_behind`.
    code: str
    #: The same in words.
    reason: str


class MonitorAnswer(TypedDict):
    data: MonitorOut


class MonitorOut(TypedDict):
    id: str
    name: str
    network: Network
    #: The URL watched, or the words searched for.
    watching: str
    every_minutes: int
    interest: str | None
    min_score: int
    email: bool
    webhook_url: str | None
    #: Signs each POST by the Standard Webhooks scheme.
    webhook_secret: str | None
    state: Literal["active", "paused"]
    paused_why: Literal["owner", "credits", "gone", "admin"] | None
    #: With `admin`: why we paused it.
    paused_note: str | None
    #: Why the last check failed, while it does.
    problem: str | None
    checked_at: str | None
    next_check_at: str | None
    #: About how many posts are made there in a day, each 1 credit when new. 0: fewer than one.
    posts_a_day: int | None
    #: What one check costs, whether it finds something new or not. A failed one is free.
    check_credits: int
    #: A search's filters: only posts that meet them are told and charged.
    filters: dict[str, str | int | bool]
    created_at: str


class MonitorsAnswer(TypedDict):
    data: list[MonitorOut]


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
    extra: dict[str, Any]


class PostFiles(TypedDict):
    network: Network
    id: str
    url: str
    files: list[File]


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


class Relevance(TypedDict):
    score: int
    reason: str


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
    data: Tried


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
    name: str
    url: str | None
    description: str | None
    posts: int | None
    rank: int | None
    post: Post | None


class Tried(TypedDict):
    #: Your address answered with a 2xx.
    delivered: bool
    #: The status it answered with, if it answered.
    status: int | None
    error: str | None


class Usage(TypedDict):
    data: Spent


class Video(TypedDict):
    network: Network
    id: str
    url: str
    title: str | None
    author: Author | None
    duration_s: float | None
    width: int | None
    height: int | None
    transcript: Transcript | None
    frames: list[Frame]
    #: What a model saw and heard watching the whole video, when asked for with `describe`.
    description: Description | None
