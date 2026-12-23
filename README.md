# Apify data workflows for hiring, app reviews, news, SEO and tennis

| Start with a free preview | Input | n8n | Maximum for 20 results |
|---|---|---|---|
| [Remote jobs + employer boards](https://poetsc.github.io/apify-ai-quant-kyb-workflows/?export=remote#builder) | [JSON](examples/growth/remote-hiring.json) | [09](n8n/09-remote-hiring.json) | $0.04005 |
| [Android reviews with no visible reply](https://poetsc.github.io/apify-ai-quant-kyb-workflows/play-reviews.html) | [JSON](examples/growth/play-reviews.json) | [10](n8n/10-play-reviews.json) | $0.01005 |
| [Compare company news](https://poetsc.github.io/apify-ai-quant-kyb-workflows/company-news.html) | [JSON](examples/growth/company-news.json) | [11](n8n/11-company-news.json) | $0.04005 |
| [Find phrases shared by search engines](https://poetsc.github.io/apify-ai-quant-kyb-workflows/keyword-gap.html) | [JSON](examples/growth/keyword-gap.json) | [12](n8n/12-keyword-gap.json) | $0.02005 |
| [Tennis price coverage](https://poetsc.github.io/apify-ai-quant-kyb-workflows/tennis.html) | [JSON](examples/growth/itf-odds.json) | [13](n8n/13-itf-odds.json) | $0.04005 |

[Workflow setup and watchlist instructions](examples/growth)

## Hiring and tennis examples

Run a small example from the command line or import a workflow into n8n. The two manual examples use a **$0.05 limit per invocation** and request up to 20 results each. See the saved samples before spending credits.

| Example | Input and output | Run it |
|---|---|---|
| [Five-company hiring watch](https://apify.com/poetsc/ats-tech-jobs-api?utm_source=github&utm_medium=example&utm_campaign=jobs_v2) | [Input](examples/ats-5-boards-20-jobs/input.json) · [20 jobs](examples/ats-5-boards-20-jobs/sample.json) · [Illustrative changes](examples/ats-5-boards-20-jobs/changes.synthetic.json) | [Import n8n](n8n/05-ats-5-boards-20-jobs.json) |
| [Historical ATP and WTA singles](https://apify.com/poetsc/tennis-results?utm_source=github&utm_medium=example&utm_campaign=singles_v2) | [Input](examples/tennis-history-20-singles/input.json) · [20 results](examples/tennis-history-20-singles/sample.json) · [Coverage](examples/tennis-history-20-singles/coverage.json) | [Import n8n](n8n/06-tennis-history-20-singles.json) |

## Check coverage before running

- [Build a doubles or schedule export and convert tennis JSON to CSV](https://poetsc.github.io/apify-ai-quant-kyb-workflows/tennis-doubles.html)
- [Inspect historical tennis prices by date](https://poetsc.github.io/apify-ai-quant-kyb-workflows/tennis.html) · [Export CSV and migrate existing columns](examples/tennis-board)
- [Compare AI, engineering and sales listings at 111 employers](https://poetsc.github.io/apify-ai-quant-kyb-workflows/hiring-data.html) · [Choose a starter group](examples/hiring-groups)
- [Import the AI infrastructure watch](n8n/08-ai-infra-changes.json) to see previous and current field values in an edits array. Connect your Apify header credential, run manually first and check the baseline report. This workflow starts inactive and has no messaging destination. The baseline returns zero job rows. A missing pay figure can mean incomplete data.

Use the same preset, filters, store and comparison settings on successive scans. Enabling previous values on a saved watch creates a separate baseline. Keep the old input to continue an existing comparison.

## Build a hiring alert

[See the hiring snapshot for OpenAI, Anthropic, Vercel, Linear and Palantir](https://poetsc.github.io/apify-ai-quant-kyb-workflows/hiring-snapshot.html) · [Choose employers and estimate cost](https://poetsc.github.io/apify-ai-quant-kyb-workflows/) · [Import the daily watch](n8n/07-hiring-changes-only.json) · [Open the Actor](https://apify.com/poetsc/ats-tech-jobs-api?utm_source=github&utm_medium=readme&utm_campaign=changes_only)

Import 07, set Header Auth, and use the manual trigger once. Verify the initial count in RUN_REPORT. A successful baseline returns an empty dataset and incurs only the Actor start fee. Keep the state store and filters the same. Connect the HTTP response to your destination, confirm your n8n timezone and enable the schedule when ready. It runs at 09:00. The example limits each invocation to $0.05 and 20 rows. A salary or title edit is a change. A job must be missing from two complete scans before it is marked closed. An initially tracked role may have only identifying fields in its closure notice.

## Python

Provide an Apify API token in the local environment as APIFY_TOKEN. The [sample runner](scripts/python/run_sample.py) uses the Python 3 standard library.

```sh
python3 scripts/python/run_sample.py jobs
python3 scripts/python/run_sample.py jobs --store five-company-watch --changes-only
python3 scripts/python/run_sample.py tennis
```

With `--changes-only`, the first complete run returns zero records. Repeat the same command to receive changes. For a full initial export, omit that switch. To store a baseline and resume, add `--store my-hiring-watch` or `--store my-tennis-archive` on the first and subsequent runs. Serialize runs for a given store. A capped run can leave more results for the next run. Once all matches have been delivered, an unchanged repeat returns zero rows. Startup fees can still apply.

## n8n

Import a JSON file from [n8n](n8n). Choose an HTTP Header Auth credential for each Apify request. Use the header name `Authorization` and a value of `Bearer YOUR_APIFY_TOKEN`. Keep the token in the credential manager. Samples 05 and 06 use manual triggers. For incremental runs, add `stateStoreName` and `onlyNewItems` to the JSON input before creating a schedule.

- 01 watches selected search engines weekly. Its example picks six of the seven available engines.
- 02 accepts a protected CRM webhook. Set a separate inbound Header Auth credential. Provide companyName and optional country, registrationId, lei and vatNumber. Candidate lists do not establish identity. A VIES result does not prove ownership.
- 03 screens markets and keeps 13F changes only when the comparison is available. Verify accession numbers and report dates before interpreting changes.
- 04 is disabled and requires a private ETL Actor. It cannot be run with the public examples alone.
- **v3.0 Flagship Pipelines (with Standby MCP & 6-tier PPE volume discounts)**:
  - [14 · Daily ATP/WTA Closing Odds + Zero-Leakage Elo](n8n/14-tennis-v3-elo-clv-daily.json) (`poetsc/tennis-results` v3.0 — Pinnacle closing odds, Power-devig, prior-date Surface Elo & official ATP/WTA rankings)
  - [15 · B2B Competitor Executive & Sales Hiring Signals](n8n/15-ats-v3-domains-hiring-signals.json) (`poetsc/ats-tech-jobs-api` v3.0 — 9 ATS platforms, `companyDomains` auto-discovery & 9 hiring intent tags)
  - [16 · Brand & Competitor Google News Monitor (>100 Articles)](n8n/16-google-news-v3-100plus-digest.json) (`poetsc/google-news-rss-api` v3.0 — date-window slicing + decoded publisher URLs)
  - [17 · US Options Dealer Net GEX & Unusual Options Activity Scanner](n8n/17-options-v3-gex-uoa-scanner.json) (`poetsc/yahoo-finance-options-api` v3.0 — Black-Scholes Greeks, Net GEX, Gamma Flip, 25D IV Skew & UOA)
  - [18 · Weekly Technical SEO & 2026 GEO/AEO (`llms.txt` + AI Bots) Auditor](n8n/18-seo-geo-v3-llms-txt-audit.json) (`poetsc/seo-geo-markdown-crawler` v3.0 — 256MB zero-browser RAG Markdown & 9 AI crawler `robots.txt` matrix)

### Model Context Protocol (MCP) Server

[![Poetsc Quant, Hiring & SEO MCP Server MCP server – quality and maintenance score on Glama](https://glama.ai/mcp/servers/poetsc/apify-ai-quant-kyb-workflows/badges/score.svg)](https://glama.ai/mcp/servers/poetsc/apify-ai-quant-kyb-workflows)

Browse the server's 8 tools, check its quality score, or test it online with [MCP Inspector on Glama](https://glama.ai/mcp/servers/poetsc/apify-ai-quant-kyb-workflows).

Run the zero-dependency MIT stdio MCP server (`mcp-server/index.mjs`) in Claude Desktop, Cursor, Windsurf, or any MCP client to expose **8 live zero-proxy data tools** backed by Apify Standby endpoints:

| MCP Tool | Live Data Source |
|---|---|
| `get_tennis_results_elo` | ATP/WTA results, Pinnacle closing odds, Power-devigged fair probabilities, CLV steam, zero-leakage Surface Elo & official rankings |
| `search_ats_hiring_signals` | 9 employer ATS platforms (Greenhouse, Ashby, Lever, SmartRecruiters, Workable, Recruitee, BreezyHR, Personio, Workday CXS), `companyDomains` auto-discovery & B2B hiring intent signals |
| `get_options_greeks_gex` | Live US options chains, Black-Scholes Greeks, Dealer Net GEX, Gamma Flip Strike, 25D IV Skew, Max Pain & UOA |
| `get_prediction_markets_orderbook` | Polymarket & Kalshi odds + live Polymarket CLOB orderbook depth & $1k slippage |
| `audit_seo_geo_llms_txt` | Zero-browser Technical SEO (0-100), `/llms.txt` & 9 AI bot `robots.txt` policies + RAG Markdown chunks |
| `verify_eu_company_kyb_vat` | GLEIF LEI, France SIRENE, UK Companies House, Norway/Finland/Poland registries & EU VIES VAT |
| `screen_stocks_sec_13f` | Liquid NYSE/NASDAQ/AMEX screeners, CUSIP-aggregated SEC 13F diffs (`EXITED_POSITION`) & SEC XBRL 10-K financials |
| `search_google_news_decoded` | >100 article Google News date slicing + decoded real publisher URLs |

#### Claude Desktop / Cursor Configuration

```json
{
  "mcpServers": {
    "poetsc-quant-hiring-seo": {
      "command": "npx",
      "args": ["-y", "github:poetsc/apify-ai-quant-kyb-workflows"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Or run locally / via Docker (`Dockerfile`, `glama.json`, and `smithery.yaml` included):

```sh
git clone https://github.com/poetsc/apify-ai-quant-kyb-workflows.git
cd apify-ai-quant-kyb-workflows
npm test
APIFY_TOKEN=YOUR_APIFY_TOKEN node mcp-server/index.mjs
```

### Public Kaggle Benchmark Datasets

Inspect real multi-hundred/thousand row outputs directly on Kaggle before running the live APIs:
- [ATP & WTA Tennis Results, Pinnacle Odds & Elo 2026 (2,500 matches)](https://www.kaggle.com/datasets/prismresume/atp-and-wta-tennis-results-pinnacle-odds-and-elo-2026)
- [Live AI & High-Growth Tech Hiring Signals 2026 (14 AI leaders, 600 roles)](https://www.kaggle.com/datasets/prismresume/live-ai-and-high-growth-tech-hiring-signals-2026)
- [US Equity & ETF Options Chain, Greeks, GEX & UOA (500 live contracts)](https://www.kaggle.com/datasets/prismresume/us-equity-and-etf-options-chain-greeks-gex-and-uoa)

[Agent configuration](mcp/claude-desktop-config.json) · [Prompts](mcp/agent-prompts.md) · [Python scripts](scripts/python) · [Node example](scripts/node)

## Work with downloaded JSON

The [offline helper](scripts/python/export_tools.py) reads an exported JSON array in Python 3.9 or later. It makes no network requests and incurs no Actor charges. Review generated inputs before using them.

- Edit the [40-board watchlist](examples/ats-5-boards-20-jobs/editable-watchlist.json) or pass hiring companies from the YC export through the domain-to-board map. Only explicit mappings go into the ATS input. Unmapped companies stay separate. Recheck mappings before scheduling.
- Compare current and previous exports of one feed at a time. Use the same filters for both files. The script compares observed records using the source key. It cannot infer deletions, link corrections published under a new ID, or establish that two procurement portals refer to the same contract.
- Compare review samples for seven days before and after a release. Supply the actual release date. The timestamp can be a review update date. The output includes IDs, sample sizes, one-star tags and known unanswered reviews. Unknown reply status stays separate.
- For weekly research, export newly indexed open-access papers. Use the PDF helper to prepare a page extraction input with a 20-page cap. Review links and access rights first. News diagnostics report publisher resolution among delivered headlines with decoding enabled.

```sh
python3 scripts/python/export_tools.py boards yc.json --map examples/ats-5-boards-20-jobs/verified-boards.json
python3 scripts/python/export_tools.py changes current.json --previous previous.json
python3 scripts/python/export_tools.py reviews reviews.json --release 2026-12-15
python3 scripts/python/export_tools.py pdf papers.json
python3 scripts/python/export_tools.py news headlines.json
```

## What the samples show

The December 22, 2026 jobs run returned 20 postings across five companies, two with salary minima. The public sample contains selected fields. A second local benchmark requested 50 jobs from 14 AI boards and returned all 14. Across 40 boards, 39 supplied jobs, one had no postings and one reached its page limit. An incomplete scan cannot close a posting. Closure requires two complete scans without its ID. Check the RUN_REPORT record for board coverage.

**Tennis trial** · The October 1, 2026 export has 20 matches, each with a winner, set scores and a closing price pair. One retirement has a partial score. For daily tasks select results and leave the dates blank. A recent missing day can use the same calendar date on the match board. Use `fillEmptyDays=false` to stay on the archive. Doubles and schedules use a separate on-demand board. See [inputs for doubles, schedules and missing archive days](examples/tennis-board). Board quotes have no verified closing time. The workflow does not promise legacy IDs or continuous live updates. The archive contains gaps. UTC dates in the coverage file with no rows may indicate missing data or no matches. Scores with unclear orientation are left empty. The coverage checks compare the importer with the source file. They cannot measure whether every tournament was covered.

## License and attribution

The scripts and workflow templates use the [MIT license](LICENSE). The tennis sample is adapted from [Valuebetennis, Tennis results and odds since 2021](https://www.valuebetennis.com/en/donnees.htm), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include UTC timestamps, player order, field normalization and prior-date statistics. Preserve attribution and links. The jobs sample contains factual posting fields and links to the original employers. No affiliation is implied.
