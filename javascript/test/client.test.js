// node --test sdk/javascript/test      (a server of its own; nothing outside is called)
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import { Client, SocialScraperError, StillRunning, verifyWebhook } from '../index.js';

const failed = (code, retryable = false, details = null) => ({ error: { code, message: 'why', retryable, details, request_id: 'r1' } });
const running = [202, { job: { id: 'j1', state: 'running', url: '/v1/jobs/j1' } }];
const page = (data, cursor) => [200, { data, page: { cursor, has_more: !!cursor } }];
let seen, script, client, slept;
const server = createServer(async (request, response) => {
  let body = '';
  for await (const part of request) body += part;
  const url = new URL(request.url, 'http://x');
  seen.push({ method: request.method, path: url.pathname, query: Object.fromEntries(url.searchParams), headers: request.headers, body: body && JSON.parse(body) });
  const [status, said, headers = {}] = script.shift();
  response.writeHead(status, headers).end(said === null ? undefined : typeof said === 'string' ? said : JSON.stringify(said));
});
const real = globalThis.setTimeout;
before(() => new Promise((done) => { server.listen(0, '127.0.0.1', done); }));
after(() => { globalThis.setTimeout = real; server.close(); server.closeAllConnections(); });
beforeEach(() => {
  [seen, script, slept] = [[], [], []];
  // Only the client's own pauses are whole seconds; they pass at once here.
  globalThis.setTimeout = (run, ms, ...rest) => (ms >= 1000 && ms <= 30000 && ms % 1000 === 0 ? (slept.push(ms / 1000), real(run, 0, ...rest)) : real(run, ms, ...rest));
  client = new Client({ apiKey: 'ssk_test', apiUrl: `http://127.0.0.1:${server.address().port}/v1/`, timeout: 40 });
});

