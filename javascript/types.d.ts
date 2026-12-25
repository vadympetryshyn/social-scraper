// Written by sdk/generate.py from the API's openapi.json. Do not edit.
export type Network = "x" | "threads" | "instagram" | "tiktok" | "facebook" | "linkedin" | "youtube" | "pinterest" | "reddit" | "bluesky" | "mastodon" | "telegram" | "discord" | "truthsocial" | "twitch" | "snapchat" | "hackernews";

export interface AccountId {
  type: "account_id";
  network: Network;
  /** The network's own stable id. As a `target` it goes as it is on Bluesky, and on X as x.com/i/user/<id>. */
  id: string;
  /** When the follow was made, on Bluesky. */
  followed_at: string | null;
  /** The follow's own record, on Bluesky: what its owner deletes to unfollow. */
  follow_id: string | null;
}

export interface AccountState {
  type: "account_state";
  network: Network;
  /** The account as it was asked for: its number on X, its did or handle on Bluesky. */
  id: string;
  /** `unavailable`: the network shows no such account and does not say why. */
  state: "live" | "protected" | "suspended" | "deactivated" | "not_found" | "unavailable";
  /** Of a live or protected account. */
  profile: Profile | null;
}

export interface Applied {
  /** Applied by the network: complete. */
  native: string[];
  /** Applied by the network in a coarser form, then cut exactly by us. */
  narrowed: string[];
  /** Applied by us to the rows read: a short page is not the end of the list. */
  ours: string[];
  /** Rows read to find this page. */
  scanned: number;
  /** A search that read the author's own posts, newest first: it has read back to this moment. Older ones come with the cursor. Null: the network searched them all itself. */
  reached: string | null;
}

export interface Author {
  id: string | null;
  handle: string | null;
  name: string | null;
  url: string | null;
  avatar_url: string | null;
  verified: boolean | null;
  /** The author's followers when it was read, where the network gives them with the post. */
  followers: number | null;
}

export interface BatchAnswer {
  data: BatchOut;
}

export interface BatchItemOut {
  /** Its place in `targets`, from 0. */
  position: number;
  target: string;
  network: Network | null;
  status: "waiting" | "running" | "ok" | "failed" | "skipped";
  /** Why it was skipped. */
  why: string | null;
  /** What the operation gives for one target. */
  data: Profile | Post[] | Post | Comment[] | null;
  /** A list goes on: ask the operation itself with this `cursor`, and the same options. */
  page: Page | null;
  meta: Meta | null;
  /** A failed target is free: send it again when `retryable`. */
  error: Error | null;
}

export interface BatchItemsAnswer {
  data: BatchItemOut[];
  page: Page;
}

export interface BatchOptions {
  /** For `list_posts`. */
  kind?: "replies" | "reposts" | "reels" | "shorts" | "streams" | "ads" | "archived_posts" | "archived_replies" | "all_posts" | null;
  /** For `list_posts` and `list_comments`. */
  sort?: "new" | "top" | "hot" | null;
  /** For `list_posts`: only what was posted from this day or moment (UTC) on. */
  since?: string | null;
  /** For lists: most items of each target, 20 when left out. Each gives one page. */
  limit?: number | null;
  /** For `get_profile` and `get_post`. */
  completeness?: "fast" | "full" | null;
}

export interface BatchOut {
  id: string;
  operation: "get_profile" | "get_post" | "list_posts" | "list_comments";
  /** `paused`: the credits ran out. It goes on by itself once there are more, and ends after a day without them. */
  state: "running" | "paused" | "ended";
  /** Why it is paused, or ended before every target was read. */
  why: string | null;
  /** The most it can cost: the sum of its targets' prices when it was sent. */
  quote: number;
  /** What the targets read so far cost. Failed, empty and skipped ones are free. */
  credits_charged: number;
  /** Held for the targets being read now. */
  credits_held: number;
  /** How many targets are in each status. */
  targets: Counts;
  webhook_url: string | null;
  /** Its event, sent once it has ended. */
  webhook: "pending" | "sent" | "failed" | null;
  /** Signs the event by the Standard Webhooks scheme. Told only in the answer to the call that sends the batch. */
  webhook_secret: string | null;
  created_at: string;
  ended_at: string | null;
  /** Its answers are kept until then, 24 hours from its end. */
  expires_at: string | null;
}

