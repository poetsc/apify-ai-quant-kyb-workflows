#!/usr/bin/env node
import http from 'node:http';
import { createInterface } from 'node:readline';

export const SERVER_INFO = {
  name: 'poetsc-market-intelligence-mcp',
  title: 'Poetsc Market, Company & Quant Intelligence MCP Server',
  version: '2.0.0',
  websiteUrl: 'https://github.com/poetsc/apify-ai-quant-kyb-workflows',
};

const READ_ONLY_ANNOTATIONS = (title) => ({
  title,
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
});

export const TOOLS = [
  // =========================================================================
  // 1. Company Due Diligence, Domain Security & Hiring Intelligence (5 tools)
  // =========================================================================
  {
    name: 'resolve_company_domain',
    actor: 'brand-domain-legal-intel-api',
    category: 'Company Intelligence',
    annotations: READ_ONLY_ANNOTATIONS('Resolve Company Domain, Brand Kit & EU Legal Imprint'),
    description:
      'Resolve company names to verified official domains (company_to_domain), extract brand assets such as logos, hex colors, and webfonts (brand_kit), or parse EU Impressum/Legal Notice pages for corporate VAT and trade register IDs (legal_imprint). Use this as the first step when starting from a company name before calling verify_company_registry, audit_domain_security, search_company_jobs, or audit_website_seo; do not use for official government registry verification (use verify_company_registry instead). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns structured JSON records capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['company_to_domain', 'brand_kit', 'legal_imprint'],
          default: 'company_to_domain',
          description: 'Enrichment mode: resolve names to domains, extract brand kit assets, or parse EU legal imprints.',
        },
        companies: {
          type: 'array',
          items: { type: 'string' },
          description: 'Company names to resolve when mode is company_to_domain (e.g. ["Stripe", "Linear", "Vercel"]).',
        },
        domains: {
          type: 'array',
          items: { type: 'string' },
          description: 'Domains or URLs to inspect when mode is brand_kit or legal_imprint (e.g. ["stripe.com", "hetzner.com"]).',
        },
        verifyReachable: {
          type: 'boolean',
          default: true,
          description: 'Confirm resolved domains respond over HTTP and capture canonical URLs.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 20,
          description: 'Maximum companies or domains processed in this call.',
        },
      },
    },
  },
  {
    name: 'verify_company_registry',
    actor: 'eu-global-company-kyb-api',
    category: 'Company Intelligence',
    annotations: READ_ONLY_ANNOTATIONS('Verify Global LEI, European Registries & EU VAT'),
    description:
      'Verify corporate legal entities across official zero-key registries: GLEIF Global LEI and parent ownership trees (global_lei), European national registries for France SIRENE, UK Companies House, Norway Brreg, Finland PRH, and Poland KRS (eu_registries), official EU Commission VIES VAT validation (eu_vat_verify), or combined dossiers (kyb_bundle). Use after resolve_company_domain provides a legal name, registration ID, or VAT number; do not use to guess website domains or brand logos (use resolve_company_domain). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns registry evidence capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['global_lei', 'eu_registries', 'eu_vat_verify', 'kyb_bundle'],
          default: 'global_lei',
          description: 'Registry lookup mode: GLEIF LEI, European national registries, EU VIES VAT check, or combined bundle.',
        },
        queries: {
          type: 'array',
          items: { type: 'string' },
          description: 'Company names, 20-character LEI codes, UK company numbers, or 10-digit Poland KRS IDs (e.g. ["Siemens", "Doctolib"]).',
        },
        country: {
          type: 'string',
          description: 'Optional ISO-2 country filter for GLEIF LEI lookups (e.g. "DE", "FR", "GB", "US").',
        },
        registries: {
          type: 'array',
          items: { type: 'string', enum: ['fr_sirene', 'uk_ch', 'no_brreg', 'fi_prh', 'pl_krs'] },
          description: 'European national registries to query in eu_registries or kyb_bundle mode.',
        },
        vatNumbers: {
          type: 'array',
          items: { type: 'string' },
          description: 'EU-27 VAT numbers with ISO-2 country prefix for eu_vat_verify mode (e.g. ["DE129274202", "IE6388047V"]).',
        },
        includeParentTree: {
          type: 'boolean',
          default: true,
          description: 'Include GLEIF direct and ultimate parent company links when available.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 20,
          description: 'Maximum entity or VAT verification records returned.',
        },
      },
    },
  },
  {
    name: 'audit_domain_security',
    actor: 'domain-rdap-dns-intel-api',
    category: 'Company Intelligence',
    annotations: READ_ONLY_ANNOTATIONS('Audit Domain Availability, RDAP, DNS Email Security & SSL'),
    description:
      'Audit domains or URLs for IANA RDAP availability and expiry across 590+ TLDs (availability), DNS records plus SPF/DMARC/email-provider security (dns_email_security), live TLS/SSL certificate issuer and expiration (ssl_audit), HTTP redirect chains and security headers (url_status), or all four together (full_audit). Use after resolve_company_domain to inspect infrastructure security or check domain availability; do not use for page content extraction or SEO scoring (use audit_website_seo). Read-only external network audit via Apify Standby (requires APIFY_TOKEN); returns structured JSON per target capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['full_audit', 'availability', 'dns_email_security', 'ssl_audit', 'url_status'],
          default: 'full_audit',
          description: 'Audit scope: combined full audit, RDAP availability, DNS/SPF/DMARC, TLS certificate, or HTTP status/redirects.',
        },
        targets: {
          type: 'array',
          items: { type: 'string' },
          description: 'Domains (e.g. ["stripe.com", "linear.app"]), full URLs, or bare brand names when using expandTlds.',
        },
        expandTlds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional TLD suffixes (e.g. ["com", "ai", "io", "dev"]) automatically appended to bare brand names in targets.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 20,
          description: 'Maximum domains or URLs audited in this call.',
        },
      },
      required: ['targets'],
    },
  },
  {
    name: 'search_company_jobs',
    actor: 'ats-tech-jobs-api',
    category: 'Hiring Intelligence',
    annotations: READ_ONLY_ANNOTATIONS('Search Company Career Boards & Hiring Intent Signals'),
    description:
      'Fetch live job openings directly from employer career boards across 9 ATS platforms (Greenhouse, Ashby, Lever, SmartRecruiters, Workable, Recruitee, BreezyHR, Personio, Workday CXS) with automatic ATS discovery from companyDomains, salary bands, tech-stack tags, and 9 B2B hiring intent signals. Use when tracking specific companies (especially domains from resolve_company_domain) or curated tech sector presets; for broad cross-market remote job boards without target companies, use search_remote_jobs instead. Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns job records capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        preset: {
          type: 'string',
          enum: [
            'FIVE_COMPANIES',
            'AI_LEADERS',
            'AI_INFRA',
            'AI_APPS',
            'DEVELOPER_TOOLS',
            'PAYMENTS',
            'CYBERSECURITY_CLOUD',
            'DEFENSE_HARDTECH',
            'ROBOTICS',
            'CONSUMER_MARKETPLACE',
            'EU_TECH',
            'TOP_100_TECH',
            'NONE',
          ],
          default: 'FIVE_COMPANIES',
          description: 'Curated sector preset of verified employer boards. Set to NONE when querying only companyDomains or customBoards.',
        },
        companyDomains: {
          type: 'array',
          items: { type: 'string' },
          description: 'Company website domains to auto-detect ATS boards (e.g. ["openai.com", "stripe.com", "linear.app"]).',
        },
        customBoards: {
          type: 'array',
          items: { type: 'string' },
          description: 'Explicit board identifiers as "ats:slug" (e.g. ["ashby:linear", "greenhouse:stripe"]) or direct career URLs.',
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional title or description keyword filter (keeps jobs matching at least one term).',
        },
        signalFilter: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'EXECUTIVE_HIRE',
              'FOUNDING_ROLE',
              'SALES_EXPANSION',
              'AI_ML_BUILD',
              'DATA_INFRA',
              'SECURITY_COMPLIANCE',
              'HIGH_COMP_ROLE',
              'GEO_EXPANSION',
              'REMOTE_ELIGIBLE',
            ],
          },
          description: 'Filter roles by B2B buying-intent hiring signals before returning results.',
        },
        location: {
          type: 'string',
          description: 'Case-insensitive location substring filter (e.g. "San Francisco", "London", "Berlin").',
        },
        remoteOnly: {
          type: 'boolean',
          default: false,
          description: 'Exclude explicit on-site and hybrid roles.',
        },
        publishedWithinDays: {
          type: 'integer',
          minimum: 1,
          maximum: 365,
          description: 'Keep only roles published or updated within the last N days.',
        },
        includeDescription: {
          type: 'boolean',
          default: true,
          description: 'Include plain-text job description, parsed salary bands, and tech-stack tags.',
        },
        order: {
          type: 'string',
          enum: ['balanced', 'newest'],
          default: 'balanced',
          description: 'balanced round-robins across companies; newest sorts globally by publish date.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 25,
          description: 'Maximum job postings returned.',
        },
      },
    },
  },
  {
    name: 'search_remote_jobs',
    actor: 'remote-jobs-aggregator-api',
    category: 'Hiring Intelligence',
    annotations: READ_ONLY_ANNOTATIONS('Search Aggregated Remote Job Boards'),
    description:
      'Aggregate deduplicated remote job openings across 7 public remote job boards (Himalayas, RemoteOK, Remotive, Arbeitnow, Jobicy, We Work Remotely, Working Nomads) plus optional employer atsBoards, with region eligibility, minimum USD salary, and recency filters. Use for open-market remote role discovery; use search_company_jobs instead when auditing specific target company domains or B2B hiring intent signals. Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns job postings capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        sources: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['himalayas', 'remoteok', 'remotive', 'arbeitnow', 'jobicy', 'weworkremotely', 'workingnomads'],
          },
          description: 'Remote job boards to query in parallel (defaults to all 7 boards).',
        },
        atsBoards: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional employer ATS boards to merge (e.g. ["ashby:linear", "greenhouse:gitlab"]).',
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Role or skill keywords (e.g. ["Python", "TypeScript", "AI", "Senior"]).',
        },
        regionFilter: {
          type: 'string',
          enum: ['all', 'worldwide', 'us_only', 'eu_uk', 'americas', 'apac'],
          default: 'all',
          description: 'Filter by normalized remote geographic or timezone eligibility.',
        },
        minSalaryUsd: {
          type: 'integer',
          minimum: 0,
          default: 0,
          description: 'Keep only roles disclosing a salary range >= this USD threshold.',
        },
        postedWithinHours: {
          type: 'integer',
          minimum: 0,
          maximum: 2160,
          default: 0,
          description: 'If > 0, return only roles posted within the last N hours.',
        },
        includeDescription: {
          type: 'boolean',
          default: false,
          description: 'Include cleaned plain-text job description up to 4,000 characters.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 30,
          description: 'Maximum deduplicated remote jobs returned.',
        },
      },
    },
  },

  // =========================================================================
  // 2. Web, SEO, News, Newsletters & Document Research (5 tools)
  // =========================================================================
  {
    name: 'search_news_articles',
    actor: 'google-news-rss-api',
    category: 'Web & News Research',
    annotations: READ_ONLY_ANNOTATIONS('Search Google News, Topics & RSS Feeds with Full Text'),
    description:
      'Search Google News beyond the standard 100-result cap using dateFrom/dateTo window slicing (google_news_search), read official section headlines (google_news_topics), or aggregate custom RSS/Atom/JSON feeds (rss_feeds), with automatic canonical publisher URL decoding (decodeUrls) and optional full-article Markdown extraction (extractFullText). Use to discover breaking coverage or monitor entities, then pass returned canonical URLs to audit_website_seo for deep site analysis; do not use for Substack newsletter archives (use search_substack_posts). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns articles capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['google_news_search', 'google_news_topics', 'rss_feeds'],
          default: 'google_news_search',
          description: 'Feed mode: keyword search, Google News section topics, or custom RSS/Atom URLs.',
        },
        queries: {
          type: 'array',
          items: { type: 'string' },
          description: 'Search keywords or boolean queries for google_news_search mode (e.g. ["NVIDIA AI", "Federal Reserve"]).',
        },
        topics: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['WORLD', 'NATION', 'BUSINESS', 'TECHNOLOGY', 'ENTERTAINMENT', 'SPORTS', 'SCIENCE', 'HEALTH'],
          },
          description: 'Google News section topics for google_news_topics mode.',
        },
        feedUrls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Custom RSS 2.0, Atom, or JSON Feed URLs for rss_feeds mode.',
        },
        country: {
          type: 'string',
          default: 'US',
          description: 'ISO-2 country edition for Google News (e.g. "US", "GB", "DE", "JP").',
        },
        language: {
          type: 'string',
          default: 'en',
          description: 'ISO language code (e.g. "en", "de", "fr", "ja").',
        },
        timeRange: {
          type: 'string',
          enum: ['', '1h', '12h', '1d', '7d', '30d'],
          default: '7d',
          description: 'Relative freshness filter when dateFrom/dateTo are omitted.',
        },
        dateFrom: {
          type: 'string',
          description: 'Explicit UTC start date YYYY-MM-DD for multi-window >100 article slicing.',
        },
        dateTo: {
          type: 'string',
          description: 'Explicit UTC end date YYYY-MM-DD.',
        },
        sinceHours: {
          type: 'integer',
          minimum: 0,
          maximum: 8760,
          default: 0,
          description: 'If > 0, retain only items published within the last N hours.',
        },
        decodeUrls: {
          type: 'boolean',
          default: true,
          description: 'Decode opaque news.google.com links into real canonical publisher URLs.',
        },
        extractFullText: {
          type: 'boolean',
          default: false,
          description: 'Fetch publisher HTML and extract full article Markdown, word count, and reading time.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 25,
          description: 'Maximum deduplicated articles returned.',
        },
      },
    },
  },
  {
    name: 'audit_website_seo',
    actor: 'seo-geo-markdown-crawler',
    category: 'Web & News Research',
    annotations: READ_ONLY_ANNOTATIONS('Crawl Websites to Markdown & Audit Technical SEO / AI Readiness'),
    description:
      'Crawl public web pages without a headless browser to convert pages into clean Markdown and overlapping RAG chunks (markdown_rag), score per-page technical SEO 0-100 (seo_audit), audit AI-search readiness including /llms.txt, /llms-full.txt, JSON-LD, and 9 AI crawler rules in robots.txt (geo_audit), or scan broken links (broken_links). Use on domains from resolve_company_domain or publisher URLs from search_news_articles; for PDF documents use extract_pdf_markdown, and for DNS/TLS/RDAP infrastructure use audit_domain_security. Read-only HTTP crawl via Apify Standby (requires APIFY_TOKEN); returns page records capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['geo_audit', 'seo_audit', 'markdown_rag', 'broken_links'],
          default: 'geo_audit',
          description: 'Audit or extraction mode: AI-search GEO/llms.txt audit, technical SEO score, Markdown RAG chunks, or broken link scan.',
        },
        startUrls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Public website URLs or domains to crawl or audit (e.g. ["https://docs.anthropic.com", "https://stripe.com"]).',
        },
        useSitemap: {
          type: 'boolean',
          default: false,
          description: 'Auto-discover additional URLs from /sitemap.xml in markdown_rag or seo_audit mode.',
        },
        maxDepth: {
          type: 'integer',
          minimum: 0,
          maximum: 3,
          default: 0,
          description: 'Same-origin crawl depth (0 audits only startUrls).',
        },
        includeRagChunks: {
          type: 'boolean',
          default: true,
          description: 'Split extracted Markdown into overlapping token-ready chunks in markdown_rag mode.',
        },
        chunkSize: {
          type: 'integer',
          minimum: 200,
          maximum: 8000,
          default: 1200,
          description: 'Target character length per Markdown RAG chunk.',
        },
        chunkOverlap: {
          type: 'integer',
          minimum: 0,
          maximum: 1000,
          default: 150,
          description: 'Character overlap between consecutive RAG chunks.',
        },
        checkExternalLinks: {
          type: 'boolean',
          default: true,
          description: 'Include outbound links when mode is broken_links.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 15,
          description: 'Maximum pages or link checks returned.',
        },
      },
      required: ['startUrls'],
    },
  },
  {
    name: 'extract_pdf_markdown',
    actor: 'pdf-to-markdown-api',
    category: 'Web & News Research',
    annotations: READ_ONLY_ANNOTATIONS('Extract Digital PDF Documents to Markdown & RAG Chunks'),
    description:
      'Download public digital PDF URLs and convert them into structured Markdown with page headers, document metadata, and optional overlapping RAG text chunks (outputMode: document, pages, or chunks). Use whenever research surfaces PDF reports, whitepapers, filings, or arXiv papers; for HTML web pages use audit_website_seo instead. Read-only download and parsing via Apify Standby (requires APIFY_TOKEN); returns extracted documents, pages, or chunks capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Direct public PDF URLs (e.g. ["https://arxiv.org/pdf/1706.03762.pdf"]).',
        },
        outputMode: {
          type: 'string',
          enum: ['document', 'pages', 'chunks'],
          default: 'document',
          description: 'Emit one item per PDF document, one item per page, or one item per RAG chunk.',
        },
        maxPagesPerPdf: {
          type: 'integer',
          minimum: 0,
          maximum: 2000,
          default: 50,
          description: 'Maximum pages extracted per PDF (0 extracts all pages).',
        },
        chunkSizeChars: {
          type: 'integer',
          minimum: 200,
          maximum: 20000,
          default: 1500,
          description: 'Target character length per chunk in chunks outputMode.',
        },
        chunkOverlapChars: {
          type: 'integer',
          minimum: 0,
          maximum: 5000,
          default: 200,
          description: 'Character overlap between chunks in chunks outputMode.',
        },
        includePageHeaders: {
          type: 'boolean',
          default: true,
          description: 'Insert "## Page N" Markdown headings between pages.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 25,
          description: 'Maximum documents, pages, or chunks returned.',
        },
      },
      required: ['urls'],
    },
  },
  {
    name: 'expand_search_keywords',
    actor: 'keyword-autocomplete-seo-api',
    category: 'Web & News Research',
    annotations: READ_ONLY_ANNOTATIONS('Expand SEO Keywords Across 7 Search Autocomplete Engines'),
    description:
      'Expand seed keywords across up to 7 live search autocomplete engines (Google, YouTube, Google Shopping, Amazon, Bing, DuckDuckGo, Wikipedia) with cross-engine consensus demand scores and search intent classification, supporting multi_engine consensus, a-z alphabet_expand, question/comparison questions_expand, or aggregated seed_summary. Pair with audit_website_seo for content SEO research; for mobile app store keyword difficulty use analyze_ios_app_store or analyze_google_play_store instead. Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns keyword rows capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['multi_engine', 'alphabet_expand', 'questions_expand', 'seed_summary'],
          default: 'multi_engine',
          description: 'Expansion mode: cross-engine consensus, a-z suffix expansion, question modifiers, or per-seed summary.',
        },
        seeds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Seed keywords or phrases to expand (e.g. ["ai agent", "crm software"]).',
        },
        engines: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['google', 'youtube', 'google_shopping', 'amazon', 'bing', 'duckduckgo', 'wikipedia'],
          },
          description: 'Search engines to query in parallel.',
        },
        language: {
          type: 'string',
          default: 'en',
          description: 'ISO language code (e.g. "en", "de", "fr", "es", "ja").',
        },
        country: {
          type: 'string',
          default: 'us',
          description: 'ISO-2 country code (e.g. "us", "gb", "de", "ca").',
        },
        minEngines: {
          type: 'integer',
          minimum: 1,
          maximum: 7,
          default: 1,
          description: 'Require at least this many independent engines to suggest the same phrase.',
        },
        intentFilter: {
          type: 'string',
          enum: ['all', 'commercial', 'transactional', 'informational', 'navigational'],
          default: 'all',
          description: 'Filter suggestions by inferred search intent.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 40,
          description: 'Maximum keywords or seed summaries returned.',
        },
      },
      required: ['seeds'],
    },
  },
  {
    name: 'search_substack_posts',
    actor: 'substack-newsletter-api',
    category: 'Web & News Research',
    annotations: READ_ONLY_ANNOTATIONS('Scrape Substack Archives, Leaderboards & Public Post Markdown'),
    description:
      'Extract Substack newsletter posts from publication archives including custom domains (archive), category leaderboards (leaderboard), topic searches (search), or specific article URLs with clean Markdown bodies (post_detail, respecting paywalls). Use for independent analyst, tech, and finance newsletter research alongside search_news_articles; do not use for general websites (use audit_website_seo). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns post or publication records capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['archive', 'leaderboard', 'search', 'post_detail'],
          default: 'archive',
          description: 'Extraction mode: publication archive, category leaderboard, topic search, or specific post URLs.',
        },
        publications: {
          type: 'array',
          items: { type: 'string' },
          description: 'Substack slugs or custom domains for archive mode (e.g. ["www.lennysnewsletter.com", "garymarcus"]).',
        },
        sort: {
          type: 'string',
          enum: ['new', 'top'],
          default: 'new',
          description: 'Sort order for publication archives.',
        },
        postUrls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Full Substack article URLs containing /p/<slug> for post_detail mode.',
        },
        category: {
          type: 'string',
          enum: ['technology', 'business', 'finance', 'culture', 'politics', 'science', 'health', 'crypto'],
          default: 'technology',
          description: 'Category slug for leaderboard mode.',
        },
        queries: {
          type: 'array',
          items: { type: 'string' },
          description: 'Search keywords for search mode.',
        },
        includeMarkdown: {
          type: 'boolean',
          default: true,
          description: 'Convert public article body HTML to clean Markdown (paid posts return public preview only).',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 20,
          description: 'Maximum posts or leaderboard publications returned.',
        },
      },
    },
  },

  // =========================================================================
  // 3. Equities, Options, Prediction Markets & Sports Quant (5 tools)
  // =========================================================================
  {
    name: 'screen_equities_and_filings',
    actor: 'sec-13f-tradingview-quant-api',
    category: 'Financial & Sports Quant',
    annotations: READ_ONLY_ANNOTATIONS('Screen Equities/Crypto, SEC 13F Holdings & 10-K XBRL Financials'),
    description:
      'Screen liquid NYSE/NASDAQ/AMEX stocks, ETFs, forex, and top crypto coins by market cap and technical indicators (tradingview_screener), pull CUSIP-aggregated SEC 13F-HR hedge fund holdings with prior-quarter diffs including exited positions (sec_13f_holdings), or retrieve 5-10 year audited SEC 10-K XBRL financials and free cash flow (sec_xbrl_financials). Use first to discover candidate tickers or inspect institutional holdings and fundamentals, then pass tickers to get_options_analytics for live options chains and Greeks; do not use for options Greeks or intraday chains (use get_options_analytics). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns rows capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['tradingview_screener', 'sec_13f_holdings', 'sec_xbrl_financials'],
          default: 'tradingview_screener',
          description: 'Quant mode: live market screener, hedge fund SEC 13F-HR holdings with QoQ diff, or multi-year SEC 10-K XBRL financials.',
        },
        market: {
          type: 'string',
          enum: ['america', 'crypto', 'forex', 'uk', 'germany', 'global'],
          default: 'america',
          description: 'Target market for tradingview_screener mode.',
        },
        strategyPreset: {
          type: 'string',
          enum: ['top_market_cap', 'oversold_rsi', 'overbought_rsi', 'golden_cross', 'strong_buy_tech', 'value_garp', 'etf_leaders', 'custom_tickers'],
          default: 'top_market_cap',
          description: 'Screener preset for tradingview_screener mode.',
        },
        tickers: {
          type: 'array',
          items: { type: 'string' },
          description: 'Stock, ETF, or crypto symbols for custom_tickers or sec_xbrl_financials mode (e.g. ["AAPL", "NVDA", "MSFT"]).',
        },
        fundManagers: {
          type: 'array',
          items: { type: 'string' },
          description: 'Fund presets (e.g. ["berkshire", "pershing_square", "bridgewater", "scion"]) or 10-digit SEC CIKs for sec_13f_holdings mode.',
        },
        comparePriorQuarter: {
          type: 'boolean',
          default: true,
          description: 'Diff latest 13F-HR against prior quarter to flag NEW_POSITION, INCREASED, DECREASED, and EXITED_POSITION.',
        },
        includeExitedPositions: {
          type: 'boolean',
          default: true,
          description: 'Emit EXITED_POSITION rows for holdings 100% sold since the prior quarter.',
        },
        fiscalYears: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 5,
          description: 'Number of annual 10-K fiscal years included per ticker in sec_xbrl_financials mode.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 25,
          description: 'Maximum screener rows, holdings, or financial records returned.',
        },
      },
    },
  },
  {
    name: 'get_options_analytics',
    actor: 'yahoo-finance-options-api',
    category: 'Financial & Sports Quant',
    annotations: READ_ONLY_ANNOTATIONS('Get US Options Chains, Greeks, Net GEX, History & Quotes'),
    description:
      'Fetch live US equity and ETF options chains enriched with Black-Scholes Greeks, dealer net gamma exposure (GEX), gamma flip strike, ATM expected move, 25-delta IV skew, max pain, and unusual options activity (options), historical OHLCV price candles with SMA20 (history), or valuation, earnings, and analyst quote summaries (quotes). Use on specific tickers discovered via screen_equities_and_filings; do not use for cross-market stock screening or SEC 13F filings (use screen_equities_and_filings). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns contracts, bars, or summaries capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['options', 'history', 'quotes'],
          default: 'options',
          description: 'Data mode: live options chain analytics, historical OHLCV bars, or fundamental quote summaries.',
        },
        tickers: {
          type: 'array',
          items: { type: 'string' },
          description: 'US stock or ETF symbols (e.g. ["SPY", "NVDA", "AAPL"]).',
        },
        maxExpirationsPerTicker: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 2,
          description: 'Number of nearest expiration dates to inspect per ticker in options mode.',
        },
        optionType: {
          type: 'string',
          enum: ['all', 'call', 'put'],
          default: 'all',
          description: 'Filter contracts by calls, puts, or both.',
        },
        unusualOnly: {
          type: 'boolean',
          default: false,
          description: 'Return only Unusual Options Activity contracts (volume >= 250 and Vol/OI >= 1.5).',
        },
        minOpenInterest: {
          type: 'integer',
          minimum: 0,
          default: 0,
          description: 'Exclude illiquid contracts below this open-interest threshold.',
        },
        minDte: {
          type: 'number',
          minimum: 0,
          description: 'Minimum days to expiration (e.g. 0 for 0DTE, 7 for weekly+).',
        },
        maxDte: {
          type: 'number',
          minimum: 0,
          description: 'Maximum days to expiration (e.g. 45).',
        },
        range: {
          type: 'string',
          enum: ['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', 'ytd'],
          default: '6mo',
          description: 'Lookback window when mode is history.',
        },
        interval: {
          type: 'string',
          enum: ['5m', '15m', '30m', '60m', '1d', '1wk', '1mo'],
          default: '1d',
          description: 'Candle bar timeframe when mode is history.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 30,
          description: 'Maximum contracts, OHLCV bars, or quote summaries returned.',
        },
      },
      required: ['tickers'],
    },
  },
  {
    name: 'get_prediction_markets',
    actor: 'prediction-markets-api',
    category: 'Financial & Sports Quant',
    annotations: READ_ONLY_ANNOTATIONS('Get Polymarket & Kalshi Odds, Orderbooks & Price History'),
    description:
      'Fetch live prediction market probabilities, volumes, spreads, and resolution dates across Polymarket and Kalshi (markets), compare matching questions across venues (arbitrage), attach live Polymarket CLOB orderbook depth and $1,000 buy VWAP slippage (includeOrderbook), and pull historical probability time series (includePriceHistory). Use for event-contract odds, liquidity, and cross-venue pricing; do not use for sportsbook lines or tennis matches (use get_tennis_matches or get_sports_odds_and_props). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns market records capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['markets', 'arbitrage'],
          default: 'markets',
          description: 'markets returns live odds/orderbooks/history; arbitrage compares matching questions across Polymarket and Kalshi.',
        },
        platforms: {
          type: 'array',
          items: { type: 'string', enum: ['polymarket', 'kalshi'] },
          default: ['polymarket', 'kalshi'],
          description: 'Prediction market venues to query.',
        },
        query: {
          type: 'string',
          description: 'Optional keyword filter across questions and events (e.g. "Fed", "Bitcoin", "AI").',
        },
        status: {
          type: 'string',
          enum: ['open', 'closed', 'all'],
          default: 'open',
          description: 'Filter by open/active or closed/settled markets.',
        },
        category: {
          type: 'string',
          description: 'Optional category substring filter (e.g. "Economics", "Crypto", "Politics").',
        },
        minVolume24h: {
          type: 'number',
          minimum: 0,
          default: 0,
          description: 'Filter out markets with 24h volume below this USD threshold.',
        },
        includeOrderbook: {
          type: 'boolean',
          default: false,
          description: 'Attach live Polymarket CLOB bid/ask depth, book imbalance, and $1k VWAP slippage.',
        },
        includePriceHistory: {
          type: 'boolean',
          default: false,
          description: 'Attach Polymarket Data API v2 historical YES probability time series.',
        },
        historyInterval: {
          type: 'string',
          enum: ['1h', '6h', '1d', '1w', '1m', 'all'],
          default: '1w',
          description: 'Lookback window when includePriceHistory is true.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 20,
          description: 'Maximum markets or venue pairs returned.',
        },
      },
    },
  },
  {
    name: 'get_tennis_matches',
    actor: 'tennis-results',
    category: 'Financial & Sports Quant',
    annotations: READ_ONLY_ANNOTATIONS('Get ATP/WTA Tennis Results, Odds, Rankings & Zero-Leakage Elo'),
    description:
      'Retrieve ATP, WTA, Challenger, and ITF tennis match results (results), upcoming schedules (schedule), live scores (live), official ATP Top 150 and WTA Top 500 rankings (rankings), career player match history (player_history), or a fast 20-match verified sample (sample), with optional Pinnacle opening/closing odds, Power-devigged fair probabilities, CLV steam, fatigue, and zero-leakage prior-date Surface Elo (includeQuantFeatures). Use for all tennis results, rankings, player form, and Elo backtesting; for NBA, NFL, MLB, NHL, soccer, UFC, or PGA, use get_sports_odds_and_props instead. Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns rows capped by maxMatches.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['results', 'schedule', 'live', 'rankings', 'player_history', 'sample'],
          default: 'sample',
          description: 'Query mode: historical/daily results, upcoming schedule, live matches, official rankings, player history, or verified sample.',
        },
        tours: {
          type: 'array',
          items: { type: 'string', enum: ['atp-single', 'wta-single', 'atp-double', 'wta-double'] },
          default: ['atp-single', 'wta-single'],
          description: 'Tours and singles/doubles formats to include.',
        },
        startDate: {
          type: 'string',
          description: 'UTC start date YYYY-MM-DD (2021-01-01 onward for archive singles).',
        },
        endDate: {
          type: 'string',
          description: 'UTC end date YYYY-MM-DD.',
        },
        playerName: {
          type: 'string',
          description: 'Case-insensitive player name filter (required in player_history mode, e.g. "Jannik Sinner").',
        },
        tournamentFilter: {
          type: 'string',
          description: 'Optional tournament substring filter (e.g. "Wimbledon", "US Open", "Challenger").',
        },
        surfaceFilter: {
          type: 'string',
          enum: ['all', 'hard', 'clay', 'grass', 'indoor hard', 'indoor carpet'],
          default: 'all',
          description: 'Optional court surface filter.',
        },
        includeQuantFeatures: {
          type: 'boolean',
          default: false,
          description: 'Compute prior-UTC-date Overall/Surface Elo, Elo edge, rolling form, rest days, H2H, Power-devig probabilities, and CLV.',
        },
        enrichRankings: {
          type: 'boolean',
          default: false,
          description: 'Attach current official ATP/WTA world rankings to match rows.',
        },
        oddsFilter: {
          type: 'string',
          enum: ['all', 'any', 'closing'],
          default: 'all',
          description: 'Require verified Pinnacle closing odds ("closing") or any odds pair ("any").',
        },
        maxRank: {
          type: 'integer',
          minimum: 1,
          maximum: 500,
          default: 100,
          description: 'Ranking depth per tour when mode is rankings.',
        },
        maxMatches: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 20,
          description: 'Maximum match or ranking rows returned.',
        },
      },
    },
  },
  {
    name: 'get_sports_odds_and_props',
    actor: 'espn-sports-odds-api',
    category: 'Financial & Sports Quant',
    annotations: READ_ONLY_ANNOTATIONS('Get 14-League Sports Scores, Betting Odds, Standings & NBA Props'),
    description:
      'Fetch live and historical scoreboards with spread, total, moneyline, and devigged fair probabilities across 14 leagues including NBA, NFL, MLB, NHL, EPL, La Liga, Bundesliga, Serie A, Ligue 1, MLS, NCAAB, NCAAF, UFC, and PGA (scoreboard), league standings (standings), NBA player boxscore game logs with PRA, TS%, eFG%, and stocks for player-prop modeling (nba-player-logs), or 1999-2026 NFL historical ATS/O-U data (nfl-historical). Use for all major US/European team sports and NBA player props; for tennis matches and Elo ratings use get_tennis_matches instead. Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns rows capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['scoreboard', 'nba-player-logs', 'standings', 'nfl-historical'],
          default: 'scoreboard',
          description: 'Dataset mode: multi-league scoreboards with odds, NBA player boxscore logs, league standings, or NFL historical odds.',
        },
        leagues: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['nba', 'nfl', 'mlb', 'nhl', 'epl', 'laliga', 'bundesliga', 'seriea', 'ligue1', 'mls', 'ncaab', 'ncaaf', 'ufc', 'pga'],
          },
          default: ['nba', 'nfl', 'nhl'],
          description: 'Leagues queried in scoreboard or standings mode.',
        },
        startDate: {
          type: 'string',
          description: 'Optional UTC start date YYYY-MM-DD.',
        },
        endDate: {
          type: 'string',
          description: 'Optional UTC end date YYYY-MM-DD.',
        },
        daysBack: {
          type: 'integer',
          minimum: 0,
          maximum: 30,
          default: 2,
          description: 'Days before today UTC when dates are blank.',
        },
        daysAhead: {
          type: 'integer',
          minimum: 0,
          maximum: 14,
          default: 1,
          description: 'Upcoming days ahead when dates are blank.',
        },
        playerName: {
          type: 'string',
          description: 'Optional partial player name filter in nba-player-logs mode (e.g. "Jokic", "Wembanyama").',
        },
        includeOdds: {
          type: 'boolean',
          default: true,
          description: 'Include betting spreads, totals, moneylines, and devigged fair probabilities.',
        },
        seasons: {
          type: 'array',
          items: { type: 'integer' },
          description: 'NFL season years (1999-2026) when mode is nfl-historical.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 30,
          description: 'Maximum games, standings, or player boxscore rows returned.',
        },
      },
    },
  },

  // =========================================================================
  // 4. Mobile App Store Competitive Intelligence (2 symmetric companion tools)
  // =========================================================================
  {
    name: 'analyze_ios_app_store',
    actor: 'app-store-aso-api',
    category: 'Mobile App Intelligence',
    annotations: READ_ONLY_ANNOTATIONS('Analyze Apple App Store Keywords, Reviews, Charts & Metadata'),
    description:
      'Analyze Apple iOS App Store keyword autocomplete, difficulty scores, and search rankings (aso), multi-country customer reviews filtered by star rating (reviews), app search and metadata lookup (search), or official Apple Top Free and Top Paid charts (charts). Pair with analyze_google_play_store to benchmark iOS vs Android competitors; do not use for Android package IDs (use analyze_google_play_store). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns records capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['aso', 'reviews', 'search', 'charts'],
          default: 'aso',
          description: 'Extraction mode: keyword ASO intelligence, customer reviews, app search/lookup, or Top Charts.',
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Keywords for aso or search mode (e.g. ["habit tracker", "ai photo editor"]).',
        },
        appIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Numeric Apple App Store IDs for reviews or lookup (e.g. ["6448311069"]).',
        },
        countries: {
          type: 'array',
          items: { type: 'string' },
          default: ['us'],
          description: 'ISO-2 App Store storefront codes (e.g. ["us", "gb", "de", "jp"]).',
        },
        chartType: {
          type: 'string',
          enum: ['top-free', 'top-paid'],
          default: 'top-free',
          description: 'Chart feed for charts mode.',
        },
        minRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 1,
          description: 'Minimum review star rating filter (1-5) in reviews mode.',
        },
        maxRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 5,
          description: 'Maximum review star rating filter (set 2 to isolate 1-2 star churn/bug reviews).',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 25,
          description: 'Maximum keyword, review, or app records returned.',
        },
      },
    },
  },
  {
    name: 'analyze_google_play_store',
    actor: 'google-play-aso-api',
    category: 'Mobile App Intelligence',
    annotations: READ_ONLY_ANNOTATIONS('Analyze Google Play Keywords, Reviews, Developer Replies & Charts'),
    description:
      'Analyze Google Play Android keyword autocomplete, difficulty/opportunity scores, and top-ranked apps (aso), paginated customer reviews with star rating, app version, and answered/unanswered developer reply filters (reviews), Top Free/Paid/Grossing charts (charts), or app search and package lookup (search). Pair with analyze_ios_app_store for cross-platform mobile product intelligence; do not use for iOS App Store IDs (use analyze_ios_app_store). Read-only external lookup via Apify Standby (requires APIFY_TOKEN); returns records capped by maxItems.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ['aso', 'reviews', 'charts', 'search'],
          default: 'aso',
          description: 'Extraction mode: Android keyword ASO, reviews, Top Charts, or app search/lookup.',
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Keywords for aso or search mode (e.g. ["habit tracker", "ai photo editor"]).',
        },
        appIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Android package IDs for reviews or lookup (e.g. ["com.spotify.music", "com.duolingo"]).',
        },
        countries: {
          type: 'array',
          items: { type: 'string' },
          default: ['us'],
          description: 'ISO-2 Google Play storefront country codes (e.g. ["us", "gb", "de"]).',
        },
        language: {
          type: 'string',
          default: 'en',
          description: 'Storefront language code (e.g. "en", "de", "ja").',
        },
        chartCollection: {
          type: 'string',
          enum: ['topselling_free', 'topselling_paid', 'topgrossing'],
          default: 'topselling_free',
          description: 'Top Chart collection for charts mode.',
        },
        chartCategory: {
          type: 'string',
          enum: ['APPLICATION', 'GAME', 'FINANCE', 'PRODUCTIVITY', 'HEALTH_AND_FITNESS', 'TOOLS', 'EDUCATION', 'ENTERTAINMENT', 'BUSINESS', 'SHOPPING'],
          default: 'APPLICATION',
          description: 'Google Play category for charts mode.',
        },
        reviewSort: {
          type: 'string',
          enum: ['newest', 'relevant', 'rating'],
          default: 'newest',
          description: 'Sort order in reviews mode.',
        },
        minRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 1,
          description: 'Minimum review star rating (1-5).',
        },
        maxRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 5,
          description: 'Maximum review star rating (set 2 to isolate negative bug reports).',
        },
        replyFilter: {
          type: 'string',
          enum: ['all', 'unanswered', 'answered'],
          default: 'all',
          description: 'Filter reviews by whether a visible developer reply exists (reviews mode only).',
        },
        versionFilter: {
          type: 'string',
          description: 'Optional exact app version filter in reviews mode.',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 25,
          description: 'Maximum keyword, review, or app records returned.',
        },
      },
    },
  },
];