test('a call carries the key and only what was given', async () => {
  script = [[200, { data: [] }], [200, { results: {} }]];
  await client.listPosts({ target: 'a b&c', network: 'x', kind: undefined, since: new Date('2026-12-01') });
  assert.deepEqual([seen[0].path, seen[0].query], ['/v1/posts', { target: 'a b&c', network: 'x', since: '2026-12-01T00:00:00.000Z' }]);
  assert.equal(seen[0].headers.authorization, 'Bearer ssk_test');
  await client.searchMany({ query: 'a', networks: ['x', 'bluesky'], no_replies: true });
  assert.deepEqual(seen[1].query, { query: 'a', networks: 'x,bluesky', no_replies: 'true' });
});
test('a busy answer is asked again under one key', async () => {
  script = [[503, failed('source_unavailable', true)], [429, failed('rate_limited', true, { retry_after: 7 })], [502, '<html>'], [200, { data: 1 }]];
  assert.equal((await client.getPost({ target: 'u' })).data, 1);
  assert.equal(new Set(seen.map((s) => s.headers['idempotency-key'])).size, 1);
  assert.deepEqual(slept.filter((s) => s !== 3), [1, 7, 4]); // Node's own timers take 3
});
test('a pause past the wait is not slept', async () => {
  script = Array(9).fill([503, failed('source_unavailable', true, { retry_after: 1_900_000 })]);
  await assert.rejects(client.getPost({ target: 'u' }), (e) => e.code === 'source_unavailable' && e.retryAfter === 1_900_000);
  assert.equal(seen.length, 1);
});
test('the pause the server asks for is taken, and a long one is left to the caller', async () => {
  script = [[503, failed('source_unavailable', true), { 'retry-after': '4' }], [200, { data: 1 }]];
  assert.equal((await client.getPost({ target: 'u' })).data, 1);
  script = Array(9).fill([503, failed('source_unavailable', true), { 'retry-after': '60' }]);
  await assert.rejects(client.getPost({ target: 'u' }), (e) => e.code === 'source_unavailable' && e.retryAfter === 60);
  assert.deepEqual([slept.filter((s) => s !== 3), seen.length], [[4], 3]); // Node's own timers take 3
});
test('a final error is thrown at once by code; a busy one after five tries', async () => {
  script = [[404, failed('not_found')]];
  await assert.rejects(client.getPost({ target: 'u' }), (e) => e instanceof SocialScraperError && e.code === 'not_found' && e.status === 404 && e.requestId === 'r1');
  assert.equal(seen.length, 1);
  script = Array(9).fill([503, failed('unavailable', true)]);
  await assert.rejects(client.getPost({ target: 'u' }));
  assert.equal(seen.length, 6);
});
test('a long call is waited for, and names its job when it takes too long', async () => {
  script = [[...running, { 'retry-after': '7' }], running, [409, failed('in_progress', true), { 'retry-after': '60' }], [200, { data: 'words' }]];
  assert.equal((await client.getTranscript({ target: 'u' })).data, 'words');
  assert.deepEqual(seen.map((s) => s.path), ['/v1/transcript', '/v1/jobs/j1', '/v1/jobs/j1', '/v1/jobs/j1']);
  // When its 202 says, else every 5 s; the same request still going on is asked again as soon.
  assert.deepEqual(slept.filter((s) => s !== 3), [7, 5, 5]);
  client.wait = -1;
  script = [running];
  await assert.rejects(client.getVideo({ target: 'u' }), (e) => e instanceof StillRunning && e.jobId === 'j1');
});
// The job had begun, and is paid for when it ends; then the way to it answered 503 with a pause too long to take. The error said nothing
// of the job, and the same call made again went out under a new key: a second paid one.
test('a wait that fails names its job, and the same call again buys nothing twice', async () => {
  const job = `http://127.0.0.1:${server.address().port}/v1/jobs/j1`;
  script = [running, [503, failed('unavailable', true), { 'retry-after': '60' }], [200, { data: 'other' }], [200, { data: 'words' }], [200, { data: 'new' }]];
  await assert.rejects(client.getTranscript({ target: 'u' }), (e) => e.code === 'unavailable' && e.retryAfter === 60 && e.jobId === 'j1' && e.jobUrl === job);
  await client.getTranscript({ target: 'another' }); // another question: a key of its own
  assert.equal((await client.getTranscript({ target: 'u' })).data, 'words'); // the same one: under the key it began with, the server gives that job
  await client.getTranscript({ target: 'u' }); // asked once more after its answer came: a new call
  const keys = seen.map((s) => s.headers['idempotency-key']);
  assert.deepEqual([keys[3], keys[1]], [keys[0], undefined]);
  assert.equal(new Set([keys[0], keys[2], keys[4]]).size, 3);
});
test('a call whose end is not known keeps its key, and a refused one does not', async () => {
  script = [...Array(5).fill([503, failed('unavailable', true)]), [404, failed('not_found')], [200, { data: 1 }]];
  await assert.rejects(client.getPost({ target: 'u' }), (e) => e.jobId === null); // given up on after five tries: it may have begun
  await assert.rejects(client.getPost({ target: 'u' }), { code: 'not_found' }); // the same key; now the server says no for good
  await client.getPost({ target: 'u' });
  const keys = seen.map((s) => s.headers['idempotency-key']);
  assert.deepEqual([new Set(keys.slice(0, 6)).size, keys[6] !== keys[0]], [1, true]);
  client.wait = -1;
  script = [running, running];
  for (let n = 0; n < 2; n++) { // too long to wait for, twice: the second asks for the same work, not for new
    await assert.rejects(client.getVideo({ target: 'u' }), (e) => e instanceof StillRunning && e.jobId === 'j1' && e.jobUrl.endsWith('/v1/jobs/j1'));
  }
  assert.equal(seen[7].headers['idempotency-key'], seen[8].headers['idempotency-key']);
});
test('each reads no page past the last item needed', async () => {
  script = [page([1, 2], 'c1'), page([3, 4], 'c2'), page([5], null)];
  assert.deepEqual(await Array.fromAsync(client.each('listPosts', { target: 'u', limit: 2 }, { most: 4 })), [1, 2, 3, 4]);
  assert.deepEqual(seen.map((s) => s.query.cursor), [undefined, 'c1']);
});
test('a change is sent once, and null clears a field', async () => {
  script = [[503, failed('unavailable', true)], [200, { data: {} }], [204, null]];
  await assert.rejects(client.createAlert({ targets: ['u'], every_minutes: 60 }));
  assert.deepEqual([seen.length, seen[0].body], [1, { targets: ['u'], every_minutes: 60 }]);
  await client.updateAlert({ alert_id: 'm/1', webhook_url: null });
  assert.deepEqual([seen[1].method, seen[1].path, seen[1].body], ['PATCH', '/v1/alerts/m%2F1', { webhook_url: null }]);
  assert.equal(await client.deleteAlert({ alert_id: 'm' }), null);
  await assert.rejects(client.getAlert({}), TypeError);
});
test('a change with a key is sent again under the same one', async () => {
  script = [[503, failed('unavailable', true)], [201, { data: { id: 'b' } }]];
  assert.equal((await client.createBatch({ operation: 'get_profile', targets: ['u'] })).data.id, 'b');
  assert.ok(seen[0].headers['idempotency-key'] && seen[0].headers['idempotency-key'] === seen[1].headers['idempotency-key']);
});
test('the key never follows a redirect', async () => {
  script = [[302, null, { location: '/elsewhere' }]];
  await assert.rejects(client.getUsage(), { code: 'unavailable', status: 302 });
  assert.deepEqual(seen.map((s) => s.path), ['/v1/usage']);
});
test('only our own fresh webhook is read', async () => {
  const key = Buffer.from('k'.repeat(24));
  const [body, at] = ['{"type":"post"}', String(Math.floor(Date.now() / 1000))];
  const mark = createHmac('sha256', key).update(`e1.${at}.${body}`).digest('base64');
  const headers = { 'Webhook-Id': 'e1', 'Webhook-Timestamp': at, 'Webhook-Signature': `v1,bad v1,${mark}` };
  const secret = `whsec_${key.toString('base64')}`;
  assert.deepEqual(await verifyWebhook(secret, headers, body), { type: 'post' });
  await assert.rejects(verifyWebhook(secret, { ...headers, 'Webhook-Timestamp': '1' }, body));
  await assert.rejects(verifyWebhook(secret, headers, '{"type":"x"}'));
});
