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
        sort: Literal["top", "new", "popular", "longest_running"] | None = None,
        since: str | None | date = None,
        until: str | None | date = None,
        language: str | None = None,
        media: Literal["text", "image", "video", "short", "live"] | None = None,
        min_views: int | None = None,
        min_likes: int | None = None,
        min_comments: int | None = None,
        min_followers: int | None = None,
        max_followers: int | None = None,
        author: str | None = None,
        community: str | None = None,
        no_replies: bool | None = None,
        region: str | None = None,
        location: str | None = None,
        company: str | None = None,
        max_age_s: int | None = None,
        networks: list[Network] | None | list[str] = None,
        limit: int | None = None,
        max_credits: int | None = None,
    ) -> ManyAnswer:
        """One search on several networks at once, each answered, priced and paged on its own. 20 seconds at most: a network not done by then is `pending`.

        query: Words, an "exact phrase", -word or a #hashtag; OR between them finds posts with any of them ("open weights" OR n8n). Threads,
            Instagram, TikTok and Pinterest also list posts that hold only some of the words: put each in quotes, as in "refund" "scam", for
            only those that hold them all. On X, Reddit, Bluesky and YouTube the network's own operators pass through, such as `from:name`
            on X (`quoted_tweet_id:<post id>`: the posts that quote it) or `subreddit:name` on Reddit.
        kind: What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles`
            (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a
            subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new. `hashtags` on
            Pinterest: the searches its box offers for the words, each with how much it was searched month by month over two years.
        sort: `top` the network's own ranking, `new` newest first, `popular` most viewed or liked first: the network's own order where it
            has one, else its top ones read, put in that order (`meta.order`: among_read). `longest_running` (ads, where the library dates
            them) the ads that ran longest first, among the first pages read.
        since: Only what was made from this day or moment (UTC) on, such as 2026-03-01.
        until: Only what was made before this day or moment (UTC).
        language: Two-letter language code, such as en.
        media: Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube, or on Twitch the streams on now.
        min_views: Posts with at least this many views. One whose views the network does not show is left out.
        min_likes: Posts with at least this many likes.
        min_comments: Posts with at least this many comments.
        min_followers: With `profiles` or `communities`: only those with at least this many followers, subscribers or members.
        max_followers: With `profiles` or `communities`: only those with at most this many, such as 50000 for small channels.
        author: Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network
            cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached`
            in the answer says how far back, the cursor goes on. With `jobs` on LinkedIn: one company's open jobs.
        community: Only inside this subreddit, channel or group: its name or URL.
        no_replies: Leave replies out.
        region: Two-letter country code, where the network applies it itself.
        location: A city or country, for LinkedIn jobs and people.
        company: With `profiles` on LinkedIn: only people who work there now, by the company's name as LinkedIn writes it, such as Starcom
            Poland. With words such as CEO or managing director, its head.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        networks: The networks to search, such as x,bluesky. Left out: those where a search is cheap, about 35 credits for all of them.
        limit: Most items from each network.
        max_credits: Refused, free, when its quote is more than this.
        """
        given = {
            "query": query, "kind": kind, "sort": sort, "since": since, "until": until, "language": language, "media": media,
            "min_views": min_views, "min_likes": min_likes, "min_comments": min_comments, "min_followers": min_followers,
            "max_followers": max_followers, "author": author, "community": community, "no_replies": no_replies, "region":
            region, "location": location, "company": company, "max_age_s": max_age_s, "networks": networks, "limit": limit,
            "max_credits": max_credits,
        }
        return self._call("GET", "/v1/search/many", given)

    def get_profile(
        self,
        target: str,
        *,
        network: Network | None = None,
        completeness: Literal["fast", "full"] | None = None,
        max_age_s: int | None = None,
    ) -> GetProfileAnswer:
        """A person, company, channel or community: name, bio, avatar, counts, links. A TikTok sound's link (tiktok.com/music/…) gives the sound: its author and how many videos use it.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        completeness: `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        given = {
            "target": target, "network": network, "completeness": completeness, "max_age_s": max_age_s,
        }
        return self._call("GET", "/v1/profile", given)

    def get_profiles(
        self,
        targets: list[str],
        network: Network,
        *,
        kind: Literal["activity"] | None = None,
        max_age_s: int | None = None,
    ) -> GetProfilesAnswer:
        """Up to 100 accounts of one network in one call: whether each is live, protected, suspended or gone, and its profile. One the network said nothing about is left out of the answer. Only on X, Bluesky, Mastodon, Twitch.

        targets: Up to 100 accounts of one network, separated by commas. On X each by its number, `44196397` or x.com/i/user/44196397; on
            Bluesky by did or handle; on Mastodon as name@server; on Twitch by login.
        kind: `activity`, on Bluesky: also when each last posted, answered or reposted, as the profile's `extra.last_active_at`; null there:
            it never has.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        return self._call("GET", "/v1/profiles", {"targets": targets, "network": network, "kind": kind, "max_age_s": max_age_s})

    def list_posts(
        self,
        target: str,
        *,
        network: Network | None = None,
        kind: Literal["replies", "reposts", "reels", "videos", "shorts", "streams", "ads", "archived_posts", "archived_replies", "all_posts", "community_posts", "media", "highlights", "stories", "tagged"] | None = None,
        sort: Literal["new", "top", "hot", "popular", "longest_running"] | None = None,
        since: str | None | date = None,
        until: str | None | date = None,
        limit: int | None = None,
        total: int | None = None,
        max_credits: int | None = None,
        cursor: str | None = None,
        max_age_s: int | None = None,
    ) -> ListPostsAnswer:
        """A profile's or community's posts with text, media and metrics. What a person answered others is not among them: ask for it with `kind=replies`, where the network shows it. A TikTok sound's link (tiktok.com/music/…) lists the videos made with it.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        kind: Left out: its posts. `replies`: what a person answered others, on X, Threads, Bluesky, Reddit, Mastodon, Hacker News and Truth
            Social. `reposts`: the videos of others a TikTok account passed on; on Threads and Bluesky, the posts of others an account
            reposted, each with the original. `reels`: only an Instagram account's reels, each with its plays. `videos`, `shorts`,
            `streams`: only a YouTube channel's full videos, its Shorts, or its live streams, past and now; on Twitch a channel's highlights
            and uploads, its clips, or its past broadcasts, sort=top the most watched first; `videos` too: a Truth Social or Bluesky
            account's posts with a video. `community_posts`: a YouTube channel's posts of its Posts tab: text, images, polls, a shared
            video. `media`, `highlights`: an X account's Media tab (its posts with images or videos) and its Highlights tab; on Instagram
            `highlights` is every story an account keeps in its highlights, `stories` its stories of the last 24 hours, `tagged` the posts
            others tagged it in. `ads`: the ads a Facebook page runs or ran, from the Ad Library; for its new ones, those started since a
            day, give `since`. `archived_posts`, `archived_replies`: what a person on Reddit posted, or commented, as an outside archive
            kept it when it was written: also what was removed or deleted later, or hidden from their page. A community's too. `all_posts`:
            an Instagram or LinkedIn account's posts in one answer, far past the first ones LinkedIn shows, paid by the post received.
        sort: `top` is for YouTube channels, Twitch, X communities, Reddit communities (the most upvoted of all time, or of the days since
            `since`) and Hacker News's lists (news.ycombinator.com/ask, /show, /best…: the site's own order), `hot` for Reddit communities:
            what rises there now. What mattered in a Reddit community over a day or a week is sort=top with `since`: the newest have no
            votes yet. For a Facebook page's ads (kind=ads): `popular` the most shown first, in the library's own order by a count it does
            not give; `longest_running` those that ran longest first, among the first pages read in that order (`meta.order`: among_read).
            Neither proves what an ad earned.
        since: Only what was posted from this day or moment (UTC) on, such as 2026-03-01. Goes with sort=new, and with sort=top for a Reddit
            community and a Twitch channel's clips (kind=shorts).
        until: Only what was posted before this day or moment (UTC). Goes with sort=new. Newer pages are read on the way and paid, up to
            `max_credits`: `meta.reached` says how far back it came.
        limit: Most items to return: 20 when left out and 100 at most. A page may hold fewer. With kind=all_posts: the most posts to pay
            for, 25 to 1000, 1000 when left out, on LinkedIn 50.
        total: So many in all, in one call: page after page is read until they are there, each page paid as one. Left out: one page, of
            `limit` items at most.
        max_credits: With `total` or `until`: no further page is read once it would cost more than this, 50 when left out. What was read is
            given, with a cursor to go on.
        cursor: From the previous answer: goes on after it.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        given = {
            "target": target, "network": network, "kind": kind, "sort": sort, "since": since, "until": until, "limit": limit,
            "total": total, "max_credits": max_credits, "cursor": cursor, "max_age_s": max_age_s,
        }
        return self._call("GET", "/v1/posts", given)

    def get_post(
        self,
        target: str,
        *,
        network: Network | None = None,
        completeness: Literal["fast", "full"] | None = None,
        max_age_s: int | None = None,
    ) -> GetPostAnswer:
        """One post or video in full.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        completeness: `full` asks a second source for fields the first one lacks. Free when we had the answer already and it adds nothing.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        return self._call("GET", "/v1/post", {"target": target, "network": network, "completeness": completeness, "max_age_s": max_age_s})

    def get_product(
        self,
        target: str,
        *,
        network: Network | None = None,
        region: str | None = None,
        max_age_s: int | None = None,
    ) -> GetProductAnswer:
        """A TikTok Shop product: its name, prices of each variant, pictures, description, rating, reviews and sold count, stock, category, details and the shop that sells it, as its storefront shows them. A share link (vm.tiktok.com) leads to it too. 2 credits; 9 in Britain's storefront (GB). Only on TikTok.

        target: The product's link: its share link (vm.tiktok.com/…), shop.tiktok.com/<storefront>/pdp/…, tiktok.com/view/product/…; or its
            id with `network`.
        network: Needed only when `target` is not a URL.
        region: The storefront, two letters, such as GB, where the link names none or only its id is given: US when left out. A link's own
            storefront stands.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        return self._call("GET", "/v1/product", {"target": target, "network": network, "region": region, "max_age_s": max_age_s})

    def list_comments(
        self,
        target: str,
        *,
        network: Network | None = None,
        parent: str | None = None,
        with_answers: bool | None = None,
        sort: Literal["top", "new"] | None = None,
        limit: int | None = None,
        total: int | None = None,
        max_credits: int | None = None,
        cursor: str | None = None,
        max_age_s: int | None = None,
    ) -> ListCommentsAnswer:
        """Comments on a post, each with the comment it answers. A link to one Reddit comment gives it with the answers to it.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        parent: The id of a comment: list the answers to it instead. For YouTube, TikTok, X, Pinterest, Snapchat, Instagram, Facebook, whose
            lists give only how many there are (X's the first ones too, Instagram's not even the number); on Bluesky, those its list leaves
            out, past ten levels or 200 answers.
        with_answers: Each comment followed by the answers to it (`parent_id`), in this one call: only the comments that have any are asked
            about, each page of answers paid as a page of comments, up to `max_credits`. On YouTube, TikTok, X, Pinterest, Snapchat,
            Instagram, Facebook; elsewhere the answers the network shows stand in the list itself.
        sort: `new` is not offered on TikTok, Threads, Pinterest, Twitch, Snapchat.
        limit: Most items to return. A page may hold fewer.
        total: So many in all, in one call: page after page is read until they are there, each page paid as one. Left out: one page, of
            `limit` items at most.
        max_credits: With `total` or `with_answers`: nothing more is read once it would cost more than this, 50 when left out. What was read
            is given, and `meta.missing` says what is left.
        cursor: From the previous answer: goes on after it.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        given = {
            "target": target, "network": network, "parent": parent, "with_answers": with_answers, "sort": sort, "limit": limit,
            "total": total, "max_credits": max_credits, "cursor": cursor, "max_age_s": max_age_s,
        }
        return self._call("GET", "/v1/comments", given)

    def list_connections(
        self,
        target: str,
        *,
        network: Network | None = None,
        kind: Literal["followers", "following", "follower_ids", "following_ids", "all_followers", "all_following", "likers", "reposters"] | None = None,
        query: str | None = None,
        limit: int | None = None,
        total: int | None = None,
        max_credits: int | None = None,
        cursor: str | None = None,
        max_age_s: int | None = None,
    ) -> ListConnectionsAnswer:
        """Who follows a profile, or whom it follows. Only on X, Threads, Instagram, TikTok, Bluesky, Mastodon.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        kind: `follower_ids` and `following_ids`: the accounts' ids alone, thousands a page, on X; on Bluesky `following_ids`, each with the
            time and the record of the follow. `all_followers` and `all_following`: the whole list in one answer, on Instagram and Threads,
            paid by the person received. Of a verified Instagram account with more than about 4,000 followers Instagram shows only some 50
            of them, whatever the `limit`: `verified` and `followers` in its profile tell. Threads gives some twenty people a page, a whole
            list some 300 a minute. `likers` and `reposters`: the people who liked a post, or passed it on, with `target` the post's link:
            both on Bluesky and Mastodon, `likers` on Instagram (its first 100 or so), `reposters` on X (X shows its likes to no one).
        query: Only the people of the list whose handle or name matches. Only on Instagram, which searches the followers of an account of up
            to about 10,000 and refuses a larger one free of charge; the people an account follows are always searched. A search may give
            only its first 5 matches.
        limit: Most items to return: 20 when left out and 200 at most, or up to 5000 ids. A page may hold fewer. Of a whole list: the most
            people to pay for, 25 to 10000, 1000 when left out.
        total: So many in all, in one call: page after page is read until they are there, each page paid as one. Left out: one page, of
            `limit` items at most.
        max_credits: With `total` or `until`: no further page is read once it would cost more than this, 50 when left out. What was read is
            given, with a cursor to go on.
        cursor: From the previous answer: goes on after it.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        given = {
            "target": target, "network": network, "kind": kind, "query": query, "limit": limit, "total": total, "max_credits":
            max_credits, "cursor": cursor, "max_age_s": max_age_s,
        }
        return self._call("GET", "/v1/connections", given)

    def get_relation(self, target: str, other: str, *, network: Network | None = None, max_age_s: int | None = None) -> GetRelationAnswer:
        """Whether one account follows another, and whether it is followed back. On Instagram about 2 followers in 100 come back as `false`: before you say that somebody unfollowed, ask again some minutes later with `max_age_s=0`. Only on X, Instagram, Bluesky.

        target: A URL, or a @handle together with `network`.
        network: Needed only when `target` is not a URL.
        other: The second account: a URL, or a @handle on the same network. On X an account's number goes as x.com/i/user/<number>. On
            Instagram it must be a public account; `target` may be a private one.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        return self._call("GET", "/v1/relation", {"target": target, "network": network, "other": other, "max_age_s": max_age_s})

    def search(
        self,
        query: str,
        network: Network,
        *,
        kind: Literal["posts", "profiles", "communities", "hashtags", "comments", "jobs", "ads", "archived_posts"] | None = None,
        sort: Literal["top", "new", "popular", "longest_running"] | None = None,
        since: str | None | date = None,
        until: str | None | date = None,
        language: str | None = None,
        media: Literal["text", "image", "video", "short", "live"] | None = None,
        min_views: int | None = None,
        min_likes: int | None = None,
        min_comments: int | None = None,
        min_followers: int | None = None,
        max_followers: int | None = None,
        author: str | None = None,
        community: str | None = None,
        no_replies: bool | None = None,
        region: str | None = None,
        location: str | None = None,
        company: str | None = None,
        max_age_s: int | None = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> SearchAnswer:
        """Posts, profiles, communities, hashtags, comments, jobs or ads that match words: what real people say, ask, recommend or complain about on any subject, trade or place, in their own words, also when the user names no network. For problems worth solving or a business idea: `kind=communities`, then `list_posts` with `sort=top` and the comments; a report of them every week is `create_alert` with `watch=problems`. Narrowed by date, language, media, views, likes, comments, followers, author or community where the network can.

        query: Words, an "exact phrase", -word or a #hashtag; OR between them finds posts with any of them ("open weights" OR n8n). Threads,
            Instagram, TikTok and Pinterest also list posts that hold only some of the words: put each in quotes, as in "refund" "scam", for
            only those that hold them all. On X, Reddit, Bluesky and YouTube the network's own operators pass through, such as `from:name`
            on X (`quoted_tweet_id:<post id>`: the posts that quote it) or `subreddit:name` on Reddit.
        kind: What to find. Which network has which: the capabilities list (`list_networks` for an agent). Channels are `profiles`
            (Telegram, YouTube); groups, subreddits and servers are `communities` (Telegram, Reddit, Discord). `archived_posts`: a
            subreddit's posts as an outside archive kept them, later removed ones too: with `community` and sort=new. `hashtags` on
            Pinterest: the searches its box offers for the words, each with how much it was searched month by month over two years.
        sort: `top` the network's own ranking, `new` newest first, `popular` most viewed or liked first: the network's own order where it
            has one, else its top ones read, put in that order (`meta.order`: among_read). `longest_running` (ads, where the library dates
            them) the ads that ran longest first, among the first pages read.
        since: Only what was made from this day or moment (UTC) on, such as 2026-03-01.
        until: Only what was made before this day or moment (UTC).
        language: Two-letter language code, such as en.
        media: Posts with this: `text` none, `short` YouTube Shorts, `live` live now on YouTube, or on Twitch the streams on now.
        min_views: Posts with at least this many views. One whose views the network does not show is left out.
        min_likes: Posts with at least this many likes.
        min_comments: Posts with at least this many comments.
        min_followers: With `profiles` or `communities`: only those with at least this many followers, subscribers or members.
        max_followers: With `profiles` or `communities`: only those with at most this many, such as 50000 for small channels.
        author: Only posts by this account, its handle or URL: what one person, company or channel said about `query`. Where the network
            cannot search one account, its posts are read newest first, some at a time, and those about `query` are given: `filters.reached`
            in the answer says how far back, the cursor goes on. With `jobs` on LinkedIn: one company's open jobs.
        community: Only inside this subreddit, channel or group: its name or URL.
        no_replies: Leave replies out.
        region: Two-letter country code, where the network applies it itself.
        location: A city or country, for LinkedIn jobs and people.
        company: With `profiles` on LinkedIn: only people who work there now, by the company's name as LinkedIn writes it, such as Starcom
            Poland. With words such as CEO or managing director, its head.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        limit: Most items to return. A page may hold fewer.
        cursor: From the previous answer: goes on after it.
        """
        given = {
            "query": query, "kind": kind, "sort": sort, "since": since, "until": until, "language": language, "media": media,
            "min_views": min_views, "min_likes": min_likes, "min_comments": min_comments, "min_followers": min_followers,
            "max_followers": max_followers, "author": author, "community": community, "no_replies": no_replies, "region":
            region, "location": location, "company": company, "max_age_s": max_age_s, "network": network, "limit": limit,
            "cursor": cursor,
        }
        return self._call("GET", "/v1/search", given)

    def get_trending(
        self,
        network: Network,
        *,
        region: str | None = None,
        query: str | None = None,
        kind: Literal["growing", "seasonal", "top_month", "top_year", "hashtags", "videos", "top_ads", "themes"] | None = None,
        limit: int | None = None,
        cursor: str | None = None,
        max_age_s: int | None = None,
    ) -> GetTrendingAnswer:
        """What a network shows as trending now, in a country or, on X, a city where `region` is offered. YouTube has no trending page since 2025: its lists are music, trailers and games. Instagram's are the reels of the last week its Reels tab shows, the most liked first, one list for all countries. With `query` it is what is trending in a subject, grouped into themes. TikTok's, left out: the hashtags its Creative Center ranks in a country over the last 7 days, with their growth; `kind=videos` what its feed shows a new visitor there, `kind=top_ads` the ads it ranks best.

        region: Two-letter country code, where offered; on X also a city, such as London, New York or Kyiv.
        query: What is trending in a subject (on Bluesky, Hacker News, Instagram, LinkedIn, Reddit, Threads, TikTok, X, YouTube): its words,
            as people write them (AI, skincare, n8n). The network's most seen posts of the last 7 days for them, grouped into the themes
            people post about now, each with a summary, its posts' numbers (counted over the posts read, not the whole network), how fast
            they are seen, a shared hashtag or sound, and its 3 fastest posts; then sounds many of them use. With `region` (TikTok), only
            posts made in that country.
        kind: Pinterest's other lists: `seasonal` what is searched about now every year, `top_month` and `top_year` the most searched of the
            last month or year. Left out: `growing`, what is searched ever more. TikTok's lists: left out, `hashtags`: the hashtags its
            Creative Center ranks in the country over the last 7 days, overall and in 15 industries, each with its posts, views, growth,
            stage, daily curve, industries and top creators; TikTok ranks them once a day, so the answer is of its latest ranking
            (`fetched_at` its time) and `max_age_s` does not apply. `videos`: the videos its feed shows a new visitor in the country now, of
            the last two weeks. `top_ads`: the ads its Creative Center ranks best in the country over the last 30 days, about 20 a page,
            each with its brand, industry, aim, budget level, likes, video and where its clicks stand among ads (`ctr_top_percent`); no word
            narrows them. `themes`: set by itself with `query`.
        limit: Most items to return. A page may hold fewer.
        cursor: From the previous answer: goes on after it.
        max_age_s: The oldest answer that will do, in seconds: one read earlier is read again now, `not_found` and `private` too. 0: always
            anew. 120 when left out. An answer you paid for, asked again while it holds, is free.
        """
        given = {
            "network": network, "region": region, "query": query, "kind": kind, "limit": limit, "cursor": cursor, "max_age_s":
            max_age_s,
        }
        return self._call("GET", "/v1/trending", given)

    def get_transcript(
        self,
        target: str,
        *,
        network: Network | None = None,
        listen: bool | None = None,
        max_credits: int | None = None,
    ) -> GetTranscriptAnswer:
        """The words said in a post's video, with times: its captions, or else its speech recognised.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        listen: When a video has no captions, recognise its speech: 10 credits a started minute.
        max_credits: Refused, free, when the answer would cost more than this: the error's `details` say the whole price (`quote`) and the
            video's length (`duration_s`).
        """
        return self._call("GET", "/v1/transcript", {"target": target, "network": network, "listen": listen, "max_credits": max_credits})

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
        question: str | None = None,
        listen: bool | None = None,
        max_credits: int | None = None,
    ) -> GetVideoAnswer:
        """A post's video to be understood: its captions and still frames, as many as you ask for; with `describe`, a model watches it whole and tells it, and answers the user's own `question` of it. The file itself comes with `get_media`. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour: stills cut after the file take none, but the file after stills takes it again, for stills come from a lighter copy. With `describe`, its price takes the length in.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        every_s: A still every so many seconds, 1 at the densest. Left out: about one in 5 seconds, 6 to 12 in all. Up to 60 stills a call,
            each past 12 adds 1 credit.
        from_s: Stills only from this second on.
        to_s: Stills only up to this second.
        frames: Exactly so many stills, spread evenly, in place of `every_s`. 0: none.
        describe: Have a model watch the whole video with its sound and tell it: a summary and, scene by scene, what is seen, the text on
            screen and the sound; its speech written down too when it has no captions. 25 credits a started minute, videos up to 60 minutes.
        question: What the user wants of this video, in their words with what the conversation knows (what to look for, list, extract or
            judge): the model that watches it whole answers exactly that in `description.answer`. Implies describe, at its price; the same
            ask again is free while kept. Ask a new one only when the description you have does not answer it.
        listen: When the video has no captions, recognise its speech: 10 credits a started minute, nothing when nobody speaks. `describe`
            writes the speech down by itself.
        max_credits: Refused, free, when the answer would cost more than this: the error's `details` say the whole price (`quote`) and the
            video's length (`duration_s`).
        """
        given = {
            "target": target, "network": network, "every_s": every_s, "from_s": from_s, "to_s": to_s, "frames": frames,
            "describe": describe, "question": question, "listen": listen, "max_credits": max_credits,
        }
        return self._call("GET", "/v1/video", given)

    def get_media(self, target: str, *, network: Network | None = None, max_credits: int | None = None) -> GetMediaAnswer:
        """Copies of a post's images and videos, by links that work for an hour, until `expires_at`; then ask again. Each started 15 MB of Truth Social images after the first adds 10 credits. A YouTube, TikTok or Truth Social video longer than a minute adds 10 credits for each started minute after the first, once an hour: stills cut after the file take none, but the file after stills takes it again, for stills come from a lighter copy.

        target: The post's URL. Its id with `network` works too, but not on Bluesky, Mastodon, Telegram or Snapchat.
        network: Needed only when `target` is not a URL.
        max_credits: Refused, free, when the answer would cost more than this: the error's `details` say the whole price (`quote`) and the
            video's length (`duration_s`).
        """
        return self._call("GET", "/v1/media", {"target": target, "network": network, "max_credits": max_credits})

    def get_capabilities(self) -> Capabilities:
        """Each network's operations: whether they work now, their price, and each `kind` and `sort` with its price and filters, as the sources in use take them. No key needed; free."""
        return self._call("GET", "/v1/capabilities")

    def get_job(self, job_id: str) -> JobAnswer:
        """The answer of a call that answered 202, as that call would have given it; 202 again while it runs. Free; kept a day."""
        return self._call("GET", f"/v1/jobs/{_part(job_id)}")

    def get_usage(self) -> Usage:
        """Credits left, and each day's calls, credits and failures of the last 30 days by operation. Free."""
        return self._call("GET", "/v1/usage")

    def create_top_up_link(self, dollars: int) -> TopUpLinkAnswer:
        """A page to add credits on, for whoever pays: no sign-in. It charges nothing by itself. The same sum asked again gives the same page while it stands open, 23 hours. See the new balance in `get_usage`. Free.

        dollars: What the page asks for. 1,000 credits a dollar, and more from $50.
        """
        return self._call("POST", "/v1/top-up-links", None, {k: v for k, v in {"dollars": dollars}.items() if v is not KEEP})

    def create_batch(
        self,
        operation: Literal["get_profile", "get_post", "list_posts", "list_comments", "get_transcript"],
        targets: list[str],
        *,
        network: Network | None = KEEP,
        options: BatchOptions = KEEP,
        max_credits: int = KEEP,
        webhook_url: str | None = KEEP,
    ) -> BatchAnswer:
        """One operation over up to 100 targets, read a few at a time while you do something else. Each target costs what its own call costs, and the whole no more than the quote in the answer. Refused, free, when the quote is over `max_credits` or your balance.

        operation: What to do with each target. `get_transcript` gives captions only, never recognised speech, so that the quote holds.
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

    def list_batches(self, *, limit: int | None = None, cursor: str | None = None) -> BatchesAnswer:
        """Those that have not ended, then those that ended in the last 24 hours; newest first within each. Free.

        limit: Most batches to return.
        cursor: From the previous answer: goes on after it.
        """
        return self._call("GET", "/v1/batches", {"limit": limit, "cursor": cursor})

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

    def list_alerts(self) -> AlertsAnswer:
        """List monitors"""
        return self._call("GET", "/v1/alerts")

    def create_alert(
        self,
        *,
        name: str | None = KEEP,
        watch: Literal["posts", "replies", "comments", "ads", "followers", "following", "profile", "numbers", "accounts", "jobs", "trends", "problems"] | None = KEEP,
        region: str | None = KEEP,
        reach: Reach | None = KEEP,
        look: bool | None = KEEP,
        targets: list[str] | None = KEEP,
        queries: list[str] | None = KEEP,
        networks: list[Network] | None | list[str] = KEEP,
        condition: str | None = KEEP,
        condition_language: str | None = KEEP,
        breakout: float | None = KEEP,
        write: str | None = KEEP,
        transcript: bool | None = KEEP,
        every_minutes: int = KEEP,
        hour: int | None = KEEP,
        timezone: str | None = KEEP,
        email: bool | None = KEEP,
        telegram: bool | None = KEEP,
        slack_url: str | None = KEEP,
        discord_url: str | None = KEEP,
        webhook_url: str | None = KEEP,
        language: str | None = KEEP,
        media: Literal["text", "image", "video", "short", "live"] | None = KEEP,
        min_likes: int | None = KEEP,
        min_views: int | None = KEEP,
        min_followers: int | None = KEEP,
        author: str | None = KEEP,
        community: str | None = KEEP,
        no_replies: bool | None = KEEP,
        mute: list[str] | None = KEEP,
    ) -> AlertAnswer:
        """Watch accounts, posts, profiles, numbers, trends, or words in several networks, and be told of what matters.

        watch: What to tell of. New `posts` (accounts or words), `replies` an account writes, `comments` under a post or with your words
            (Reddit, Hacker News), `ads` of a page or with your words, `followers` an account gains or whom it starts `following` (X,
            Bluesky, Mastodon), changes of a `profile` (name, bio, links, verified mark; on Twitch, that a stream began), `numbers` that
            come to `reach`, new `accounts` or `jobs` (LinkedIn) found by words, new `trends` of `networks`, or with `queries` the trends in
            a subject: each check groups the words' newly popular posts into a few themes, told in one message. `problems`: what people
            complain about in `targets` (communities, such as subreddits) or under `queries`: their new posts and top answers are made into
            a report of up to 6 problems a product or service could solve, each with how many people told of it, quotes with links, and
            whether it came back. `posts` when left out.
        region: With watch=trends: a country, such as PL; with `queries`, only posts made there.
        reach: With watch=numbers: tell when the number of the account or post in `targets` comes to this. With watch=posts and `targets`:
            only posts that come to it, such as 100,000 views.
        look: AI also sees the pictures and stills of the videos, for a `condition` or `write` about what is shown, such as `there is a cow
            in it`. 2 credits more a post AI reads; the stills of a video cost what `get_video` does, for videos of up to 3 minutes, else
            its cover is seen.
        targets: Profiles, channels or communities: their URLs, or a name after its network, such as `x:OpenAI`. With watch=comments the
            links of posts, with watch=numbers either.
        queries: Words to search for, each in every one of `networks`. Of two words Reddit looks for the phrase, of three and more for posts
            that hold them: give short ones people write.
        networks: Where to search for `queries`, or whose trends to watch.
        condition: In your words, what must be true of a post, comment, account, ad, job, trend or change to reach you, such as `someone
            asks which tool to use for scheduling posts` or `they sell shoes`. AI reads each and passes on only those that meet it, with the
            reason. With watch=problems, free: which troubles to look for, such as `only landlords with a few flats`.
        condition_language: The language AI writes to the user in, by its English name, such as Ukrainian: a report of problems, the themes
            of trends, its reasons. Give the one the user speaks, also when the posts and `condition` are in another. Left out: that of
            `condition`, else English.
        breakout: Only posts that take off: at least this many times the account's usual views, or likes where the network shows no views. 3
            is a good start. For `targets`.
        write: What AI writes under each post sent, such as `a two-line summary` or `a draft of a helpful reply`. Not with watch=problems,
            which comes as a written report.
        transcript: Send the words said in a video with it, at the price of `get_transcript`, for posts that are sent. `write` is then
            written from them. A message holds how they begin, the monitor's page and your webhook all of them. One without captions is
            listened to when it is no longer than 3 minutes.
        every_minutes: Minutes between checks, from 1 on: 60 is hourly, 1440 daily, 10080 weekly, on Mondays; past a day, whole days. Each
            check is paid, so half as often costs half as much. What one check finds comes in one message. Left out: 60, and with
            watch=problems 10080.
        hour: The hour a daily or weekly monitor writes at, in `timezone`.
        timezone: Such as Europe/Warsaw.
        email: Send to the account's email. On when no other way is given.
        telegram: Send to the Telegram chat connected in the dashboard.
        slack_url: A Slack incoming webhook: https://hooks.slack.com/services/...
        discord_url: A Discord channel's webhook: https://discord.com/api/webhooks/...
        webhook_url: An https address that gets a signed POST for each event.
        language: With `queries`: only posts in this language, on a network whose search can tell it (not Reddit). The language AI writes in
            is `condition_language`.
        media: Only posts with this.
        min_likes: With `queries`: only posts with at least this many likes when found.
        min_views: With `queries` on TikTok alone: videos on the words that have come to this many views, such as 100000. It watches
            TikTok's most liked videos of the last 7 days and tells each once, the first check it is seen past the number; those past it
            when the monitor begins are not told, and a video never among the most liked is not seen.
        min_followers: With watch=followers or following, or accounts found by `queries`: only accounts with at least this many followers.
            It is cut for free, before AI reads or anything is charged; an account whose network shows no count is left out.
        author: With `queries`: only posts by this account.
        community: With `queries`: only inside this subreddit, channel or group.
        no_replies: With `queries`: leave replies out.
        mute: Handles whose posts never come, on any of its networks: neither sent, read by AI nor charged.
        """
        given = {
            "name": name, "watch": watch, "region": region, "reach": reach, "look": look, "targets": targets, "queries":
            queries, "networks": networks, "condition": condition, "condition_language": condition_language, "breakout":
            breakout, "write": write, "transcript": transcript, "every_minutes": every_minutes, "hour": hour, "timezone":
            timezone, "email": email, "telegram": telegram, "slack_url": slack_url, "discord_url": discord_url, "webhook_url":
            webhook_url, "language": language, "media": media, "min_likes": min_likes, "min_views": min_views, "min_followers":
            min_followers, "author": author, "community": community, "no_replies": no_replies, "mute": mute,
        }
        return self._call("POST", "/v1/alerts", None, {k: v for k, v in given.items() if v is not KEEP})

    def preview_alert(
        self,
        *,
        name: str | None = KEEP,
        watch: Literal["posts", "replies", "comments", "ads", "followers", "following", "profile", "numbers", "accounts", "jobs", "trends", "problems"] | None = KEEP,
        region: str | None = KEEP,
        reach: Reach | None = KEEP,
        look: bool | None = KEEP,
        targets: list[str] | None = KEEP,
        queries: list[str] | None = KEEP,
        networks: list[Network] | None | list[str] = KEEP,
        condition: str | None = KEEP,
        condition_language: str | None = KEEP,
        breakout: float | None = KEEP,
        write: str | None = KEEP,
        transcript: bool | None = KEEP,
        every_minutes: int = KEEP,
        hour: int | None = KEEP,
        timezone: str | None = KEEP,
        email: bool | None = KEEP,
        telegram: bool | None = KEEP,
        slack_url: str | None = KEEP,
        discord_url: str | None = KEEP,
        webhook_url: str | None = KEEP,
        language: str | None = KEEP,
        media: Literal["text", "image", "video", "short", "live"] | None = KEEP,
        min_likes: int | None = KEEP,
        min_views: int | None = KEEP,
        min_followers: int | None = KEEP,
        author: str | None = KEEP,
        community: str | None = KEEP,
        no_replies: bool | None = KEEP,
        mute: list[str] | None = KEEP,
    ) -> PreviewAnswer:
        """What stands there now as this monitor would treat it. Nothing is saved or sent. It costs one check, and 1 credit for each post AI reads, 10 at most, 3 where it sees the pictures.

        watch: What to tell of. New `posts` (accounts or words), `replies` an account writes, `comments` under a post or with your words
            (Reddit, Hacker News), `ads` of a page or with your words, `followers` an account gains or whom it starts `following` (X,
            Bluesky, Mastodon), changes of a `profile` (name, bio, links, verified mark; on Twitch, that a stream began), `numbers` that
            come to `reach`, new `accounts` or `jobs` (LinkedIn) found by words, new `trends` of `networks`, or with `queries` the trends in
            a subject: each check groups the words' newly popular posts into a few themes, told in one message. `problems`: what people
            complain about in `targets` (communities, such as subreddits) or under `queries`: their new posts and top answers are made into
            a report of up to 6 problems a product or service could solve, each with how many people told of it, quotes with links, and
            whether it came back. `posts` when left out.
        region: With watch=trends: a country, such as PL; with `queries`, only posts made there.
        reach: With watch=numbers: tell when the number of the account or post in `targets` comes to this. With watch=posts and `targets`:
            only posts that come to it, such as 100,000 views.
        look: AI also sees the pictures and stills of the videos, for a `condition` or `write` about what is shown, such as `there is a cow
            in it`. 2 credits more a post AI reads; the stills of a video cost what `get_video` does, for videos of up to 3 minutes, else
            its cover is seen.
        targets: Profiles, channels or communities: their URLs, or a name after its network, such as `x:OpenAI`. With watch=comments the
            links of posts, with watch=numbers either.
        queries: Words to search for, each in every one of `networks`. Of two words Reddit looks for the phrase, of three and more for posts
            that hold them: give short ones people write.
        networks: Where to search for `queries`, or whose trends to watch.
        condition: In your words, what must be true of a post, comment, account, ad, job, trend or change to reach you, such as `someone
            asks which tool to use for scheduling posts` or `they sell shoes`. AI reads each and passes on only those that meet it, with the
            reason. With watch=problems, free: which troubles to look for, such as `only landlords with a few flats`.
        condition_language: The language AI writes to the user in, by its English name, such as Ukrainian: a report of problems, the themes
            of trends, its reasons. Give the one the user speaks, also when the posts and `condition` are in another. Left out: that of
            `condition`, else English.
        breakout: Only posts that take off: at least this many times the account's usual views, or likes where the network shows no views. 3
            is a good start. For `targets`.
        write: What AI writes under each post sent, such as `a two-line summary` or `a draft of a helpful reply`. Not with watch=problems,
            which comes as a written report.
        transcript: Send the words said in a video with it, at the price of `get_transcript`, for posts that are sent. `write` is then
            written from them. A message holds how they begin, the monitor's page and your webhook all of them. One without captions is
            listened to when it is no longer than 3 minutes.
        every_minutes: Minutes between checks, from 1 on: 60 is hourly, 1440 daily, 10080 weekly, on Mondays; past a day, whole days. Each
            check is paid, so half as often costs half as much. What one check finds comes in one message. Left out: 60, and with
            watch=problems 10080.
        hour: The hour a daily or weekly monitor writes at, in `timezone`.
        timezone: Such as Europe/Warsaw.
        email: Send to the account's email. On when no other way is given.
        telegram: Send to the Telegram chat connected in the dashboard.
        slack_url: A Slack incoming webhook: https://hooks.slack.com/services/...
        discord_url: A Discord channel's webhook: https://discord.com/api/webhooks/...
        webhook_url: An https address that gets a signed POST for each event.
        language: With `queries`: only posts in this language, on a network whose search can tell it (not Reddit). The language AI writes in
            is `condition_language`.
        media: Only posts with this.
        min_likes: With `queries`: only posts with at least this many likes when found.
        min_views: With `queries` on TikTok alone: videos on the words that have come to this many views, such as 100000. It watches
            TikTok's most liked videos of the last 7 days and tells each once, the first check it is seen past the number; those past it
            when the monitor begins are not told, and a video never among the most liked is not seen.
        min_followers: With watch=followers or following, or accounts found by `queries`: only accounts with at least this many followers.
            It is cut for free, before AI reads or anything is charged; an account whose network shows no count is left out.
        author: With `queries`: only posts by this account.
        community: With `queries`: only inside this subreddit, channel or group.
        no_replies: With `queries`: leave replies out.
        mute: Handles whose posts never come, on any of its networks: neither sent, read by AI nor charged.
        """
        given = {
            "name": name, "watch": watch, "region": region, "reach": reach, "look": look, "targets": targets, "queries":
            queries, "networks": networks, "condition": condition, "condition_language": condition_language, "breakout":
            breakout, "write": write, "transcript": transcript, "every_minutes": every_minutes, "hour": hour, "timezone":
            timezone, "email": email, "telegram": telegram, "slack_url": slack_url, "discord_url": discord_url, "webhook_url":
            webhook_url, "language": language, "media": media, "min_likes": min_likes, "min_views": min_views, "min_followers":
            min_followers, "author": author, "community": community, "no_replies": no_replies, "mute": mute,
        }
        return self._call("POST", "/v1/alerts/preview", None, {k: v for k, v in given.items() if v is not KEEP}, keyed=True)

    def list_events(
        self,
        *,
        alert_id: str | None = None,
        show: Literal["sent", "skipped", "all"] | None = None,
        limit: int | None = None,
        cursor: str | None = None,
    ) -> Events:
        """What monitors found, newest first

        show: `sent`: what was sent. `skipped`: what AI turned away, with the reason. `all`: both.
        """
        return self._call("GET", "/v1/alerts/events", {"alert_id": alert_id, "show": show, "limit": limit, "cursor": cursor})

    def get_alert(self, alert_id: str) -> AlertAnswer:
        """Get a monitor"""
        return self._call("GET", f"/v1/alerts/{_part(alert_id)}")

    def update_alert(
        self,
        alert_id: str,
        *,
        name: str | None = KEEP,
        watch: Literal["posts", "replies", "comments", "ads", "followers", "following", "profile", "numbers", "accounts", "jobs", "trends", "problems"] | None = KEEP,
        region: str | None = KEEP,
        reach: Reach | None = KEEP,
        look: bool | None = KEEP,
        targets: list[str] | None = KEEP,
        queries: list[str] | None = KEEP,
        networks: list[Network] | None | list[str] = KEEP,
        condition: str | None = KEEP,
        condition_language: str | None = KEEP,
        breakout: float | None = KEEP,
        write: str | None = KEEP,
        transcript: bool | None = KEEP,
        every_minutes: int | None = KEEP,
        hour: int | None = KEEP,
        timezone: str | None = KEEP,
        email: bool | None = KEEP,
        telegram: bool | None = KEEP,
        slack_url: str | None = KEEP,
        discord_url: str | None = KEEP,
        webhook_url: str | None = KEEP,
        language: str | None = KEEP,
        media: Literal["text", "image", "video", "short", "live"] | None = KEEP,
        min_likes: int | None = KEEP,
        min_views: int | None = KEEP,
        min_followers: int | None = KEEP,
        author: str | None = KEEP,
        community: str | None = KEEP,
        no_replies: bool | None = KEEP,
        mute: list[str] | None = KEEP,
        paused: bool | None = KEEP,
    ) -> AlertAnswer:
        """Change, pause or resume a monitor

        watch: What to tell of. New `posts` (accounts or words), `replies` an account writes, `comments` under a post or with your words
            (Reddit, Hacker News), `ads` of a page or with your words, `followers` an account gains or whom it starts `following` (X,
            Bluesky, Mastodon), changes of a `profile` (name, bio, links, verified mark; on Twitch, that a stream began), `numbers` that
            come to `reach`, new `accounts` or `jobs` (LinkedIn) found by words, new `trends` of `networks`, or with `queries` the trends in
            a subject: each check groups the words' newly popular posts into a few themes, told in one message. `problems`: what people
            complain about in `targets` (communities, such as subreddits) or under `queries`: their new posts and top answers are made into
            a report of up to 6 problems a product or service could solve, each with how many people told of it, quotes with links, and
            whether it came back. `posts` when left out.
        region: With watch=trends: a country, such as PL; with `queries`, only posts made there.
        reach: With watch=numbers: tell when the number of the account or post in `targets` comes to this. With watch=posts and `targets`:
            only posts that come to it, such as 100,000 views.
        look: AI also sees the pictures and stills of the videos, for a `condition` or `write` about what is shown, such as `there is a cow
            in it`. 2 credits more a post AI reads; the stills of a video cost what `get_video` does, for videos of up to 3 minutes, else
            its cover is seen.
        targets: Profiles, channels or communities: their URLs, or a name after its network, such as `x:OpenAI`. With watch=comments the
            links of posts, with watch=numbers either.
        queries: Words to search for, each in every one of `networks`. Of two words Reddit looks for the phrase, of three and more for posts
            that hold them: give short ones people write.
        networks: Where to search for `queries`, or whose trends to watch.
        condition: In your words, what must be true of a post, comment, account, ad, job, trend or change to reach you, such as `someone
            asks which tool to use for scheduling posts` or `they sell shoes`. AI reads each and passes on only those that meet it, with the
            reason. With watch=problems, free: which troubles to look for, such as `only landlords with a few flats`.
        condition_language: The language AI writes to the user in, by its English name, such as Ukrainian: a report of problems, the themes
            of trends, its reasons. Give the one the user speaks, also when the posts and `condition` are in another. Left out: that of
            `condition`, else English.
        breakout: Only posts that take off: at least this many times the account's usual views, or likes where the network shows no views. 3
            is a good start. For `targets`.
        write: What AI writes under each post sent, such as `a two-line summary` or `a draft of a helpful reply`. Not with watch=problems,
            which comes as a written report.
        transcript: Send the words said in a video with it, at the price of `get_transcript`, for posts that are sent. `write` is then
            written from them. A message holds how they begin, the monitor's page and your webhook all of them. One without captions is
            listened to when it is no longer than 3 minutes.
        every_minutes: Minutes between checks, from 1 on: 60 is hourly, 1440 daily, 10080 weekly, on Mondays; past a day, whole days. Each
            check is paid, so half as often costs half as much. What one check finds comes in one message.
        hour: The hour a daily or weekly monitor writes at, in `timezone`.
        timezone: Such as Europe/Warsaw.
        email: Send to the account's email. On when no other way is given.
        telegram: Send to the Telegram chat connected in the dashboard.
        slack_url: A Slack incoming webhook: https://hooks.slack.com/services/...
        discord_url: A Discord channel's webhook: https://discord.com/api/webhooks/...
        webhook_url: An https address that gets a signed POST for each event.
        language: With `queries`: only posts in this language, on a network whose search can tell it (not Reddit). The language AI writes in
            is `condition_language`.
        media: Only posts with this.
        min_likes: With `queries`: only posts with at least this many likes when found.
        min_views: With `queries` on TikTok alone: videos on the words that have come to this many views, such as 100000. It watches
            TikTok's most liked videos of the last 7 days and tells each once, the first check it is seen past the number; those past it
            when the monitor begins are not told, and a video never among the most liked is not seen.
        min_followers: With watch=followers or following, or accounts found by `queries`: only accounts with at least this many followers.
            It is cut for free, before AI reads or anything is charged; an account whose network shows no count is left out.
        author: With `queries`: only posts by this account.
        community: With `queries`: only inside this subreddit, channel or group.
        no_replies: With `queries`: leave replies out.
        mute: Handles whose posts never come, on any of its networks: neither sent, read by AI nor charged.
        """
        given = {
            "name": name, "watch": watch, "region": region, "reach": reach, "look": look, "targets": targets, "queries":
            queries, "networks": networks, "condition": condition, "condition_language": condition_language, "breakout":
            breakout, "write": write, "transcript": transcript, "every_minutes": every_minutes, "hour": hour, "timezone":
            timezone, "email": email, "telegram": telegram, "slack_url": slack_url, "discord_url": discord_url, "webhook_url":
            webhook_url, "language": language, "media": media, "min_likes": min_likes, "min_views": min_views, "min_followers":
            min_followers, "author": author, "community": community, "no_replies": no_replies, "mute": mute, "paused": paused,
        }
        return self._call("PATCH", f"/v1/alerts/{_part(alert_id)}", None, {k: v for k, v in given.items() if v is not KEEP})

    def delete_alert(self, alert_id: str) -> None:
        """Delete a monitor and its feed"""
        return self._call("DELETE", f"/v1/alerts/{_part(alert_id)}")

    def test_alert(self, alert_id: str) -> TestAnswer:
        """Send a sample by each channel"""
        return self._call("POST", f"/v1/alerts/{_part(alert_id)}/test")
