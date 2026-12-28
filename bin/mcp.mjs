#!/usr/bin/env node
import readline from "node:readline";

const DEFAULT_ENDPOINT =
  "https://spiky-closet--linkedin-ad-library-scraper.apify.actor/mcp";
const ENDPOINT = (process.env.LINKEDIN_ADLIB_MCP_URL || DEFAULT_ENDPOINT).trim();
const APIFY_TOKEN = (process.env.APIFY_TOKEN || "").trim();
const API_KEY = (process.env.LINKEDIN_ADLIB_API_KEY || "").trim();
const IS_APIFY_ENDPOINT =
  ENDPOINT === DEFAULT_ENDPOINT || /\.apify\.actor\b/i.test(ENDPOINT);
const MISSING_TOKEN_MSG =
  "Missing APIFY_TOKEN environment variable for Apify Standby MCP endpoint (" +
  ENDPOINT +
  "). Set APIFY_TOKEN (get one at https://console.apify.com/settings/integrations) in your MCP client config, or set LINKEDIN_ADLIB_MCP_URL and LINKEDIN_ADLIB_API_KEY for a standalone server.";

if (IS_APIFY_ENDPOINT && !APIFY_TOKEN && !API_KEY) {
  process.stderr.write(`[linkedin-ad-library-mcp] ${MISSING_TOKEN_MSG}\n`);
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

function ensureStructuredContent(obj) {
  const res = obj?.result;
  if (!res || res.isError || res.structuredContent !== undefined || !Array.isArray(res.content)) {
    return obj;
  }
  const txt = res.content.find((c) => c?.type === "text" && typeof c.text === "string")?.text;
  if (!txt) return obj;
  try {
    const parsed = JSON.parse(txt);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      res.structuredContent = parsed;
    }
  } catch {}
  return obj;
}

function writeMsg(obj) {
  process.stdout.write(JSON.stringify(ensureStructuredContent(obj)) + "\n");
}

const SUMMARY_SCHEMA = {
  type: "object",
  description: "Run execution metadata, truncation status, and billing counts.",
  properties: {
    mode: { type: "string" },
    totalAdsInSearch: { type: "integer" },
    scannedCount: { type: "integer" },
    emittedCount: { type: "integer" },
    stopReason: { type: "string" },
    isTruncated: { type: "boolean" },
    freeCapApplied: { type: "boolean" },
    validationWarnings: { type: "array", items: { type: "string" } },
    durationMs: { type: "integer" },
  },
};