export interface BatchesAnswer {
  data: BatchOut[];
}

export interface Capabilities {
  /** Network -> operation -> what it takes there and costs. */
  data: Record<string, Record<string, Offer>>;
}

export interface Choice {
  /** For a search, its `kind`. For posts, whose: `profiles` or `communities`; or the `kind` that narrows them: `replies`, `reposts`, `reels`, `shorts`, `streams`, `ads`, `archived_posts` or `archived_replies`. For followers: the lists of ids alone, and the whole lists. */
  kind: string | null;
  sort: string[];
  /** What one call of this choice costs; of a whole list, the least. */
  credits: number;
  /** Of a whole list: what a thousand people, or posts, of it cost. Only those received are paid for. */
  credits_per_1000: number | null;
  /** For a search: the filters this kind takes here. */
  filters: Record<string, FilterOffer>;
  /** A sort given only when the call carries more: a filter to give, or `full_name`, words that are a person's first and last name. */
  needs: Record<string, string[]>;
  /** A monitor can watch the newest of these posts here: an account's or a community's, or a search's. */
  watch: boolean;
}

export interface Comment {
  /** What row this is: `post`, `profile`, `comment`, `trend` or `job`. */
  type: "comment";
  network: Network;
  id: string;
  post_id: string | null;
  /** The comment it answers; null for a comment on the post itself. */
  parent_id: string | null;
  depth: number;
  url: string | null;
  author: Author | null;
  text: string | null;
  created_at: string | null;
  media: Media[];
  metrics: Metrics;
  pinned: boolean;
  extra: Record<string, unknown>;
}

export interface Counts {
  waiting: number;
  running: number;
  ok: number;
  failed: number;
  skipped: number;
}

export interface DayOfUse {
  day: string;
  /** `monitor`: posts that monitors found. */
  operation: string;
  calls: number;
  credits: number;
  failed: number;
}

export interface Description {
  /** What the video is, what happens in it and its tone. */
  summary: string;
  scenes: Scene[];
}

export interface Error {
  /** Decide by this one: it never changes. */
  code: string;
  message: string;
  retryable: boolean;
  details: Record<string, unknown> | null;
  request_id: string | null;
}

export interface EventOut {
  id: string;
  monitor_id: string;
  monitor: string;
  type: "new_post" | "gap" | "limit" | "paused";
  created_at: string;
  post: Post | null;
  relevance: Relevance | null;
  message: string | null;
  /** Each channel with its state: pending, sent or failed. */
  sent: Record<string, string>;
}

export interface Events {
  data: EventOut[];
  page: Page;
  meta: EventsMeta;
}

export interface EventsMeta {
  /** Events on this page not shown: a post an older version kept that cannot be read now. */
  left_out: number;
}

export interface File {
  type: "image" | "video" | "audio";
  /** Our copy. Anyone who has the link can open it until `expires_at`: an hour. It may answer with a redirect: follow it. */
  url: string;
  mime: string;
  size_bytes: number;
  /** Of a video. */
  duration_s: number | null;
  expires_at: string;
}

export interface FilterOffer {
  /** The values it takes. Null: any value. */
  values: string[] | null;
  /** How it is applied: by the network, by the network coarsely then by us exactly, or by us on the rows read. */
  applied: ("native" | "narrowed" | "ours")[];
}

export interface Frame {
  at_s: number;
  /** Our copy, for whoever has the link, until `expires_at`: an hour. */
  url: string;
  expires_at: string | null;
}

export interface GetMediaAnswer {
  data: PostFiles;
  page: Page | null;
  meta: Meta;
}

export interface GetPostAnswer {
  data: Post;
  page: Page | null;
  meta: Meta;
}

