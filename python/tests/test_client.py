"""python3 -m unittest discover -s sdk/python/tests      (a server of its own; nothing outside is called)"""
import base64
import hashlib
import hmac
import json
import sys
import threading
import time
import unittest
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest import mock
from urllib.parse import parse_qs, urlsplit

sys.path.insert(0, str(Path(__file__).parents[1]))
from socialscraper import Client, SocialScraperError, StillRunning, verify_webhook  # noqa: E402


def failed(code, retryable=False, **details):
    return {"error": {"code": code, "message": "why", "retryable": retryable, "details": details or None, "request_id": "r1"}}


RUNNING = {"job": {"id": "j1", "state": "running", "url": "/v1/jobs/j1"}}


class Fake(BaseHTTPRequestHandler):
    def answer(self):
        body = self.rfile.read(int(self.headers.get("content-length", 0)))
        at = urlsplit(self.path)
        self.server.seen.append({"method": self.command, "path": at.path, "query": {k: v[0] for k, v in parse_qs(at.query).items()},
                                 "headers": {k.lower(): v for k, v in self.headers.items()}, "body": json.loads(body) if body else None})
        status, said, *more = self.server.script.pop(0)
        raw = said if isinstance(said, bytes) else json.dumps(said).encode() if said is not None else b""
        self.send_response(status)
        for k, v in ({"content-length": str(len(raw))} | (more[0] if more else {})).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    do_GET = do_POST = do_PATCH = do_DELETE = answer

    def log_message(self, *_):
        pass


