# The Top LinkedIn Ad Library Scraper Uses 2,048 MB of RAM and Times Out 11.44% of the Time. My Go Binary Uses 13.6 MB.

I spent 15 years writing backend systems before AI coding tools existed, then retired two years ago as a Senior Staff engineer. Now I build small tools most afternoons whenever a paid service looks far heavier than the job requires.

Last week I pulled Apify Store numbers on the leading LinkedIn Ad Library scrapers and did a double take. The top actor spins up a 2,048 MB headless browser across hundreds of users yet succeeds only 85.38% of the time, timing out 11.44%.

LinkedIn already serves public ad cards and EU DSA transparency pages over plain HTTP without a login cookie. So I built a pure Go REST API and MCP server under AdPulse Labs, ran 15 live cloud tests, and priced it close to server cost.

![LinkedIn Ad Library Scraper EU DSA and MCP benchmark chart comparing AdPulse Labs against silva95gustavo, memo23, alexmorain, ivanvs, scrapesage, and unseenuser](https://raw.githubusercontent.com/yun87457-web/adpulse-mcp-servers/main/assets/benchmarks/linkedin-ad-library-v1-comparison.png)

## Why Older Scrapers Keep Getting Worse

Even when silva95gustavo finishes a HubSpot Germany run, you get 17 fields in 18.9 seconds at 581 MB RAM ($0.0161 compute), no Standby API or MCP support, and $4.00 per 1,000 full records on the free tier ($2.00 list, $1.00 Gold).

memo23 charges $1.50 per 1,000 Free ($0.60 Gold), returns 0 items on Free Apify plans unless you bring your own proxy, and raises its start fee 10x to $0.005 on December 28, 2026. ivanvs bills $3.00 plus a $0.005 start fee across 2 inputs with 3.56 stars on 1,024 MB. alexmorain sits at 95.41% success and jumps to $3.00 per 1,000 Free on January 3, 2027 ($1.50 Gold).

unseenuser locks a $7.00 per 1,000 flat rate behind paid plans, while scrapesage charges $14.00 at 1,024 MB.

## What Happens When You Delete Chromium

Removing Chromium dropped memory from gigabytes into low teens. On the same HubSpot Germany test, my AdPulse Labs scraper returned 44 structured fields in 8.9 seconds at 10.6 MB peak RAM ($0.00018 compute) inside a 256 MB container with residential proxies included, even on Free Apify plans.

Across our first 15 live cloud runs it went 15 out of 15 in 1.57 to 5.24 seconds with a median of 2.88 seconds, pulling 85 Vercel ads across 8 formats in 5.24 seconds end to end. The chart marks this as pre 30 day store history while monthly averages accumulate.

Runs start at $0.0005, count queries cost $0.0001, and full EU DSA records beat every tier at $0.80 per 1,000 on Free or $0.40 on Gold. Ad cards cost $0.40 on Free or $0.20 on Gold, while filtered ads and missing IDs cost $0.

## Traps That Break Casual Scrapers

Employer Brand ads vanish unless you handle the ?talentMarketplaceChannelId=4 route, and quick parsers trust totalPageCount of 4 even when the subtitle says Preview 4 of 15 pages. My parser keeps every MP4 video rendition, carousel slide, preview image, and the real page count.

Full detail lookups return EU DSA impressions, country shares, payer names, and targeting facets in flat arrays ready for Clay, n8n, or spreadsheets. On Apify Cloud, lnkd.in shortlinks unwrap directly at 5 out of 5 with $0 in proxy bandwidth.

## Copy and Paste MCP Prompts and REST API Setup

Test filters in the [Live Query Builder](https://yun87457-web.github.io/linkedin-ad-library-mcp/), launch on [Apify Store](https://apify.com/spiky_closet/linkedin-ad-library-scraper), or call it via [RapidAPI](https://rapidapi.com/HYunLe/api/linkedin-ad-library-scraper-eu-dsa-ads-api). Inspect the [OpenAPI 3.0.3 spec](https://api.openagentgateway.shop/openapi/linkedin-ad-library.openapi-3.0.3.json), view [Glama](https://glama.ai/mcp/servers/yun87457-web/linkedin-ad-library-mcp), or browse [GitHub](https://github.com/yun87457-web/linkedin-ad-library-mcp).

Grab a free token in [Apify Console](https://console.apify.com/settings/integrations), then connect Streamable HTTP in Cursor or Windsurf with nothing to install.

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

Claude Desktop users can add the local npx stdio wrapper instead.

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

Paste this prompt straight into your AI agent for a complete B2B competitor ad teardown with EU DSA data and unwrapped landing pages.

```text
Use the linkedin-ad-library MCP tools to audit HubSpot (companyId: "68529") LinkedIn ads running in Germany ("DE").

1. Call count_linkedin_ads with companyIds ["68529"] and countries ["DE"] to report total active ad volume.
2. Call search_linkedin_ads with companyIds ["68529"], countries ["DE"], adFormats ["SINGLE_IMAGE", "VIDEO", "EMPLOYER_BRAND"], includeDetails true, resolveDestinationUrls true, and maxItems 10.
3. To recheck any specific Employer Brand ad ID directly, call get_linkedin_ad_detail with its adId and employerBrand true.
4. Build a concise Markdown table with columns: Ad ID, Format, Payer, Impressions Range, Top Country %, Targeting Included, Hook Headline, CTA, and Unwrapped Landing URL.
5. Finish with 3 positioning takeaways showing which creative angles and landing pages HubSpot puts the most impressions behind.
```

Prefer a plain REST API inside scripts, Clay, or n8n workflows? Fire one POST call and get structured JSON straight back.

```bash
curl -sS -X POST "https://spiky-closet--linkedin-ad-library-scraper.apify.actor/search" \
  -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "companyIds": ["68529"],
    "countries": ["DE"],
    "adFormats": ["SINGLE_IMAGE", "VIDEO"],
    "includeDetails": true,
    "resolveDestinationUrls": true,
    "maxItems": 10
  }'
```

You can also schedule diff monitoring via webhooks signed with HMAC so Slack alerts you only when a rival launches fresh B2B competitor ads. If you hit a weird LinkedIn ad format I missed, open an issue on [GitHub](https://github.com/yun87457-web/linkedin-ad-library-mcp).
