"""One small client over the REST API: a call, a list page by page, a long call waited for, errors by code. Standard library only."""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import time
import uuid
from collections.abc import Iterator, Mapping
from datetime import date
from http.client import HTTPException
from typing import Any
from urllib import error, parse, request

VERSION = "0.1.14"
#: Another one: `api_url=` or SOCIALSCRAPER_API_URL.
API_URL = "https://api.socialscraper.ai"
TRIES = 5
#: Seconds between asks for a long call's answer, where its 202 does not say (its `Retry-After`).
POLL = 5
#: The longest pause one call takes before it asks again. A longer one the server asks for is the caller's to decide: the error says when.
MOST_PAUSE = 30
#: An option left as it is: an alert's field given as None is cleared, one not given stays.
KEEP: Any = object()
#: Calls whose end is not known that a client remembers the keys of, the newest.
KEPT = 1000


class SocialScraperError(Exception):
    """A call that failed; failed calls are free. Decide by `code`: it never changes, while the message may."""

    def __init__(self, code: str, message: str, status: int = 0, retryable: bool = False, request_id: str | None = None,
                 details: dict[str, Any] | None = None, retry_after: float | None = None, job_id: str | None = None,
                 job_url: str | None = None) -> None:
        super().__init__(f"{code}: {message}")
        self.code, self.message, self.status, self.retryable = code, message, status, retryable
        #: Seconds to wait before the same call is asked again, where the server said (`details.retry_after` or `Retry-After`).
        self.request_id, self.details, self.retry_after = request_id, details or {}, retry_after
        #: Set when the call had begun as a job and what failed was the wait for its answer: the work goes on, and is paid for when it
        #: ends. `client.get_job(job_id)` gives its answer, free, for a day; the same call made again on this client goes on with it too.
        self.job_id, self.job_url = job_id, job_url


class StillRunning(SocialScraperError):
    """The work took longer than `wait`. It goes on: `client.get_job(job_id)` gives its answer, free, for a day."""

    def __init__(self, job_id: str, job_url: str | None = None) -> None:
        super().__init__("still_running", f"The work goes on as job {job_id}: ask for it with get_job.", 202, True, job_id=job_id, job_url=job_url)


class _Stay(request.HTTPRedirectHandler):
    """The key goes to the API's own address and nowhere else."""

    def redirect_request(self, *_: Any, **__: Any) -> None:
        return None


def _text(value: Any) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, date):  # a datetime too
        return value.isoformat()
    return ",".join(map(str, value)) if isinstance(value, (list, tuple, set)) else str(value)