// Backward-compatible tool name aliases from v1.0.0 so existing prompts never break
const LEGACY_ALIASES = {
  get_tennis_results_elo: 'get_tennis_matches',
  search_ats_hiring_signals: 'search_company_jobs',
  get_options_greeks_gex: 'get_options_analytics',
  get_prediction_markets_orderbook: 'get_prediction_markets',
  audit_seo_geo_llms_txt: 'audit_website_seo',
  verify_eu_company_kyb_vat: 'verify_company_registry',
  screen_stocks_sec_13f: 'screen_equities_and_filings',
  search_google_news_decoded: 'search_news_articles',
};

export const PROMPTS = [
  {
    name: 'company_due_diligence',
    description: 'End-to-end B2B company dossier: resolve domain, verify EU/global legal registry, audit DNS/SSL security, check live ATS hiring signals, and review AI-search SEO readiness.',
    arguments: [
      { name: 'companyName', description: 'Target company name (e.g. "Stripe" or "Personio").', required: true },
      { name: 'country', description: 'Optional ISO-2 country code (e.g. "US", "DE", "FR", "GB").', required: false },
    ],
  },
  {
    name: 'equity_options_and_13f_brief',
    description: 'Closed-loop US equity research: screen stocks or pull SEC 10-K financials/13F holdings, inspect live options Greeks/Net GEX/UOA, and pull decoded recent news.',
    arguments: [
      { name: 'ticker', description: 'US stock or ETF ticker symbol (e.g. "NVDA", "SPY", "AAPL").', required: true },
    ],
  },
  {
    name: 'sports_quant_slate',
    description: 'Daily sports quantitative slate across ATP/WTA tennis (with Pinnacle odds and zero-leakage Elo) or major US/European leagues and prediction markets.',
    arguments: [
      { name: 'focus', description: 'Sport or topic focus (e.g. "tennis", "nba", "polymarket-fed").', required: true },
    ],
  },
  {
    name: 'seo_and_app_store_benchmark',
    description: 'Cross-channel acquisition benchmark: audit website technical SEO & llms.txt readiness, expand search autocomplete keywords, and compare iOS & Android app store reviews.',
    arguments: [
      { name: 'domain', description: 'Target website domain (e.g. "linear.app").', required: true },
      { name: 'seedKeyword', description: 'Core product category keyword (e.g. "issue tracker").', required: true },
    ],
  },
];

