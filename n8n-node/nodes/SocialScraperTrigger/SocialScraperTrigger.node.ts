import { createHmac, timingSafeEqual } from 'crypto';
import type {
	IDataObject,
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { alertBody, alertFields } from '../SocialScraper/AlertFields';
import { getNetworks, socialScraperRequest } from '../SocialScraper/GenericFunctions';

/** Standard Webhooks: `v1,<base64 HMAC-SHA256 of "id.timestamp.body">`, key = base64 tail of `whsec_…`. */
export function verifySignature(
	secret: string,
	id: string,
	timestamp: string,
	body: string,
	header: string,
	nowS = Math.floor(Date.now() / 1000),
): boolean {
	if (!secret || !id || !timestamp || !header) return false;
	const ts = Number(timestamp);
	if (!Number.isFinite(ts) || Math.abs(nowS - ts) > 300) return false;
	const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
	const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest();
	return header.split(' ').some((candidate) => {
		const [version, value] = candidate.split(',', 2);
		if (version !== 'v1' || !value) return false;
		const given = Buffer.from(value, 'base64');
		return given.length === expected.length && timingSafeEqual(given, expected);
	});
}

export class SocialScraperTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Social Scraper Trigger',
		name: 'socialScraperTrigger',
		icon: { light: 'file:socialscraper.svg', dark: 'file:socialscraper.svg' },
		group: ['trigger'],
		version: [1],
		subtitle: '={{"new " + $parameter["watch"]}}',
		description:
			'Starts the workflow on new posts, comments, ads, followers, jobs or trends of the accounts or words you watch on 17 networks, or when a number comes to a value',
		defaults: { name: 'Social Scraper Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'socialScraperApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [
			{
				displayName:
					'Activating this workflow makes a monitor in Social Scraper; each of its checks is paid from your credits. Deactivating it deletes the monitor. While you listen for a test event, a sample comes at once.',
				name: 'notice',
				type: 'notice',
				default: '',
			},
			...alertFields(),
		],
	};

	methods = { loadOptions: { getNetworks } };

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				if (!data.alertId) return false;
				try {
					const answer = await socialScraperRequest.call(this, 'GET', `/v1/alerts/${String(data.alertId)}`);
					const alert = answer.data as IDataObject;
					if (alert.webhook_url === this.getNodeWebhookUrl('default')) return true;
				} catch (error) {
					// Gone or unreadable: make a new one.
					this.logger.warn(`Social Scraper alert ${String(data.alertId)} not readable: ${(error as Error).message}`);
				}
				delete data.alertId;
				delete data.secret;
				return false;
			},
			async create(this: IHookFunctions): Promise<boolean> {
				const url = this.getNodeWebhookUrl('default') as string;
				const body = alertBody((name, fallback) => this.getNodeParameter(name, fallback), url);
				if (!body.name) body.name = `n8n: ${this.getWorkflow().name ?? this.getWorkflow().id}`.slice(0, 120);
				const answer = await socialScraperRequest.call(this, 'POST', '/v1/alerts', body);
				const alert = answer.data as IDataObject;
				const data = this.getWorkflowStaticData('node');
				data.alertId = alert.id;
				data.secret = alert.webhook_secret;
				// Listening for a test event: a sample comes at once, so the next nodes can be built on it. It may end the test before
				// n8n keeps this alert's id: `delete` then finds the alert by this node's address.
				if (this.getMode() === 'manual') {
					try {
						await socialScraperRequest.call(this, 'POST', `/v1/alerts/${String(alert.id)}/test`);
					} catch (error) {
						this.logger.warn(`Social Scraper sample not sent: ${(error as Error).message}`);
					}
				}
				return true;
			},
			async delete(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				let ids = data.alertId ? [String(data.alertId)] : [];
				if (!ids.length) {
					// Its id was not kept: every alert that sends to this node's address is its own.
					const url = this.getNodeWebhookUrl('default');
					const answer = await socialScraperRequest.call(this, 'GET', '/v1/alerts');
					ids = ((answer.data ?? []) as IDataObject[]).filter((a) => a.webhook_url === url).map((a) => String(a.id));
				}
				for (const id of ids) {
					try {
						await socialScraperRequest.call(this, 'DELETE', `/v1/alerts/${id}`);
					} catch (error) {
						if (String((error as { httpCode?: string }).httpCode ?? '') !== '404') {
							this.logger.warn(`Social Scraper alert ${id} not deleted: ${(error as Error).message}`);
							return false;
						}
					}
				}
				delete data.alertId;
				delete data.secret;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const req = this.getRequestObject();
		const headers = this.getHeaderData() as IDataObject;
		const data = this.getWorkflowStaticData('node');
		const raw = (req as unknown as { rawBody?: Buffer }).rawBody;
		const body = raw ? raw.toString('utf8') : JSON.stringify(this.getBodyData());
		// While n8n listens for a test event it keeps the secret only once `create` returns, and the sample sent inside it comes
		// sooner: the secret is then read from the alert the event names. The signature is checked all the same.
		let secret = String(data.secret ?? '');
		const alertId = ((this.getBodyData().alert ?? {}) as IDataObject).id;
		if (!secret && alertId) {
			try {
				const answer = await socialScraperRequest.call(this, 'GET', `/v1/alerts/${encodeURIComponent(String(alertId))}`);
				secret = String((answer.data as IDataObject).webhook_secret ?? '');
			} catch (error) {
				this.logger.warn(`Social Scraper alert ${String(alertId)} not readable: ${(error as Error).message}`);
			}
		}
		const ok = verifySignature(
			secret,
			String(headers['webhook-id'] ?? ''),
			String(headers['webhook-timestamp'] ?? ''),
			body,
			String(headers['webhook-signature'] ?? ''),
		);
		if (!ok) {
			const res = this.getResponseObject();
			res.status(401).json({ error: 'invalid signature' });
			return { noWebhookResponse: true };
		}
		return { workflowData: [this.helpers.returnJsonArray([this.getBodyData()])] };
	}
}
