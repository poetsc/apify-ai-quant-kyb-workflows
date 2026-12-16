# Zero-Proxy AI Quant, EU KYB, SEO & Dataset ETL Workflows (n8n + Claude MCP + Python)

Production-ready **n8n workflow JSON templates**, **Claude Desktop / Cursor MCP configs**, and **Python/Node starter scripts** for zero-proxy B2B, financial quant, SEO/GEO, and data-cleaning automation powered by [Apify](https://apify.com/poetsc).

```mermaid
flowchart LR
  S["Schedule / Webhook / Claude MCP"] --> A1["6-Engine SEO Autocomplete"]
  S --> A2["EU & Global Official KYB + VIES VAT"]
  S --> A3["SEC 13F + XBRL + TradingView Quant"]
  S --> A4["Company Domain + Brand Kit + Impressum"]
  A1 --> OUT1["SEO/GEO Crawler + Slack / Sheets"]
  A2 --> OUT2["CRM / Compliance Webhook"]
  A3 --> OUT3["Quant Alerts / Python Backtest"]
  A4 --> OUT2
```

## Included Turnkey Templates

| File | Stack | What It Automates | Powered By |
|---|---|---|---|
| `n8n/01-daily-seo-keyword-monitor.json` | n8n | Weekly incremental 6-engine autocomplete keyword watcher (`onlyNewItems: true`) → high-demand commercial alerts | [Keyword Autocomplete & SEO API](https://apify.com/poetsc/keyword-autocomplete-seo-api) |
| `n8n/02-eu-company-kyb-vat-enrichment.json` | n8n | Real-time webhook: company name → GLEIF LEI + France SIRENE/UK CH/Nordics + EU VIES VAT + Domain Brand Kit | [EU & Global Company KYB API](https://apify.com/poetsc/eu-global-company-kyb-api) + [Brand & Domain Intel API](https://apify.com/poetsc/brand-domain-legal-intel-api) |
| `n8n/03-daily-quant-oversold-13f-alert.json` | n8n | Daily US market-close scan for oversold NYSE/NASDAQ stocks (`RSI < 35`) + quarterly SEC 13F hedge fund buys & `EXITED_POSITION` alerts | [SEC 13F, XBRL & TradingView Quant API](https://apify.com/poetsc/sec-13f-tradingview-quant-api) |
| `n8n/04-multi-actor-etl-excel-export.json` | n8n | *(Preview — ETL Actor launching soon)* Multi-run Apify Dataset merge, dedupe, PII redaction & Excel `.xlsx` export | `poetsc/dataset-etl-cleaner-api` *(Coming Soon)* |
| `mcp/claude-desktop-config.json` | Claude / Cursor | Connect live zero-proxy data APIs directly to AI agents via `mcp.apify.com` | [Apify MCP Server](https://mcp.apify.com) |
| `scripts/python/sec_13f_tracker.py` | Python 3 | Track Berkshire Hathaway, Scion, Pershing Square & Bridgewater 13F new buys & full exits + audited XBRL FCF | [SEC 13F, XBRL & TradingView Quant API](https://apify.com/poetsc/sec-13f-tradingview-quant-api) |
| `scripts/python/multi_engine_seo_gap.py` | Python 3 | Mine cross-engine autocomplete consensus across Google, YouTube, Shopping, Amazon, Bing & DuckDuckGo | [Keyword Autocomplete & SEO API](https://apify.com/poetsc/keyword-autocomplete-seo-api) |
| `scripts/node/eu_kyb_batch.mjs` | Node 20+ | Batch verify EU VAT numbers (VIES) + GLEIF LEI ownership trees + official French/UK/Nordic company registries | [EU & Global Company KYB API](https://apify.com/poetsc/eu-global-company-kyb-api) |

## Quick Start

1. Grab a free Apify API token from [console.apify.com/settings/integrations](https://console.apify.com/settings/integrations) (`$5/mo` free usage included — enough for thousands of API records).
2. Set `export APIFY_TOKEN="apify_api_..."`.
3. Import any JSON file from `n8n/` into n8n (**Workflows → Import from File**), or run a Python/Node script directly:

```bash
python3 scripts/python/sec_13f_tracker.py
python3 scripts/python/multi_engine_seo_gap.py
node scripts/node/eu_kyb_batch.mjs
```

## Full Zero-Proxy API Catalog (`poetsc`)

- **SEO, Web & App Intelligence**: [Keyword Autocomplete (6 Engines)](https://apify.com/poetsc/keyword-autocomplete-seo-api) · [SEO, GEO/AEO & Markdown RAG Crawler](https://apify.com/poetsc/seo-geo-markdown-crawler) · [Domain RDAP/DNS/SSL](https://apify.com/poetsc/domain-rdap-dns-intel-api) · [Apple App Store ASO](https://apify.com/poetsc/app-store-aso-api) · [Google Play ASO](https://apify.com/poetsc/google-play-aso-api) · [Chrome/Firefox/VS Code Extensions](https://apify.com/poetsc/chrome-extensions-marketplace-api)
- **B2B KYB, Tenders & Startups**: [EU & Global Company KYB (7 Official Sources)](https://apify.com/poetsc/eu-global-company-kyb-api) · [Company Domain, Brand Kit & Impressum](https://apify.com/poetsc/brand-domain-legal-intel-api) · [US & UK Gov Tenders](https://apify.com/poetsc/us-uk-gov-tenders-api) · [EU TED Tenders](https://apify.com/poetsc/eu-tenders-api) · [YC & Hacker News Intel](https://apify.com/poetsc/yc-hackernews-intel-api)
- **Financial Quant & Crypto**: [SEC 13F, XBRL & TradingView Screener](https://apify.com/poetsc/sec-13f-tradingview-quant-api) · [Yahoo Finance Options & Greeks](https://apify.com/poetsc/yahoo-finance-options-api) · [SEC Form D & Form 4](https://apify.com/poetsc/sec-startup-funding-api) · [Crypto DEX, DeFi & Hyperliquid Perps](https://apify.com/poetsc/crypto-defi-perps-api) · [Polymarket & Kalshi Prediction Markets](https://apify.com/poetsc/prediction-markets-api)
- **AI, RAG & Document Parsing**: [PDF to Markdown & RAG Chunks](https://apify.com/poetsc/pdf-to-markdown-api) · [Substack Newsletter API](https://apify.com/poetsc/substack-newsletter-api) · [Apple Podcasts & RSS Episodes](https://apify.com/poetsc/apple-podcasts-rss-api) · [Academic Papers & Citations](https://apify.com/poetsc/academic-papers-api) · [Google News & RSS Feed API](https://apify.com/poetsc/google-news-rss-api) *(Dataset ETL & PII Cleaner coming soon)*

## License

MIT
