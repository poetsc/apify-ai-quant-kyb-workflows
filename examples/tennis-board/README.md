# Tennis input examples

[Choose doubles and schedule dates or split team names into CSV columns](https://poetsc.github.io/apify-ai-quant-kyb-workflows/tennis-doubles.html)

The [first-run example](../tennis-history-20-singles/input.json) uses October 1, 2026. All 20 results in the saved sample have scores, winners and closing prices. One score is partial due to retirement. Filter archive rows by `scoreStatus=parsed` for complete scores. The CSV also preserves `retired`, `walkover` and `defaulted` when supplied. In the Apify form select Match results for yesterday or Upcoming schedule for today. Leave both dates empty for those rolling tasks.

When a recent archive day is missing, basic singles requests can use the same date on the board. The board's local date may differ from UTC. Set `fillEmptyDays=false` for archive-only data. Use `oddsFilter=closing` when an estimated or untimed price is unsuitable.

Open [Tennis results](https://apify.com/poetsc/tennis-results?utm_source=github&utm_medium=example&utm_campaign=match_board) and paste one input in the JSON editor. Set the run budget to $0.05. The examples cap the dataset at 20 rows ($0.04 plus startup).

- [Doubles](doubles.json) requests published doubles results.
- [Schedule](schedule.json) uses today. Set startDate for another day. A calendar with no announced pairings can return an empty list.
- [Gaps](gaps.json) tries the separate board for a missing singles day. Source dates, times and IDs can differ between feeds.
- [Quotes](quotes.json) tries to supplement archive singles with separate board quotes. Filter by `closing` if only verified closing prices are usable. Never interpret a board quote as a market close.

See the COVERAGE record for data gaps. The separate match board is outside the Valuebetennis license. Confirm rights before redistributing any output.

## Moving a historical export to the current schema

[Check archive dates and prices](https://poetsc.github.io/apify-ai-quant-kyb-workflows/tennis.html) · [Download an example CSV](sample.csv)

| Earlier assumption | Current export | Migration |
|---|---|---|
| A numeric ID identifies a match across feeds | `matchId` uses `vbt-`, `te-` or `te-live-` | Store as text with the source. `legacyMatchId` can be null. Reconcile live and final entries separately. |
| A displayed time is UTC | `startUtc`, `dateBasis` | Keep board times local and preserve null UTC values. |
| Any displayed price is a close | `oddsPlayer1`, `oddsPlayer2` | Require `oddsFilter=closing` for a pair of closing prices. Check `closingOrigin` for supplied prices. |
| Opening prices or board quotes can share the closing column | `openingOddsPlayer1/2`, `quoteOddsPlayer1/2` | Keep the pairs separate and inspect `availableOddsType`. |
| All scores have a second observation | `requireAgreement=true` | Limit to seven days of archive singles. Requiring confirmation reduces coverage. |

Download a JSON array from your dataset. Run from the repository root with Python 3.

```sh
python3 scripts/python/tennis_csv.py examples/tennis-history-20-singles/sample.json > matches.csv
```

Missing values export as blank cells. Sets use a JSON cell. Text beginning with a spreadsheet formula marker gets a leading apostrophe. The sample normalizes dates, scores and odds from [Valuebetennis, Tennis results and odds since 2021](https://www.valuebetennis.com/en/donnees.htm) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Preserve the credit and license when sharing.

[30-day comparison counts](audit.json) cover September 7 through October 6, 2026. The broad comparison pairs unique same-day players by surname and first initial within each tour. The strict check also requires tournament tokens, complete results and agreement on winner and games in every set. Both sources can share upstream errors. No individual board quotes are included here.

The [optional ITF example](../growth/itf-odds.json) allows quotes without a confirmed venue. The archive and board must agree on a unique player pairing, winner and set games on the same day. Exclude rows with `quoteVenueVerified=false` if a tournament match is essential. This option cannot confirm strict results or supply closing prices.
