import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class SocialScraperApi implements ICredentialType {
	name = 'socialScraperApi';

	displayName = 'Social Scraper API';

	icon: Icon = { light: 'file:socialscraper.svg', dark: 'file:socialscraper.svg' };

	documentationUrl = 'https://socialscraper.ai/docs/n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'ssk_...',
			description:
				'Make one at https://socialscraper.ai/dashboard/keys. A new account gets free credits, no card.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.socialscraper.ai',
			description: 'Leave as is unless Social Scraper support gave you another address',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl.replace(/\\/$/, "")}}',
			url: '/v1/usage',
			method: 'GET',
		},
	};
}
