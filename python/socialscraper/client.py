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

VERSION = "0.1.3"
#: Another one: `api_url=` or SOCIALSCRAPER_API_URL.
API_URL = "https://api.socialscraper.ai"
TRIES = 5
#: An option left as it is: a monitor's field given as None is cleared, one not given stays.
KEEP: Any = object()


class SocialScraperError(Exception):
    """A call that failed; failed calls are free. Decide by `code`: it never changes, while the message may."""

    def __init__(self, code: str, message: str, status: int = 0, retryable: bool = False, request_id: str | None = None,
                 details: dict[str, Any] | None = None) -> None:
        super().__init__(f"{code}: {message}")
        self.code, self.message, self.status, self.retryable = code, message, status, retryable
        self.request_id, self.details = request_id, details or {}


class StillRunning(SocialScraperError):
    """The work took longer than `wait`. It goes on: `client.get_job(job_id)` gives its answer, free, for a day."""

    def __init__(self, job_id: str) -> None:
        super().__init__("still_running", f"The work goes on as job {job_id}: ask for it with get_job.", 202, True)
        self.job_id = job_id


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
        """`timeout`: seconds one request may take. `wait`: seconds a long call is waited for before `StillRunning`, and the
        longest pause taken before a busy one is tried again."""
        self._key = api_key or os.environ.get("SOCIALSCRAPER_API_KEY", "")
        self._url = (api_url or os.environ.get("SOCIALSCRAPER_API_URL") or API_URL).rstrip("/").removesuffix("/v1")
        if not self._key:
            raise ValueError("Give `api_key`, or set SOCIALSCRAPER_API_KEY: a key from the dashboard, ssk_...")
        if not self._url:
            raise ValueError("Give `api_url`, or set SOCIALSCRAPER_API_URL.")
        self.timeout, self.wait = timeout, wait
        self._opener = request.build_opener(_Stay)

    def _send(self, method: str, path: str, headers: Mapping[str, str], body: bytes | None) -> tuple[int, dict[str, Any]]:
        ask = request.Request(self._url + path, data=body, method=method, headers={
            "Authorization": f"Bearer {self._key}", "Accept": "application/json", "User-Agent": f"socialscraper-python/{VERSION}", **headers})
        try:
            with self._opener.open(ask, timeout=self.timeout) as answer:
                status, raw = answer.status, answer.read()
        except error.HTTPError as failed:
            with failed:
                status, raw = failed.code, failed.read()
        except (OSError, HTTPException) as lost:  # the line dropped, or nothing answered in time
            return 0, {"error": {"code": "offline", "message": str(lost), "retryable": True}}
        try:
            return status, json.loads(raw) if raw else {}
        except ValueError:
            return status, {"error": {"code": "unavailable", "message": f"The server answered {status} with no JSON.", "retryable": status >= 500}}

    def _call(self, method: str, path: str, query: Mapping[str, Any] | None = None, body: Mapping[str, Any] | None = None,
              keyed: bool = False) -> Any:
        """One call, tried again where that is safe. A read, and a change that is `keyed`, carries one idempotency key through its tries,
        so it is done and paid for once."""
        asked = parse.urlencode({k: _text(v) for k, v in (query or {}).items() if v is not None})
        safe = keyed or method == "GET"
        headers = ({"Idempotency-Key": str(uuid.uuid4())} if safe else {}) | ({"Content-Type": "application/json"} if body is not None else {})
        data = json.dumps(body, default=_text).encode() if body is not None else None
        at, tries, until, job = f"{path}?{asked}" if asked else path, 0, time.monotonic() + self.wait, None
        while True:
            status, answer = self._send(method, at, headers, data)
            failed = answer.get("error") if isinstance(answer, dict) else None
            if status == 202 or (failed and failed["code"] == "in_progress"):
                if status == 202:
                    job = answer["job"]["id"]
                    at, headers = f"/v1/jobs/{job}", {}
                if time.monotonic() > until:
                    if job:
                        raise StillRunning(job)
                else:
                    time.sleep(3)
                    continue
            if not failed and 200 <= status < 300:
                return answer or None
            failed = failed or {"code": "unavailable", "message": f"The server answered {status}."}
            tries += 1
            # What changes something is sent again only when the API says it did not begin.
            again = failed.get("retryable") and (safe or failed["code"] == "rate_limited")
            pause = (failed.get("details") or {}).get("retry_after") or 2 ** (tries - 1)
            # A spent allowance may come back in weeks: a pause past `wait` is the caller's to decide.
            if not again or tries >= TRIES or time.monotonic() + pause > until:
                raise SocialScraperError(failed["code"], failed["message"], status, bool(failed.get("retryable")), failed.get("request_id"),
                                         failed.get("details"))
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
