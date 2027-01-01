import type {
	IDataObject,
	JsonObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { alertBody } from './AlertFields';
import {
	cleanQuery,
	getAlerts,
	getNetworks,
	getNetworksOrLink,
	read,
	socialScraperRequest,
	splitList,
} from './GenericFunctions';
import { fieldProperties, operationProperties, resourceProperty } from './SocialScraperDescription';

/** The API path of each read that goes through `read` (a long one answers later). */
const READS: Record<string, string> = {
	'profile.get': '/v1/profile',
	'profile.getMany': '/v1/profiles',
	'profile.checkFollow': '/v1/relation',
	'post.get': '/v1/post',
	'post.getMany': '/v1/posts',
	'post.getMedia': '/v1/media',
	'comment.getMany': '/v1/comments',
	'follower.getMany': '/v1/connections',
	'search.search': '/v1/search',
	'trend.getMany': '/v1/trending',
	'video.getTranscript': '/v1/transcript',
	'video.watch': '/v1/video',
};

/** Reads whose Limit past one page becomes `total`: page after page in one call. */
const PAGED = new Set(['post.getMany', 'comment.getMany', 'follower.getMany']);

/** Options of the node itself, never sent. */
const LOCAL = new Set(['maxWait', 'output']);

function sendable(options: IDataObject): IDataObject {
	const out: IDataObject = {};
	for (const [key, value] of Object.entries(options)) if (!LOCAL.has(key)) out[key] = value;
	return out;
}

/** What one answer gives n8n: its rows one by one, or the whole answer as one item. */
function itemsOf(answer: IDataObject, output: string): IDataObject[] {
	const data = answer.data;
	if (output === 'whole' || !Array.isArray(data)) return [(output === 'whole' ? answer : data ?? answer) as IDataObject];
	return data as IDataObject[];
}

export class SocialScraper implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Social Scraper',
		name: 'socialScraper',
		icon: { light: 'file:socialscraper.svg', dark: 'file:socialscraper.svg' },
		group: ['transform'],
		version: [1],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Read public profiles, posts, comments, followers, searches, trends, transcripts and videos from Instagram, TikTok, YouTube, X, LinkedIn, Reddit and 11 more networks',
		defaults: { name: 'Social Scraper' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'socialScraperApi', required: true }],
		properties: [resourceProperty, ...operationProperties, ...fieldProperties],
	};

	methods = { loadOptions: { getNetworks, getNetworksOrLink, getAlerts } };

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const out: INodeExecutionData[] = [];
		for (let i = 0; i < items.length; i++) {
			try {
				const rows = await runOne.call(this, i);
				out.push(...rows.map((json) => ({ json, pairedItem: { item: i } })));
			} catch (error) {
				if (this.continueOnFail()) {
					out.push({ json: { error: (error as Error).message, details: (error as { description?: string }).description }, pairedItem: { item: i } });
					continue;
				}
				if (error instanceof NodeApiError) throw new NodeApiError(this.getNode(), error as unknown as JsonObject, { message: error.message, description: error.description ?? undefined, httpCode: error.httpCode ?? undefined, itemIndex: i });
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}
		return [out];
	}
}

