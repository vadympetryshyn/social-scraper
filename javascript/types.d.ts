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

export interface AiLabel {
  /** Who put it there: `creator`, the author's own disclosure; `network`, the network, from what it found in the file or detected itself. Null: the network shows the label but does not say who put it (Instagram, Threads, YouTube, X). */
  by: "creator" | "network" | null;
  /** The network's own name or code of it, as it gives it: TikTok `aigcLabelType:1` ("Creator labeled as AI-generated"), `aigcLabelType:2` and `moderationAigcLabelType:1` ("Contains AI-generated media"); Instagram and Threads the label's words ("AI content"); YouTube "Made with AI"; X `has_ai_generated_media`; Facebook `was_self_disclosed_as_ai_generated` or `was_detected_as_ai_generated`. */
  kind: string;
}

export interface AlertAnswer {
  data: AlertOut;
}

export interface AlertOut {
  id: string;
  name: string;
  watch: "posts" | "replies" | "comments" | "ads" | "followers" | "following" | "profile" | "numbers" | "accounts" | "jobs" | "trends" | "problems";
  region: string | null;
  places: PlaceOut[];
  condition: string | null;
  /** The language AI writes in for this monitor: its reasons, the themes of trends in a subject, a report of problems. */
  condition_language: string | null;
  breakout: number | null;
  reach: Reach | null;
  look: boolean;
  write: string | null;
  transcript: boolean;
  every_minutes: number;
  hour: number;
  timezone: string;
  email: boolean;
  telegram: boolean;
  slack_url: string | null;
  discord_url: string | null;
  webhook_url: string | null;
  /** Signs each POST by the Standard Webhooks scheme. */
  webhook_secret: string | null;
  state: "active" | "paused";
  /** `done`: every number it waited for has come. Give it a new `reach` to start it again. */
  paused_why: "owner" | "credits" | "gone" | "admin" | "done" | null;
  /** With `admin`: why we paused it. */
  paused_note: string | null;
  checked_at: string | null;
  next_check_at: string | null;
  /** What one check of all its places costs, whether it finds something new or not. A failed one is free. */
  check_credits: number;
  /** A search's filters: only posts that meet them are told and charged. */
  filters: Record<string, string | number | boolean>;
  /** Handles whose posts never come. */
  mute: string[];
  created_at: string;
}

export interface AlertsAnswer {
  data: AlertOut[];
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
  data: Profile | Post[] | Post | Comment[] | Video | null;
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
  kind?: "replies" | "reposts" | "reels" | "videos" | "shorts" | "streams" | "ads" | "archived_posts" | "archived_replies" | "all_posts" | "community_posts" | "media" | "highlights" | "stories" | "tagged" | null;
  /** For `list_posts` and `list_comments`; `popular` and `longest_running` for a Facebook page's ads. */
  sort?: "new" | "top" | "hot" | "popular" | "longest_running" | null;
  /** For `list_posts`: only what was posted from this day or moment (UTC) on. */
  since?: string | null;
  /** For lists: most items of each target, 20 when left out. Each gives one page. */
  limit?: number | null;
  /** For `get_profile` and `get_post`. */
  completeness?: "fast" | "full" | null;
}

export interface BatchOut {
  id: string;
  operation: "get_profile" | "get_post" | "list_posts" | "list_comments" | "get_transcript";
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
  page: Page;
}

export interface Capabilities {
  /** Network -> operation -> what it takes there and costs. */
  data: Record<string, Record<string, Offer>>;
}

export interface Changed {
  what: "name" | "bio" | "links" | "verified" | "live";
  was: string | boolean | string[];
  now: string | boolean | string[];
}

export interface Choice {
  /** For a search, its `kind`. For posts, whose: `profiles` or `communities`; or the `kind` that narrows them: `replies`, `reposts`, `reels`, `videos`, `shorts`, `streams`, `community_posts`, `ads`, `archived_posts` or `archived_replies`. For followers: the lists of ids alone, and the whole lists. For trends: the network's lists. */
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
  /** `alert_post`: posts that monitors found, `alert_ai`: posts AI read for them, `alert_check`: checks of their places. */
  operation: string;
  calls: number;
  credits: number;
  failed: number;
}