export interface GetProfileAnswer {
  data: Profile;
  page: Page | null;
  meta: Meta;
}

export interface GetProfilesAnswer {
  data: AccountState[];
  page: Page | null;
  meta: Meta;
}

export interface GetRelationAnswer {
  data: Relation;
  page: Page | null;
  meta: Meta;
}

export interface GetTranscriptAnswer {
  data: Video;
  page: Page | null;
  meta: Meta;
}

export interface GetTrendingAnswer {
  data: Trend[];
  page: Page | null;
  meta: Meta;
}

export interface GetVideoAnswer {
  data: Video;
  page: Page | null;
  meta: Meta;
}

export interface Job {
  /** What row this is: `post`, `profile`, `comment`, `trend` or `job`. */
  type: "job";
  network: Network;
  id: string;
  url: string | null;
  title: string | null;
  company: Author | null;
  location: string | null;
  posted_at: string | null;
  remote: boolean | null;
  /** Seniority, as the network names it. */
  level: string | null;
  /** Full-time, part-time, contract, as the network names it. */
  employment: string | null;
  extra: Record<string, unknown>;
}

export interface JobAnswer {
  data: Profile | AccountState[] | Post[] | Post | Comment[] | Profile[] | AccountId[] | Relation | Trend[] | Job[] | Video | PostFiles;
  page: Page | null;
  meta: Meta;
}

export interface Leg {
  /** `skipped`: this search is not offered there; free. `pending`: still running: read it at /v1/jobs/{job_id}. */
  status: "ok" | "skipped" | "failed" | "pending";
  /** What this network's page cost. */
  credits: number | null;
  data: unknown[] | null;
  /** Goes on, on this network alone: GET /v1/search with network and cursor. */
  next_cursor: string | null;
  meta: Meta | null;
  /** Why it was skipped. */
  why: string | null;
  /** A failed network may answer when asked again. */
  retry: boolean | null;
  error: Error | null;
  job_id: string | null;
  /** Held for a pending network until it ends. */
  credits_held: number | null;
}

export interface Link {
  url: string;
  title: string | null;
}

export interface ListCommentsAnswer {
  data: Comment[];
  page: Page | null;
  meta: Meta;
}

export interface ListConnectionsAnswer {
  data: Profile[] | AccountId[];
  page: Page | null;
  meta: Meta;
}

export interface ListPostsAnswer {
  data: Post[];
  page: Page | null;
  meta: Meta;
}

export interface ManyAnswer {
  results: Record<string, Leg>;
  /** What the networks that answered cost. */
  credits_charged: number;
  /** Held for the pending ones; each settles by itself. */
  credits_held: number;
  /** The most it could have cost: the sum of the networks searched. Skipped, failed and empty ones are free. */
  quote: number;
  /** Sent with an Idempotency-Key: this search's own id. Each network's call has its own in `meta.request_id` or `error.request_id`. */
  request_id: string | null;
}

export interface Media {
  type: "image" | "video" | "gif" | "audio";
  /** The file at the network. Such links expire; get_media keeps a copy. */
  url: string | null;
  /** The same video in 1080p or less, when `url` is larger than that. */
  small_url: string | null;
  preview_url: string | null;
  width: number | null;
  height: number | null;
  duration_s: number | null;
  alt: string | null;
}

export interface Meta {
  /** Where the data was read. */
  source: string;
  /** When it was read at the network, not when it was served. */
  fetched_at: string;
  cached: boolean;
  complete: boolean;
  missing: Missing[];
  /** True: `completeness=full` would ask another source for what is missing. */
  can_fill: boolean;
  /** What this call cost you. */
  credits: number;
  request_id: string;
  /** A search with filters: how each was applied. Null: none was given. */
  filters: Applied | null;
  /** `approximate`: asked newest first, and the network gave a ranked sample that was put in time order. Null: the order asked for. */
  order: "approximate" | null;
  /** Rows left out of this view, such as those with no public address. */
  left_out: number | null;
}