/** One item's call, with n8n's execute context as `this`. */
async function runOne(this: IExecuteFunctions, i: number): Promise<IDataObject[]> {
	const resource = this.getNodeParameter('resource', i) as string;
	const operation = this.getNodeParameter('operation', i) as string;
	const key = `${resource}.${operation}`;
	const get = (name: string, fallback: unknown) => this.getNodeParameter(name, i, fallback);
	const options = get('options', {}) as IDataObject;
	const output = String(options.output ?? 'split');

	if (READS[key]) {
		const qs: IDataObject = { ...sendable(options) };
		if (key === 'profile.getMany') {
			qs.targets = splitList(get('targets', '') as string);
		} else if (resource === 'search' || resource === 'trend') {
			if (resource === 'search') {
				qs.query = get('query', '');
				qs.kind = get('kind', 'posts');
				Object.assign(qs, get('filters', {}) as IDataObject);
			}
		} else {
			qs.target = get('target', '');
		}
		if (key === 'profile.checkFollow') qs.other = get('other', '');
		if (key === 'follower.getMany') qs.kind = get('kind', 'followers');
		if (key === 'post.getMany') Object.assign(qs, get('postOptions', {}) as IDataObject);
		if (key === 'video.watch') {
			const question = String(get('question', '')).trim();
			if (question) qs.question = question;
		}
		qs.network = get('network', '');
		const limit = get('limit', 0) as number;
		if (limit) {
			if (PAGED.has(key) && limit > 100) qs.total = limit;
			else qs.limit = limit;
		}
		const answer = await read.call(this, READS[key], cleanQuery(qs), Number(options.maxWait ?? 300));
		return itemsOf(answer, output);
	}

	switch (key) {
		case 'search.searchMany': {
			const qs = cleanQuery({
				...sendable(options),
				...(get('filters', {}) as IDataObject),
				query: get('query', ''),
				kind: get('kind', 'posts'),
				networks: get('networks', []),
				limit: get('limit', 5),
			});
			const answer = await socialScraperRequest.call(this, 'GET', '/v1/search/many', undefined, qs);
			// Each network's rows as items, each saying its network; a network that failed or was skipped as one item of its own.
			const results = (answer.results ?? {}) as Record<string, IDataObject>;
			const rows: IDataObject[] = [];
			for (const [network, leg] of Object.entries(results)) {
				if (Array.isArray(leg.data) && leg.data.length) rows.push(...(leg.data as IDataObject[]).map((row) => ({ network, ...row })));
				else if (leg.status !== 'ok') rows.push({ network, status: leg.status, why: leg.why, error: leg.error, job_id: leg.job_id });
			}
			return rows;
		}
		case 'account.getUsage':
			return [(await socialScraperRequest.call(this, 'GET', '/v1/usage')).data as IDataObject];
		case 'account.getCapabilities': {
			const data = (await socialScraperRequest.call(this, 'GET', '/v1/capabilities')).data as Record<string, IDataObject>;
			return Object.entries(data).map(([network, operations]) => ({ network, operations }));
		}
		case 'job.get':
			return [await socialScraperRequest.call(this, 'GET', `/v1/jobs/${encodeURIComponent(get('jobId', '') as string)}`)];
		case 'batch.create': {
			const extra = { ...options };
			let readOptions: IDataObject = {};
			if (extra.options) {
				try {
					readOptions = typeof extra.options === 'string' ? JSON.parse(extra.options) : (extra.options as IDataObject);
				} catch {
					throw new NodeOperationError(this.getNode(), 'Read Options is not valid JSON', { itemIndex: i });
				}
			}
			const body: IDataObject = {
				operation: get('batchOperation', 'get_profile'),
				targets: splitList(get('targets', '') as string),
				max_credits: extra.max_credits ?? 1000,
			};
			if (extra.network) body.network = extra.network;
			if (Object.keys(readOptions).length) body.options = readOptions;
			if (extra.webhook_url) body.webhook_url = extra.webhook_url;
			return [(await socialScraperRequest.call(this, 'POST', '/v1/batches', body)).data as IDataObject ?? {}];
		}
		case 'batch.get':
			return [(await socialScraperRequest.call(this, 'GET', `/v1/batches/${get('batchId', '')}`)).data as IDataObject];
		case 'batch.getMany':
			return itemsOf(await socialScraperRequest.call(this, 'GET', '/v1/batches', undefined, { limit: get('limit', 20) }), 'split');
		case 'batch.getResults':
			return itemsOf(
				await socialScraperRequest.call(this, 'GET', `/v1/batches/${get('batchId', '')}/items`, undefined, { limit: get('limit', 20) }),
				'split',
			);
		case 'batch.stop':
			return [(await socialScraperRequest.call(this, 'POST', `/v1/batches/${get('batchId', '')}/stop`)).data as IDataObject ?? { stopped: true }];
		case 'alert.create':
		case 'alert.preview': {
			const webhook = key === 'alert.create' ? String(get('webhookUrl', '')).trim() : '';
			const body = alertBody(get, webhook || undefined);
			if (!webhook) delete body.email;
			const path = key === 'alert.create' ? '/v1/alerts' : '/v1/alerts/preview';
			return [(await socialScraperRequest.call(this, 'POST', path, body)).data as IDataObject];
		}
		case 'alert.get':
			return [(await socialScraperRequest.call(this, 'GET', `/v1/alerts/${get('alertId', '')}`)).data as IDataObject];
		case 'alert.getMany': {
			const all = (await socialScraperRequest.call(this, 'GET', '/v1/alerts')).data as IDataObject[];
			return all.slice(0, get('limit', 100) as number);
		}
		case 'alert.setState':
			return [
				(await socialScraperRequest.call(this, 'PATCH', `/v1/alerts/${get('alertId', '')}`, { paused: get('state', 'paused') === 'paused' })).data as IDataObject,
			];
		case 'alert.delete':
			await socialScraperRequest.call(this, 'DELETE', `/v1/alerts/${get('alertId', '')}`);
			return [{ deleted: true, id: get('alertId', '') }];
		case 'alert.getEvents': {
			const qs = cleanQuery({ ...options, alert_id: get('alertId', ''), limit: get('limit', 20) });
			return itemsOf(await socialScraperRequest.call(this, 'GET', '/v1/alerts/events', undefined, qs), 'split');
		}
	}
	throw new NodeOperationError(this.getNode(), `Unknown operation ${key}`, { itemIndex: i });
}
