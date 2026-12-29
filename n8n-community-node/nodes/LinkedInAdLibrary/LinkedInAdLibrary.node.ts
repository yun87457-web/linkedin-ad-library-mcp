import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const RAPIDAPI_HOST = 'linkedin-ad-library-scraper-eu-dsa-ads-api.p.rapidapi.com';
const BASE_URL = `https://${RAPIDAPI_HOST}`;

function parseList(value: unknown): string[] {
	if (typeof value !== 'string') return [];
	return value
		.split(',')
		.map((item) => item.trim())
		.filter((item) => item.length > 0);
}

function formatErrorMessage(error: unknown): string {
	const err = error as { httpCode?: number | string; message?: string };
	const code = Number(err?.httpCode);
	if (code === 401 || code === 403) {
		return 'Authentication failed. Check your RapidAPI key and active subscription to LinkedIn Ad Library (AdPulse).';
	}
	if (code === 429) {
		return 'Rate limit or monthly quota reached on RapidAPI. Wait briefly or upgrade your plan.';
	}
	return err?.message || 'LinkedIn Ad Library (AdPulse) request failed';
}

export class LinkedInAdLibrary implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'LinkedIn Ad Library (AdPulse)',
		name: 'linkedInAdLibrary',
		icon: { light: 'file:linkedinads.svg', dark: 'file:linkedinads.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description:
			'Search LinkedIn Ad Library B2B competitor ads, formats, payers, and EU DSA impressions',
		defaults: {
			name: 'LinkedIn Ad Library (AdPulse)',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'linkedInAdLibraryApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Ad Detail',
						value: 'detail',
						action: 'Get ad detail by id',
						description: 'Fetch full metadata and EU DSA impressions for one LinkedIn ad ID',
					},
					{
						name: 'Search Ads',
						value: 'search',
						action: 'Search linked in ads',
						description: 'Search B2B competitor ads by company, keyword, payer, or country',
					},
				],
				default: 'search',
			},
			{
				displayName: 'Ad ID',
				name: 'adId',
				type: 'string',
				default: '',
				required: true,
				description: 'Numeric LinkedIn Ad Library creative ID',
				displayOptions: { show: { operation: ['detail'] } },
			},
			{
				displayName: 'Additional Fields',
				name: 'searchOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['search'] } },
				options: [
					{
						displayName: 'Companies',
						name: 'companies',
						type: 'string',
						default: 'HubSpot',
						description: 'Comma-separated advertiser company names',
					},
					{
						displayName: 'Countries',
						name: 'countries',
						type: 'string',
						default: '',
						description: 'Comma-separated ISO country codes (for example US, DE, GB)',
					},
					{
						displayName: 'Include Details',
						name: 'includeDetails',
						type: 'boolean',
						default: false,
						description: 'Whether to enrich each ad with full EU DSA targeting and impressions',
					},
					{
						displayName: 'Keywords',
						name: 'keywords',
						type: 'string',
						default: '',
						description: 'Keyword query to filter ad copy',
					},
					{
						displayName: 'Max Items',
						name: 'maxItems',
						type: 'number',
						default: 10,
						typeOptions: { minValue: 1, maxValue: 100 },
						description: 'Maximum number of ads to return',
					},
					{
						displayName: 'Only Total',
						name: 'onlyTotal',
						type: 'boolean',
						default: false,
						description: 'Whether to return only the total ad count without items',
					},
					{
						displayName: 'Payers',
						name: 'payers',
						type: 'string',
						default: '',
						description: 'Comma-separated payer names',
					},
					{
						displayName: 'Resolve Destination URLs',
						name: 'resolveDestinationUrls',
						type: 'boolean',
						default: false,
						description: 'Whether to unwrap final landing page URLs',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'detailOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['detail'] } },
				options: [
					{
						displayName: 'Resolve Destination URLs',
						name: 'resolveDestinationUrls',
						type: 'boolean',
						default: false,
						description: 'Whether to unwrap the final landing page URL',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				let options: IHttpRequestOptions;

				switch (operation) {
					case 'search': {
						const opts = this.getNodeParameter('searchOptions', i, {}) as IDataObject;
						const body: IDataObject = {
							maxItems: Number(opts.maxItems ?? 10),
							includeDetails: opts.includeDetails ?? false,
							onlyTotal: opts.onlyTotal ?? false,
							resolveDestinationUrls: opts.resolveDestinationUrls ?? false,
						};
						const companies = parseList(opts.companies);
						if (companies.length > 0) body.companies = companies;
						const countries = parseList(opts.countries);
						if (countries.length > 0) body.countries = countries;
						const payers = parseList(opts.payers);
						if (payers.length > 0) body.payers = payers;
						if (typeof opts.keywords === 'string' && opts.keywords.trim()) body.keywords = opts.keywords.trim();
						options = { method: 'POST', url: `${BASE_URL}/search`, body, headers: { 'x-rapidapi-host': RAPIDAPI_HOST, 'Content-Type': 'application/json' }, json: true };
						break;
					}
					case 'detail': {
						const adId = encodeURIComponent((this.getNodeParameter('adId', i) as string).trim());
						const opts = this.getNodeParameter('detailOptions', i, {}) as IDataObject;
						const qs: IDataObject = {};
						if (opts.resolveDestinationUrls) qs.resolveDestinationUrls = true;
						options = { method: 'GET', url: `${BASE_URL}/ads/${adId}`, qs, headers: { 'x-rapidapi-host': RAPIDAPI_HOST }, json: true };
						break;
					}
					default:
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
				}

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'linkedInAdLibraryApi',
					options,
				)) as IDataObject | IDataObject[];

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(response),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: formatErrorMessage(error) }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeOperationError(this.getNode(), formatErrorMessage(error), { itemIndex: i });
			}
		}

		return [returnData];
	}
}
