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

function writeMsg(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

const TOOLS = [
  {
    name: "search_linkedin_ads",
    title: "Search LinkedIn Ad Library Ads",
    description:
      "Search LinkedIn Ad Library ads by keyword, company name, numeric companyId, payer, country, date range, or creative format without cookies. Returns matching ads with optional full creative details and unwrapped destination URLs.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        keywords: { type: "array", items: { type: "string" }, description: "Keyword phrases to search across LinkedIn ad text." },
        companies: { type: "array", items: { type: "string" }, description: "Advertiser company names to filter by." },
        companyIds: { type: "array", items: { type: "string" }, description: "Numeric LinkedIn organization IDs to filter by." },
        payers: { type: "array", items: { type: "string" }, description: "Legal entity names paying for the ads." },
        countries: { type: "array", items: { type: "string" }, description: "ISO 2-letter country codes (e.g. US, DE, GB)." },
        adFormats: { type: "array", items: { type: "string" }, description: "Creative format filters (e.g. SINGLE_IMAGE, VIDEO, CAROUSEL, DOCUMENT, EMPLOYER_BRAND)." },
        includeDetails: { type: "boolean", description: "Fetch per-ad detail pages including EU DSA reach, targeting, and media renditions." },
        resolveDestinationUrls: { type: "boolean", description: "Unwrap lnkd.in redirect URLs to final destination landing pages." },
        maxItems: { type: "integer", description: "Maximum number of ads to return." },
      },
    },
  },
  {
    name: "get_linkedin_ad_detail",
    title: "Get LinkedIn Ad Detail",
    description:
      "Fetch full details for a single LinkedIn ad ID including payer, EU/DSA impressions, country reach, targeting matrix, MP4 video renditions, carousels, and documents.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      required: ["adId"],
      properties: {
        adId: { type: "string", description: "Numeric LinkedIn Ad Library creative ID." },
        employerBrand: { type: "boolean", description: "Set true when querying an Employer Brand ad detail page." },
        resolveDestinationUrls: { type: "boolean", description: "Unwrap lnkd.in redirect URLs to final destination landing pages." },
      },
    },
  },
  {
    name: "count_linkedin_ads",
    title: "Count Matching LinkedIn Ads",
    description:
      "Return total matching LinkedIn Ad Library count (unfiltered across adFormats) using a single page fetch.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        keywords: { type: "array", items: { type: "string" }, description: "Keyword phrases to count." },
        companies: { type: "array", items: { type: "string" }, description: "Advertiser company names to count." },
        companyIds: { type: "array", items: { type: "string" }, description: "Numeric LinkedIn organization IDs to count." },
        countries: { type: "array", items: { type: "string" }, description: "ISO 2-letter country codes (e.g. US, DE, GB)." },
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
