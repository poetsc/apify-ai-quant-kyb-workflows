# Job change monitoring and historical tennis data

Run a small example from the command line or import a workflow into n8n. The two manual examples use a **$0.05 limit per invocation** and request up to 20 results each. See the saved samples before spending credits.

| Example | Input and output | Run it |
|---|---|---|
| [Five-company hiring watch](https://apify.com/poetsc/ats-tech-jobs-api?utm_source=github&utm_medium=example&utm_campaign=jobs_v2) | [Input](examples/ats-5-boards-20-jobs/input.json) · [20 jobs](examples/ats-5-boards-20-jobs/sample.json) · [Illustrative changes](examples/ats-5-boards-20-jobs/changes.synthetic.json) | [Import n8n](n8n/05-ats-5-boards-20-jobs.json) |
| [Historical ATP and WTA singles](https://apify.com/poetsc/tennis-results?utm_source=github&utm_medium=example&utm_campaign=singles_v2) | [Input](examples/tennis-history-20-singles/input.json) · [20 results](examples/tennis-history-20-singles/sample.json) · [Coverage](examples/tennis-history-20-singles/coverage.json) | [Import n8n](n8n/06-tennis-history-20-singles.json) |

## Python

Provide an Apify API token in the local environment as APIFY_TOKEN. The [sample runner](scripts/python/run_sample.py) uses the Python 3 standard library.

```sh
python3 scripts/python/run_sample.py jobs
python3 scripts/python/run_sample.py tennis
```

To store a baseline and resume, add `--store my-hiring-watch` or `--store my-tennis-archive` on the first and subsequent runs. Serialize runs for a given store. A capped run can leave more results for the next run. Once all matches have been delivered, an unchanged repeat returns zero rows. Startup fees can still apply.

## n8n

Import a JSON file from [n8n](n8n). Choose an HTTP Header Auth credential for each Apify request. Use the header name `Authorization` and a value of `Bearer YOUR_APIFY_TOKEN`. Keep the token in the credential manager. Samples 05 and 06 use manual triggers. For incremental runs, add `stateStoreName` and `onlyNewItems` to the JSON input before creating a schedule.

- 01 watches selected search engines weekly. Its example picks six of the seven available engines.
- 02 accepts a protected CRM webhook. Set a separate inbound Header Auth credential. Provide companyName and optional country, registrationId, lei and vatNumber. Candidate lists do not establish identity. A VIES result does not prove ownership.
- 03 screens markets and keeps 13F changes only when the comparison is available. Verify accession numbers and report dates before interpreting changes.
- 04 is disabled and requires a private ETL Actor. It cannot be run with the public examples alone.

[Agent configuration](mcp/claude-desktop-config.json) · [Prompts](mcp/agent-prompts.md) · [Python scripts](scripts/python) · [Node example](scripts/node)

## What the samples show

The December 22, 2026 jobs run returned 20 postings across five companies, two with salary minima. The public sample contains selected fields. A second local benchmark requested 50 jobs from 14 AI boards and returned all 14. Across 40 boards, 39 supplied jobs, one had no postings and one reached its page limit. An incomplete scan cannot close a posting. Closure requires two complete scans without its ID. Check the RUN_REPORT record for board coverage.

**Tennis is in partial service during a data source migration.** The fixed date of September 24, 2026 produced a sample of 20 singles results with scores. Ten had paired closing prices. Schedules, doubles, legacy IDs, live scores and seasons outside 2021–2026 are unavailable. The archive contains gaps. UTC dates in the coverage file with no rows may indicate missing data or no matches. Scores with unclear orientation are left empty. The coverage checks compare the importer with the source file. They cannot measure whether every tournament was covered.

## License and attribution

The scripts and workflow templates use the [MIT license](LICENSE). The tennis sample is adapted from [Valuebetennis, Tennis results and odds since 2021](https://www.valuebetennis.com/en/donnees.htm), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include UTC timestamps, player order, field normalization and prior-date statistics. Preserve attribution and links. The jobs sample contains factual posting fields and links to the original employers. No affiliation is implied.