const TOOLS = [
  {
    name: "search_linkedin_ads",
    title: "Search LinkedIn Ad Library Ads",
    description:
      "Search public LinkedIn Ad Library creatives without cookies or login. Use this tool when you need actual ad records filtered by keywords, companies, companyIds, payers, countries, date window (dateOption or startDate/endDate), or adFormats. All filter parameters are optional and combined as query filters; maxItems caps total returned ads (default 50, range 1-10000, no cursor pagination) and maxPages bounds fetched pages (1-100). Prefer count_linkedin_ads when you only need totals (uses 1 page fetch and costs less than listing ads). Prefer get_linkedin_ad_detail when you already know a numeric adId instead of paying for includeDetails=true across an entire search (default includeDetails=false returns lower-cost list cards; resolveDestinationUrls=false skips lnkd.in unwrapping). Requires APIFY_TOKEN (or LINKEDIN_ADLIB_MCP_URL plus LINKEDIN_ADLIB_API_KEY) at call time; billed per card or per detailed ad on Pay-Per-Event pricing, with HTTP 402 returned if quota/charge limit is reached.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        keywords: { type: "array", items: { type: "string" }, description: "Optional keyword phrases to search across LinkedIn ad copy." },
        companies: { type: "array", items: { type: "string" }, description: "Optional advertiser company names to query." },
        companyIds: { type: "array", items: { type: "string" }, description: "Optional numeric LinkedIn organization IDs to filter by." },
        payers: { type: "array", items: { type: "string" }, description: "Optional legal entity names paying for the ads." },
        countries: { type: "array", items: { type: "string" }, description: "Optional ISO 2-letter country codes (e.g. US, DE, GB)." },
        dateOption: {
          type: "string",
          enum: ["", "last-30-days", "current-month", "current-year", "last-year", "custom-date-range"],
          default: "",
          description: "Optional LinkedIn date preset. Use custom-date-range when supplying startDate and endDate.",
        },
        startDate: { type: "string", description: "Optional inclusive start date in YYYY-MM-DD (UTC, within LinkedIn's 365-day archive window; must be <= endDate)." },
        endDate: { type: "string", description: "Optional inclusive end date in YYYY-MM-DD (UTC, clamped to yesterday UTC if today is passed)." },
        sortOrder: { type: "string", enum: ["DESCENDING", "ASCENDING"], default: "DESCENDING", description: "Sort order by ad run date." },
        adFormats: { type: "array", items: { type: "string" }, description: "Optional creative format filters (e.g. SINGLE_IMAGE, VIDEO, CAROUSEL, DOCUMENT, EMPLOYER_BRAND)." },
        includeEmployerBrand: { type: "boolean", default: true, description: "Include Employer Brand ads alongside standard sponsored creatives." },
        includeDetails: { type: "boolean", default: false, description: "When true, fetches full per-ad detail pages (higher PPE cost and latency). For a single known adId, call get_linkedin_ad_detail instead." },
        resolveDestinationUrls: { type: "boolean", default: false, description: "When true, unwraps lnkd.in redirects to final landing URLs (extra outbound requests per ad)." },
        maxItems: { type: "integer", default: 50, minimum: 1, maximum: 10000, description: "Hard cap on total ads emitted (no cursor pagination). Lower values reduce run cost and latency." },
        maxPages: { type: "integer", minimum: 1, maximum: 100, description: "Optional cap on upstream search pages fetched per query." },
      },
    },
    outputSchema: {
      type: "object",
      properties: {
        ads: {
          type: ["array", "null"],
          description: "Matched LinkedIn ad records (cards when includeDetails=false, enriched EU DSA/media records when true, or null when no ads matched).",
          items: {
            type: "object",
            properties: {
              adId: { type: "string" },
              adUrl: { type: "string" },
              creativeType: { type: "string" },
              format: { type: "string" },
              advertiserName: { type: "string" },
              payer: { type: ["string", "null"] },
              scrapedAt: { type: "string" },
            },
          },
        },
        statuses: { type: ["array", "null"], items: { type: "object" }, description: "Per-query status records (null when empty)." },
        summary: SUMMARY_SCHEMA,
      },
    },
  },
  {
    name: "get_linkedin_ad_detail",
    title: "Get LinkedIn Ad Detail",
    description:
      "Fetch full metadata for one known numeric LinkedIn Ad Library creative ID (adId), including payer, EU/DSA impressions, country percentages, targeting matrix, MP4 video renditions, carousels, and documents. Use this tool instead of search_linkedin_ads when you already have an adId and only need details for that single ad. Use search_linkedin_ads to discover ads by company or keyword, and use count_linkedin_ads for aggregate counts only. Pass employerBrand=true only for Employer Brand creatives (default false fetches regular detail pages). Pass resolveDestinationUrls=true to unwrap lnkd.in shortlinks (default false skips extra redirects). Non-numeric or malformed adId values return an MCP tool error (isError=true) without charging. Requires APIFY_TOKEN (or LINKEDIN_ADLIB_MCP_URL plus LINKEDIN_ADLIB_API_KEY) at call time; billed as one detailed-ad event (HTTP 402 if quota is reached).",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      required: ["adId"],
      properties: {
        adId: { type: "string", pattern: "^[0-9]+$", description: "Required numeric LinkedIn Ad Library creative ID (digits only; invalid IDs return an error without charging)." },
        employerBrand: { type: "boolean", default: false, description: "Set true only when the creative is an Employer Brand ad so the employer-brand detail route is fetched." },
        resolveDestinationUrls: { type: "boolean", default: false, description: "Set true to unwrap lnkd.in redirect links to final destination landing pages (extra outbound requests)." },
      },
    },
    outputSchema: {
      type: "object",
      properties: {
        ads: {
          type: ["array", "null"],
          description: "Array containing the fetched ad detail record (empty or null if unavailable).",
          items: {
            type: "object",
            properties: {
              adId: { type: "string" },
              adUrl: { type: "string" },
              creativeType: { type: "string" },
              format: { type: "string" },
              advertiserName: { type: "string" },
              payer: { type: ["string", "null"] },
              scrapedAt: { type: "string" },
            },
          },
        },
        statuses: { type: ["array", "null"], items: { type: "object" } },
        summary: SUMMARY_SCHEMA,
      },
    },
  },
  {
    name: "count_linkedin_ads",
    title: "Count Matching LinkedIn Ads",
    description:
      "Return the total matching LinkedIn Ad Library ad count using a single upstream page fetch (unfiltered across adFormats). All 4+ filter parameters are optional: passing filters narrows the count across the combined query, while an empty call returns the unfiltered total for the default archive view. Because only 1 page is fetched without full pagination, ad records are not returned and summary.isTruncated reflects scan bounds. Use this tool instead of search_linkedin_ads whenever you only need volume estimates or totals (lower latency and lower PPE cost). Use search_linkedin_ads when you need actual ad records, creative formats, or copy; use get_linkedin_ad_detail when you already have a specific numeric adId. Requires APIFY_TOKEN (or LINKEDIN_ADLIB_MCP_URL plus LINKEDIN_ADLIB_API_KEY) at call time; returns HTTP 402 if quota/charge limit is reached.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        keywords: { type: "array", items: { type: "string" }, description: "Optional keyword phrases combined with other filters." },
        companies: { type: "array", items: { type: "string" }, description: "Optional advertiser company names to count." },
        companyIds: { type: "array", items: { type: "string" }, description: "Optional numeric LinkedIn organization IDs to count." },
        payers: { type: "array", items: { type: "string" }, description: "Optional legal entity payer names to count." },
        countries: { type: "array", items: { type: "string" }, description: "Optional ISO 2-letter country codes (e.g. US, DE, GB)." },
        dateOption: {
          type: "string",
          enum: ["", "last-30-days", "current-month", "current-year", "last-year", "custom-date-range"],
          default: "",
          description: "Optional LinkedIn date preset.",
        },
        startDate: { type: "string", description: "Optional start date in YYYY-MM-DD (UTC)." },
        endDate: { type: "string", description: "Optional end date in YYYY-MM-DD (UTC)." },
      },
    },
    outputSchema: {
      type: "object",
      properties: {
        totals: { type: ["array", "null"], items: { type: "object" }, description: "Per-query total ad counts (null when empty or no filter matches)." },
        summary: SUMMARY_SCHEMA,
      },
    },
  },
];

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    writeMsg({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }

  // Answer MCP lifecycle and discovery locally so inspectors work before auth is configured.
  if (req.method === "initialize") {
    const requested = typeof req.params?.protocolVersion === "string" ? req.params.protocolVersion : "2025-03-26";
    const protocolVersion = requested === "2025-06-18" ? "2025-06-18" : "2025-03-26";
    writeMsg({
      jsonrpc: "2.0",
      id: req.id,
      result: {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "linkedin-ad-library-mcp", version: "1.0.1" },
      },
    });
    return;
  }
  if (req.method === "notifications/initialized") {
    return;
  }
  if (req.method === "ping") {
    if (req.id !== undefined) writeMsg({ jsonrpc: "2.0", id: req.id, result: {} });
    return;
  }
  if (req.method === "tools/list") {
    writeMsg({ jsonrpc: "2.0", id: req.id, result: { tools: TOOLS } });
    return;
  }

  if (IS_APIFY_ENDPOINT && !APIFY_TOKEN && !API_KEY) {
    if (req.id === undefined) {
      return;
    }
    if (req.method === "tools/call") {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: MISSING_TOKEN_MSG }],
        },
      });
    } else {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        error: { code: -32001, message: MISSING_TOKEN_MSG },
      });
    }
    return;
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (API_KEY) {
    headers["X-API-Key"] = API_KEY;
  } else if (APIFY_TOKEN) {
    headers["Authorization"] = `Bearer ${APIFY_TOKEN}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify(req),
      signal: controller.signal,
    });
    if (res.status === 202 || req.id === undefined) {
      return;
    }
    if (res.status === 402) {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: "Quota or billing limit reached (HTTP 402). Upgrade plan or check APIFY_TOKEN." }],
        },
      });
      return;
    }
    if (!res.ok) {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Upstream MCP HTTP ${res.status}. Verify APIFY_TOKEN or LINKEDIN_ADLIB_API_KEY.` }],
        },
      });
      return;
    }
    const data = await res.json();
    writeMsg(data);
  } catch (err) {
    if (req.id !== undefined) {
      const msg = err?.name === "AbortError" ? "Request timed out after 50s" : "Network error reaching MCP endpoint";
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: { isError: true, content: [{ type: "text", text: msg }] },
      });
    }
  } finally {
    clearTimeout(timer);
  }
});
