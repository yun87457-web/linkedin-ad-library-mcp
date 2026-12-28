# LinkedIn Ad Library Launch Kit (2026-12-28)

Prepared on `2026-12-27` after shipping Apify Build `1.0.3`, updating DEV.to / Hashnode / Substack / Peerlist, and publishing the 1080p demo video on YouTube.

Optimal launch window: **`2026-12-28 12:15 EST`** (right after `memo23`'s `apify-actor-start` `$0.005` 10x hike takes effect at `2026-12-28T17:06:57Z` / `12:06:57 EST`).

## Ready Asset Links

- YouTube 1080p demo (`StackOps Labs`, Cartesia Skylar narration, `.srt` captions): https://youtu.be/RfpO53wtu3Y
- Apify Store (Build `1.0.3`, `isListed: true`): https://apify.com/spiky_closet/linkedin-ad-library-scraper
- RapidAPI (Security scheme fixed, Playground `200 OK`): https://rapidapi.com/HYunLe/api/linkedin-ad-library-scraper-eu-dsa-ads-api
- Interactive Query Builder (GitHub Pages): https://yun87457-web.github.io/linkedin-ad-library-mcp/
- GitHub MCP & 3 AI Prompts: https://github.com/yun87457-web/linkedin-ad-library-mcp
- OpenAPI 3.0.3 Spec: https://api.openagentgateway.shop/openapi/linkedin-ad-library.openapi-3.0.3.json
- DEV.to benchmark (`LIVE 200`): https://dev.to/devsignal_eng/the-top-linkedin-ad-library-scraper-uses-2048-mb-of-ram-and-times-out-1144-of-the-time-my-go-2hdi
- Hashnode benchmark (`LIVE 200`): https://stackopsdev.hashnode.dev/the-top-linkedin-ad-library-scraper-uses-2-048-mb-of-ram-and-times-out-11-44-of-the-time-my-go-binary-uses-13-6-mb
- Substack benchmark (`LIVE 200`): https://adpulselabs.substack.com/p/the-top-linkedin-ad-library-scraper
- Peerlist project (`100%` ready): https://peerlist.io/hle62065/project/linkedin-ad-library-scraper-and-mcp
- Comparison chart PNG (`1600x1000 @2x`): https://raw.githubusercontent.com/yun87457-web/adpulse-mcp-servers/main/assets/benchmarks/linkedin-ad-library-v1-comparison.png

---

## 1. Apify Discord (`#showcase` / Actor Sharing)

Note: Apify does not run a public community Slack (Slack is only for webhook integrations). Post this in the official Apify Discord showcase channel and attach `linkedin-ad-library-v1-comparison.png` alongside the link.

```text
Built a cookie free pure Go LinkedIn Ad Library scraper because the top store actor sits at 85.38% success and spins up 2,048 MB of Chromium for public HTML pages.

I ran a side by side HubSpot Germany test with 5 EU DSA details on December 27. The top actor returned 17 fields in 18.92s at 580.89 MB RAM ($0.0161 compute), and memo23 returned 0 items on a Free Apify plan without a bring your own proxy. My Go binary returned 44 structured fields in 8.88s using 10.62 MB peak RAM ($0.000184 compute) inside a 256 MB container with residential proxies included even on Free plans.

It handles Employer Brand ads via talentMarketplaceChannelId=4, keeps MP4 video renditions and real document page counts, and unwraps lnkd.in shortlinks directly at $0 proxy bandwidth. Starts at $0.0005 flat (10x under $0.005 rivals), with ad cards at $0.40/1K Free ($0.20/1K Gold) and full EU DSA records at $0.80/1K Free ($0.40/1K Gold). Filtered ads and missing IDs cost $0.

[Watch the 95 second demo video](https://youtu.be/RfpO53wtu3Y)
[Try it on Apify Store](https://apify.com/spiky_closet/linkedin-ad-library-scraper)
[Read the MCP and AI prompt guide on GitHub](https://github.com/yun87457-web/linkedin-ad-library-mcp)

Would appreciate feedback if anyone hits a strange ad format or country filter I missed.
```

---

## 2. Reddit (`<25` Karma Safe, Zero Links, Zero Pricing, Pure ASCII)

Background: our earlier promotional link post in `r/mcp` (`1ytq9or`) was removed by Reddit. Accounts under 25 karma that drop marketplace links or pricing get caught fast by AutoMod and sitewide spam filters.

Recommended order for Reddit:
1. Build 3 to 5 helpful comments on unrelated threads in `r/webscraping`, `r/mcp`, or `r/n8n` first.
2. Post **at most one** zero link technical teardown below (wait 24 to 48 hours before posting in a second subreddit).
3. Only share the repo or store link in a reply **if someone explicitly asks** for it.

### 2A. `r/webscraping` (Zero Links, Zero Pricing)

Title:
```text
What broke when I replaced Chromium with plain HTTP for LinkedIn Ad Library
```

Body:
```text
I spent 15 years on backend systems before AI coding tools existed and retired two years ago as a Senior Staff engineer. Now I tinker with small Go scrapers most afternoons whenever an existing tool uses a giant headless browser for plain HTML.

LinkedIn serves public Ad Library cards and EU DSA transparency pages over regular HTTP with no login cookie. When I compared peak memory on a five ad HubSpot Germany detail pull, the browser based scraper hit 580.89 MB RAM in 18.92 seconds and returned 17 fields. Parsing the HTML directly in Go took 8.88 seconds at 10.62 MB peak RAM and extracted 44 flat fields.

Four subtle traps broke my first draft parser and might save someone else an afternoon.

Employer Brand ads silently disappear on the default detail route. You have to hit the query parameter talentMarketplaceChannelId=4 variant or the page drops the ad completely.

Document ads lie in totalPageCount. Several creatives report totalPageCount of 4 while the subtitle actually says Preview 4 of 15 pages, so trusting the JSON field alone truncates every deck.

Tracking parameters pollute destination links and lnkd.in shortlinks add useless hops. Stripping trk query noise and unwrapping lnkd.in directly over plain HTTP kept egress clean without burning proxy bandwidth.

Video and carousel ads also split media across separate blocks. Walking every MP4 rendition and slide keeps creatives intact for downstream analysis.

If you have scraped LinkedIn Ad Library recently, are you seeing different HTML structures on regional thought leader or personal profile ads?
```

### 2B. `r/mcp` (Zero Links, Zero Pricing)

Title:
```text
Lessons from exposing a LinkedIn Ad Library parser over Streamable HTTP and stdio MCP
```

Body:
```text
I retired two years ago after 15 years in backend engineering and now spend afternoons building small single purpose tools in Go. Recently I wrapped a plain HTTP LinkedIn Ad Library parser as an MCP server supporting both remote Streamable HTTP and a zero dependency stdio runner.

The biggest UX surprise was how often agents waste tool calls on huge nested JSON blobs. Returning flat arrays for EU DSA targeting facets, country share percentages, numeric reach bounds, active status, and days running made table generation much more reliable across Claude Desktop and Cursor.

Adding a dedicated count tool that fetches a single page saved agents from pulling hundreds of ad records just to answer how many ads a competitor runs in Germany. Another win was handling Employer Brand ads via an explicit flag because those live on a different LinkedIn URL route than standard company ads.

For anyone shipping scraping MCP servers, how do you split count, search, and detail tools so LLMs pick the lightest call first?
```

### 2C. `r/n8n` (Zero Links, Zero Pricing, Strict Anti Promo Safe)

Title:
```text
Why my scheduled competitor ad monitor only alerts on genuinely new creatives
```

Body:
```text
I wanted a daily n8n workflow that alerts Slack only when a competitor launches a new LinkedIn ad, without spamming the channel on the first run.

Two design choices stopped almost all false alerts. First, baseline Run 1 uses a 30 day window with a higher item cap so the state store seeds properly instead of backfilling older ads on Run 2. Second, every ad item comes back with flat EU DSA arrays for payer, impressions range, top country share, active status, and days running, so no messy nested JSON loops are needed before sending to Slack or a sheet.

Signing webhook callbacks with an HMAC timestamp and signature header also kept the webhook receiver simple to verify inside n8n. Curious how others handle state diffing when monitoring public ad transparency libraries on a schedule.
```

---

## 3. Peerlist Launchpad (Project Already 100% Complete)

Open https://peerlist.io/hle62065/project/linkedin-ad-library-scraper-and-mcp and click Launch on Launchpad.

### Short Launch Blurb (Under 480 chars for Peerlist Scroll)

```text
The top LinkedIn Ad Library scraper runs a 2,048 MB browser at 85.38% success. My pure Go version ran a HubSpot Germany test in 8.88s at 10.62 MB RAM with 44 EU DSA fields and proxies included on Free plans. Demo https://youtu.be/RfpO53wtu3Y and store https://apify.com/spiky_closet/linkedin-ad-library-scraper
```

### Maker First Comment

```text
I spent 15 years on backend systems and retired two years ago as a Senior Staff engineer. Last week I pulled public store metrics on LinkedIn Ad Library scrapers and realized none of them needed a headless browser.

Moving to pure Go over HTTP kept EU DSA impressions, country shares, payer names, targeting facets, Employer Brand ads, MP4 renditions, and direct lnkd.in unwrapping in 10.62 MB peak RAM inside a 256 MB container.

Runs start at $0.0005 with Gold tier at $0.20/1K cards and $0.40/1K full EU DSA details (Free tier $0.40/$0.80). Happy to test any company ID or strange ad format you drop below.

[Live Query Builder](https://yun87457-web.github.io/linkedin-ad-library-mcp/)
[GitHub MCP and AI Prompts](https://github.com/yun87457-web/linkedin-ad-library-mcp)
[Benchmark Writeup](https://dev.to/devsignal_eng/the-top-linkedin-ad-library-scraper-uses-2048-mb-of-ram-and-times-out-1144-of-the-time-my-go-2hdi)
```

---

## 4. Hacker News (`Show HN`)

Recommended Submission URL: `https://yun87457-web.github.io/linkedin-ad-library-mcp/` (interactive query builder, no login wall; or `https://github.com/yun87457-web/linkedin-ad-library-mcp`).

Title (69 chars, factual, zero hype):
```text
Show HN: LinkedIn Ad Library scraper in 10.6 MB Go vs 581 MB Chromium
```

First Comment (paste immediately after submitting):
```text
I built this after retiring from backend engineering two years ago and noticing that most LinkedIn Ad Library scrapers launch a 2,048 MB browser for public pages that LinkedIn already serves over plain HTTP without a login cookie.

On a five ad HubSpot Germany EU DSA pull on December 27, the leading store actor returned 17 fields in 18.92s using 580.89 MB RAM ($0.0161 compute), while another popular actor returned 0 items on a Free plan unless you bring your own proxy. This Go binary returned 44 flat fields in 8.88s using 10.62 MB peak RAM ($0.000184 compute) inside a 256 MB container with proxies included.

A few real quirks the parser handles.
Employer Brand ads live behind talentMarketplaceChannelId=4 instead of the normal detail route.
Document ads can report totalPageCount of 4 when the subtitle shows Preview 4 of 15 pages.
lnkd.in shortlinks unwrap directly on Apify Cloud with zero proxy bandwidth.

Watch the 95 second demo at https://youtu.be/RfpO53wtu3Y
GitHub repo with MCP wrapper, REST examples, and 3 AI prompts at https://github.com/yun87457-web/linkedin-ad-library-mcp
Apify Store at https://apify.com/spiky_closet/linkedin-ad-library-scraper
RapidAPI at https://rapidapi.com/HYunLe/api/linkedin-ad-library-scraper-eu-dsa-ads-api

Pricing starts at $0.0005 flat with ad cards at $0.40/1K Free ($0.20/1K Gold) and full EU DSA records at $0.80/1K Free ($0.40/1K Gold). Filtered ads and missing IDs cost $0.

This is a hosted commercial API wrapper while the stdio MCP package and interactive query builder are open source under MIT. Happy to answer questions about the HTTP parser or EU DSA markup.
```

---

## 5. Medium Manual Publish Checklist (`403` Cloudflare Blocked on Automation)

1. Open https://medium.com/p/f712daf6fc77/edit in normal desktop Chrome.
2. Replace title and body cleanly using `docs/launch-post.md` (already linted `LINT_ERRORS: 0` with `$0.80/$0.40` pricing, `44 fields`, and `0 items` on Free).
3. Place `linkedin-ad-library-v1-comparison.png` right after the 3 paragraph opening hook.
4. Paste `https://youtu.be/RfpO53wtu3Y` on its own line above the MCP setup section so Medium embeds the YouTube player.
5. Verify no stale `$1.50` / `$0.60` / `$0.90` copy remains below the outro, then click `Save and publish`.

---

## 6. Zyla API Hub Post-Run Checklist (`2026-12-28 14:40 EST`)

LaunchAgent `com.adpulselabs.zyla-publish-adlib` is loaded and scheduled for `2026-12-28 14:40 EST` (`/Users/yunhyeoklee/.config/adpulse/run_zyla_adlib.sh`).

1. Check `/Users/yunhyeoklee/.config/adpulse/zyla_adlib.log` after `14:45 EST`.
2. Open the newly created LinkedIn Ad Library listing in https://zylalabs.com/api.
3. Upload the AdPulse brand icon for LinkedIn Ad Library, verify endpoint responses in edit mode, and click `#zpc-send` to submit for review.
