# linkedin-ad-library-mcp

![LinkedIn Ad Library Scraper comparison chart — AdPulse Labs vs silva95gustavo, memo23, alexmorain, ivanvs, scrapesage, and unseenuser](./assets/linkedin-ad-library-v1-comparison.png)

[![yun87457-web/linkedin-ad-library-mcp MCP server](https://glama.ai/mcp/servers/yun87457-web/linkedin-ad-library-mcp/badges/score.svg)](https://glama.ai/mcp/servers/yun87457-web/linkedin-ad-library-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-yun87457-web-linkedin-ad-library-mcp-efa23002/badge.svg)](https://www.tensorblock.co/mcp/servers/github-yun87457-web-linkedin-ad-library-mcp-efa23002)


Most LinkedIn Ad Library scrapers spin up headless Chromium at 2,048 MB RAM and bill $2 to $14 per 1,000 ads. The #1 Store actor (`silva95gustavo`) sits at **85.38% success** with **11.44% timeouts** (Store API snapshot, Dec 27, 2026). This zero-dependency stdio MCP wrapper (`1.0.0`) connects to our cookie-free Go HTTP engine (**23 MB RSS**, **256 MB** RAM, no login, built-in residential proxies included) for B2B competitor ads, EU DSA impressions, country reach, payer metadata, targeting matrices, MP4 video renditions, carousels, documents, Employer Brand ads, and direct `lnkd.in` shortlink unwrapping.

<!-- H2H_100_BENCHMARK_2027_01_02 -->
## Verified 100-Item Matched-Scale Benchmarks (2027-01-02)

Live same-scale (`100`-item target) head-to-head runs measured on `2027-01-02` across identical queries and regions (`dupes = 0` on all our runs; our figures show Apify platform compute cost, rival figures show billed run totals):

| Category | Actor | Status | Items | Time | Key Field Fill | Dupes | Cost (USD) |
| :--- | :--- | :--- | ---: | ---: | :--- | ---: | ---: |
| LinkedIn Jobs (US) | **Ours (`linkedin-jobs-scraper`, default)** | `SUCCEEDED` | `100` | `107.2s` | `salary 89.0%` · `desc 100.0%` · `ATS 46.0%` | `0` | `$0.00288` (comp) |
| LinkedIn Jobs (US) | **Ours (`linkedin-jobs-scraper`, `fastMode: true`)** | `SUCCEEDED` | `100` | **`20.94s`** | `postedAt 100.0%` · `applyUrl 100.0%` | `0` | `$0.00112` (comp) |
| LinkedIn Jobs (US) | `valig/linkedin-jobs-scraper` | `TIMED-OUT` | `90` | `183.98s` | `salary 12.22%` · `desc 100.0%` | `3` | `$0.0370` |
| LinkedIn Jobs (US) | `curious_coder/linkedin-jobs-scraper` | `SUCCEEDED` | `94` | `127.91s` | `salary 10.64%` · `desc 100.0%` | `0` | `$0.1781` |
| LinkedIn Ad Library (DE) | **Ours (`linkedin-ad-library-scraper`, `includeDetails`)** | `SUCCEEDED` | `100` | **`15.83s`** | **`clickUrl 96.0%`** · `ctas 86.0%` · `headline 86.0%` · `euDSA 100.0%` | `0` | `$0.00121` (comp) |
| LinkedIn Ad Library (DE) | `silva95gustavo/linkedin-ad-library-scraper` | `SUCCEEDED` | `99` | `245.35s` | `clickUrl 87.88%` · `ctas 81.82%` · `headline 85.86%` · `euDSA 100.0%` | `0` | `$0.3841` |
| LinkedIn Ad Library (DE) | `memo23/linkedin-ads-scraper` | `SUCCEEDED` | `10` | `5.4s` | `clickUrl 0.0%` · `ctas 0.0%` · `euDSA 0.0%` | `0` | `$0.0050` |
| Workday (NVIDIA) | **Ours (`workday-jobs-scraper`)** | `SUCCEEDED` | `100` | **`4.38s`** | **`salary 61.0%`** · **`desc 100.0%`** · `applyUrl 100.0%` | `0` | `$0.00019` (comp) |
| Workday (NVIDIA) | `glitchbound/workday-jobs-scraper` | `SUCCEEDED` | `100` | `46.29s` | `salary 0.0%` · `desc 18.0%` · `applyUrl 100.0%` | `0` | `$0.1001` |

### Free Live Dataset: 35,992 Global 4-ATS Tech Jobs (Q4 2026)

Inspect real output schema and quality before spending a cent:
- **Hugging Face:** [kannsky1/ats-jobs-36k-2026-q4](https://huggingface.co/datasets/kannsky1/ats-jobs-36k-2026-q4)
- **Kaggle:** [hyunle/ats-jobs-36k-live-tech-jobs](https://www.kaggle.com/datasets/hyunle/ats-jobs-36k-live-tech-jobs)

## Measured Pure-HTTP Benchmarks

| Workload | Measured Result | Notes |
| :--- | :--- | :--- |
| Steady Runtime Memory | **`23 MB RSS` local / `8.2–13.6 MB` cloud peak** | Fits default `256 MB` container (`1×` start fee `$0.0005`) |
| Live 1:1 HubSpot DE (`5` details) | **`44` fields in `8.88s`, `10.62 MB`, `$0.00018` compute** | vs `silva95gustavo`: `17` fields, `18.92s`, `580.89 MB`, `$0.0161` compute; `memo23`: `0` items on Free w/o own proxy |
| Live Cloud Benchmark (`15/15`) | **`100%` (`1.57–5.24s`, median `2.88s`)** | Apify Cloud `85` Vercel ads in `5.24s`; `lnkd.in` `5/5` direct (`$0` proxy) |
| Standard Search Run | **`48 ads` in `10.1s`** | `73 KB` total wire payload |
| EU DSA Detail Enrichment | **`12` EU DSA details in `7.9s`** | Impressions, country %, payer & targeting |
| Multi-Format Brand Pull (Vercel) | **`85` Vercel ads across `8` formats in `6.1s`** | Includes Employer Brand pagination tail |
| `lnkd.in` Shortlink Unwrap | **`7/7` direct unwraps** | SSRF-pinned direct egress (`$0` proxy bandwidth) |

## MCP Tools

- `search_linkedin_ads` searches LinkedIn Ad Library ads by keyword, company name, numeric `companyIds`, `payers`, `countries`, date range, impression bounds, targeting facets, or `adFormats`.
- `get_linkedin_ad_detail` fetches full details for a single numeric LinkedIn ad ID (with `employerBrand: true` for `/ad-library/employer-brand/{id}` and `resolveDestinationUrls: true` for `lnkd.in` unwrapping).
- `count_linkedin_ads` returns LinkedIn's total matching count (unfiltered across `adFormats`) using 1 page fetch (`$0.0001` `only-total`).

## Quick Starts (MCP, REST, Apify, Clay & n8n)

### 1. Claude Desktop, Cursor, Windsurf (`npx` stdio)

```json
{
  "mcpServers": {
    "linkedin-ad-library": {
      "command": "npx",
      "args": ["-y", "linkedin-ad-library-mcp"],
      "env": {
        "APIFY_TOKEN": "<YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

### 2. Remote Streamable HTTP MCP (Zero Install)

```json
{
  "mcpServers": {
    "linkedin-ad-library": {
      "url": "https://spiky-closet--linkedin-ad-library-scraper.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

### 3. Standby REST API (`cURL`)

```bash
# HubSpot Germany EU DSA detail search (POST /search)
curl -sS -X POST "https://spiky-closet--linkedin-ad-library-scraper.apify.actor/search" \
  -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "companyIds": ["68529"],
    "countries": ["DE"],
    "adFormats": ["SINGLE_IMAGE", "VIDEO"],
    "includeDetails": true,
    "maxItems": 12
  }'

# Count only (GET /search, $0.0001 only-total)
curl -sS -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  "https://spiky-closet--linkedin-ad-library-scraper.apify.actor/search?companies=Salesforce&countries=US&onlyTotal=true"

# Single Employer Brand ad detail (GET /ads/{id}?employerBrand=true)
curl -sS -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  "https://spiky-closet--linkedin-ad-library-scraper.apify.actor/ads/16181286?employerBrand=true"
```

### 4. Apify Batch Python (`apify-client`)

```python
from apify_client import ApifyClient

client = ApifyClient("<YOUR_APIFY_TOKEN>")
run = client.actor("spiky_closet/linkedin-ad-library-scraper").call(run_input={
    "companyIds": ["68529"],
    "countries": ["DE", "FR"],
    "dateOption": "last-30-days",
    "includeDetails": True,
    "resolveDestinationUrls": True,
    "maxItems": 24,
})
items = list(client.dataset(run["defaultDatasetId"]).iterate_items())
print(len(items))
```

### 5. Clay & n8n Workflows

- **Clay HTTP API:** Point an enrichment column at `POST https://spiky-closet--linkedin-ad-library-scraper.apify.actor/search` with `Authorization: Bearer <YOUR_APIFY_TOKEN>`. Pass `companyIds` (or `companies`), `countries`, and `includeDetails: true` to receive flat CSV-ready EU targeting arrays (`targetingLanguages`, `targetingLocations`, `targetingIncluded`, `targetingExcluded`).
- **n8n Scheduled Alerts:** Run the Apify Actor node on a schedule with `"mode": "new-only"`, `"monitorStoreName": "li-adlib-state"`, and `"webhookUrl"` pointing to Slack, Discord, Teams, or JSON (`webhookSecret` adds `X-AdPulse-Timestamp` and `X-AdPulse-Signature` HMAC headers). Pair baseline Run #1 with `"dateOption": "last-30-days"` or a higher `maxItems` so capped monitors do not backfill older unseen ads.

### 6. Copy-Paste AI Agent Prompts

Paste any of these straight into Claude Desktop, Cursor, or Windsurf once the MCP server is connected:

**B2B Competitor Ad & EU DSA Teardown**

```text
Use the linkedin-ad-library MCP tools to audit HubSpot (companyId: "68529") LinkedIn ads running in Germany ("DE").

1. Call count_linkedin_ads with companyIds ["68529"] and countries ["DE"] to report total active ad volume.
2. Call search_linkedin_ads with companyIds ["68529"], countries ["DE"], adFormats ["SINGLE_IMAGE", "VIDEO", "EMPLOYER_BRAND"], includeDetails true, resolveDestinationUrls true, and maxItems 10.
3. To recheck any specific Employer Brand ad ID directly, call get_linkedin_ad_detail with its adId and employerBrand true.
4. Build a concise Markdown table with columns: Ad ID, Format, Payer, Impressions Range, Top Country %, Targeting Included, Hook Headline, CTA, and Unwrapped Landing URL.
5. Finish with 3 positioning takeaways showing which creative angles and landing pages HubSpot puts the most impressions behind.
```

**Video, Carousel & Document Creative Audit**

```text
Use the linkedin-ad-library MCP tools to compare creative formats for Vercel (companies: ["Vercel"]).

1. Call search_linkedin_ads with companies ["Vercel"], adFormats ["VIDEO", "CAROUSEL", "DOCUMENT"], includeDetails true, and maxItems 9.
2. Group results by format and list: Ad ID, Headline, Preview/Total Document Pages (or Carousel card count), best MP4 video URL (if video), and CTA.
3. Highlight the top 3 hooks worth testing against our own B2B audience.
```

**New-Launch Slack Monitor Setup (n8n / Apify Schedule)**

```text
Generate an Apify Actor run input JSON for spiky_closet/linkedin-ad-library-scraper that checks HubSpot ("68529") and Salesforce ("3185") in DE and FR once a day using mode "new-only", monitorStoreName "li-adlib-state", dateOption "last-30-days", includeDetails true, and maxItems 50 so Run #1 seeds cleanly without backfilling older ads. Include a placeholder webhookUrl and webhookSecret for Slack HMAC alerts.
```

## Pricing (4-Tier Pay-Per-Event)

| Event | FREE | BRONZE | SILVER | GOLD (`PLATINUM` / `DIAMOND`) | Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `apify-actor-start` (`1×` at `256 MB`) | `$0.0005` | `$0.0005` | `$0.0005` | `$0.0005` | Residential proxies included |
| `ad-card` (list scan) | `$0.0004` | `$0.00035` | `$0.00025` | `$0.0002` | `$0.20/1K` on GOLD+ (`$0.40/1K` FREE) |
| `ad-with-details` (EU DSA + media) | `$0.0008` | `$0.00065` | `$0.0005` | `$0.0004` | `$0.40/1K` on GOLD+ (`$0.80/1K` FREE) |
| `only-total` (count query) | `$0.0001` | `$0.0001` | `$0.0001` | `$0.0001` | 1 request per query |

Filtered-out ads (`adFormats`, `includeEmployerBrand: false`) and `not_found_or_failed` IDs cost **`$0`**. Every free Apify account includes **`$5/mo` in free platform credit** (covering up to ~12,500 `ad-card` results or ~6,200 full EU DSA `ad-with-details` records per month).

## Environment Variables

- `APIFY_TOKEN` sets your Apify API token for the default Standby MCP endpoint.
- `LINKEDIN_ADLIB_MCP_URL` optionally points at a standalone MCP endpoint (e.g. `https://linkedin.openagentgateway.shop/adlib/mcp`).
- `LINKEDIN_ADLIB_API_KEY` sends `X-API-Key` when targeting a custom standalone endpoint.

## Also Available On

- **Apify Store:** [apify.com/spiky_closet/linkedin-ad-library-scraper](https://apify.com/spiky_closet/linkedin-ad-library-scraper)
- **o11 Gateway Docs:** [o11-gateway.md#linkedin-ad-library](https://github.com/yun87457-web/adpulse-mcp-servers/blob/main/docs/o11-gateway.md#linkedin-ad-library) (`https://linkedin.openagentgateway.shop/adlib`)
- **OpenAPI 3.0.3 Spec:** [linkedin-ad-library.openapi-3.0.3.json](https://api.openagentgateway.shop/openapi/linkedin-ad-library.openapi-3.0.3.json)
- **Gateway Portal:** [openagentgateway.shop](https://openagentgateway.shop/)
- **Interactive Query Builder:** [yun87457-web.github.io/linkedin-ad-library-mcp/](https://yun87457-web.github.io/linkedin-ad-library-mcp/)
- **Official MCP Registry:** `io.github.yun87457-web/linkedin-ad-library-mcp`
- **All 11 AdPulse Labs APIs:** [adpulse-mcp-servers](https://github.com/yun87457-web/adpulse-mcp-servers)
- **Pair With:** [Google Ads Transparency MCP](https://github.com/yun87457-web/google-ads-transparency-mcp) and [LinkedIn Jobs & 4-ATS Verifier MCP](https://github.com/yun87457-web/linkedin-jobs-scraper-mcp)

## License

MIT. Independent tool, not affiliated with LinkedIn.
