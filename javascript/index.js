// One small client over the REST API: a call, a list page by page, a long call waited for, errors by code. No dependencies.
import { calls } from './calls.js';

const VERSION = '0.1.14';
/** Another one: `apiUrl` or SOCIALSCRAPER_API_URL. */
const API_URL = 'https://api.socialscraper.ai';
const TRIES = 5;
/** Seconds between asks for a long call's answer, where its 202 does not say (its `Retry-After`). */
const POLL = 5;
/** The longest pause one call takes before it asks again. A longer one the server asks for is the caller's to decide: the error says when. */
const MOST_PAUSE = 30;
/** Calls whose end is not known that a client remembers the keys of, the newest. */
const KEPT = 1000;
const env = globalThis.process?.env ?? {};
const pause = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
const text = (value) => (value instanceof Date ? value.toISOString() : Array.isArray(value) ? value.join(',') : String(value));

export class SocialScraperError extends Error {
  constructor(code, message, { status = 0, retryable = false, request_id = null, details, retry_after = null, job_id = null, job_url = null } = {}) {
    super(`${code}: ${message}`);
    // `jobId`: the call had begun as a job, and what failed was the wait for its answer: the work goes on, and is paid for when it ends.
    Object.assign(this, { name: 'SocialScraperError', code, status, retryable, requestId: request_id, details: details ?? {}, retryAfter: retry_after, jobId: job_id, jobUrl: job_url });
  }
}
export class StillRunning extends SocialScraperError {
  constructor(jobId, jobUrl = null) {
    super('still_running', `The work goes on as job ${jobId}: ask for it with getJob.`, { status: 202, retryable: true, job_id: jobId, job_url: jobUrl });
    this.name = 'StillRunning';
  }
}

