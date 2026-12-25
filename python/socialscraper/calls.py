"""Written by sdk/generate.py from the API's openapi.json. Do not edit."""
from __future__ import annotations

from datetime import date
from typing import Literal
from urllib.parse import quote

from .client import KEEP, Caller
from .types import *  # noqa: F403


def _part(value: str) -> str:
    return quote(str(value), safe="")


class Client(Caller):
    """Every operation of the API. A key comes from `api_key` or SOCIALSCRAPER_API_KEY."""

    def search_many(
        self,
        query: str,
        *,
        kind: Literal["posts", "profiles", "communities", "hashtags", "comments", "jobs", "ads", "archived_posts"] | None = None,
        sort: Literal["top", "new", "popular"] | None = None,
        since: str | None | date = None,
        until: str | None | date = None,
        language: str | None = None,
        media: Literal["text", "image", "video", "short", "live"] | None = None,
        min_likes: int | None = None,
        author: str | None = None,
        community: str | None = None,
        no_replies: bool | None = None,
        region: str | None = None,
        location: str | None = None,
        networks: list[Network] | None | list[str] = None,
        limit: int | None = None,
        max_credits: int | None = None,
    ) -> ManyAnswer:
        """One search on several networks at once, each answered, priced and paged on its own. 20 seconds at most: a network not done by then is `pending`.

        query: Words, an "exact phrase", -word or a #hashtag. On X, Reddit, Bluesky and YouTube the network's own operators pass through,
            such as `from:name` on X or `subreddit:name` on Reddit.
        kind: What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles`
            (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a
            subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new.
        sort: `top` the network's own ranking, `new` newest first, `popular` most viewed or liked where the network sorts so.
        since: Only what was made from this day or moment (UTC) on, such as 2026-03-01.
        until: Only what was made before this day or moment (UTC).
        language: Two-letter language code, such as en.
        media: Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube.
        min_likes: Posts with at least this many likes.
        author: Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network
            cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached`
            in the answer says how far back, the cursor goes on.
        community: Only inside this subreddit, channel or group: its name or URL.
        no_replies: Leave replies out.
        region: Two-letter country code, where the network applies it itself.
        location: A city or country, for LinkedIn jobs.
        networks: The networks to search, such as x,bluesky. Left out: those where a search is cheap, about 35 credits for all of them.
        limit: Most items from each network.
        max_credits: Refused, free, when its quote is more than this.
        """
        given = {
            "query": query, "kind": kind, "sort": sort, "since": since, "until": until, "language": language, "media": media,
            "min_likes": min_likes, "author": author, "community": community, "no_replies": no_replies, "region": region,
            "location": location, "networks": networks, "limit": limit, "max_credits": max_credits,
        }
        return self._call("GET", "/v1/search/many", given)

    def get_profile(
        self,
        target: str,
        *,
        network: Network | None = None,
        completeness: Literal["fast", "full"] | None = None,
    ) -> GetProfileAnswer:
        """A person, company, channel or community: name, bio, avatar, counts, links.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        completeness: `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing.
        """
        return self._call("GET", "/v1/profile", {"target": target, "network": network, "completeness": completeness})

    def get_profiles(self, targets: list[str], network: Network, *, kind: Literal["activity"] | None = None) -> GetProfilesAnswer:
        """Up to 100 accounts of one network in one call: whether each is live, protected, suspended or gone, and its profile. One the network said nothing about is left out of the answer. Only on X, Bluesky.

        targets: Up to 100 accounts of one network, separated by commas. On X each by its number, `44196397` or x.com/i/user/44196397; on
            Bluesky by did or handle.
        kind: `activity`, on Bluesky: also when each last posted, answered or reposted, as the profile's `extra.last_active_at`; null there:
            it never has.
        """
        return self._call("GET", "/v1/profiles", {"targets": targets, "network": network, "kind": kind})

    def list_posts(
        self,
        target: str,
        *,
        network: Network | None = None,
        kind: Literal["replies", "reposts", "reels", "shorts", "streams", "ads", "archived_posts", "archived_replies", "all_posts"] | None = None,
        sort: Literal["new", "top", "hot"] | None = None,
        since: str | None | date = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> ListPostsAnswer:
        """A profile's or community's posts with text, media and metrics. What a person answered others is not among them: ask for it with `kind=replies`, where the network shows it.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        kind: Left out: its posts. `replies`: what a person answered others, on X, Threads, Bluesky and Reddit. `reposts`: the videos of
            others a TikTok account passed on. `reels`: only an Instagram account's reels, each with its plays. `shorts`, `streams`: only a
            YouTube channel's Shorts, or its live streams, past and now. `ads`: the ads a Facebook page runs or ran, from the Ad Library.
            `archived_posts`, `archived_replies`: what a person on Reddit posted, or commented, as an outside archive kept it when it was
            written: also what was removed or deleted later, or hidden from their page. A community's too. `all_posts`: every post an
            Instagram account shows signed-out readers, in one answer, paid by the post received.
        sort: `top` is for YouTube and Reddit communities, `hot` for Reddit communities.
        since: Only what was posted from this day or moment (UTC) on, such as 2026-03-01. Goes with sort=new.
        limit: Most items to return: 20 when left out and 100 at most. A page may hold fewer. With kind=all_posts: the most posts to pay
            for, 25 to 1000, 1000 when left out.
        cursor: From the previous answer: goes on after it.
        """
        given = {
            "target": target, "network": network, "kind": kind, "sort": sort, "since": since, "limit": limit, "cursor": cursor,
        }
        return self._call("GET", "/v1/posts", given)

    def get_post(
        self,
        target: str,
        *,
        network: Network | None = None,
        completeness: Literal["fast", "full"] | None = None,
    ) -> GetPostAnswer:
        """One post or video in full.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        completeness: `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing.
        """
        return self._call("GET", "/v1/post", {"target": target, "network": network, "completeness": completeness})

    def list_comments(
        self,
        target: str,
        *,
        network: Network | None = None,
        parent: str | None = None,
        sort: Literal["top", "new"] | None = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> ListCommentsAnswer:
        """Comments on a post, each with the comment it answers. A link to one Reddit comment gives it with the answers to it.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        parent: The id of a comment: list the answers to it instead. For YouTube, TikTok, X and Pinterest, whose lists give only how many
            there are.
        sort: `new` is not offered on TikTok, Threads, Pinterest, Twitch.
        limit: Most items to return. A page may hold fewer.
        cursor: From the previous answer: goes on after it.
        """
        given = {
            "target": target, "network": network, "parent": parent, "sort": sort, "limit": limit, "cursor": cursor,
        }
        return self._call("GET", "/v1/comments", given)

    def list_connections(
        self,
        target: str,
        *,
        network: Network | None = None,
        kind: Literal["followers", "following", "follower_ids", "following_ids", "all_followers", "all_following"] | None = None,
        query: str | None = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> ListConnectionsAnswer:
        """Who follows a profile, or whom it follows. Only on X, Threads, Instagram, TikTok, Bluesky, Mastodon.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        kind: `follower_ids` and `following_ids`: the accounts' ids alone, thousands a page, on X; on Bluesky `following_ids`, each with the
            time and the record of the follow. `all_followers` and `all_following`: the whole list in one answer, on Instagram and Threads,
            paid by the person received. Threads gives its lists only so, and slowly: the answer may take an hour.
        query: Only the people of the list whose handle or name matches. Only on Instagram, which searches the followers of an account of up
            to about 10,000 and refuses a larger one free of charge; the people an account follows are always searched. A search may give
            only its first 5 matches.
        limit: Most items to return: 20 when left out and 200 at most, or up to 5000 ids. A page may hold fewer. Of a whole list: the most
            people to pay for, 25 to 10000, 1000 when left out.
        cursor: From the previous answer: goes on after it.
        """
        given = {
            "target": target, "network": network, "kind": kind, "query": query, "limit": limit, "cursor": cursor,
        }
        return self._call("GET", "/v1/connections", given)

    def get_relation(self, target: str, other: str, *, network: Network | None = None) -> GetRelationAnswer:
        """Whether one account follows another, and whether it is followed back. Only on X, Bluesky.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        other: The second account: a URL, or a @handle on the same network. On X an account's number goes as x.com/i/user/<number>.
        """
        return self._call("GET", "/v1/relation", {"target": target, "network": network, "other": other})

    def search(
        self,
        query: str,
        network: Network,
        *,
        kind: Literal["posts", "profiles", "communities", "hashtags", "comments", "jobs", "ads", "archived_posts"] | None = None,
        sort: Literal["top", "new", "popular"] | None = None,
        since: str | None | date = None,
        until: str | None | date = None,
        language: str | None = None,
        media: Literal["text", "image", "video", "short", "live"] | None = None,
        min_likes: int | None = None,
        author: str | None = None,
        community: str | None = None,
        no_replies: bool | None = None,
        region: str | None = None,
        location: str | None = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> SearchAnswer:
        """Posts, profiles, communities, hashtags, comments, jobs or ads that match words, narrowed by date, language, media, likes, author or community where the network can.

        query: Words, an "exact phrase", -word or a #hashtag. On X, Reddit, Bluesky and YouTube the network's own operators pass through,
            such as `from:name` on X or `subreddit:name` on Reddit.
        kind: What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles`
            (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a
            subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new.
        sort: `top` the network's own ranking, `new` newest first, `popular` most viewed or liked where the network sorts so.
        since: Only what was made from this day or moment (UTC) on, such as 2026-03-01.
        until: Only what was made before this day or moment (UTC).
        language: Two-letter language code, such as en.
        media: Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube.
        min_likes: Posts with at least this many likes.
        author: Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network
            cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached`
            in the answer says how far back, the cursor goes on.
        community: Only inside this subreddit, channel or group: its name or URL.
        no_replies: Leave replies out.
        region: Two-letter country code, where the network applies it itself.
        location: A city or country, for LinkedIn jobs.
        limit: Most items to return. A page may hold fewer.
        cursor: From the previous answer: goes on after it.
        """
        given = {
            "query": query, "kind": kind, "sort": sort, "since": since, "until": until, "language": language, "media": media,
            "min_likes": min_likes, "author": author, "community": community, "no_replies": no_replies, "region": region,
            "location": location, "network": network, "limit": limit, "cursor": cursor,
        }
        return self._call("GET", "/v1/search", given)

    def get_trending(
        self,
        network: Network,
        *,
        region: str | None = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> GetTrendingAnswer:
        """What a network shows as trending now.

        region: Two-letter country code, where offered.
        limit: Most items to return. A page may hold fewer.
        cursor: From the previous answer: goes on after it.
        """
        return self._call("GET", "/v1/trending", {"network": network, "region": region, "limit": limit, "cursor": cursor})

    def get_transcript(self, target: str, *, network: Network | None = None, listen: bool | None = None) -> GetTranscriptAnswer:
        """The words said in a post's video, with times: its captions, or else its speech recognised.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        listen: When a video has no captions, recognise its speech: 10 credits a started minute.
        """
        return self._call("GET", "/v1/transcript", {"target": target, "network": network, "listen": listen})

    def get_video(
        self,
        target: str,
        *,
        network: Network | None = None,
        every_s: float | None = None,
        from_s: float | None = None,
        to_s: float | None = None,
        frames: int | None = None,
        describe: bool | None = None,
    ) -> GetVideoAnswer:
        """A post's video to be understood: its captions and still frames, as many as you ask for; with `describe`, a model watches it whole and tells it. The file itself comes with `get_media`. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour, unless `describe` is on, whose price takes that in.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        every_s: A still every so many seconds, 1 at the densest. Left out: about one in 5 seconds, 6 to 12 in all. Up to 60 stills a call,
            each past 12 adds 1 credit.
        from_s: Stills only from this second on.
        to_s: Stills only up to this second.
        frames: Exactly so many stills, spread evenly, in place of `every_s`. 0: none.
        describe: Have a model watch the whole video with its sound and tell it: a summary and, scene by scene, what is seen, the text on
            screen and the sound; its speech written down too when it has no captions. 25 credits a started minute, videos up to 60 minutes.
        """
        given = {
            "target": target, "network": network, "every_s": every_s, "from_s": from_s, "to_s": to_s, "frames": frames,
            "describe": describe,
        }
        return self._call("GET", "/v1/video", given)

    def get_media(self, target: str, *, network: Network | None = None) -> GetMediaAnswer:
        """Copies of a post's images and videos, by links that work for an hour, until `expires_at`; then ask again. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour. So does each started 15 MB of Truth Social images after the first.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        """
        return self._call("GET", "/v1/media", {"target": target, "network": network})

    def get_capabilities(self) -> Capabilities:
        """Each network's operations: whether they work now, their price, and each `kind` and `sort` with its price and filters, as the sources in use take them. No key needed; free."""
        return self._call("GET", "/v1/capabilities")

    def get_job(self, job_id: str) -> JobAnswer:
        """The answer of a call that answered 202, as that call would have given it; 202 again while it runs. Free; kept a day."""
        return self._call("GET", f"/v1/jobs/{_part(job_id)}")

    def get_usage(self) -> Usage:
        """Credits left, and each day's calls, credits and failures of the last 30 days by operation. Free."""
        return self._call("GET", "/v1/usage")

    def create_batch(
        self,
        operation: Literal["get_profile", "get_post", "list_posts", "list_comments"],
        targets: list[str],
        *,
        network: Network | None = KEEP,
        options: BatchOptions = KEEP,
        max_credits: int = KEEP,
        webhook_url: str | None = KEEP,
    ) -> BatchAnswer:
        """One operation over up to 100 targets, read a few at a time while you do something else. Each target costs what its own call costs, and the whole no more than the quote in the answer. Refused, free, when the quote is over `max_credits` or your balance.

        operation: What to do with each target.
        targets: URLs, or @handles together with `network`.
        network: Needed only when a target is not a URL.
        options: The operation's own options, the same for every target.
        max_credits: Refused, free, when its quote is more than this. The error says the quote.
        webhook_url: An https address that gets one signed POST when the batch has ended.
        """
        given = {
            "operation": operation, "targets": targets, "network": network, "options": options, "max_credits": max_credits,
            "webhook_url": webhook_url,
        }
        return self._call("POST", "/v1/batches", None, {k: v for k, v in given.items() if v is not KEEP}, keyed=True)

    def list_batches(self) -> BatchesAnswer:
        """Those that run and those that ended in the last 24 hours, newest first. Free."""
        return self._call("GET", "/v1/batches")

    def get_batch(self, batch_id: str) -> BatchAnswer:
        """How far it is and what it cost. Free."""
        return self._call("GET", f"/v1/batches/{_part(batch_id)}")

    def list_batch_items(self, batch_id: str, *, limit: int | None = None, cursor: str | None = None) -> BatchItemsAnswer:
        """Its targets in the order they were sent, each with its own answer or error; those read already are there while the rest run. Free.

        limit: Most targets to return.
        cursor: From the previous answer: goes on after it.
        """
        return self._call("GET", f"/v1/batches/{_part(batch_id)}/items", {"limit": limit, "cursor": cursor})

    def stop_batch(self, batch_id: str) -> BatchAnswer:
        """What waits is not read and costs nothing; what was read stays, and what is being read ends."""
        return self._call("POST", f"/v1/batches/{_part(batch_id)}/stop")

    def list_monitors(self) -> MonitorsAnswer:
        """List monitors"""
        return self._call("GET", "/v1/monitors")

    def create_monitor(
        self,
        *,
        target: str | None = KEEP,
        query: str | None = KEEP,
        network: Network | None = KEEP,
        name: str | None = KEEP,
        every_minutes: int = KEEP,
        interest: str | None = KEEP,
        min_score: int | None = KEEP,
        email: bool | None = KEEP,
        webhook_url: str | None = KEEP,
        language: str | None = KEEP,
        media: Literal["text", "image", "video", "short", "live"] | None = KEEP,
        min_likes: int | None = KEEP,
        author: str | None = KEEP,
        community: str | None = KEEP,
        no_replies: bool = KEEP,
    ) -> MonitorAnswer:
        """Watch a profile, a community or a search

        target: A profile, channel or community: its URL, or a handle with `network`.
        query: Instead of `target`: words to watch in a network's search.
        every_minutes: Minutes between checks: 1440 is daily, 60 hourly.
        interest: What matters to you, in your words. Each new post is then scored 0-100 with a reason.
        min_score: Send only posts scored at least this, 60 at first when there is an `interest`. The rest stay in the feed.
        email: Send new posts to the account's email. On, unless there is a `webhook_url`.
        webhook_url: An https address that gets a signed POST for each event.
        language: With `query`: only posts in this language.
        media: With `query`: only posts with this.
        min_likes: With `query`: only posts with at least this many likes when found.
        author: With `query`: only posts by this account.
        community: With `query`: only inside this subreddit, channel or group.
        no_replies: With `query`: leave replies out.
        """
        given = {
            "target": target, "query": query, "network": network, "name": name, "every_minutes": every_minutes, "interest":
            interest, "min_score": min_score, "email": email, "webhook_url": webhook_url, "language": language, "media": media,
            "min_likes": min_likes, "author": author, "community": community, "no_replies": no_replies,
        }
        return self._call("POST", "/v1/monitors", None, {k: v for k, v in given.items() if v is not KEEP})

    def get_monitor(self, monitor_id: str) -> MonitorAnswer:
        """Get a monitor"""
        return self._call("GET", f"/v1/monitors/{_part(monitor_id)}")

    def update_monitor(
        self,
        monitor_id: str,
        *,
        name: str | None = KEEP,
        every_minutes: int | None = KEEP,
        interest: str | None = KEEP,
        min_score: int | None = KEEP,
        email: bool | None = KEEP,
        webhook_url: str | None = KEEP,
        paused: bool | None = KEEP,
    ) -> MonitorAnswer:
        """Change, pause or resume a monitor

        every_minutes: Minutes between checks: 1440 is daily, 60 hourly.
        interest: What matters to you, in your words. Each new post is then scored 0-100 with a reason.
        min_score: Send only posts scored at least this, 60 at first when there is an `interest`. The rest stay in the feed.
        webhook_url: An https address that gets a signed POST for each event.
        """
        given = {
            "name": name, "every_minutes": every_minutes, "interest": interest, "min_score": min_score, "email": email,
            "webhook_url": webhook_url, "paused": paused,
        }
        return self._call("PATCH", f"/v1/monitors/{_part(monitor_id)}", None, {k: v for k, v in given.items() if v is not KEEP})

    def delete_monitor(self, monitor_id: str) -> None:
        """Delete a monitor and its feed"""
        return self._call("DELETE", f"/v1/monitors/{_part(monitor_id)}")

    def test_monitor(self, monitor_id: str) -> TestAnswer:
        """Send a sample to the webhook"""
        return self._call("POST", f"/v1/monitors/{_part(monitor_id)}/test")

    def list_events(
        self,
        *,
        monitor_id: str | None = None,
        min_score: int | None = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> Events:
        """What monitors found, newest first"""
        return self._call("GET", "/v1/events", {"monitor_id": monitor_id, "min_score": min_score, "limit": limit, "cursor": cursor})