export interface Description {
  /** What the video is, what happens in it and its tone. */
  summary: string;
  scenes: Scene[];
  /** The user's ask of the video, as it was sent in `question`. */
  question: string | null;
  /** The model's answer to `question`, from the whole video seen and heard. */
  answer: string | null;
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
  /** Whether it meets what the monitor asks for. Null: nothing was asked, or AI could not answer. */
  matched: boolean | null;
  /** Why, in one sentence. */
  reason: string | null;
  /** What AI wrote, as `write` asked. */
  note: string | null;
  /** How many times the account's usual views or likes it got. */
  times_usual: number | null;
  id: string;
  alert_id: string;
  alert: string;
  /** What was found; `number`: it was reached; `profile`: it changed. `gap`, `limit` and `paused` are notices, free of charge. */
  type: "post" | "comment" | "account" | "job" | "trend" | "problem" | "number" | "profile" | "gap" | "limit" | "paused";
  created_at: string;
  post: Post | null;
  /** The comment, account, job, trend or problem found. */
  item: unknown | null;
  number: Number | null;
  /** What of a profile changed. */
  changes: Changed[];
  /** The account or post a number or a change is of. */
  url: string | null;
  transcript: string | null;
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

export interface GetProductAnswer {
  data: Product;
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

export interface Interest {
  /** The month, such as 2026-03. */
  month: string;
  /** 0 to 100: the mean of its weeks, where 100 is the busiest week of the busiest search in the same answer, so its rows compare with each other. */
  interest: number;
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
  data: Profile | AccountState[] | Post[] | Post | Product | Comment[] | Profile[] | AccountId[] | Relation | Trend[] | Job[] | Video | PostFiles;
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
  /** `approximate`: asked newest first, and the network gave a ranked sample that was put in time order. `among_read`: ads sorted longest_running, Snapchat's sorted popular (by times seen), or posts sorted popular where the network has no such order (its top ones, most viewed or liked first), ordered among the pages read, not the whole network. Null: the order asked for. */
  order: "approximate" | "among_read" | null;
  /** Of a call with `total` or `until`: how many pages it read, each paid as one. */
  pages: number | null;
  /** Of a call for posts with `total` or `until`: it has read back to this moment. */
  reached: string | null;
  /** Rows left out of this view, such as those with no public address. */
  left_out: number | null;
  /** Of trends in a subject: the posts its themes were found among. */
  sample: Sample | null;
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
  /** Why, for a program: `hidden_by_network`, `not_in_source`, `no_captions`, `could_not_hear`, `first_screen_only`, `source_stops_here`, `fewer_than_counted`, `outside_index`, `newest_not_top`, `not_by_time`, `not_by_rank`, `near_words`, `no_public_address`, `not_fetched`, `not_on_network`, `archive_behind`, `past_limit`, `unseen_words`, `one_page`, `since_not_reached`, `network_caps_search`, `country_instead`; and why a call with `total` stopped short: `past_max_credits`, `past_time`, `page_failed`, `past_cost`, `insufficient_credits`, `key_cap_reached`. */
  code: string;
  /** The same in words. */
  reason: string;
}

export interface Named {
  name: string;
  url: string | null;
}

export interface Number {
  metric: string;
  /** What it came to. */
  goal: number;
  /** What it is now. */
  value: number;
  was: number | null;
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

export interface PlaceOut {
  network: Network;
  kind: "account" | "post" | "search" | "trends";
  /** The URL watched, or the words searched for. */
  watching: string;
  checked_at: string | null;
  /** Why its last check failed, while it does. */
  problem: string | null;
  /** What the checks cannot see there: a network may show only a part of a post's comments. */
  note: string | null;
  /** About how many posts are made there in a day. 0: fewer than one. */
  posts_a_day: number | null;
  /** With watch=numbers: what it was when last read. */
  number: number | null;
  /** The number it waited for has come: this place is read no more. */
  reached: boolean;
}

export interface Point {
  /** The day, such as 2026-12-30. */
  date: string;
  /** 0 to 100, where 100 is its busiest day of the window. */
  value: number;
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
  /** The "made with AI" label the network itself shows on the post, where it shows one. Given on TikTok, Instagram, Threads, X and Facebook, and on YouTube for one video asked by get_post; not by every reader of them, so a list or a search may lack it. Null: no label, or none this reader sees. Null never means the post was not made with AI: most AI-made posts carry no label. */
  ai_label: AiLabel | null;
  extra: Record<string, unknown>;
}

export interface PostFiles {
  network: Network;
  id: string;
  /** None where the network gives the post no public address, such as a pin found by a Pinterest search. */
  url: string | null;
  files: File[];
}

export interface Preview {
  posts: Previewed[];
  /** How many posts, comments, accounts and so on were looked at. */
  read: number;
  /** What this look cost. */
  credits: number;
  places: PlaceOut[];
  check_credits: number;
}

export interface PreviewAnswer {
  data: Preview;
}

export interface Previewed {
  /** Whether it meets what the monitor asks for. Null: nothing was asked, or AI could not answer. */
  matched: boolean | null;
  /** Why, in one sentence. */
  reason: string | null;
  /** What AI wrote, as `write` asked. */
  note: string | null;
  /** How many times the account's usual views or likes it got. */
  times_usual: number | null;
  post: Post | null;
  /** What it is when it is no post: a comment, a profile, a trend, a job or a problem. */
  item: unknown | null;
}

export interface Problem {
  type: "problem";
  name: string;
  /** Who has it, what goes wrong and what it costs them. */
  summary: string;
  /** How many different people's posts tell of it, or the answers under them. */
  people: number;
  /** In how many posts it stands. */
  posts: number;
  /** Comments under those posts in all. */
  comments: number;
  /** In how many of this monitor's reports it stood, this one counted: 1 is new. */
  reports: number;
  /** What they do about it today, and where that falls short. */
  now: string | null;
  networks: Network[];
  /** Their own words, up to three. */
  quotes: Quote[];
  /** Where they say a sum: what they paid, lost or would pay. */
  money: Quote[];
  /** How many posts the report was made of. */
  read: number;
}

export interface Product {
  /** What row this is: `product`. */
  type: "product";
  network: Network;
  id: string;
  url: string;
  /** The storefront it was read in, two letters, such as GB: prices and stock are that one's. */
  country: string | null;
  title: string | null;
  brand: string | null;
  description: string | null;
  /** Of every price, such as GBP. */
  currency: string | null;
  /** The lowest price of its variants now. */
  price: number | null;
  /** The highest, where its variants differ. */
  max_price: number | null;
  /** The lowest before a discount, where there is one. */
  original_price: number | null;
  /** How many were sold, as the storefront counts them. */
  sold: number | null;
  /** Of 5. */
  rating: number | null;
  reviews: number | null;
  in_stock: boolean | null;
  /** Of all its variants together. */
  stock: number | null;
  images: Media[];
  /** Its categories, broadest first. */
  category: string[];
  /** What the shop says of it by name, such as {"Material": "Plastic"}. */
  specs: Record<string, string>;
  variants: Variant[];
  /** The shop that sells it: `followers` are the shop's. */
  seller: Author | null;
  /** What one storefront gives beside: the shop's rating, products and sales, shipping, the discount. */
  extra: Record<string, unknown>;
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

export interface Quote {
  text: string;
  /** The post or the comment it stands in. */
  url: string | null;
  network: Network;
  author_id: string | null;
  /** Who wrote it. */
  handle: string | null;
}

export interface Reach {
  /** Of an account: followers, following, posts, total_views, total_likes. Of a post: views, likes, comments, shares. */
  metric: "followers" | "following" | "posts" | "total_views" | "total_likes" | "views" | "likes" | "comments" | "shares";
  value: number;
  /** `down`: tell when it falls below. */
  direction?: "up" | "down";
  /** Tell at each further `value` too: every 1,000 followers. Else once, and the monitor is done. */
  every?: boolean;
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

export interface Sample {
  /** The posts read were posted from then on. */
  since: string;
  /** Posts the network gave for the words. */
  read: number;
  /** Of them, those of the window, over the network's floor of views and of the country asked: what the themes count. */
  kept: number;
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
  /** One for each of the monitor's channels. */
  data: Tried[];
}

export interface TopUpLink {
  /** Stripe's payment page. Give it to who pays: they need no account here, and type their own email for the invoice. */
  url: string;
  /** What it asks for, before any tax. A first top-up's discount, where the account has one, is taken off. */
  amount_usd: number;
  /** What comes to this account once it is paid. */
  credits: number;
  expires_at: string;
  /** True: an earlier link of this account at a discount was closed for this one. */
  replaced: boolean;
}

export interface TopUpLinkAnswer {
  data: TopUpLink;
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
  /** What it is: `topic` (a network's topic, or a theme grouped from posts on a subject), `hashtag`, `sound`, `search` (a phrase people search), `post` (one post, where the list is of posts) or `stream`. */
  kind: "topic" | "hashtag" | "sound" | "search" | "post" | "stream" | null;
  name: string;
  url: string | null;
  description: string | null;
  /** A theme's one line of what people post in it, written by a model from its posts. */
  summary: string | null;
  /** How many posts carry it: the network's count, or for a theme, of the posts read in the window. */
  posts: number | null;
  /** How many times its posts were seen in all, where the network counts it (TikTok's hashtags), or for a theme, the views of its posts read. */
  views: number | null;
  /** For a theme on a network that counts no views, the likes of its posts read; points on Reddit and Hacker News. */
  likes: number | null;
  /** Its change over the window in percent, where the network measures it. */
  growth: number | null;
  /** Where it stands, only where the network measures it. */
  stage: "rising" | "peak" | "steady" | "falling" | null;
  /** The network's categories it ranks in: TikTok Creative Center's industries. */
  industry: string[];
  /** Its popularity day by day over the window, oldest first, where the network gives it. */
  curve: Point[];
  /** Views an hour since posting, where the network counts views: the median of a theme's posts read, or of the one post. */
  speed: number | null;
  /** When its newest post read was posted. */
  latest_at: string | null;
  /** A theme's leading hashtag among its posts. */
  hashtag: Named | null;
  /** A sound two or more of a theme's posts use. */
  sound: Named | null;
  /** Accounts the network names as its top creators. */
  creators: Author[];
  rank: number | null;
  post: Post | null;
  /** Up to three posts that carry it, the fastest first. */
  examples: Post[];
  /** A search's interest month by month over two years, oldest first, where the network gives it: Pinterest's searches found with kind=hashtags. */
  history: Interest[];
}

export interface Tried {
  channel: "email" | "telegram" | "slack" | "discord" | "webhook";
  /** It was taken there. */
  delivered: boolean;
  /** The status it answered with, if it answered. */
  status: number | null;
  error: string | null;
}

export interface Usage {
  data: Spent;
}

export interface Variant {
  id: string | null;
  /** What sets it apart, such as {"Color": "Black", "Size": "M"}. */
  options: Record<string, string>;
  price: number | null;
  /** Before a discount, where there is one. */
  original_price: number | null;
  stock: number | null;
  image_url: string | null;
}

export interface Video {
  network: Network;
  id: string;
  /** None where the network gives the post no public address, such as a pin found by a Pinterest search. */
  url: string | null;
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
    /** Words, an "exact phrase", -word or a #hashtag; OR between them finds posts with any of them ("open weights" OR n8n). Threads, Instagram, TikTok and Pinterest also list posts that hold only some of the words: put each in quotes, as in "refund" "scam", for only those that hold them all. On X, Reddit, Bluesky and YouTube the network's own operators pass through, such as `from:name` on X (`quoted_tweet_id:<post id>`: the posts that quote it) or `subreddit:name` on Reddit. */
    query: string;
    /** What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles` (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new. `hashtags` on Pinterest: the searches its box offers for the words, each with how much it was searched month by month over two years. */
    kind?: "posts" | "profiles" | "communities" | "hashtags" | "comments" | "jobs" | "ads" | "archived_posts";
    /** `top` the network's own ranking, `new` newest first, `popular` most viewed or liked first: the network's own order where it has one, else its top ones read, put in that order (`meta.order`: among_read). `longest_running` (ads, where the library dates them) the ads that ran longest first, among the first pages read. */
    sort?: "top" | "new" | "popular" | "longest_running";
    /** Only what was made from this day or moment (UTC) on, such as 2026-03-01. */
    since?: string | null | Date;
    /** Only what was made before this day or moment (UTC). */
    until?: string | null | Date;
    /** Two-letter language code, such as en. */
    language?: string | null;
    /** Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube, or on Twitch the streams on now. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** Posts with at least this many views. One whose views the network does not show is left out. */
    min_views?: number | null;
    /** Posts with at least this many likes. */
    min_likes?: number | null;
    /** Posts with at least this many comments. */
    min_comments?: number | null;
    /** With `profiles` or `communities`: only those with at least this many followers, subscribers or members. */
    min_followers?: number | null;
    /** With `profiles` or `communities`: only those with at most this many, such as 50000 for small channels. */
    max_followers?: number | null;
    /** Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached` in the answer says how far back, the cursor goes on. With `jobs` on LinkedIn: one company's open jobs. */
    author?: string | null;
    /** Only inside this subreddit, channel or group: its name or URL. */
    community?: string | null;
    /** Leave replies out. */
    no_replies?: boolean;
    /** Two-letter country code, where the network applies it itself. */
    region?: string | null;
    /** A city or country, for LinkedIn jobs and people. */
    location?: string | null;
    /** With `profiles` on LinkedIn: only people who work there now, by the company's name as LinkedIn writes it, such as Starcom Poland. With words such as CEO or managing director, its head. */
    company?: string | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
    /** The networks to search, such as x,bluesky. Left out: those where a search is cheap, about 35 credits for all of them. */
    networks?: Network[] | null | string[];
    /** Most items from each network. */
    limit?: number;
    /** Refused, free, when its quote is more than this. */
    max_credits?: number;
  }): Promise<ManyAnswer>;
  /** A person, company, channel or community: name, bio, avatar, counts, links. A TikTok sound's link (tiktok.com/music/…) gives the sound: its author and how many videos use it. */
  getProfile(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing. */
    completeness?: "fast" | "full";
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<GetProfileAnswer>;
  /** Up to 100 accounts of one network in one call: whether each is live, protected, suspended or gone, and its profile. One the network said nothing about is left out of the answer. Only on X, Bluesky, Mastodon, Twitch. */
  getProfiles(question: {
    /** Up to 100 accounts of one network, separated by commas. On X each by its number, `44196397` or x.com/i/user/44196397; on Bluesky by did or handle; on Mastodon as name@server; on Twitch by login. */
    targets: string[];
    network: Network;
    /** `activity`, on Bluesky: also when each last posted, answered or reposted, as the profile's `extra.last_active_at`; null there: it never has. */
    kind?: "activity" | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<GetProfilesAnswer>;
  /** A profile's or community's posts with text, media and metrics. What a person answered others is not among them: ask for it with `kind=replies`, where the network shows it. A TikTok sound's link (tiktok.com/music/…) lists the videos made with it. */
  listPosts(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** Left out: its posts. `replies`: what a person answered others, on X, Threads, Bluesky, Reddit, Mastodon, Hacker News and Truth Social. `reposts`: the videos of others a TikTok account passed on; on Threads and Bluesky, the posts of others an account reposted, each with the original. `reels`: only an Instagram account's reels, each with its plays. `videos`, `shorts`, `streams`: only a YouTube channel's full videos, its Shorts, or its live streams, past and now; on Twitch a channel's highlights and uploads, its clips, or its past broadcasts, sort=top the most watched first; `videos` too: a Truth Social or Bluesky account's posts with a video. `community_posts`: a YouTube channel's posts of its Posts tab: text, images, polls, a shared video. `media`, `highlights`: an X account's Media tab (its posts with images or videos) and its Highlights tab; on Instagram `highlights` is every story an account keeps in its highlights, `stories` its stories of the last 24 hours, `tagged` the posts others tagged it in. `ads`: the ads a Facebook page runs or ran, from the Ad Library; for its new ones, those started since a day, give `since`. `archived_posts`, `archived_replies`: what a person on Reddit posted, or commented, as an outside archive kept it when it was written: also what was removed or deleted later, or hidden from their page. A community's too. `all_posts`: an Instagram or LinkedIn account's posts in one answer, far past the first ones LinkedIn shows, paid by the post received. */
    kind?: "replies" | "reposts" | "reels" | "videos" | "shorts" | "streams" | "ads" | "archived_posts" | "archived_replies" | "all_posts" | "community_posts" | "media" | "highlights" | "stories" | "tagged" | null;
    /** `top` is for YouTube channels, Twitch, X communities, Reddit communities (the most upvoted of all time, or of the days since `since`) and Hacker News's lists (news.ycombinator.com/ask, /show, /best…: the site's own order), `hot` for Reddit communities: what rises there now. What mattered in a Reddit community over a day or a week is sort=top with `since`: the newest have no votes yet. For a Facebook page's ads (kind=ads): `popular` the most shown first, in the library's own order by a count it does not give; `longest_running` those that ran longest first, among the first pages read in that order (`meta.order`: among_read). Neither proves what an ad earned. */
    sort?: "new" | "top" | "hot" | "popular" | "longest_running";
    /** Only what was posted from this day or moment (UTC) on, such as 2026-03-01. Goes with sort=new, and with sort=top for a Reddit community and a Twitch channel's clips (kind=shorts). */
    since?: string | null | Date;
    /** Only what was posted before this day or moment (UTC). Goes with sort=new. Newer pages are read on the way and paid, up to `max_credits`: `meta.reached` says how far back it came. */
    until?: string | null | Date;
    /** Most items to return: 20 when left out and 100 at most. A page may hold fewer. With kind=all_posts: the most posts to pay for, 25 to 1000, 1000 when left out, on LinkedIn 50. */
    limit?: number | null;
    /** So many in all, in one call: page after page is read until they are there, each page paid as one. Left out: one page, of `limit` items at most. */
    total?: number | null;
    /** With `total` or `until`: no further page is read once it would cost more than this, 50 when left out. What was read is given, with a cursor to go on. */
    max_credits?: number | null;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<ListPostsAnswer>;
  /** One post or video in full. */
  getPost(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing. */
    completeness?: "fast" | "full";
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<GetPostAnswer>;
  /** A TikTok Shop product: its name, prices of each variant, pictures, description, rating, reviews and sold count, stock, category, details and the shop that sells it, as its storefront shows them. A share link (vm.tiktok.com) leads to it too. 2 credits; 9 in Britain's storefront (GB). Only on TikTok. */
  getProduct(question: {
    /** The product's link: its share link (vm.tiktok.com/…), shop.tiktok.com/<storefront>/pdp/…, tiktok.com/view/product/…; or its id with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** The storefront, two letters, such as GB, where the link names none or only its id is given: US when left out. A link's own storefront stands. */
    region?: string | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<GetProductAnswer>;
  /** Comments on a post, each with the comment it answers. A link to one Reddit comment gives it with the answers to it. */
  listComments(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** The id of a comment: list the answers to it instead. For YouTube, TikTok, X, Pinterest, Snapchat, Instagram, Facebook, whose lists give only how many there are (X's the first ones too, Instagram's not even the number); on Bluesky, those its list leaves out, past ten levels or 200 answers. */
    parent?: string | null;
    /** Each comment followed by the answers to it (`parent_id`), in this one call: only the comments that have any are asked about, each page of answers paid as a page of comments, up to `max_credits`. On YouTube, TikTok, X, Pinterest, Snapchat, Instagram, Facebook; elsewhere the answers the network shows stand in the list itself. */
    with_answers?: boolean;
    /** `new` is not offered on TikTok, Threads, Pinterest, Twitch, Snapchat. */
    sort?: "top" | "new";
    /** Most items to return. A page may hold fewer. */
    limit?: number;
    /** So many in all, in one call: page after page is read until they are there, each page paid as one. Left out: one page, of `limit` items at most. */
    total?: number | null;
    /** With `total` or `with_answers`: nothing more is read once it would cost more than this, 50 when left out. What was read is given, and `meta.missing` says what is left. */
    max_credits?: number | null;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<ListCommentsAnswer>;
  /** Who follows a profile, or whom it follows. Only on X, Threads, Instagram, TikTok, Bluesky, Mastodon. */
  listConnections(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** `follower_ids` and `following_ids`: the accounts' ids alone, thousands a page, on X; on Bluesky `following_ids`, each with the time and the record of the follow. `all_followers` and `all_following`: the whole list in one answer, on Instagram and Threads, paid by the person received. Of a verified Instagram account with more than about 4,000 followers Instagram shows only some 50 of them, whatever the `limit`: `verified` and `followers` in its profile tell. Threads gives some twenty people a page, a whole list some 300 a minute. `likers` and `reposters`: the people who liked a post, or passed it on, with `target` the post's link: both on Bluesky and Mastodon, `likers` on Instagram (its first 100 or so), `reposters` on X (X shows its likes to no one). */
    kind?: "followers" | "following" | "follower_ids" | "following_ids" | "all_followers" | "all_following" | "likers" | "reposters";
    /** Only the people of the list whose handle or name matches. Only on Instagram, which searches the followers of an account of up to about 10,000 and refuses a larger one free of charge; the people an account follows are always searched. A search may give only its first 5 matches. */
    query?: string | null;
    /** Most items to return: 20 when left out and 200 at most, or up to 5000 ids. A page may hold fewer. Of a whole list: the most people to pay for, 25 to 10000, 1000 when left out. */
    limit?: number | null;
    /** So many in all, in one call: page after page is read until they are there, each page paid as one. Left out: one page, of `limit` items at most. */
    total?: number | null;
    /** With `total` or `until`: no further page is read once it would cost more than this, 50 when left out. What was read is given, with a cursor to go on. */
    max_credits?: number | null;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<ListConnectionsAnswer>;
  /** Whether one account follows another, and whether it is followed back. On Instagram about 2 followers in 100 come back as `false`: before you say that somebody unfollowed, ask again some minutes later with `max_age_s=0`. Only on X, Instagram, Bluesky. */
  getRelation(question: {
    /** A URL, or a @handle together with `network`. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** The second account: a URL, or a @handle on the same network. On X an account's number goes as x.com/i/user/<number>. On Instagram it must be a public account; `target` may be a private one. */
    other: string;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<GetRelationAnswer>;
  /** Posts, profiles, communities, hashtags, comments, jobs or ads that match words: what real people say, ask, recommend or complain about on any subject, trade or place, in their own words, also when the user names no network. For problems worth solving or a business idea: `kind=communities`, then `list_posts` with `sort=top` and the comments; a report of them every week is `create_alert` with `watch=problems`. Narrowed by date, language, media, views, likes, comments, followers, author or community where the network can. */
  search(question: {
    /** Words, an "exact phrase", -word or a #hashtag; OR between them finds posts with any of them ("open weights" OR n8n). Threads, Instagram, TikTok and Pinterest also list posts that hold only some of the words: put each in quotes, as in "refund" "scam", for only those that hold them all. On X, Reddit, Bluesky and YouTube the network's own operators pass through, such as `from:name` on X (`quoted_tweet_id:<post id>`: the posts that quote it) or `subreddit:name` on Reddit. */
    query: string;
    /** What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles` (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new. `hashtags` on Pinterest: the searches its box offers for the words, each with how much it was searched month by month over two years. */
    kind?: "posts" | "profiles" | "communities" | "hashtags" | "comments" | "jobs" | "ads" | "archived_posts";
    /** `top` the network's own ranking, `new` newest first, `popular` most viewed or liked first: the network's own order where it has one, else its top ones read, put in that order (`meta.order`: among_read). `longest_running` (ads, where the library dates them) the ads that ran longest first, among the first pages read. */
    sort?: "top" | "new" | "popular" | "longest_running";
    /** Only what was made from this day or moment (UTC) on, such as 2026-03-01. */
    since?: string | null | Date;
    /** Only what was made before this day or moment (UTC). */
    until?: string | null | Date;
    /** Two-letter language code, such as en. */
    language?: string | null;
    /** Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube, or on Twitch the streams on now. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** Posts with at least this many views. One whose views the network does not show is left out. */
    min_views?: number | null;
    /** Posts with at least this many likes. */
    min_likes?: number | null;
    /** Posts with at least this many comments. */
    min_comments?: number | null;
    /** With `profiles` or `communities`: only those with at least this many followers, subscribers or members. */
    min_followers?: number | null;
    /** With `profiles` or `communities`: only those with at most this many, such as 50000 for small channels. */
    max_followers?: number | null;
    /** Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached` in the answer says how far back, the cursor goes on. With `jobs` on LinkedIn: one company's open jobs. */
    author?: string | null;
    /** Only inside this subreddit, channel or group: its name or URL. */
    community?: string | null;
    /** Leave replies out. */
    no_replies?: boolean;
    /** Two-letter country code, where the network applies it itself. */
    region?: string | null;
    /** A city or country, for LinkedIn jobs and people. */
    location?: string | null;
    /** With `profiles` on LinkedIn: only people who work there now, by the company's name as LinkedIn writes it, such as Starcom Poland. With words such as CEO or managing director, its head. */
    company?: string | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
    network: Network;
    /** Most items to return. A page may hold fewer. */
    limit?: number;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<SearchAnswer>;
  /** What a network shows as trending now, in a country or, on X, a city where `region` is offered. YouTube has no trending page since 2025: its lists are music, trailers and games. Instagram's are the reels of the last week its Reels tab shows, the most liked first, one list for all countries. With `query` it is what is trending in a subject, grouped into themes. TikTok's, left out: the hashtags its Creative Center ranks in a country over the last 7 days, with their growth; `kind=videos` what its feed shows a new visitor there, `kind=top_ads` the ads it ranks best. */
  getTrending(question: {
    network: Network;
    /** Two-letter country code, where offered; on X also a city, such as London, New York or Kyiv. */
    region?: string | null;
    /** What is trending in a subject (on Bluesky, Hacker News, Instagram, LinkedIn, Reddit, Threads, TikTok, X, YouTube): its words, as people write them (AI, skincare, n8n). The network's most seen posts of the last 7 days for them, grouped into the themes people post about now, each with a summary, its posts' numbers (counted over the posts read, not the whole network), how fast they are seen, a shared hashtag or sound, and its 3 fastest posts; then sounds many of them use. With `region` (TikTok), only posts made in that country. */
    query?: string | null;
    /** Pinterest's other lists: `seasonal` what is searched about now every year, `top_month` and `top_year` the most searched of the last month or year. Left out: `growing`, what is searched ever more. TikTok's lists: left out, `hashtags`: the hashtags its Creative Center ranks in the country over the last 7 days, overall and in 15 industries, each with its posts, views, growth, stage, daily curve, industries and top creators; TikTok ranks them once a day, so the answer is of its latest ranking (`fetched_at` its time) and `max_age_s` does not apply. `videos`: the videos its feed shows a new visitor in the country now, of the last two weeks. `top_ads`: the ads its Creative Center ranks best in the country over the last 30 days, about 20 a page, each with its brand, industry, aim, budget level, likes, video and where its clicks stand among ads (`ctr_top_percent`); no word narrows them. `themes`: set by itself with `query`. */
    kind?: "growing" | "seasonal" | "top_month" | "top_year" | "hashtags" | "videos" | "top_ads" | "themes" | null;
    /** Most items to return. A page may hold fewer. */
    limit?: number;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
    /** The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always anew. 120 when left out. An answer you paid for, asked again while it holds, is free. */
    max_age_s?: number | null;
  }): Promise<GetTrendingAnswer>;
  /** The words said in a post's video, with times: its captions, or else its speech recognised. */
  getTranscript(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** When a video has no captions, recognise its speech: 10 credits a started minute. */
    listen?: boolean;
    /** Refused, free, when the answer would cost more than this: the error's `details` say the whole price (`quote`) and the video's length (`duration_s`). */
    max_credits?: number | null;
  }): Promise<GetTranscriptAnswer>;
  /** A post's video to be understood: its captions and still frames, as many as you ask for; with `describe`, a model watches it whole and tells it, and answers the user's own `question` of it. The file itself comes with `get_media`. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour: stills cut after the file take none, but the file after stills takes it again, for stills come from a lighter copy. With `describe`, its price takes the length in. */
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
    /** What the user wants of this video, in their words with what the conversation knows (what to look for, list, extract or judge): the model that watches it whole answers exactly that in `description.answer`. Implies describe, at its price; the same ask again is free while kept. Ask a new one only when the description you have does not answer it. */
    question?: string | null;
    /** When the video has no captions, recognise its speech: 10 credits a started minute, nothing when nobody speaks. `describe` writes the speech down by itself. */
    listen?: boolean;
    /** Refused, free, when the answer would cost more than this: the error's `details` say the whole price (`quote`) and the video's length (`duration_s`). */
    max_credits?: number | null;
  }): Promise<GetVideoAnswer>;
  /** Copies of a post's images and videos, by links that work for an hour, until `expires_at`; then ask again. Each started 15 MB of Truth Social images after the first adds 10 credits. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour: stills cut after the file take none, but the file after stills takes it again, for stills come from a lighter copy. */
  getMedia(question: {
    /** The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat. */
    target: string;
    /** Needed only when `target` is not a URL. */
    network?: Network | null;
    /** Refused, free, when the answer would cost more than this: the error's `details` say the whole price (`quote`) and the video's length (`duration_s`). */
    max_credits?: number | null;
  }): Promise<GetMediaAnswer>;
  /** Each network's operations: whether they work now, their price, and each `kind` and `sort` with its price and filters, as the sources in use take them. No key needed; free. */
  getCapabilities(): Promise<Capabilities>;
  /** The answer of a call that answered 202, as that call would have given it; 202 again while it runs. Free; kept a day. */
  getJob(question: {
    job_id: string;
  }): Promise<JobAnswer>;
  /** Credits left, and each day's calls, credits and failures of the last 30 days by operation. Free. */
  getUsage(): Promise<Usage>;
  /** A page to add credits on, for whoever pays: no sign-in. It charges nothing by itself. The same sum asked again gives the same page while it stands open, 23 hours. See the new balance in `get_usage`. Free. */
  createTopUpLink(question: {
    /** What the page asks for. 1,000 credits a dollar, and more from $50. */
    dollars: number;
  }): Promise<TopUpLinkAnswer>;
  /** One operation over up to 100 targets, read a few at a time while you do something else. Each target costs what its own call costs, and the whole no more than the quote in the answer. Refused, free, when the quote is over `max_credits` or your balance. */
  createBatch(question: {
    /** What to do with each target. `get_transcript` gives captions only, never recognised speech, so that the quote holds. */
    operation: "get_profile" | "get_post" | "list_posts" | "list_comments" | "get_transcript";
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
  /** Those that have not ended, then those that ended in the last 24 hours; newest first within each. Free. */
  listBatches(question?: {
    /** Most batches to return. */
    limit?: number;
    /** From the previous answer: goes on after it. */
    cursor?: string | null;
  }): Promise<BatchesAnswer>;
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
  listAlerts(): Promise<AlertsAnswer>;
  /** Watch accounts, posts, profiles, numbers, trends, or words in several networks, and be told of what matters. */
  createAlert(question?: {
    name?: string | null;
    /** What to tell of. New `posts` (accounts or words), `replies` an account writes, `comments` under a post or with your words (Reddit, Hacker News), `ads` of a page or with your words, `followers` an account gains or whom it starts `following` (X, Bluesky, Mastodon), changes of a `profile` (name, bio, links, verified mark; on Twitch, that a stream began), `numbers` that come to `reach`, new `accounts` or `jobs` (LinkedIn) found by words, new `trends` of `networks`, or with `queries` the trends in a subject: each check groups the words' newly popular posts into a few themes, told in one message. `problems`: what people complain about in `targets` (communities, such as subreddits) or under `queries`: their new posts and top answers are made into a report of up to 6 problems a product or service could solve, each with how many people told of it, quotes with links, and whether it came back. `posts` when left out. */
    watch?: "posts" | "replies" | "comments" | "ads" | "followers" | "following" | "profile" | "numbers" | "accounts" | "jobs" | "trends" | "problems" | null;
    /** With watch=trends: a country, such as PL; with `queries`, only posts made there. */
    region?: string | null;
    /** With watch=numbers: tell when the number of the account or post in `targets` comes to this. With watch=posts and `targets`: only posts that come to it, such as 100,000 views. */
    reach?: Reach | null;
    /** AI also sees the pictures and stills of the videos, for a `condition` or `write` about what is shown, such as `there is a cow in it`. 2 credits more a post AI reads; the stills of a video cost what `get_video` does, for videos of up to 3 minutes, else its cover is seen. */
    look?: boolean | null;
    /** Profiles, channels or communities: their URLs, or a name after its network, such as `x:OpenAI`. With watch=comments the links of posts, with watch=numbers either. */
    targets?: string[] | null;
    /** Words to search for, each in every one of `networks`. Of two words Reddit looks for the phrase, of three and more for posts that hold them: give short ones people write. */
    queries?: string[] | null;
    /** Where to search for `queries`, or whose trends to watch. */
    networks?: Network[] | null | string[];
    /** In your words, what must be true of a post, comment, account, ad, job, trend or change to reach you, such as `someone asks which tool to use for scheduling posts` or `they sell shoes`. AI reads each and passes on only those that meet it, with the reason. With watch=problems, free: which troubles to look for, such as `only landlords with a few flats`. */
    condition?: string | null;
    /** The language AI writes to the user in, by its English name, such as Ukrainian: a report of problems, the themes of trends, its reasons. Give the one the user speaks, also when the posts and `condition` are in another. Left out: that of `condition`, else English. */
    condition_language?: string | null;
    /** Only posts that take off: at least this many times the account's usual views, or likes where the network shows no views. 3 is a good start. For `targets`. */
    breakout?: number | null;
    /** What AI writes under each post sent, such as `a two-line summary` or `a draft of a helpful reply`. Not with watch=problems, which comes as a written report. */
    write?: string | null;
    /** Send the words said in a video with it, at the price of `get_transcript`, for posts that are sent. `write` is then written from them. A message holds how they begin, the monitor's page and your webhook all of them. One without captions is listened to when it is no longer than 3 minutes. */
    transcript?: boolean | null;
    /** Minutes between checks, from 1 on: 60 is hourly, 1440 daily, 10080 weekly, on Mondays; past a day, whole days. Each check is paid, so half as often costs half as much. What one check finds comes in one message. Left out: 60, and with watch=problems 10080. */
    every_minutes?: number;
    /** The hour a daily or weekly monitor writes at, in `timezone`. */
    hour?: number | null;
    /** Such as Europe/Warsaw. */
    timezone?: string | null;
    /** Send to the account's email. On when no other way is given. */
    email?: boolean | null;
    /** Send to the Telegram chat connected in the dashboard. */
    telegram?: boolean | null;
    /** A Slack incoming webhook: https://hooks.slack.com/services/... */
    slack_url?: string | null;
    /** A Discord channel's webhook: https://discord.com/api/webhooks/... */
    discord_url?: string | null;
    /** An https address that gets a signed POST for each event. */
    webhook_url?: string | null;
    /** With `queries`: only posts in this language, on a network whose search can tell it (not Reddit). The language AI writes in is `condition_language`. */
    language?: string | null;
    /** Only posts with this. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** With `queries`: only posts with at least this many likes when found. */
    min_likes?: number | null;
    /** With `queries` on TikTok alone: videos on the words that have come to this many views, such as 100000. It watches TikTok's most liked videos of the last 7 days and tells each once, the first check it is seen past the number; those past it when the monitor begins are not told, and a video never among the most liked is not seen. */
    min_views?: number | null;
    /** With watch=followers or following, or accounts found by `queries`: only accounts with at least this many followers. It is cut for free, before AI reads or anything is charged; an account whose network shows no count is left out. */
    min_followers?: number | null;
    /** With `queries`: only posts by this account. */
    author?: string | null;
    /** With `queries`: only inside this subreddit, channel or group. */
    community?: string | null;
    /** With `queries`: leave replies out. */
    no_replies?: boolean | null;
    /** Handles whose posts never come, on any of its networks: neither sent, read by AI nor charged. */
    mute?: string[] | null;
  }): Promise<AlertAnswer>;
  /** What stands there now as this monitor would treat it. Nothing is saved or sent. It costs one check, and 1 credit for each post AI reads, 10 at most, 3 where it sees the pictures. */
  previewAlert(question?: {
    name?: string | null;
    /** What to tell of. New `posts` (accounts or words), `replies` an account writes, `comments` under a post or with your words (Reddit, Hacker News), `ads` of a page or with your words, `followers` an account gains or whom it starts `following` (X, Bluesky, Mastodon), changes of a `profile` (name, bio, links, verified mark; on Twitch, that a stream began), `numbers` that come to `reach`, new `accounts` or `jobs` (LinkedIn) found by words, new `trends` of `networks`, or with `queries` the trends in a subject: each check groups the words' newly popular posts into a few themes, told in one message. `problems`: what people complain about in `targets` (communities, such as subreddits) or under `queries`: their new posts and top answers are made into a report of up to 6 problems a product or service could solve, each with how many people told of it, quotes with links, and whether it came back. `posts` when left out. */
    watch?: "posts" | "replies" | "comments" | "ads" | "followers" | "following" | "profile" | "numbers" | "accounts" | "jobs" | "trends" | "problems" | null;
    /** With watch=trends: a country, such as PL; with `queries`, only posts made there. */
    region?: string | null;
    /** With watch=numbers: tell when the number of the account or post in `targets` comes to this. With watch=posts and `targets`: only posts that come to it, such as 100,000 views. */
    reach?: Reach | null;
    /** AI also sees the pictures and stills of the videos, for a `condition` or `write` about what is shown, such as `there is a cow in it`. 2 credits more a post AI reads; the stills of a video cost what `get_video` does, for videos of up to 3 minutes, else its cover is seen. */
    look?: boolean | null;
    /** Profiles, channels or communities: their URLs, or a name after its network, such as `x:OpenAI`. With watch=comments the links of posts, with watch=numbers either. */
    targets?: string[] | null;
    /** Words to search for, each in every one of `networks`. Of two words Reddit looks for the phrase, of three and more for posts that hold them: give short ones people write. */
    queries?: string[] | null;
    /** Where to search for `queries`, or whose trends to watch. */
    networks?: Network[] | null | string[];
    /** In your words, what must be true of a post, comment, account, ad, job, trend or change to reach you, such as `someone asks which tool to use for scheduling posts` or `they sell shoes`. AI reads each and passes on only those that meet it, with the reason. With watch=problems, free: which troubles to look for, such as `only landlords with a few flats`. */
    condition?: string | null;
    /** The language AI writes to the user in, by its English name, such as Ukrainian: a report of problems, the themes of trends, its reasons. Give the one the user speaks, also when the posts and `condition` are in another. Left out: that of `condition`, else English. */
    condition_language?: string | null;
    /** Only posts that take off: at least this many times the account's usual views, or likes where the network shows no views. 3 is a good start. For `targets`. */
    breakout?: number | null;
    /** What AI writes under each post sent, such as `a two-line summary` or `a draft of a helpful reply`. Not with watch=problems, which comes as a written report. */
    write?: string | null;
    /** Send the words said in a video with it, at the price of `get_transcript`, for posts that are sent. `write` is then written from them. A message holds how they begin, the monitor's page and your webhook all of them. One without captions is listened to when it is no longer than 3 minutes. */
    transcript?: boolean | null;
    /** Minutes between checks, from 1 on: 60 is hourly, 1440 daily, 10080 weekly, on Mondays; past a day, whole days. Each check is paid, so half as often costs half as much. What one check finds comes in one message. Left out: 60, and with watch=problems 10080. */
    every_minutes?: number;
    /** The hour a daily or weekly monitor writes at, in `timezone`. */
    hour?: number | null;
    /** Such as Europe/Warsaw. */
    timezone?: string | null;
    /** Send to the account's email. On when no other way is given. */
    email?: boolean | null;
    /** Send to the Telegram chat connected in the dashboard. */
    telegram?: boolean | null;
    /** A Slack incoming webhook: https://hooks.slack.com/services/... */
    slack_url?: string | null;
    /** A Discord channel's webhook: https://discord.com/api/webhooks/... */
    discord_url?: string | null;
    /** An https address that gets a signed POST for each event. */
    webhook_url?: string | null;
    /** With `queries`: only posts in this language, on a network whose search can tell it (not Reddit). The language AI writes in is `condition_language`. */
    language?: string | null;
    /** Only posts with this. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** With `queries`: only posts with at least this many likes when found. */
    min_likes?: number | null;
    /** With `queries` on TikTok alone: videos on the words that have come to this many views, such as 100000. It watches TikTok's most liked videos of the last 7 days and tells each once, the first check it is seen past the number; those past it when the monitor begins are not told, and a video never among the most liked is not seen. */
    min_views?: number | null;
    /** With watch=followers or following, or accounts found by `queries`: only accounts with at least this many followers. It is cut for free, before AI reads or anything is charged; an account whose network shows no count is left out. */
    min_followers?: number | null;
    /** With `queries`: only posts by this account. */
    author?: string | null;
    /** With `queries`: only inside this subreddit, channel or group. */
    community?: string | null;
    /** With `queries`: leave replies out. */
    no_replies?: boolean | null;
    /** Handles whose posts never come, on any of its networks: neither sent, read by AI nor charged. */
    mute?: string[] | null;
  }): Promise<PreviewAnswer>;
  /** What monitors found, newest first */
  listEvents(question?: {
    alert_id?: string | null;
    /** `sent`: what was sent. `skipped`: what AI turned away, with the reason. `all`: both. */
    show?: "sent" | "skipped" | "all";
    limit?: number;
    cursor?: string | null;
  }): Promise<Events>;
  /** Get a monitor */
  getAlert(question: {
    alert_id: string;
  }): Promise<AlertAnswer>;
  /** Change, pause or resume a monitor */
  updateAlert(question: {
    alert_id: string;
    name?: string | null;
    /** What to tell of. New `posts` (accounts or words), `replies` an account writes, `comments` under a post or with your words (Reddit, Hacker News), `ads` of a page or with your words, `followers` an account gains or whom it starts `following` (X, Bluesky, Mastodon), changes of a `profile` (name, bio, links, verified mark; on Twitch, that a stream began), `numbers` that come to `reach`, new `accounts` or `jobs` (LinkedIn) found by words, new `trends` of `networks`, or with `queries` the trends in a subject: each check groups the words' newly popular posts into a few themes, told in one message. `problems`: what people complain about in `targets` (communities, such as subreddits) or under `queries`: their new posts and top answers are made into a report of up to 6 problems a product or service could solve, each with how many people told of it, quotes with links, and whether it came back. `posts` when left out. */
    watch?: "posts" | "replies" | "comments" | "ads" | "followers" | "following" | "profile" | "numbers" | "accounts" | "jobs" | "trends" | "problems" | null;
    /** With watch=trends: a country, such as PL; with `queries`, only posts made there. */
    region?: string | null;
    /** With watch=numbers: tell when the number of the account or post in `targets` comes to this. With watch=posts and `targets`: only posts that come to it, such as 100,000 views. */
    reach?: Reach | null;
    /** AI also sees the pictures and stills of the videos, for a `condition` or `write` about what is shown, such as `there is a cow in it`. 2 credits more a post AI reads; the stills of a video cost what `get_video` does, for videos of up to 3 minutes, else its cover is seen. */
    look?: boolean | null;
    /** Profiles, channels or communities: their URLs, or a name after its network, such as `x:OpenAI`. With watch=comments the links of posts, with watch=numbers either. */
    targets?: string[] | null;
    /** Words to search for, each in every one of `networks`. Of two words Reddit looks for the phrase, of three and more for posts that hold them: give short ones people write. */
    queries?: string[] | null;
    /** Where to search for `queries`, or whose trends to watch. */
    networks?: Network[] | null | string[];
    /** In your words, what must be true of a post, comment, account, ad, job, trend or change to reach you, such as `someone asks which tool to use for scheduling posts` or `they sell shoes`. AI reads each and passes on only those that meet it, with the reason. With watch=problems, free: which troubles to look for, such as `only landlords with a few flats`. */
    condition?: string | null;
    /** The language AI writes to the user in, by its English name, such as Ukrainian: a report of problems, the themes of trends, its reasons. Give the one the user speaks, also when the posts and `condition` are in another. Left out: that of `condition`, else English. */
    condition_language?: string | null;
    /** Only posts that take off: at least this many times the account's usual views, or likes where the network shows no views. 3 is a good start. For `targets`. */
    breakout?: number | null;
    /** What AI writes under each post sent, such as `a two-line summary` or `a draft of a helpful reply`. Not with watch=problems, which comes as a written report. */
    write?: string | null;
    /** Send the words said in a video with it, at the price of `get_transcript`, for posts that are sent. `write` is then written from them. A message holds how they begin, the monitor's page and your webhook all of them. One without captions is listened to when it is no longer than 3 minutes. */
    transcript?: boolean | null;
    /** Minutes between checks, from 1 on: 60 is hourly, 1440 daily, 10080 weekly, on Mondays; past a day, whole days. Each check is paid, so half as often costs half as much. What one check finds comes in one message. */
    every_minutes?: number | null;
    /** The hour a daily or weekly monitor writes at, in `timezone`. */
    hour?: number | null;
    /** Such as Europe/Warsaw. */
    timezone?: string | null;
    /** Send to the account's email. On when no other way is given. */
    email?: boolean | null;
    /** Send to the Telegram chat connected in the dashboard. */
    telegram?: boolean | null;
    /** A Slack incoming webhook: https://hooks.slack.com/services/... */
    slack_url?: string | null;
    /** A Discord channel's webhook: https://discord.com/api/webhooks/... */
    discord_url?: string | null;
    /** An https address that gets a signed POST for each event. */
    webhook_url?: string | null;
    /** With `queries`: only posts in this language, on a network whose search can tell it (not Reddit). The language AI writes in is `condition_language`. */
    language?: string | null;
    /** Only posts with this. */
    media?: "text" | "image" | "video" | "short" | "live" | null;
    /** With `queries`: only posts with at least this many likes when found. */
    min_likes?: number | null;
    /** With `queries` on TikTok alone: videos on the words that have come to this many views, such as 100000. It watches TikTok's most liked videos of the last 7 days and tells each once, the first check it is seen past the number; those past it when the monitor begins are not told, and a video never among the most liked is not seen. */
    min_views?: number | null;
    /** With watch=followers or following, or accounts found by `queries`: only accounts with at least this many followers. It is cut for free, before AI reads or anything is charged; an account whose network shows no count is left out. */
    min_followers?: number | null;
    /** With `queries`: only posts by this account. */
    author?: string | null;
    /** With `queries`: only inside this subreddit, channel or group. */
    community?: string | null;
    /** With `queries`: leave replies out. */
    no_replies?: boolean | null;
    /** Handles whose posts never come, on any of its networks: neither sent, read by AI nor charged. */
    mute?: string[] | null;
    paused?: boolean | null;
  }): Promise<AlertAnswer>;
  /** Delete a monitor and its feed */
  deleteAlert(question: {
    alert_id: string;
  }): Promise<null>;
  /** Send a sample by each channel */
  testAlert(question: {
    alert_id: string;
  }): Promise<TestAnswer>;
}
