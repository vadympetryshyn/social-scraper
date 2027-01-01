// The node runs in people's n8n long after a deploy: an API change that drops a path or a parameter it sends breaks
// workflows we never see. This reads the built node (npm run build first) and the API's own openapi.json
// (SS_API, the local stack by default, as sdk/generate.py does) and checks that every read's path exists and
// takes each parameter the node can send for it, and that every value the node offers is one the API accepts.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const { SocialScraper } = require('../dist/nodes/SocialScraper/SocialScraper.node.js');
const { SocialScraperTrigger } = require('../dist/nodes/SocialScraperTrigger/SocialScraperTrigger.node.js');

const API = process.env.SS_API ?? 'http://127.0.0.1:28941';
const spec = await (await fetch(`${API}/openapi.json`)).json();

/** The node's reads: resource.operation → path. Kept in step with READS in SocialScraper.node.ts. */
const READS = {
	'profile.get': '/v1/profile',
	'profile.getMany': '/v1/profiles',
	'profile.checkFollow': '/v1/relation',
	'post.get': '/v1/post',
	'post.getMany': '/v1/posts',
	'post.getMedia': '/v1/media',
	'comment.getMany': '/v1/comments',
	'follower.getMany': '/v1/connections',
	'search.search': '/v1/search',
	'search.searchMany': '/v1/search/many',
	'trend.getMany': '/v1/trending',
	'video.getTranscript': '/v1/transcript',
	'video.watch': '/v1/video',
};
/** The node's own options, never sent. */
const LOCAL = new Set(['maxWait', 'output']);
/** Other calls the node makes. */
const OTHER = [
	['get', '/v1/usage'],
	['get', '/v1/capabilities'],
	['get', '/v1/jobs/{job_id}'],
	['post', '/v1/batches'],
	['get', '/v1/batches'],
	['get', '/v1/batches/{batch_id}'],
	['get', '/v1/batches/{batch_id}/items'],
	['post', '/v1/batches/{batch_id}/stop'],
	['get', '/v1/alerts'],
	['post', '/v1/alerts'],
	['post', '/v1/alerts/preview'],
	['get', '/v1/alerts/events'],
	['get', '/v1/alerts/{alert_id}'],
	['patch', '/v1/alerts/{alert_id}'],
	['delete', '/v1/alerts/{alert_id}'],
	['post', '/v1/alerts/{alert_id}/test'],
];

const shown = (prop, resource, operation) => {
	const show = prop.displayOptions?.show ?? {};
	return (!show.resource || show.resource.includes(resource)) && (!show.operation || show.operation.includes(operation));
};

function enumOf(schema) {
	for (const s of [schema, ...(schema.anyOf ?? [])]) {
		if (s.enum) return s.enum;
		if (s.items?.enum) return s.items.enum;
	}
	return undefined;
}

test('every read exists and takes what the node sends', () => {
	const props = new SocialScraper().description.properties;
	for (const [key, path] of Object.entries(READS)) {
		const [resource, operation] = key.split('.');
		const op = spec.paths[path]?.get;
		assert.ok(op, `${path} is gone from the API`);
		const params = Object.fromEntries(op.parameters.filter((p) => p.in === 'query').map((p) => [p.name, p.schema]));
		for (const prop of props.filter((p) => shown(p, resource, operation) && !['resource', 'operation'].includes(p.name))) {
			const names = prop.type === 'collection' ? prop.options.map((o) => o) : [prop];
			for (const field of names) {
				if (LOCAL.has(field.name)) continue;
				// Limit past one page goes as `total`.
				const name = field.name;
				assert.ok(name in params, `${key}: the API takes no "${name}"`);
				const allowed = enumOf(params[name]);
				if (allowed && field.options) {
					for (const option of field.options) assert.ok(allowed.includes(option.value), `${key}: "${name}" refuses "${option.value}"`);
				}
			}
		}
	}
});

test('every other call exists', () => {
	for (const [method, path] of OTHER) assert.ok(spec.paths[path]?.[method], `${method.toUpperCase()} ${path} is gone from the API`);
});

test("the alert fields are the API's", () => {
	const schema = spec.components.schemas.NewAlert.properties;
	const sent = { everyMinutes: 'every_minutes', targets: 'targets', queries: 'queries', networks: 'networks', condition: 'condition', watch: 'watch' };
	const props = new SocialScraperTrigger().description.properties;
	for (const prop of props) {
		if (prop.type === 'notice') continue;
		if (prop.type === 'collection') {
			for (const option of prop.options) {
				const name = { reachValue: 'reach', reachMetric: 'reach' }[option.name] ?? option.name;
				assert.ok(name in schema, `alerts take no "${name}"`);
			}
			continue;
		}
		assert.ok(sent[prop.name] in schema, `alerts take no "${sent[prop.name]}"`);
		if (prop.name === 'watch') {
			const allowed = enumOf(schema.watch);
			for (const option of prop.options) assert.ok(allowed.includes(option.value), `alerts refuse watch "${option.value}"`);
		}
	}
	const metrics = spec.components.schemas.Reach.properties.metric.enum;
	const metricProp = props.find((p) => p.name === 'alertOptions').options.find((o) => o.name === 'reachMetric');
	for (const option of metricProp.options) assert.ok(metrics.includes(option.value), `reach refuses "${option.value}"`);
});