export interface Metrics {
  likes: number | null;
  comments: number | null;
  /** Reposts, retweets or shares. */
  shares: number | null;
  quotes: number | null;
  views: number | null;
  saves: number | null;
  /** Upvotes minus downvotes, on Reddit. */
  score: number | null;
}

export interface Missing {
  /** What is unknown or not as asked, such as `bio`, `metrics.views`, `more_posts` or `sort`. */
  field: string;
  /** Why, for a program: `hidden_by_network`, `not_in_source`, `no_captions`, `could_not_hear`, `first_screen_only`, `source_stops_here`, `fewer_than_counted`, `outside_index`, `newest_not_top`, `not_by_time`, `not_by_rank`, `no_public_address`, `not_fetched`, `not_on_network`, `archive_behind`. */
  code: string;
  /** The same in words. */
  reason: string;
}

export interface MonitorAnswer {
  data: MonitorOut;
}

export interface MonitorOut {
  id: string;
  name: string;
  network: Network;
  /** The URL watched, or the words searched for. */
  watching: string;
  every_minutes: number;
  interest: string | null;
  min_score: number;
  email: boolean;
  webhook_url: string | null;
  /** Signs each POST by the Standard Webhooks scheme. */
  webhook_secret: string | null;
  state: "active" | "paused";
  paused_why: "owner" | "credits" | "gone" | "admin" | null;
  /** With `admin`: why we paused it. */
  paused_note: string | null;
  /** Why the last check failed, while it does. */
  problem: string | null;
  checked_at: string | null;
  next_check_at: string | null;
  /** About how many posts are made there in a day, each 1 credit when new. 0: fewer than one. */
  posts_a_day: number | null;
  /** What one check costs, whether it finds something new or not. A failed one is free. */
  check_credits: number;
  /** A search's filters: only posts that meet them are told and charged. */
  filters: Record<string, string | number | boolean>;
  created_at: string;
}

export interface MonitorsAnswer {
  data: MonitorOut[];
}

export interface Offer {
  available: boolean;
  /** What one call costs with the defaults; each choice says its own. */
  credits: number;
  /** The `sort`s it takes, for each `kind`. */
  choices: Choice[];
  /** It takes a `region`. */
  regions: boolean;
}

export interface Page {
  cursor: string | null;
  has_more: boolean;
}

export interface Post {
  /** What row this is: `post`, `profile`, `comment`, `trend` or `job`. */
  type: "post";
  network: Network;
  id: string;
  /** Null: the network gives it no public address. */
  url: string | null;
  /** `ad`: an advertisement from an ad library; `extra` holds started_at, active, platforms and page. */
  kind: "post" | "repost" | "reply" | "video" | "short" | "article" | "ad";
  author: Author | null;
  title: string | null;
  text: string | null;
  created_at: string | null;
  language: string | null;
  media: Media[];
  links: Link[];
  hashtags: string[];
  mentions: string[];
  metrics: Metrics;
  /** The subreddit, group or channel it was posted in. */
  community: string | null;
  pinned: boolean;
  reply_to_id: string | null;
  quoted: Post | null;
  /** The original, when this is a repost. */
  reposted: Post | null;
  extra: Record<string, unknown>;
}

export interface PostFiles {
  network: Network;
  id: string;
  url: string;
  files: File[];
}

export interface Profile {
  /** What row this is: `post`, `profile`, `comment`, `trend` or `job`. */
  type: "profile";
  network: Network;
  kind: "person" | "organization" | "community" | "channel" | "server" | "account";
  /** The network's own stable id. */
  id: string | null;
  handle: string | null;
  name: string | null;
  url: string;
  /** Empty string: the profile has none. Null: unknown. */
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  /** Followers, subscribers or members. */
  followers: number | null;
  following: number | null;
  posts: number | null;
  /** Likes received over all posts, where the network counts them. */
  likes: number | null;
  views: number | null;
  verified: boolean | null;
  private: boolean | null;
  location: string | null;
  category: string | null;
  created_at: string | null;
  links: Link[];
  /** What only this network has, such as karma or company size. */
  extra: Record<string, unknown>;
}

