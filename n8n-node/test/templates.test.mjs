// The templates go to n8n's gallery, whose reviewers send back one that breaks their note rules, and to people who
// import them by hand: each keeps the gallery's rules (one overview note of 100–300 words with How it works, Setup
// and Customization, short section notes, no credentials) and its sign-up link says which template brought the user.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../templates/', import.meta.url);
const templates = readdirSync(dir)
	.filter((f) => f.endsWith('.json'))
	.map((f) => ({ slug: f.slice(0, -5), ...JSON.parse(readFileSync(new URL(f, dir), 'utf8')) }));
const words = (s) => s.split(/\s+/).filter(Boolean).length;

test('there are templates', () => assert.ok(templates.length >= 10));

for (const t of templates) {
	test(`${t.slug} keeps the gallery's rules`, () => {
		const notes = t.nodes.filter((n) => n.type === 'n8n-nodes-base.stickyNote');
		const overview = notes.filter((n) => /### How it works/.test(n.parameters.content));
		assert.equal(overview.length, 1, 'one overview note');
		const text = overview[0].parameters.content;
		assert.ok(words(text) >= 100 && words(text) <= 300, `overview is ${words(text)} words`);
		for (const h of ['### Setup', '### Customization']) assert.ok(text.includes(h), `overview has ${h}`);
		assert.match(text, new RegExp(`utm_source=n8n&utm_medium=template&utm_campaign=${t.slug}\\b`));
		for (const n of notes.filter((n) => n !== overview[0]))
			assert.ok(words(n.parameters.content) < 50, `${n.name} is ${words(n.parameters.content)} words`);

		for (const n of t.nodes) assert.equal(n.credentials, undefined, `${n.name} carries no credentials`);
		const names = new Set(t.nodes.map((n) => n.name));
		for (const [from, outs] of Object.entries(t.connections)) {
			assert.ok(names.has(from), `link from a missing ${from}`);
			for (const link of Object.values(outs).flat(2)) assert.ok(names.has(link.node), `link to a missing ${link.node}`);
		}
	});
}
