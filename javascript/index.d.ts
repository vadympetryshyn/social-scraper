import type { Calls } from './types.js';
export * from './types.js';

/** A call that failed; failed calls are free. Decide by `code`: it never changes, while the message may. */
export class SocialScraperError extends Error {
  code: string; status: number; retryable: boolean; requestId: string | null; details: Record<string, unknown>;
  /** Seconds to wait before the same call is asked again, where the server said (`details.retry_after` or `Retry-After`). */
  retryAfter: number | null;
  /** Set when the call had begun as a job and what failed was the wait for its answer: the work goes on, and is paid for when it ends. `client.getJob({ job_id })` gives its answer, free, for a day; the same call made again on this client goes on with it too. */
  jobId: string | null; jobUrl: string | null;
}
/** The work took longer than `wait`. It goes on: `client.getJob({ job_id })` gives its answer, free, for a day. */
export class StillRunning extends SocialScraperError { jobId: string; jobUrl: string }

type Listed = { [K in keyof Calls]: Awaited<ReturnType<Calls[K]>> extends { data: (infer _)[]; page: { cursor: string | null } | null } ? K : never }[keyof Calls];
type Question<K extends keyof Calls> = NonNullable<Parameters<Calls[K]>[0]>;
type Answered<K extends keyof Calls> = Awaited<ReturnType<Calls[K]>>;
type ItemOf<A> = A extends { data: infer D } ? (D extends (infer I)[] ? I : never) : never;

export interface Client extends Calls {}
export class Client {
  /** `apiKey` or SOCIALSCRAPER_API_KEY, `apiUrl` or SOCIALSCRAPER_API_URL. Seconds: `timeout` one request may take, `wait` a long call is waited for. A busy call is tried again after the pause the server asks for, up to 30 s and within `wait`; a longer one throws at once, with `retryAfter`. */
  constructor(options?: { apiKey?: string; apiUrl?: string; timeout?: number; wait?: number });
  timeout: number;
  wait: number;
  /** A list's answers, page by page. Each page is a call and costs as one. */
  pages<K extends Listed>(operation: K, question?: Question<K>): AsyncGenerator<Answered<K>>;
  /** A list's items, one by one, at most `most` (100): no page past the last one needed is read or paid for. */
  each<K extends Listed>(operation: K, question?: Question<K>, options?: { most?: number }): AsyncGenerator<ItemOf<Answered<K>>>;
}
/** The event of a webhook we sent; throws when its signature or its time is wrong. `body`: the raw text or bytes, before any parsing. */
export function verifyWebhook(secret: string, headers: HeadersInit, body: string | Uint8Array, options?: { within?: number }): Promise<Record<string, unknown>>;