export interface Relation {
  type: "relation";
  network: Network;
  /** The id of `target`. */
  id: string | null;
  /** The id of `other`. */
  other_id: string | null;
  /** `target` follows `other`. */
  follows: boolean | null;
  /** `other` follows `target`. */
  followed_by: boolean | null;
}

export interface Relevance {
  score: number;
  reason: string;
}

export interface Scene {
  start_s: number;
  end_s: number | null;
  /** What is seen, any text on screen, and the sound where it changes. */
  shows: string;
}

export interface SearchAnswer {
  data: Post[] | Profile[] | Comment[] | Trend[] | Job[];
  page: Page | null;
  meta: Meta;
}

export interface Segment {
  start_s: number;
  end_s: number | null;
  text: string;
}

export interface Spent {
  /** Credits left. */
  balance: number;
  last_30_days: DayOfUse[];
}

export interface TestAnswer {
  data: Tried;
}

export interface Transcript {
  /** False: the video was listened to and no words are said in it. */
  speech: boolean;
  /** The author's captions, the network's automatic ones, or our own speech recognition. */
  source: "captions" | "automatic_captions" | "recognition" | null;
  language: string | null;
  text: string;
  segments: Segment[];
}

export interface Trend {
  /** What row this is: `post`, `profile`, `comment`, `trend` or `job`. */
  type: "trend";
  network: Network;
  name: string;
  url: string | null;
  description: string | null;
  posts: number | null;
  rank: number | null;
  post: Post | null;
}

export interface Tried {
  /** Your address answered with a 2xx. */
  delivered: boolean;
  /** The status it answered with, if it answered. */
  status: number | null;
  error: string | null;
}

export interface Usage {
  data: Spent;
}

export interface Video {
  network: Network;
  id: string;
  url: string;
  title: string | null;
  author: Author | null;
  duration_s: number | null;
  width: number | null;
  height: number | null;
  transcript: Transcript | null;
  frames: Frame[];
  /** What a model saw and heard watching the whole video, when asked for with `describe`. */
  description: Description | null;
}

