#!/usr/bin/env node
import { createInterface } from 'node:readline';

export const SERVER_INFO = {
  name: 'poetsc-quant-hiring-seo-mcp',
  version: '1.0.0',
};

export const TOOLS = [
  {
    name: 'get_tennis_results_elo',
    actor: 'tennis-results',
    description:
      'Fetch ATP/WTA/Challenger/ITF tennis match results, schedules, official ATP Top 150 & WTA Top 500 rankings, Pinnacle opening/closing odds, Power-devigged fair probabilities, CLV steam, and zero-leakage prior-date Surface Elo ratings.',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['results', 'schedule', 'live', 'rankings', 'player_history', 'sample'],
          description: 'Query mode (default: sample for quick preview, results for historical/daily matches, rankings for ATP/WTA rankings).',
        },
        startDate: { type: 'string', description: 'UTC start date YYYY-MM-DD (for results/schedule).' },
        endDate: { type: 'string', description: 'UTC end date YYYY-MM-DD.' },
        tour: { type: 'string', enum: ['all', 'atp', 'wta', 'challenger', 'itf'], description: 'Filter by tour.' },
        playerName: { type: 'string', description: 'Player name filter (for player_history or results).' },
        oddsFilter: { type: 'string', enum: ['all', 'closing', 'any'], description: 'Require verified closing odds or any odds.' },
        maxMatches: { type: 'integer', minimum: 1, maximum: 500, description: 'Maximum matches/rows to return (default: 20).' },
      },
    },
  },
  {
    name: 'search_ats_hiring_signals',
    actor: 'ats-tech-jobs-api',
    description:
      'Query live job openings directly from 9 employer ATS platforms (Greenhouse, Ashby, Lever, SmartRecruiters, Workable, Recruitee, BreezyHR, Personio, Workday CXS) with companyDomains auto-discovery, seniority, salary bands, and 9 B2B hiring intent signals.',
    inputSchema: {
      type: 'object',
      properties: {
        companyDomains: {
          type: 'array',
          items: { type: 'string' },
          description: 'Target company domains to auto-detect ATS boards (e.g. ["openai.com", "vercel.com", "linear.app"]).',
        },
        presetGroup: {
          type: 'string',
          description: 'Optional curated preset group (e.g. AI_LEADERS, AI_INFRA, DEVELOPER_TOOLS, FINTECH).',
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional keyword filter across job titles and descriptions.',
        },
        remoteOnly: { type: 'boolean', description: 'Return only remote-eligible roles.' },
        maxItems: { type: 'integer', minimum: 1, maximum: 500, description: 'Maximum jobs to return (default: 25).' },
      },
    },
  },
  {
    name: 'get_options_greeks_gex',
    actor: 'yahoo-finance-options-api',
    description:
      'Fetch live US equity/ETF options chains enriched with Black-Scholes Greeks (Delta, Gamma, Theta, Vega), Dealer Net Gamma Exposure (GEX), Gamma Flip Strike, ATM Expected Move, 25-Delta IV Skew, Max Pain, and Unusual Options Activity (Vol/OI >= 1.5).',
    inputSchema: {
      type: 'object',
      properties: {
        symbols: {
          type: 'array',
          items: { type: 'string' },
          description: 'US stock or ETF ticker symbols (e.g. ["SPY", "NVDA", "TSLA"]).',
        },
        mode: {
          type: 'string',
          enum: ['options', 'quotes', 'history', 'earnings'],
          description: 'Data mode (default: options).',
        },
        unusualOnly: { type: 'boolean', description: 'Return only Unusual Options Activity contracts (Vol/OI >= 1.5).' },
        maxItems: { type: 'integer', minimum: 1, maximum: 500, description: 'Maximum contracts/rows (default: 50).' },
      },
      required: ['symbols'],
    },
  },
  {
    name: 'get_prediction_markets_orderbook',
    actor: 'prediction-markets-api',
    description:
      'Fetch live prediction market odds, volumes, implied decimal odds, days to resolution, and Polymarket CLOB live orderbook depth, bid/ask imbalance, and $1k VWAP slippage across Polymarket and Kalshi.',
    inputSchema: {
      type: 'object',
      properties: {
        sources: {
          type: 'array',
          items: { type: 'string', enum: ['polymarket', 'kalshi'] },
          description: 'Prediction market platforms to query.',
        },
        query: { type: 'string', description: 'Search keyword (e.g. "Fed", "Bitcoin", "Election").' },
        includeOrderbook: { type: 'boolean', description: 'Fetch live Polymarket CLOB orderbook depth & $1k slippage.' },
        maxItems: { type: 'integer', minimum: 1, maximum: 200, description: 'Maximum markets to return (default: 20).' },
      },
    },
  },
  {
    name: 'audit_seo_geo_llms_txt',
    actor: 'seo-geo-markdown-crawler',
    description:
      'Audit any website for Technical SEO (0-100) and 2026 GEO/AEO AI-search readiness (/llms.txt, /llms-full.txt, robots.txt policies for 9 AI bots like GPTBot/ClaudeBot/PerplexityBot, Schema JSON-LD) and extract clean RAG Markdown chunks without headless browsers.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Seed URLs to audit and convert to Markdown (e.g. ["https://docs.anthropic.com"]).',
        },
        mode: {
          type: 'string',
          enum: ['audit_and_markdown', 'geo_audit', 'markdown_rag', 'broken_links'],
          description: 'Audit mode (default: audit_and_markdown).',
        },
        maxPages: { type: 'integer', minimum: 1, maximum: 100, description: 'Maximum pages to crawl (default: 5).' },
      },
      required: ['urls'],
    },
  },
  {
    name: 'verify_eu_company_kyb_vat',
    actor: 'eu-global-company-kyb-api',
    description:
      'Verify European and global companies across 7 official zero-key registries (GLEIF Global LEI & parent ownership tree, France INSEE SIRENE revenue/net income, UK Companies House, Norway Brreg, Finland PRH, Poland KRS, and EU VIES VAT validation).',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['company_search', 'gleif_lei', 'eu_registries', 'vies_vat'],
          description: 'Verification mode.',
        },
        companyName: { type: 'string', description: 'Legal company name to search.' },
        vatNumbers: {
          type: 'array',
          items: { type: 'string' },
          description: 'EU VAT numbers to verify via VIES (e.g. ["DE129274202"]).',
        },
        lei: { type: 'string', description: '20-character ISO 17442 LEI identifier.' },
        maxItems: { type: 'integer', minimum: 1, maximum: 100, description: 'Maximum records to return (default: 10).' },
      },
    },
  },
  {
    name: 'screen_stocks_sec_13f',
    actor: 'sec-13f-tradingview-quant-api',
    description:
      'Run liquid NYSE/NASDAQ/AMEX technical stock & top-market-cap crypto screens, CUSIP-aggregated SEC 13F hedge fund holdings with NEW/INCREASED/DECREASED/EXITED_POSITION quarter-over-quarter diffs, and 5-10 year SEC XBRL 10-K financials with FCF.',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['screener', 'sec_13f', 'sec_xbrl'],
          description: 'Quant mode (screener, sec_13f, or sec_xbrl).',
        },
        strategy: { type: 'string', description: 'Screener preset (e.g. oversold_rsi, golden_cross, top_crypto).' },
        cikOrFund: { type: 'string', description: 'Hedge fund CIK or name for SEC 13F (e.g. "0001067983" for Berkshire Hathaway).' },
        tickers: { type: 'array', items: { type: 'string' }, description: 'Tickers for SEC XBRL financials (e.g. ["AAPL", "MSFT"]).' },
        maxItems: { type: 'integer', minimum: 1, maximum: 200, description: 'Maximum rows to return (default: 25).' },
      },
    },
  },
  {
    name: 'search_google_news_decoded',
    actor: 'google-news-rss-api',
    description:
      'Search Google News beyond the standard 100-article ceiling via automatic date-window slicing, with deduplication, sentiment scoring, and automatic decoding of obfuscated news.google.com links into real publisher URLs.',
    inputSchema: {
      type: 'object',
      properties: {
        queries: {
          type: 'array',
          items: { type: 'string' },
          description: 'Search queries, brand names, or tickers (e.g. ["Anthropic", "OpenAI"]).',
        },
        dateFrom: { type: 'string', description: 'Optional start date YYYY-MM-DD for multi-window >100 article slicing.' },
        dateTo: { type: 'string', description: 'Optional end date YYYY-MM-DD.' },
        decodeUrls: { type: 'boolean', description: 'Decode news.google.com URLs into real publisher URLs (default: true).' },
        maxItems: { type: 'integer', minimum: 1, maximum: 500, description: 'Maximum articles to return (default: 30).' },
      },
      required: ['queries'],
    },
  },
];