class Calls(unittest.TestCase):
    def setUp(self):
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Fake)
        self.server.seen, self.server.script = [], []
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.client = Client("ssk_test", api_url=f"http://127.0.0.1:{self.server.server_port}/v1")
        nap = mock.patch("socialscraper.client.time.sleep")
        self.slept = nap.start()
        self.addCleanup(lambda: (nap.stop(), self.server.shutdown(), self.server.server_close()))

    def script(self, *answers):
        self.server.script[:] = answers
        return self.server.seen

    def test_a_call_carries_the_key_and_only_what_was_given(self):
        seen = self.script((200, {"data": []}))
        self.client.list_posts("a b&c", network="x", since=date(2026, 12, 1))
        self.assertEqual((seen[0]["path"], seen[0]["query"]), ("/v1/posts", {"target": "a b&c", "network": "x", "since": "2026-12-01"}))
        self.assertEqual(seen[0]["headers"]["authorization"], "Bearer ssk_test")
        self.script((200, {"results": {}}))
        self.client.search_many("a", networks=["x", "bluesky"], no_replies=True)
        self.assertEqual(seen[1]["query"], {"query": "a", "networks": "x,bluesky", "no_replies": "true"})

    def test_a_busy_answer_is_asked_again_under_one_key(self):
        seen = self.script((503, failed("source_unavailable", True)), (429, failed("rate_limited", True, retry_after=7)), (502, b"<html>"), (200, {"data": 1}))
        self.assertEqual(self.client.get_post("u")["data"], 1)
        self.assertEqual(len({s["headers"]["idempotency-key"] for s in seen}), 1)
        self.assertEqual([c.args[0] for c in self.slept.call_args_list], [1, 7, 4])

    def test_a_pause_past_the_wait_is_not_slept(self):
        seen = self.script(*[(503, failed("source_unavailable", True, retry_after=1_900_000))] * 9)
        with self.assertRaises(SocialScraperError) as e:
            self.client.get_post("u")
        self.assertEqual((e.exception.code, e.exception.retry_after, len(seen)), ("source_unavailable", 1_900_000, 1))
        self.slept.assert_not_called()

    def test_the_pause_the_server_asks_for_is_taken_and_a_long_one_is_left_to_the_caller(self):
        seen = self.script((503, failed("source_unavailable", True), {"Retry-After": "3"}), (200, {"data": 1}))
        self.assertEqual(self.client.get_post("u")["data"], 1)
        self.assertEqual(([c.args[0] for c in self.slept.call_args_list], len(seen)), ([3], 2))
        seen = self.script(*[(503, failed("source_unavailable", True), {"Retry-After": "60"})] * 9)
        with self.assertRaises(SocialScraperError) as e:
            self.client.get_post("u")
        self.assertEqual((e.exception.retry_after, len(seen), len(self.slept.call_args_list)), (60, 3, 1))  # one more ask, none slept

    def test_a_final_error_is_raised_at_once_by_code(self):
        seen = self.script((404, failed("not_found")))
        with self.assertRaises(SocialScraperError) as e:
            self.client.get_post("u")
        self.assertEqual((e.exception.code, e.exception.status, e.exception.request_id, len(seen)), ("not_found", 404, "r1", 1))

    def test_it_gives_up_after_five_tries(self):
        seen = self.script(*[(503, failed("unavailable", True))] * 9)
        with self.assertRaises(SocialScraperError):
            self.client.get_post("u")
        self.assertEqual(len(seen), 5)

    def test_a_long_call_is_waited_for(self):
        seen = self.script((202, RUNNING, {"Retry-After": "7"}), (202, RUNNING), (409, failed("in_progress", True), {"Retry-After": "60"}),
                           (200, {"data": "words"}))
        self.assertEqual(self.client.get_transcript("u")["data"], "words")
        self.assertEqual([s["path"] for s in seen], ["/v1/transcript", "/v1/jobs/j1", "/v1/jobs/j1", "/v1/jobs/j1"])
        # When its 202 says, else every 5 s; the same request still going on is asked again as soon.
        self.assertEqual([round(c.args[0]) for c in self.slept.call_args_list], [7, 5, 5])

    def test_a_call_too_long_names_its_job(self):
        self.client.wait = -1
        self.script((202, RUNNING))
        with self.assertRaises(StillRunning) as e:
            self.client.get_video("u")
        self.assertEqual(e.exception.job_id, "j1")

    def test_a_wait_that_fails_names_its_job_and_the_same_call_again_buys_nothing_twice(self):
        """The job had begun, and is paid for when it ends; then the way to it answered 503 with a pause too long to take. The error
        said nothing of the job, and the same call made again went out under a new key: a second paid one."""
        seen = self.script((202, RUNNING), (503, failed("unavailable", True), {"Retry-After": "60"}), (200, {"data": "other"}),
                           (200, {"data": "words"}), (200, {"data": "new"}))
        with self.assertRaises(SocialScraperError) as e:
            self.client.get_transcript("u")
        self.assertEqual((e.exception.code, e.exception.retry_after, e.exception.job_id, e.exception.job_url),
                         ("unavailable", 60, "j1", f"http://127.0.0.1:{self.server.server_port}/v1/jobs/j1"))
        self.client.get_transcript("another")  # another question: a key of its own
        self.assertEqual(self.client.get_transcript("u")["data"], "words")  # the same one: under the key it began with, the server gives that job
        self.client.get_transcript("u")  # asked once more after its answer came: a new call
        keys = [s["headers"].get("idempotency-key") for s in seen]
        self.assertEqual((keys[3], keys[1]), (keys[0], None))
        self.assertEqual(len({keys[0], keys[2], keys[4]}), 3)

    def test_a_call_whose_end_is_not_known_keeps_its_key_and_a_refused_one_does_not(self):
        seen = self.script(*[(503, failed("unavailable", True))] * 5, (404, failed("not_found")), (200, {"data": 1}))
        with self.assertRaises(SocialScraperError) as e:
            self.client.get_post("u")  # given up on after five tries: it may have begun
        self.assertIsNone(e.exception.job_id)
        with self.assertRaises(SocialScraperError):
            self.client.get_post("u")  # the same key; now the server says no for good
        self.client.get_post("u")
        keys = [s["headers"]["idempotency-key"] for s in seen]
        self.assertEqual((len(set(keys[:6])), keys[6] != keys[0]), (1, True))
        self.client.wait = -1
        self.script((202, RUNNING), (202, RUNNING))
        for _ in range(2):  # too long to wait for, twice: the second asks for the same work, not for new
            with self.assertRaises(StillRunning) as e:
                self.client.get_video("u")
            self.assertEqual((e.exception.job_id, e.exception.job_url), ("j1", f"http://127.0.0.1:{self.server.server_port}/v1/jobs/j1"))
        self.assertEqual(seen[7]["headers"]["idempotency-key"], seen[8]["headers"]["idempotency-key"])

    def test_each_reads_no_page_past_the_last_item_needed(self):
        page = lambda items, cursor: (200, {"data": items, "page": {"cursor": cursor, "has_more": bool(cursor)}})  # noqa: E731
        seen = self.script(page([1, 2], "c1"), page([3, 4], "c2"), page([5], None))
        self.assertEqual(list(self.client.each("list_posts", "u", most=4, limit=2)), [1, 2, 3, 4])
        self.assertEqual([s["query"].get("cursor") for s in seen], [None, "c1"])
        self.script(page([1], "c1"), page([2], None))
        self.assertEqual(list(self.client.each("list_posts", target="u")), [1, 2])

    def test_a_change_is_sent_once_and_clears_only_what_is_none(self):
        seen = self.script((503, failed("unavailable", True)))
        with self.assertRaises(SocialScraperError):
            self.client.create_alert(targets=["u"], every_minutes=60)
        self.assertEqual((len(seen), seen[0]["body"]), (1, {"targets": ["u"], "every_minutes": 60}))
        self.script((200, {"data": {}}), (204, None))
        self.client.update_alert("m/1", webhook_url=None)
        self.assertEqual((seen[1]["method"], seen[1]["path"], seen[1]["body"]), ("PATCH", "/v1/alerts/m%2F1", {"webhook_url": None}))
        self.assertIsNone(self.client.delete_alert("m"))

    def test_a_change_with_a_key_is_sent_again_under_the_same_one(self):
        seen = self.script((503, failed("unavailable", True)), (201, {"data": {"id": "b"}}))
        self.assertEqual(self.client.create_batch("get_profile", ["u"], options={})["data"]["id"], "b")
        self.assertEqual(seen[0]["body"], {"operation": "get_profile", "targets": ["u"], "options": {}})
        self.assertTrue(seen[0]["headers"]["idempotency-key"] and seen[0]["headers"]["idempotency-key"] == seen[1]["headers"]["idempotency-key"])

    def test_an_answer_cut_short_is_asked_again(self):
        seen = self.script((200, b'{"data": ', {"content-length": "50", "connection": "close"}), (200, {"data": 1}))
        self.assertEqual(self.client.get_usage(), {"data": 1})
        self.assertEqual(len(seen), 2)

    def test_the_key_never_follows_a_redirect(self):
        seen = self.script((302, None, {"location": f"http://127.0.0.1:{self.server.server_port}/elsewhere"}))
        with self.assertRaises(SocialScraperError):
            self.client.get_usage()
        self.assertEqual(len(seen), 1)


class Webhooks(unittest.TestCase):
    def test_only_our_own_fresh_event_is_read(self):
        secret, body, at = "whsec_" + base64.b64encode(b"k" * 24).decode(), b'{"type":"post"}', str(int(time.time()))
        mark = "v1," + base64.b64encode(hmac.new(b"k" * 24, b"e1." + at.encode() + b"." + body, hashlib.sha256).digest()).decode()
        headers = {"Webhook-Id": "e1", "Webhook-Timestamp": at, "Webhook-Signature": f"v1,bad {mark}"}
        self.assertEqual(verify_webhook(secret, headers, body), {"type": "post"})
        for wrong, said in (({**headers, "Webhook-Timestamp": "1"}, body), (headers, b'{"type":"x"}'), ({}, body)):
            with self.assertRaises(ValueError):
                verify_webhook(secret, wrong, said)


if __name__ == "__main__":
    unittest.main()