export const RESOURCES = [
  {
    uri: 'poetsc://catalog',
    name: 'Poetsc Live Standby API Catalog',
    description: 'Machine-readable catalog of all 17 live Apify Standby tools, workflow chains, documentation URLs, and authentication requirements.',
    mimeType: 'application/json',
  },
];

function buildPromptMessages(name, args = {}) {
  if (name === 'company_due_diligence') {
    const company = String(args.companyName || 'Stripe').trim();
    const country = args.country ? ` (country: ${args.country})` : '';
    return [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Run a structured B2B due diligence dossier for "${company}"${country}:\n` +
            `1. Call resolve_company_domain (mode: "company_to_domain", companies: ["${company}"]) to obtain its verified domain.\n` +
            `2. Call verify_company_registry (mode: "global_lei", queries: ["${company}"]) to inspect LEI and parent ownership.\n` +
            `3. Using the resolved domain, call audit_domain_security (mode: "full_audit"), search_company_jobs (preset: "NONE", companyDomains: [<domain>]), and audit_website_seo (mode: "geo_audit", startUrls: ["https://<domain>"]).\n` +
            `4. Call search_news_articles (queries: ["${company}"], timeRange: "30d", decodeUrls: true) for recent coverage.\n` +
            `Synthesize legal entity status, DNS/email security posture, hiring momentum & B2B intent signals, AI-search readiness, and recent news into a crisp table.`,
        },
      },
    ];
  }
  if (name === 'equity_options_and_13f_brief') {
    const ticker = String(args.ticker || 'NVDA').trim().toUpperCase();
    return [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Build an institutional quant brief for ${ticker}:\n` +
            `1. Call screen_equities_and_filings (mode: "sec_xbrl_financials", tickers: ["${ticker}"], fiscalYears: 5) for audited revenue, net income, and FCF.\n` +
            `2. Call get_options_analytics (mode: "options", tickers: ["${ticker}"], maxExpirationsPerTicker: 2, maxItems: 40) to inspect dealer Net GEX, Gamma Flip, 25D IV Skew, and Unusual Options Activity.\n` +
            `3. Call search_news_articles (queries: ["${ticker}"], timeRange: "7d", decodeUrls: true, maxItems: 10) for catalysts.\n` +
            `Summarize key fundamental trend, options positioning levels, and near-term catalysts.`,
        },
      },
    ];
  }
  if (name === 'sports_quant_slate') {
    const focus = String(args.focus || 'tennis').trim();
    return [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Generate a quantitative slate focused on "${focus}":\n` +
            `- For tennis: call get_tennis_matches (mode: "results", includeQuantFeatures: true, oddsFilter: "closing", maxMatches: 20) and get_tennis_matches (mode: "rankings", maxRank: 20).\n` +
            `- For team sports/NBA props: call get_sports_odds_and_props (mode: "scoreboard", includeOdds: true) or mode: "nba-player-logs".\n` +
            `- For event probabilities: call get_prediction_markets (mode: "markets", includeOrderbook: true, query: "${focus}").\n` +
            `Report devigged fair probabilities, liquidity/slippage, and notable model vs market divergences.`,
        },
      },
    ];
  }
  if (name === 'seo_and_app_store_benchmark') {
    const domain = String(args.domain || 'linear.app').trim();
    const seed = String(args.seedKeyword || 'issue tracker').trim();
    return [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            `Run a cross-channel acquisition benchmark for ${domain} around "${seed}":\n` +
            `1. Call audit_website_seo (mode: "geo_audit", startUrls: ["https://${domain}"]) and mode: "seo_audit".\n` +
            `2. Call expand_search_keywords (mode: "questions_expand", seeds: ["${seed}"], maxItems: 30).\n` +
            `3. Call analyze_ios_app_store (mode: "aso", keywords: ["${seed}"]) and analyze_google_play_store (mode: "aso", keywords: ["${seed}"]).\n` +
            `Present prioritized SEO/GEO fixes, top commercial long-tail keywords, and mobile store competitive gaps.`,
        },
      },
    ];
  }
  return null;
}

function getCatalogResourcePayload() {
  return JSON.stringify(
    {
      server: SERVER_INFO,
      authentication: {
        header: 'Authorization: Bearer <APIFY_TOKEN>',
        envVar: 'APIFY_TOKEN',
        getTokenUrl: 'https://console.apify.com/settings/integrations',
      },
      toolCount: TOOLS.length,
      tools: TOOLS.map((t) => ({
        name: t.name,
        category: t.category,
        actor: `poetsc/${t.actor}`,
        standbyUrl: `https://poetsc--${t.actor}.apify.actor/`,
        storeUrl: `https://apify.com/poetsc/${t.actor}`,
        readOnly: true,
      })),
    },
    null,
    2,
  );
}