export async function callActorTool(toolName, args = {}, { token = process.env.APIFY_TOKEN, fetchImpl = fetch, transport = process.env.APIFY_TRANSPORT || 'standby' } = {}) {
  const tool = TOOLS.find((t) => t.name === toolName);
  if (!tool) {
    return {
      isError: true,
      content: [{ type: 'text', text: `Unknown tool: ${toolName}` }],
    };
  }
  if (!token) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text:
            `Missing APIFY_TOKEN environment variable. Set APIFY_TOKEN (get one at https://console.apify.com/settings/integrations) to invoke live actor poetsc/${tool.actor} (docs: https://apify.com/poetsc/${tool.actor}).`,
        },
      ],
    };
  }

  const endpoint =
    transport === 'sync'
      ? `https://api.apify.com/v2/acts/poetsc~${tool.actor}/run-sync-get-dataset-items?maxTotalChargeUsd=0.25`
      : `https://poetsc--${tool.actor}.apify.actor/`;

  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(args ?? {}),
    signal: AbortSignal.timeout(90_000),
  });

  const bodyText = await res.text();
  if (!res.ok) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Upstream error HTTP ${res.status} from poetsc/${tool.actor}: ${bodyText.slice(0, 1000)}`,
        },
      ],
    };
  }

  return {
    content: [{ type: 'text', text: bodyText }],
  };
}

export async function handleRpcMessage(msg, opts = {}) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  // Notifications have no id and require no response
  if (id === undefined || id === null) return null;

  try {
    if (method === 'initialize') {
      const requestedVersion = params?.protocolVersion || '2024-11-05';
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: requestedVersion,
          capabilities: {
            tools: { listChanged: false },
          },
          serverInfo: SERVER_INFO,
        },
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({
            name,
            description,
            inputSchema,
          })),
        },
      };
    }

    if (method === 'resources/list') {
      return { jsonrpc: '2.0', id, result: { resources: [] } };
    }

    if (method === 'prompts/list') {
      return { jsonrpc: '2.0', id, result: { prompts: [] } };
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      const result = await callActorTool(toolName, toolArgs, opts);
      return { jsonrpc: '2.0', id, result };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  } catch (err) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err?.message || 'Internal error' },
    };
  }
}

function startStdioServer() {
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'
      );
      return;
    }
    const response = await handleRpcMessage(parsed);
    if (response) {
      process.stdout.write(JSON.stringify(response) + '\n');
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startStdioServer();
}
