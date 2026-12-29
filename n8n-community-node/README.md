# n8n-nodes-adpulse-linkedin-ads

n8n community node for searching LinkedIn Ad Library B2B competitor ads, formats, payers, and EU DSA impression bounds via RapidAPI.

This is an n8n community node with native AI Agent tool support (`usableAsTool: true`) powered by RapidAPI.

## Installation

### n8n Cloud / Verified Community Nodes

Search for **LinkedIn Ad Library (AdPulse)** in the n8n nodes panel and click **Install**.

### Self-Hosted n8n

Go to **Settings → Community Nodes → Install** and enter `n8n-nodes-adpulse-linkedin-ads`.

## Credentials

1. Subscribe to [LinkedIn Ad Library (AdPulse) on RapidAPI](https://rapidapi.com/HYunLe/api/linkedin-ad-library-scraper-eu-dsa-ads-api) (a free trial plan is available).
2. Copy your RapidAPI key from the RapidAPI dashboard.
3. In n8n, create a **LinkedIn Ad Library (AdPulse) API** credential and paste your RapidAPI key.
4. Click **Save** — n8n verifies the key automatically against the live endpoint.

## Operations

| Operation | Endpoint | Description |
| :--- | :--- | :--- |
| **Search Ads** | `POST /search` | Search LinkedIn Ad Library B2B competitor ads, formats, payers, and EU DSA impressions. |
| **Get Ad Detail** | `GET /ads/{id}` | Fetch full metadata and targeting details for a single LinkedIn ad ID. |

## Worked Examples

### Example 1: Search Ads (`HubSpot`)

Live API response (trimmed):

```json
{
  "ads": [
    {
      "recordType": "ad",
      "adId": "1674836333",
      "adUrl": "https://www.linkedin.com/ad-library/detail/1674836333",
      "creativeType": "SPONSORED_VIDEO",
      "format": "Video Ad",
      "isThoughtLeader": true,
      "isNew": null,
      "scrapedAt": "2026-12-29T14:40:20Z",
      "querySource": "company:HubSpot",
      "matchedQueries": [
        "company:HubSpot"
      ]
    }
  ],
  "statuses": null,
  "summary": {
    "mode": "all",
    "totalAdsInSearch": 2843,
    "scannedCount": 3,
    "emittedCount": 2,
    "newAdsCount": 0,
    "filteredOutCount": 0,
    "skippedSeenCount": 0,
    "failedDetailCount": 0,
    "notFoundCount": 0,
    "stopReason": "max_items"
  }
}
```

### Example 2: Get Ad Detail

Live API response (trimmed):

```json
{
  "ad": {
    "recordType": "ad",
    "adId": "1674836333",
    "adUrl": "https://www.linkedin.com/ad-library/detail/1674836333",
    "creativeType": "SPONSORED_VIDEO",
    "format": "Video Ad",
    "isThoughtLeader": true,
    "isNew": null,
    "scrapedAt": "2026-12-29T14:40:22Z",
    "advertiserName": "HubSpot",
    "advertiserUrl": "https://www.linkedin.com/company/68529"
  },
  "summary": {
    "mode": "all",
    "totalAdsInSearch": 0,
    "scannedCount": 1,
    "emittedCount": 1,
    "newAdsCount": 0,
    "filteredOutCount": 0,
    "skippedSeenCount": 0,
    "failedDetailCount": 0,
    "notFoundCount": 0,
    "stopReason": "completed"
  }
}
```

Use n8n's **Split Out** node to iterate over individual records in `items`, `jobs`, `ads`, or `summaries`.

## Error Handling

- `401` / `403`: Verify your RapidAPI key and active subscription to LinkedIn Ad Library (AdPulse).
- `429`: RapidAPI rate limit or monthly quota reached. Wait briefly or upgrade your plan.
- Enable **Continue On Fail** in node settings to emit `{ "error": "..." }` instead of halting the workflow.

## AI Agent Support

`usableAsTool: true` is enabled so n8n AI Agent nodes can call this node directly as a tool.

## Compatibility

- n8n Nodes API Version: `1` (`strict: true`)
- Node Name: `linkedInAdLibrary` (`LinkedIn Ad Library (AdPulse)`)
- Credential Name: `linkedInAdLibraryApi` (`LinkedIn Ad Library (AdPulse) API`)
- Source Repository: [yun87457-web/linkedin-ad-library-mcp](https://github.com/yun87457-web/linkedin-ad-library-mcp)

## License

MIT
