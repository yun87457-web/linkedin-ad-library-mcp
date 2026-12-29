import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

const RAPIDAPI_HOST = 'linkedin-ad-library-scraper-eu-dsa-ads-api.p.rapidapi.com';

export class LinkedInAdLibraryApi implements ICredentialType {
	name = 'linkedInAdLibraryApi';

	displayName = 'LinkedIn Ad Library (AdPulse) API';

	icon: Icon = { light: 'file:linkedinads.svg', dark: 'file:linkedinads.dark.svg' };

	documentationUrl = 'https://rapidapi.com/HYunLe/api/linkedin-ad-library-scraper-eu-dsa-ads-api';

	properties: INodeProperties[] = [
		{
			displayName: 'RapidAPI Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Your RapidAPI key subscribed to LinkedIn Ad Library (AdPulse). The free plan includes monthly trial calls.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-rapidapi-key': '={{$credentials.apiKey}}',
				'x-rapidapi-host': RAPIDAPI_HOST,
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: `https://${RAPIDAPI_HOST}`,
			url: '/search',
			method: 'GET',
			qs: {
				companies: 'HubSpot',
				maxItems: 1,
			},
		},
	};
}