class Caller:
    """What every call goes through. `Client` adds a method for each operation."""

    def __init__(self, api_key: str | None = None, *, api_url: str | None = None, timeout: float = 60, wait: float = 900) -> None:
        """`timeout`: seconds one request may take. `wait`: seconds a long call is waited for before `StillRunning`. A busy call is tried
        again after the pause the server asks for, up to `MOST_PAUSE` and within `wait`; a longer one raises at once, with `retry_after`."""
        self._key = api_key or os.environ.get("SOCIALSCRAPER_API_KEY", "")
        self._url = (api_url or os.environ.get("SOCIALSCRAPER_API_URL") or API_URL).rstrip("/").removesuffix("/v1")
        if not self._key:
            raise ValueError("Give `api_key`, or set SOCIALSCRAPER_API_KEY: a key from the dashboard, ssk_...")
        if not self._url:
            raise ValueError("Give `api_url`, or set SOCIALSCRAPER_API_URL.")
        self.timeout, self.wait = timeout, wait
        self._opener = request.build_opener(_Stay)
        #: The very call (method, address, body) -> the key of one whose end is not known.
        self._unsure: dict[str, str] = {}

    def _send(self, method: str, path: str, headers: Mapping[str, str], body: bytes | None) -> tuple[int, dict[str, Any], float | None]:
        """The status, the JSON body and the seconds its `Retry-After` asks to wait (None where it says none, or a date)."""
        ask = request.Request(self._url + path, data=body, method=method, headers={
            "Authorization": f"Bearer {self._key}", "Accept": "application/json", "User-Agent": f"socialscraper-python/{VERSION}", **headers})
        try:
            with self._opener.open(ask, timeout=self.timeout) as answer:
                status, raw, after = answer.status, answer.read(), answer.headers.get("Retry-After", "")
        except error.HTTPError as failed:
            with failed:
                status, raw, after = failed.code, failed.read(), failed.headers.get("Retry-After", "")
        except (OSError, HTTPException) as lost:  # the line dropped, or nothing answered in time
            return 0, {"error": {"code": "offline", "message": str(lost), "retryable": True}}, None
        said = int(after.strip()) if after.strip().isdigit() else None
        try:
            return status, json.loads(raw) if raw else {}, said
        except ValueError:
            return status, {"error": {"code": "unavailable", "message": f"The server answered {status} with no JSON.", "retryable": status >= 500}}, said

    def _kept(self, call: str, key: str | None, failed: SocialScraperError) -> SocialScraperError:
        """The error to raise. When the call may have begun, or goes on as a job, its key is kept for the same call made again: under it
        the server answers with what was begun, so nothing is paid for twice. A final refusal keeps none."""
        if key and failed.retryable:
            self._unsure[call] = key
            while len(self._unsure) > KEPT:
                del self._unsure[next(iter(self._unsure))]
        return failed

    def _call(self, method: str, path: str, query: Mapping[str, Any] | None = None, body: Mapping[str, Any] | None = None,
              keyed: bool = False) -> Any:
        """One call, tried again where that is safe. A read, and a change that is `keyed`, carries one idempotency key through its tries,
        so it is done and paid for once; and through the same call made again, when this one ends with its outcome not known."""
        asked = parse.urlencode({k: _text(v) for k, v in (query or {}).items() if v is not None})
        safe = keyed or method == "GET"
        data = json.dumps(body, default=_text).encode() if body is not None else None
        at, tries, until, job = f"{path}?{asked}" if asked else path, 0, time.monotonic() + self.wait, None
        call = f"{method} {at} {data.decode() if data else ''}"
        key = (self._unsure.pop(call, None) or str(uuid.uuid4())) if safe else None
        headers = ({"Idempotency-Key": key} if key else {}) | ({"Content-Type": "application/json"} if body is not None else {})
        while True:
            status, answer, said = self._send(method, at, headers, data)
            failed = answer.get("error") if isinstance(answer, dict) else None
            if status == 202 or (failed and failed["code"] == "in_progress"):
                if status == 202:
                    job = answer["job"]["id"]
                    at, headers = f"/v1/jobs/{job}", {}
                if time.monotonic() > until:
                    if job:
                        raise self._kept(call, key, StillRunning(job, f"{self._url}/v1/jobs/{job}"))
                else:
                    # A job is asked for when its 202 says; the same request still going on under its key, soon. Never past `wait`.
                    time.sleep(max(0, min((said if status == 202 and said else POLL), MOST_PAUSE, until - time.monotonic())))
                    continue
            if not failed and 200 <= status < 300:
                return answer or None
            failed = failed or {"code": "unavailable", "message": f"The server answered {status}."}
            tries += 1
            # What changes something is sent again only when the API says it did not begin.
            again = failed.get("retryable") and (safe or failed["code"] == "rate_limited")
            told = (failed.get("details") or {}).get("retry_after") or said
            pause = told or 2 ** (tries - 1)
            # A source down for a while, or an allowance spent for weeks: a pause that long is the caller's to decide, told when.
            if not again or tries >= TRIES or pause > MOST_PAUSE or time.monotonic() + pause > until:
                raise self._kept(call, key, SocialScraperError(
                    failed["code"], failed["message"], status, bool(failed.get("retryable")), failed.get("request_id"), failed.get("details"), told,
                    job, job and f"{self._url}/v1/jobs/{job}"))
            time.sleep(pause)

    def pages(self, operation: str, *args: Any, **question: Any) -> Iterator[dict[str, Any]]:
        """A list's answers, page by page: `for answer in client.pages("list_posts", target)`. Each page is a call and costs as one."""
        while True:
            answer = getattr(self, operation)(*args, **question)
            yield answer
            page = answer.get("page") or {}
            if not (page.get("has_more") and page.get("cursor")):
                return
            question["cursor"] = page["cursor"]

    def each(self, operation: str, *args: Any, most: int = 100, **question: Any) -> Iterator[Any]:
        """A list's items, one by one, at most `most`: no page past the last one needed is read or paid for."""
        given = 0
        if most < 1:
            return
        for answer in self.pages(operation, *args, **question):
            for item in answer["data"]:
                yield item
                given += 1
                if given >= most:
                    return


def verify_webhook(secret: str, headers: Mapping[str, str], body: bytes, *, within: float = 300) -> dict[str, Any]:
    """The event of a webhook we sent, or ValueError when its signature or its time is wrong. `body`: the raw bytes, before any parsing."""
    sent = {k.lower(): v for k, v in headers.items()}
    id_, at = sent.get("webhook-id", ""), sent.get("webhook-timestamp", "")
    if not at.isdigit() or abs(time.time() - int(at)) > within:
        raise ValueError("The webhook has no time, or is too old.")
    mark = hmac.new(base64.b64decode(secret.removeprefix("whsec_")), f"{id_}.{at}.".encode() + body, hashlib.sha256).digest()
    ours = "v1," + base64.b64encode(mark).decode()
    if not any(hmac.compare_digest(ours, one) for one in sent.get("webhook-signature", "").split()):
        raise ValueError("The webhook's signature is wrong.")
    return json.loads(body)
