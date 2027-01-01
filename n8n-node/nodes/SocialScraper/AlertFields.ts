import type { IDataObject, IDisplayOptions, INodeProperties } from 'n8n-workflow';

import { splitList } from './GenericFunctions';

/**
 * What an alert watches and how: the same fields in the Alert → Create operation and in the trigger, which makes one.
 * `show` limits them to where they appear; the trigger passes none.
 */
export function alertFields(show?: IDisplayOptions['show']): INodeProperties[] {
	const where = show ? { displayOptions: { show } } : {};
	return [
		{
			displayName: 'Watch',
			name: 'watch',
			type: 'options',
			default: 'posts',
			...where,
			options: [
				{ name: 'Ads', value: 'ads', description: 'New ads of a page, or with your words' },
				{ name: 'Comments', value: 'comments', description: 'New comments under posts, or with your words (Reddit, Hacker News)' },
				{ name: 'New Accounts', value: 'accounts', description: 'New accounts found by your words' },
				{ name: 'New Followers', value: 'followers', description: 'Accounts an account gains (X, Bluesky, Mastodon)' },
				{ name: 'New Following', value: 'following', description: 'Accounts an account starts following (X, Bluesky, Mastodon)' },
				{ name: 'New Jobs', value: 'jobs', description: 'New LinkedIn jobs found by your words' },
				{ name: 'Numbers', value: 'numbers', description: 'A number of an account or post comes to a value' },
				{ name: 'Posts', value: 'posts', description: 'New posts of accounts, or with your words' },
				{ name: 'Problems', value: 'problems', description: 'What people complain about there, as one report of a few problems; weekly is best, 10080 minutes' },
				{ name: 'Profile Changes', value: 'profile', description: 'Name, bio, links or verified mark change; on Twitch, a stream begins' },
				{ name: 'Replies', value: 'replies', description: 'Replies an account writes' },
				{ name: 'Trends', value: 'trends', description: 'New trends of networks' },
			],
		},
		{
			displayName: 'Accounts or Links',
			name: 'targets',
			type: 'string',
			typeOptions: { rows: 3 },
			default: '',
			placeholder: 'https://www.instagram.com/nike/\nx:OpenAI',
			description:
				'Profiles, channels, communities or posts to watch: their links, or a name after its network such as x:OpenAI. One per line, up to 25. Leave empty to watch words instead.',
			...where,
		},
		{
			displayName: 'Words',
			name: 'queries',
			type: 'string',
			typeOptions: { rows: 2 },
			default: '',
			placeholder: 'social media scheduler\n"open weights"',
			description: 'Words to search for on every network below, one search per line, up to 25',
			...where,
		},
		{
			displayName: 'Network Names or IDs',
			name: 'networks',
			type: 'multiOptions',
			typeOptions: { loadOptionsMethod: 'getNetworks' },
			default: [],
			description:
				'Where to search for the words, or whose trends to watch. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			...where,
		},
		{
			displayName: 'Only When (AI)',
			name: 'condition',
			type: 'string',
			default: '',
			placeholder: 'someone asks which tool to use for scheduling posts',
			description:
				'In your words, what must be true of a post, comment, account or change to start the workflow. AI reads each and passes on only those that fit, with its reason.',
			...where,
		},
		{
			displayName: 'Check Every (Minutes)',
			name: 'everyMinutes',
			type: 'number',
			typeOptions: { minValue: 1 },
			default: 60,
			description:
				'Each check is paid, so half as often costs half as much; what one check finds comes at once. 60 is hourly, 1440 daily, 10080 weekly.',
			...where,
		},
		{
			displayName: 'Options',
			name: 'alertOptions',
			type: 'collection',
			placeholder: 'Add Option',
			default: {},
			...where,
			options: [
				{
					displayName: 'AI Writes',
					name: 'write',
					type: 'string',
					default: '',
					placeholder: 'a draft of a helpful reply',
					description: 'What AI writes under each post sent',
				},
				{
					displayName: 'Breakout (Times Usual Views)',
					name: 'breakout',
					type: 'number',
					default: 3,
					description:
						"Only posts that take off: at least this many times the account's usual views. For accounts, not words.",
				},
				{
					displayName: 'Language',
					name: 'language',
					type: 'string',
					default: '',
					placeholder: 'en',
					description: 'With words: only posts in this language, a two-letter code',
				},
				{
					displayName: 'Look at Pictures and Videos',
					name: 'look',
					type: 'boolean',
					default: false,
					description: 'Whether AI also sees the pictures and stills of videos for Only When and AI Writes (costs more per post)',
				},
				{
					displayName: 'Min Followers',
					name: 'min_followers',
					type: 'number',
					default: 0,
					description: 'With New Followers, New Following or New Accounts: only accounts with at least this many followers',
				},
				{
					displayName: 'Min Likes',
					name: 'min_likes',
					type: 'number',
					default: 0,
					description: 'With words: only posts with at least this many likes when found',
				},
				{
					displayName: 'Mute',
					name: 'mute',
					type: 'string',
					default: '',
					description: 'Handles whose posts never come, separated by commas; they are not charged either',
				},
				{
					displayName: 'Name',
					name: 'name',
					type: 'string',
					default: '',
					description: 'How the monitor is called in the dashboard',
				},
				{
					displayName: 'Number Comes To',
					name: 'reachValue',
					type: 'number',
					default: 0,
					description: 'With Numbers: the value to wait for',
				},
				{
					displayName: 'Number Of',
					name: 'reachMetric',
					type: 'options',
					default: 'followers',
					description: 'With Numbers: which number',
					options: [
						{ name: 'Comments (Post)', value: 'comments' },
						{ name: 'Followers (Account)', value: 'followers' },
						{ name: 'Following (Account)', value: 'following' },
						{ name: 'Likes (Post)', value: 'likes' },
						{ name: 'Posts (Account)', value: 'posts' },
						{ name: 'Shares (Post)', value: 'shares' },
						{ name: 'Total Likes (Account)', value: 'total_likes' },
						{ name: 'Total Views (Account)', value: 'total_views' },
						{ name: 'Views (Post)', value: 'views' },
					],
				},
				{
					displayName: 'Region',
					name: 'region',
					type: 'string',
					default: '',
					placeholder: 'US',
					description: 'With Trends: a country, a two-letter code',
				},
				{
					displayName: 'Send Transcript',
					name: 'transcript',
					type: 'boolean',
					default: false,
					description: 'Whether the words said in a video come with it, at the price of a transcript',
				},
			],
		},
	];
}

