# Tennis input examples

Open [Tennis results](https://apify.com/poetsc/tennis-results?utm_source=github&utm_medium=example&utm_campaign=match_board) and paste one input in the JSON editor. Set the run budget to $0.05. The examples cap the dataset at 20 rows ($0.04 plus startup).

- [Doubles](doubles.json) requests published doubles results.
- [Schedule](schedule.json) uses today. Set startDate for another day. A calendar with no announced pairings can return an empty list.
- [Gaps](gaps.json) tries the separate board for a missing singles day. Source dates, times and IDs can differ between feeds.
- [Quotes](quotes.json) tries to supplement archive singles with separate board quotes. Filter by `closing` if only verified closing prices are usable. Never interpret a board quote as a market close.

See the COVERAGE record for data gaps. The separate match board is outside the Valuebetennis license. Confirm rights before redistributing any output.
