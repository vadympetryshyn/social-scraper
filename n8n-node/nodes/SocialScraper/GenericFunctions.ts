import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	IWebhookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	INodePropertyOptions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError, sleep } from 'n8n-workflow';

import { PACKAGE_VERSION } from './version';

type Context = IExecuteFunctions | ILoadOptionsFunctions | IHookFunctions | IWebhookFunctions;

/** Every call names this package, so Social Scraper counts the node's calls apart (never trusted for access). */
export const USER_AGENT = `n8n-nodes-socialscraper-ai/${PACKAGE_VERSION}`;

/** How often a long call's answer is asked for, in seconds. */
const POLL_S = 5;

/** The networks as people write them; a network the API adds later shows by its id until the node names it. */
const NAMES: Record<string, string> = {
	x: 'X (Twitter)',
	threads: 'Threads',
	instagram: 'Instagram',
	tiktok: 'TikTok',
	facebook: 'Facebook',
	linkedin: 'LinkedIn',
	youtube: 'YouTube',
	pinterest: 'Pinterest',
	reddit: 'Reddit',
	bluesky: 'Bluesky',
	mastodon: 'Mastodon',
	telegram: 'Telegram',
	discord: 'Discord',
	truthsocial: 'Truth Social',
	twitch: 'Twitch',
	snapchat: 'Snapchat',
	hackernews: 'Hacker News',
};

export async function baseUrl(this: Context): Promise<string> {
	const credentials = await this.getCredentials('socialScraperApi');
	return String(credentials.baseUrl || 'https://api.socialscraper.ai')
		.trim()
		.replace(/\/+$/, '');
}

/** A new random key per call: the same call sent again by n8n's own retry is charged once. */
export function idempotencyKey(): string {
	const hex = '0123456789abcdef';
	let out = 'n8n-';
	for (let i = 0; i < 32; i++) out += hex[Math.floor(Math.random() * 16)];
	return out;
}

/** Empty values are left out, so the API's own defaults apply; a list goes as `a,b`. */
export function cleanQuery(values: IDataObject): IDataObject {
	const out: IDataObject = {};
	for (const [key, value] of Object.entries(values)) {
		if (value === undefined || value === null || value === '') continue;
		if (Array.isArray(value)) {
			if (value.length) out[key] = value.join(',');
			continue;
		}
		out[key] = value;
	}
	return out;
}

/** Several targets typed one per line or separated by commas. */
export function splitList(text: string): string[] {
	return String(text ?? '')
		.split(/[\n,]/)
		.map((s) => s.trim())
		.filter((s) => s);
}

function failureOf(error: unknown): IDataObject | undefined {
	const e = error as { response?: { body?: unknown; data?: unknown }; cause?: { response?: { data?: unknown } } };
	let body = e?.response?.body ?? e?.response?.data ?? e?.cause?.response?.data;
	if (typeof body === 'string') {
		try {
			body = JSON.parse(body);
		} catch {
			return undefined;
		}
	}
	const inner = (body as IDataObject | undefined)?.error;
	return inner && typeof inner === 'object' ? (inner as IDataObject) : undefined;
}

/** Social Scraper's `{error: {code, message, details}}` as an n8n error a person can act on. */
function apiError(this: Context, error: unknown): NodeApiError {
	const failure = failureOf(error);
	if (!failure) return new NodeApiError(this.getNode(), error as JsonObject);
	const code = String(failure.code ?? '');
	const details = (failure.details ?? {}) as IDataObject;
	let message = String(failure.message ?? 'Social Scraper refused the call');
	let description = `Code: ${code || 'unknown'}`;
	if (code === 'insufficient_credits') {
		message = 'Not enough Social Scraper credits for this step';
		description = `${details.needed != null ? `It needs ${details.needed} credits. ` : ''}Add credits: ${String(
			details.top_up_url ?? 'https://socialscraper.ai/dashboard/billing',
		)}`;
	} else if (code === 'over_max_credits') {
		message = 'This call would cost more than its Max Credits';
		description = `${details.quote != null ? `It would cost ${details.quote} credits. ` : ''}Raise Max Credits in this step's options, or ask for less. Nothing was charged.`;
	} else if (code === 'key_cap_reached') {
		description = 'This key reached the spending limit set on it in the dashboard (https://socialscraper.ai/dashboard/keys)';
	} else if (failure.retryable) {
		description = `${description}. It may work when run again`;
	}
	if (failure.request_id) description = `${description}. Request: ${String(failure.request_id)}`;
	return new NodeApiError(this.getNode(), failure as JsonObject, {
		message,
		description,
		httpCode: String((error as { httpCode?: string }).httpCode ?? ''),
	});
}

/** One call to the API (`path` starts with `/v1`). */
export async function socialScraperRequest(
	this: Context,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
	qs?: IDataObject,
): Promise<IDataObject> {
	const headers: IDataObject = { 'User-Agent': USER_AGENT, Accept: 'application/json' };
	if (method === 'POST' && !path.includes('/test')) headers['Idempotency-Key'] = idempotencyKey();
	const request: IHttpRequestOptions = {
		method,
		url: `${await baseUrl.call(this)}${path}`,
		headers,
		json: true,
	};
	if (body && Object.keys(body).length) request.body = body;
	if (qs && Object.keys(qs).length) request.qs = qs;
	try {
		return (await this.helpers.httpRequestWithAuthentication.call(this, 'socialScraperApi', request)) as IDataObject;
	} catch (error) {
		throw apiError.call(this, error);
	}
}

/**
 * A read. A long one (a video, a whole list) answers `{job}` after 40 seconds: its answer is asked for every few
 * seconds, free, until it comes or `maxWaitS` passes.
 */
export async function read(this: IExecuteFunctions, path: string, qs: IDataObject, maxWaitS: number): Promise<IDataObject> {
	let answer = await socialScraperRequest.call(this, 'GET', path, undefined, qs);
	const started = Date.now();
	while (answer.job && !('data' in answer)) {
		const job = answer.job as IDataObject;
		if ((Date.now() - started) / 1000 > maxWaitS) {
			throw new NodeOperationError(this.getNode(), 'The answer is still being read', {
				description: `Raise Max Wait in this step's options, or read it later with Job → Get, ID ${String(job.id)}. Its credits are held, not lost.`,
			});
		}
		await sleep(POLL_S * 1000);
		answer = await socialScraperRequest.call(this, 'GET', `/v1/jobs/${String(job.id)}`);
	}
	return answer;
}

export async function getNetworks(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await socialScraperRequest.call(this, 'GET', '/v1/capabilities');
	const networks = Object.keys((answer.data ?? {}) as IDataObject);
	if (!networks.length) throw new NodeOperationError(this.getNode(), 'Social Scraper named no networks');
	return networks.map((id) => ({ name: NAMES[id] ?? id, value: id }));
}

/** For a read that takes a link: the network is then the link's own. */
export async function getNetworksOrLink(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return [{ name: 'From the Link', value: '' }, ...(await getNetworks.call(this))];
}

export async function getAlerts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await socialScraperRequest.call(this, 'GET', '/v1/alerts');
	const alerts = (answer.data ?? []) as IDataObject[];
	return alerts.map((a) => ({ name: String(a.name ?? a.id), value: String(a.id) }));
}