export async function callActorTool(
  toolName,
  args = {},
  { token = process.env.APIFY_TOKEN, fetchImpl = fetch, transport = process.env.APIFY_TRANSPORT || 'standby' } = {},
) {
  const canonicalName = LEGACY_ALIASES[toolName] || toolName;
  const tool = TOOLS.find((t) => t.name === canonicalName);
  if (!tool) {
    return {
      isError: true,
      content: [{ type: 'text', text: `Unknown tool: ${toolName}. Call tools/list to see all ${TOOLS.length} available tools.` }],
    };
  }
  if (!token) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text:
            `Missing APIFY_TOKEN. Provide APIFY_TOKEN via environment variable (stdio) or "Authorization: Bearer <APIFY_TOKEN>" header (HTTP) ` +
            `to invoke live actor poetsc/${tool.actor} (get a free token at https://console.apify.com/settings/integrations; docs: https://apify.com/poetsc/${tool.actor}).`,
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

  // JSON-RPC notifications have no id and require no response
  if (id === undefined || id === null) return null;

  try {
    if (method === 'initialize') {
      const requestedVersion = params?.protocolVersion || '2025-03-26';
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: requestedVersion,
          capabilities: {
            tools: { listChanged: false },
            prompts: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
          },
          serverInfo: SERVER_INFO,
          instructions:
            'All 17 tools are read-only external data APIs backed by Apify Standby endpoints (APIFY_TOKEN required for tools/call). ' +
            'Compose multi-step research workflows across Company Due Diligence, Web/SEO/News/PDF Research, Financial & Sports Quant, and Mobile App Store Intelligence.',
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
          tools: TOOLS.map(({ name, description, inputSchema, annotations }) => ({
            name,
            description,
            inputSchema,
            annotations,
          })),
        },
      };
    }

    if (method === 'resources/list') {
      return { jsonrpc: '2.0', id, result: { resources: RESOURCES } };
    }

    if (method === 'resources/read') {
      const uri = params?.uri;
      if (uri !== 'poetsc://catalog') {
        return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown resource URI: ${uri}` } };
      }
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri: 'poetsc://catalog',
              mimeType: 'application/json',
              text: getCatalogResourcePayload(),
            },
          ],
        },
      };
    }

    if (method === 'prompts/list') {
      return { jsonrpc: '2.0', id, result: { prompts: PROMPTS } };
    }

    if (method === 'prompts/get') {
      const promptName = params?.name;
      const promptDef = PROMPTS.find((p) => p.name === promptName);
      if (!promptDef) {
        return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown prompt: ${promptName}` } };
      }
      const messages = buildPromptMessages(promptName, params?.arguments || {});
      return {
        jsonrpc: '2.0',
        id,
        result: {
          description: promptDef.description,
          messages,
        },
      };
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