/** Every operation of the API. */
export interface Calls {
  /** One search on several networks at once, each answered, priced and paged on its own. 20 seconds at most: a network not done by then is `pending`. */
  searchMany(question: {
    /** Words, an "exact phrase", -word or a #hashtag. On X, Reddit, Bluesky and YouTube the network's own operators pass through, such as `from:name` on X or `subreddit:name` on Reddit. */
    query: string;
    /** What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles` (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new. */
    kind?: "posts" | "profiles" | "communities" | "hashtags" | "comments" | "jobs" | "ads" | "archived_posts";
    /** `top` the network's own ranking, `new` newest first, `popular` most viewed or liked where the network sorts so. */
    sort?: "top" | "new" | "popular";
    /** Only what was made from this day or moment (UTC) on, such as 2026-03-01. */
    since?: string | null | Date;
    /** Only what was made before this day or moment (UTC). */
    until?: string | null | Date;
    /** Two-letter language code, such as en. */
    language?: string | null;
    /** Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** Posts with at least this many likes. */
    min_likes?: number | null;
    /** Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached` in the answer says how far back, the cursor goes on. */
    author?: string | null;
    /** Only inside this subreddit, channel or group: its name or URL. */
    community?: string | null;
    /** Leave replies out. */
    no_replies?: boolean;
    /** Two-letter country code, where the network applies it itself. */
    region?: string | null;
    /** A city or country, for LinkedIn jobs. */
    location?: string | null;
    /** The networks to search, such as x,bluesky. Left out: those where a search is cheap, about 35 credits for all of them. */
    networks?: Network[] | null | string[];
    /** Most items from each network. */
    limit?: number;
    /** Refused, free, when its quote is more than this. */
    max_credits?: number;
  }): Promise<ManyAnswer>;
  /** A person, company, channel or community: name, bio, avatar, counts, links. */
  getProfile(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing. */
    completeness?: "fast" | "full";
  }): Promise<GetProfileAnswer>;
  /** Up to 100 accounts of one network in one call: whether each is live, protected, suspended or gone, and its profile. One the network said nothing about is left out of the answer. Only on X, Bluesky. */
  getProfiles(question: {
    /** Up to 100 accounts of one network, separated by commas. On X each by its number, `44196397` or x.com/i/user/44196397; on Bluesky by did or handle. */
    targets: string[];
    network: Network;
    /** `activity`, on Bluesky: also when each last posted, answered or reposted, as the profile's `extra.last_active_at`; null there: it never has. */
    kind?: "activity" | null;
  }): Promise<GetProfilesAnswer>;
  /** A profile's or community's posts with text, media and metrics. What a person answered others is not among them: ask for it with `kind=replies`, where the network shows it. */
  listPosts(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** Left out: its posts. `replies`: what a person answered others, on X, Threads, Bluesky and Reddit. `reposts`: the videos of others a TikTok account passed on. `reels`: only an Instagram account's reels, each with its plays. `shorts`, `streams`: only a YouTube channel's Shorts, or its live streams, past and now. `ads`: the ads a Facebook page runs or ran, from the Ad Library. `archived_posts`, `archived_replies`: what a person on Reddit posted, or commented, as an outside archive kept it when it was written: also what was removed or deleted later, or hidden from their page. A community's too. `all_posts`: every post an Instagram account shows signed-out readers, in one answer, paid by the post received. */
    kind?: "replies" | "reposts" | "reels" | "shorts" | "streams" | "ads" | "archived_posts" | "archived_replies" | "all_posts" | null;
    /** `top` is for YouTube and Reddit communities, `hot` for Reddit communities. */
    sort?: "new" | "top" | "hot";
    /** Only what was posted from this day or moment (UTC) on, such as 2026-03-01. Goes with sort=new. */
    since?: string | null | Date;
    /** Most items to return: 20 when left out and 100 at most. A page may hold fewer. With kind=all_posts: the most posts to pay for, 25 to 1000, 1000 when left out. */
    limit?: number | null;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<ListPostsAnswer>;
  /** One post or video in full. */
  getPost(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing. */
    completeness?: "fast" | "full";
  }): Promise<GetPostAnswer>;
  /** Comments on a post, each with the comment it answers. A link to one Reddit comment gives it with the answers to it. */
  listComments(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** The id of a comment: list the answers to it instead. For YouTube, TikTok, X and Pinterest, whose lists give only how many there are. */
    parent?: string | null;
    /** `new` is not offered on TikTok, Threads, Pinterest, Twitch. */
    sort?: "top" | "new";
    /** Most items to return. A page may hold fewer. */
    limit?: number;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<ListCommentsAnswer>;
  /** Who follows a profile, or whom it follows. Only on X, Threads, Instagram, TikTok, Bluesky, Mastodon. */
  listConnections(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** `follower_ids` and `following_ids`: the accounts' ids alone, thousands a page, on X; on Bluesky `following_ids`, each with the time and the record of the follow. `all_followers` and `all_following`: the whole list in one answer, on Instagram and Threads, paid by the person received. Threads gives its lists only so, and slowly: the answer may take an hour. */
    kind?: "followers" | "following" | "follower_ids" | "following_ids" | "all_followers" | "all_following";
    /** Only the people of the list whose handle or name matches. Only on Instagram, which searches the followers of an account of up to about 10,000 and refuses a larger one free of charge; the people an account follows are always searched. A search may give only its first 5 matches. */
    query?: string | null;
    /** Most items to return: 20 when left out and 200 at most, or up to 5000 ids. A page may hold fewer. Of a whole list: the most people to pay for, 25 to 10000, 1000 when left out. */
    limit?: number | null;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<ListConnectionsAnswer>;
  /** Whether one account follows another, and whether it is followed back. Only on X, Bluesky. */
  getRelation(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** The second account: a URL, or a @handle on the same network. On X an account's number goes as x.com/i/user/<number>. */
    other: string;
  }): Promise<GetRelationAnswer>;
  /** Posts, profiles, communities, hashtags, comments, jobs or ads that match words, narrowed by date, language, media, likes, author or community where the network can. */
  search(question: {
    /** Words, an "exact phrase", -word or a #hashtag. On X, Reddit, Bluesky and YouTube the network's own operators pass through, such as `from:name` on X or `subreddit:name` on Reddit. */
    query: string;
    /** What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles` (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new. */
    kind?: "posts" | "profiles" | "communities" | "hashtags" | "comments" | "jobs" | "ads" | "archived_posts";
    /** `top` the network's own ranking, `new` newest first, `popular` most viewed or liked where the network sorts so. */
    sort?: "top" | "new" | "popular";
    /** Only what was made from this day or moment (UTC) on, such as 2026-03-01. */
    since?: string | null | Date;
    /** Only what was made before this day or moment (UTC). */
    until?: string | null | Date;
    /** Two-letter language code, such as en. */
    language?: string | null;
    /** Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** Posts with at least this many likes. */
    min_likes?: number | null;
    /** Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached` in the answer says how far back, the cursor goes on. */
    author?: string | null;
    /** Only inside this subreddit, channel or group: its name or URL. */
    community?: string | null;
    /** Leave replies out. */
    no_replies?: boolean;
    /** Two-letter country code, where the network applies it itself. */
    region?: string | null;
    /** A city or country, for LinkedIn jobs. */
    location?: string | null;
    network: Network;
    /** Most items to return. A page may hold fewer. */
    limit?: number;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<SearchAnswer>;
  /** What a network shows as trending now. */
  getTrending(question: {
    network: Network;
    /** Two-letter country code, where offered. */
    region?: string | null;
    /** Most items to return. A page may hold fewer. */
    limit?: number;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<GetTrendingAnswer>;
  /** The words said in a post's video, with times: its captions, or else its speech recognised. */
  getTranscript(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** When a video has no captions, recognise its speech: 10 credits a started minute. */
    listen?: boolean;
  }): Promise<GetTranscriptAnswer>;
  /** A post's video to be understood: its captions and still frames, as many as you ask for; with `describe`, a model watches it whole and tells it. The file itself comes with `get_media`. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour, unless `describe` is on, whose price takes that in. */
  getVideo(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** A still every so many seconds, 1 at the densest. Left out: about one in 5 seconds, 6 to 12 in all. Up to 60 stills a call, each past 12 adds 1 credit. */
    every_s?: number | null;
    /** Stills only from this second on. */
    from_s?: number | null;
    /** Stills only up to this second. */
    to_s?: number | null;
    /** Exactly so many stills, spread evenly, in place of `every_s`. 0: none. */
    frames?: number | null;
    /** Have a model watch the whole video with its sound and tell it: a summary and, scene by scene, what is seen, the text on screen and the sound; its speech written down too when it has no captions. 25 credits a started minute, videos up to 60 minutes. */
    describe?: boolean;
  }): Promise<GetVideoAnswer>;
  /** Copies of a post's images and videos, by links that work for an hour, until `expires_at`; then ask again. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour. So does each started 15 MB of Truth Social images after the first. */
  getMedia(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
  }): Promise<GetMediaAnswer>;
  /** Each network's operations: whether they work now, their price, and each `kind` and `sort` with its price and filters, as the sources in use take them. No key needed; free. */
  getCapabilities(): Promise<Capabilities>;
  /** The answer of a call that answered 202, as that call would have given it; 202 again while it runs. Free; kept a day. */
  getJob(question: {
    job_id: string;
  }): Promise<JobAnswer>;
  /** Credits left, and each day's calls, credits and failures of the last 30 days by operation. Free. */
  getUsage(): Promise<Usage>;
  /** One operation over up to 100 targets, read a few at a time while you do something else. Each target costs what its own call costs, and the whole no more than the quote in the answer. Refused, free, when the quote is over `max_credits` or your balance. */
  createBatch(question: {
    /** What to do with each target. */
    operation: "get_profile" | "get_post" | "list_posts" | "list_comments";
    /** URLs, or @handles together with `network`. */
    targets: string[];
    /** Needed only when a target is not a URL. */
    network?: Network | null;
    /** The operation's own options, the same for every target. */
    options?: BatchOptions;
    /** Refused, free, when its quote is more than this. The error says the quote. */
    max_credits?: number;
    /** An https address that gets one signed POST when the batch has ended. */
    webhook_url?: string | null;
  }): Promise<BatchAnswer>;
  /** Those that run and those that ended in the last 24 hours, newest first. Free. */
  listBatches(): Promise<BatchesAnswer>;
  /** How far it is and what it cost. Free. */
  getBatch(question: {
    batch_id: string;
  }): Promise<BatchAnswer>;
  /** Its targets in the order they were sent, each with its own answer or error; those read already are there while the rest run. Free. */
  listBatchItems(question: {
    batch_id: string;
    /** Most targets to return. */
    limit?: number;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<BatchItemsAnswer>;
  /** What waits is not read and costs nothing; what was read stays, and what is being read ends. */
  stopBatch(question: {
    batch_id: string;
  }): Promise<BatchAnswer>;
  /** List monitors */
  listMonitors(): Promise<MonitorsAnswer>;
  /** Watch a profile, a community or a search */
  createMonitor(question?: {
    /** A profile, channel or community: its URL, or a handle with `network`. */
    target?: string | null;
    /** Instead of `target`: words to watch in a network's search. */
    query?: string | null;
    network?: Network | null;
    name?: string | null;
    /** Minutes between checks: 1440 is daily, 60 hourly. */
    every_minutes?: number;
    /** What matters to you, in your words. Each new post is then scored 0-100 with a reason. */
    interest?: string | null;
    /** Send only posts scored at least this, 60 at first when there is an `interest`. The rest stay in the feed. */
    min_score?: number | null;
    /** Send new posts to the account's email. On, unless there is a `webhook_url`. */
    email?: boolean | null;
    /** An https address that gets a signed POST for each event. */
    webhook_url?: string | null;
    /** With `query`: only posts in this language. */
    language?: string | null;
    /** With `query`: only posts with this. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** With `query`: only posts with at least this many likes when found. */
    min_likes?: number | null;
    /** With `query`: only posts by this account. */
    author?: string | null;
    /** With `query`: only inside this subreddit, channel or group. */
    community?: string | null;
    /** With `query`: leave replies out. */
    no_replies?: boolean;
  }): Promise<MonitorAnswer>;
  /** Get a monitor */
  getMonitor(question: {
    monitor_id: string;
  }): Promise<MonitorAnswer>;
  /** Change, pause or resume a monitor */
  updateMonitor(question: {
    monitor_id: string;
    name?: string | null;
    /** Minutes between checks: 1440 is daily, 60 hourly. */
    every_minutes?: number | null;
    /** What matters to you, in your words. Each new post is then scored 0-100 with a reason. */
    interest?: string | null;
    /** Send only posts scored at least this, 60 at first when there is an `interest`. The rest stay in the feed. */
    min_score?: number | null;
    email?: boolean | null;
    /** An https address that gets a signed POST for each event. */
    webhook_url?: string | null;
    paused?: boolean | null;
  }): Promise<MonitorAnswer>;
  /** Delete a monitor and its feed */
  deleteMonitor(question: {
    monitor_id: string;
  }): Promise<null>;
  /** Send a sample to the webhook */
  testMonitor(question: {
    monitor_id: string;
  }): Promise<TestAnswer>;
  /** What monitors found, newest first */
  listEvents(question?: {
    monitor_id?: string | null;
    min_score?: number;
    limit?: number;
    cursor?: string | null;
  }): Promise<Events>;
}