export class Client {
  #key; #url;
  /** The very call (method, address, body) -> the key of one whose end is not known. */
  #unsure = new Map();
  constructor({ apiKey = env.SOCIALSCRAPER_API_KEY, apiUrl = env.SOCIALSCRAPER_API_URL || API_URL, timeout = 60, wait = 900 } = {}) {
    if (!apiKey) throw new Error('Give `apiKey`, or set SOCIALSCRAPER_API_KEY: a key from the dashboard, ssk_...');
    if (!apiUrl) throw new Error('Give `apiUrl`, or set SOCIALSCRAPER_API_URL.');
    this.#key = apiKey;
    this.#url = apiUrl.replace(/\/+$/, '').replace(/\/v1$/, '');
    this.timeout = timeout;
    this.wait = wait;
  }
  /** The status, the JSON body and the seconds its `Retry-After` asks to wait (null where it says none, or a date). */
  async #send(method, path, headers, body) {
    let response, raw;
    try {
      // `redirect: 'manual'`: the key goes to the API's own address and nowhere else, and a redirect is an answer, not a dropped
      // line tried again (Node gives its 3xx, a browser status 0), as in Python.
      response = await fetch(this.#url + path, { method, body, redirect: 'manual', signal: AbortSignal.timeout(this.timeout * 1000),
        headers: { authorization: `Bearer ${this.#key}`, accept: 'application/json', 'user-agent': `socialscraper-js/${VERSION}`, ...headers } });
      raw = await response.text();
    } catch (lost) { // the line dropped, or nothing answered in time
      return { status: 0, answer: { error: { code: 'offline', message: String(lost?.cause ?? lost), retryable: true } }, said: null };
    }
    const after = response.headers.get('retry-after')?.trim() ?? '';
    const said = /^\d+$/.test(after) ? Number(after) : null;
    try {
      return { status: response.status, answer: raw ? JSON.parse(raw) : null, said };
    } catch {
      return { status: response.status, answer: { error: { code: 'unavailable', message: `The server answered ${response.status} with no JSON.`, retryable: response.status >= 500 } }, said };
    }
  }
  /** One call, tried again where that is safe. A read, and a change that is `keyed`, carries one idempotency key through its tries, so it is done and paid for once; and through the same call made again, when this one ends with its outcome not known. */
  async call(method, path, query = {}, body, keyed = false) {
    const asked = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, text(v)])).toString();
    let at = asked ? `${path}?${asked}` : path;
    const safe = keyed || method === 'GET';
    const sent = body && JSON.stringify(body);
    const call = `${method} ${at} ${sent ?? ''}`;
    const key = safe ? this.#unsure.get(call) ?? crypto.randomUUID() : null;
    this.#unsure.delete(call);
    // The error to throw. When the call may have begun, or goes on as a job, its key is kept for the same call made again: under it the
    // server answers with what was begun, so nothing is paid for twice. A final refusal keeps none.
    const kept = (error) => {
      if (key && error.retryable) {
        this.#unsure.set(call, key);
        while (this.#unsure.size > KEPT) this.#unsure.delete(this.#unsure.keys().next().value);
      }
      return error;
    };
    const jobUrl = (job) => (job ? `${this.#url}/v1/jobs/${job}` : null);
    let headers = { ...(key && { 'idempotency-key': key }), ...(body && { 'content-type': 'application/json' }) };
    const until = Date.now() + this.wait * 1000;
    for (let tries = 0, job; ;) {
      const { status, answer, said } = await this.#send(method, at, headers, sent);
      if (status === 202 || answer?.error?.code === 'in_progress') {
        if (status === 202) { job = answer.job.id; at = `/v1/jobs/${job}`; headers = {}; }
        // A job is asked for when its 202 says; the same request still going on under its key, soon. Never past `wait`.
        if (Date.now() <= until) { await pause(Math.max(0, Math.min(status === 202 && said ? said : POLL, MOST_PAUSE, (until - Date.now()) / 1000))); continue; }
        if (job) throw kept(new StillRunning(job, jobUrl(job)));
      }
      if (!answer?.error && status >= 200 && status < 300) return answer;
      const error = answer?.error ?? { code: 'unavailable', message: `The server answered ${status}.` };
      tries += 1;
      // What changes something is sent again only when the API says it did not begin.
      const again = error.retryable && (safe || error.code === 'rate_limited');
      const told = error.details?.retry_after || said || null;
      const seconds = told || 2 ** (tries - 1);
      // A source down for a while, or an allowance spent for weeks: a pause that long is the caller's to decide, told when.
      if (!again || tries >= TRIES || seconds > MOST_PAUSE || Date.now() + seconds * 1000 > until) {
        throw kept(new SocialScraperError(error.code, error.message, { ...error, status, retry_after: told, job_id: job ?? null, job_url: jobUrl(job) }));
      }
      await pause(seconds);
    }
  }
  /** A list's answers, page by page. Each page is a call and costs as one. */
  async* pages(operation, question = {}) {
    for (let cursor = question.cursor; ;) {
      const answer = await this[operation]({ ...question, cursor });
      yield answer;
      if (!answer.page?.has_more || !answer.page.cursor) return;
      cursor = answer.page.cursor;
    }
  }
  /** A list's items, one by one, at most `most`: no page past the last one needed is read or paid for. */
  async* each(operation, question = {}, { most = 100 } = {}) {
    if (most < 1) return;
    let given = 0;
    for await (const answer of this.pages(operation, question)) {
      for (const item of answer.data) {
        yield item;
        if (++given >= most) return;
      }
    }
  }
}
for (const [name, { method, path, inPath, body, keyed }] of Object.entries(calls)) {
  Client.prototype[name] = async function (question = {}) {
    const rest = { ...question };
    const at = path.replace(/\{(\w+)\}/g, (_, key) => {
      if (!rest[key]) throw new TypeError(`${name} needs \`${key}\`.`);
      const value = encodeURIComponent(rest[key]);
      delete rest[key];
      return value;
    });
    return body ? this.call(method, at, {}, rest, keyed) : this.call(method, at, inPath ? {} : rest);
  };
}

const bytes = (base64) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
/** The event of a webhook we sent; throws when its signature or its time is wrong. `body`: the raw text or bytes, before any parsing. */
export async function verifyWebhook(secret, headers, body, { within = 300 } = {}) {
  const sent = new Headers(headers);
  const id = sent.get('webhook-id') ?? '';
  const at = sent.get('webhook-timestamp') ?? '';
  if (!/^\d+$/.test(at) || Math.abs(Date.now() / 1000 - Number(at)) > within) throw new Error('The webhook has no time, or is too old.');
  const raw = typeof body === 'string' ? body : new TextDecoder().decode(body);
  const key = await crypto.subtle.importKey('raw', bytes(secret.replace(/^whsec_/, '')), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const one of (sent.get('webhook-signature') ?? '').split(' ')) {
    if (!one.startsWith('v1,')) continue;
    let mark;
    try { mark = bytes(one.slice(3)); } catch { continue; }
    if (await crypto.subtle.verify('HMAC', key, mark, new TextEncoder().encode(`${id}.${at}.${raw}`))) return JSON.parse(raw);
  }
  throw new Error('The webhook’s signature is wrong.');
}