function extractTokenFromHeaders(headers = {}) {
  const auth = String(headers.authorization || '').trim();
  if (/^Bearer\s+/i.test(auth)) return auth.replace(/^Bearer\s+/i, '').trim();
  if (headers['x-apify-token']) return String(headers['x-apify-token']).trim();
  return process.env.APIFY_TOKEN || '';
}

export function createHttpServer({ fetchImpl = fetch } = {}) {
  const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Apify-Token, Mcp-Session-Id, MCP-Protocol-Version',
  };

  return http.createServer(async (req, res) => {
    const urlPath = (req.url || '/').split('?')[0];

    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS);
      res.end();
      return;
    }

    if (req.method === 'GET' && (urlPath === '/health' || urlPath === '/mcp/health')) {
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, name: SERVER_INFO.name, version: SERVER_INFO.version, tools: TOOLS.length }));
      return;
    }

    if (
      req.method === 'GET' &&
      (urlPath === '/.well-known/mcp.json' || urlPath === '/.well-known/mcp/server-card.json')
    ) {
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify(
          {
            serverInfo: SERVER_INFO,
            registryName: 'io.github.poetsc/quant-hiring-seo-mcp',
            homepage: 'https://poetsc.github.io/apify-ai-quant-kyb-workflows/mcp.html',
            repository: 'https://github.com/poetsc/apify-ai-quant-kyb-workflows',
            glamaConnector: 'https://glama.ai/mcp/connectors/io.github.poetsc/quant-hiring-seo-mcp',
            transport: {
              type: 'streamable-http',
              endpoint: 'https://textpurify.com/mcp',
            },
            authentication: {
              discovery: 'none',
              toolExecution: 'bearer',
              header: 'Authorization',
              scheme: 'Bearer',
              tokenUrl: 'https://console.apify.com/settings/integrations',
            },
            capabilities: {
              tools: TOOLS.length,
              prompts: PROMPTS.length,
              resources: RESOURCES.length,
            },
            tools: TOOLS.map((t) => ({ name: t.name, title: t.annotations.title, readOnly: true })),
          },
          null,
          2,
        ),
      );
      return;
    }

    if (req.method === 'GET' && (urlPath === '/' || urlPath === '/mcp' || urlPath === '/mcp/')) {
      const accept = String(req.headers.accept || '');
      if (accept.includes('text/event-stream')) {
        res.writeHead(405, { ...CORS, Allow: 'POST, OPTIONS', 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Stateless Streamable HTTP MCP server: use POST for JSON-RPC requests.' }));
        return;
      }
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(getCatalogResourcePayload());
      return;
    }

    if (req.method === 'DELETE' && (urlPath === '/' || urlPath === '/mcp' || urlPath === '/mcp/')) {
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method === 'POST' && (urlPath === '/' || urlPath === '/mcp' || urlPath === '/mcp/')) {
      const chunks = [];
      let totalBytes = 0;
      const MAX_BODY = 256 * 1024;
      for await (const chunk of req) {
        totalBytes += chunk.length;
        if (totalBytes > MAX_BODY) {
          res.writeHead(413, { ...CORS, 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Request body too large' } }));
          return;
        }
        chunks.push(chunk);
      }

      let payload;
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        res.writeHead(400, { ...CORS, 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }));
        return;
      }

      const token = extractTokenFromHeaders(req.headers);
      const rpcOpts = { token, fetchImpl };

      if (Array.isArray(payload)) {
        const results = (await Promise.all(payload.map((m) => handleRpcMessage(m, rpcOpts)))).filter(Boolean);
        if (!results.length) {
          res.writeHead(202, CORS);
          res.end();
          return;
        }
        res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(results));
        return;
      }

      const response = await handleRpcMessage(payload, rpcOpts);
      if (!response) {
        res.writeHead(202, CORS);
        res.end();
        return;
      }
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(response));
      return;
    }

    res.writeHead(404, { ...CORS, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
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
        JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n',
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
  const useHttp = process.argv.includes('--http') || process.env.MCP_TRANSPORT === 'http';
  if (useHttp) {
    const port = Number(process.env.PORT || 3500);
    const host = process.env.HOST || '127.0.0.1';
    const server = createHttpServer();
    server.listen(port, host, () => {
      console.error(`[${SERVER_INFO.name} v${SERVER_INFO.version}] Streamable HTTP MCP listening on http://${host}:${port}/mcp`);
    });
  } else {
    startStdioServer();
  }
}