/** The fields above as the API's NewAlert; `webhookUrl` when a trigger makes it. */
export function alertBody(get: (name: string, fallback: unknown) => unknown, webhookUrl?: string): IDataObject {
	const options = get('alertOptions', {}) as IDataObject;
	const body: IDataObject = {
		watch: get('watch', 'posts') as string,
		every_minutes: get('everyMinutes', 60) as number,
	};
	const targets = splitList(String(get('targets', '')));
	// A search may hold a comma: words go one per line only.
	const queries = String(get('queries', ''))
		.split('\n')
		.map((s) => s.trim())
		.filter((s) => s);
	const networks = get('networks', []) as string[];
	const condition = String(get('condition', '')).trim();
	if (targets.length) body.targets = targets;
	if (queries.length) body.queries = queries;
	if (networks.length) body.networks = networks;
	if (condition) body.condition = condition;
	for (const key of ['name', 'write', 'language', 'region']) {
		const value = String(options[key] ?? '').trim();
		if (value) body[key] = value;
	}
	for (const key of ['breakout', 'min_followers', 'min_likes']) {
		if (Number(options[key]) > 0) body[key] = Number(options[key]);
	}
	for (const key of ['look', 'transcript']) {
		if (options[key] === true) body[key] = true;
	}
	if (options.mute) body.mute = splitList(String(options.mute));
	if (Number(options.reachValue) > 0) {
		body.reach = { metric: options.reachMetric ?? 'followers', value: Number(options.reachValue) };
	}
	if (webhookUrl) {
		body.webhook_url = webhookUrl;
		body.email = false;
	}
	return body;
}
