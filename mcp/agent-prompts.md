# 10 Copy-Paste AI Agent Prompts for Apify MCP

After adding `claude-desktop-config.json` to Claude Desktop, Cursor, or Windsurf, paste any of these prompts directly:

1. Use `poetsc/sec-13f-tradingview-quant-api` for Berkshire 13F holdings. Report changes only when `comparisonStatus` equals `available`. Cite both report dates and the filing.
2. **Oversold Large-Cap NYSE/NASDAQ Scan**: *"Run `poetsc/sec-13f-tradingview-quant-api` (`tradingview_screener`, `america`, `oversold_rsi`, `includeOtc: false`) and rank the top 10 oversold stocks by market cap with RSI, MACD, and TTM P/E."*
3. **Crypto Market-Cap Momentum**: *"Scan top 20 crypto coins by real market cap using `poetsc/sec-13f-tradingview-quant-api` (`market: crypto`, `strategyPreset: top_market_cap`) and flag any coin where `EMA50 > EMA200` and `RSI < 60`."*
4. **6-Engine Long-Tail SEO Mining**: *"Run `poetsc/keyword-autocomplete-seo-api` (`questions_expand`) for `'ai agent'` and `'rag pipeline'` across Google, YouTube, Bing, Amazon, and DuckDuckGo. Group the top 30 commercial/question keywords into a 4-week blog & YouTube content calendar."*
5. Use `poetsc/eu-global-company-kyb-api` for registry evidence. Keep unmatched candidates separate. Only attribute identifiers to the same entity with verified country and registration ID. List any VIES result separately.
6. **B2B Prospect Brand Kit & Legal Entity**: *"Resolve `Stripe`, `Linear`, `Vercel`, and `Hetzner` using `poetsc/brand-domain-legal-intel-api` (`company_to_domain` + `brand_kit`) and build a Markdown table with domain, logo URL, brand hex colors, and webfonts."*
7. **US + UK + EU Government RFP Digest**: *"Pull active cybersecurity tenders published in the last 7 days using `poetsc/us-uk-gov-tenders-api` and `poetsc/eu-tenders-api`, and summarize the top 15 opportunities by deadline and budget."*
8. **YC Startup Enrichment Pipeline**: *"Fetch active W26/S25 AI startups from `poetsc/yc-hackernews-intel-api`, audit their `llms.txt` & SEO readiness with `poetsc/seo-geo-markdown-crawler`, and verify their domain DNS/DMARC security with `poetsc/domain-rdap-dns-intel-api`."*
9. **Mobile + Browser Extension Opportunity Hunt**: *"Compare top Chrome extensions via `poetsc/chrome-extensions-marketplace-api` (`opportunity_finder`) against iOS & Android rivals using `poetsc/app-store-aso-api` and `poetsc/google-play-aso-api`."*
10. **Zero-Browser PDF & Web RAG Research Pack**: *"Crawl our competitor's `/docs` sitemap with `poetsc/seo-geo-markdown-crawler` (`markdown_rag`) and parse their linked PDF whitepapers with `poetsc/pdf-to-markdown-api` into clean Markdown chunks with LLM token counts."*
