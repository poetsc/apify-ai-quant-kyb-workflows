# Five manual Apify trials

Choose one input or import one workflow into n8n. All five workflows start inactive and use a $0.05 charge cap per invocation. Create a private HTTP Header Auth credential, use the header name `Authorization` and the value `Bearer YOUR_APIFY_TOKEN`. Connect it to the HTTP node. Never paste a token in a shared workflow. Set the same charge cap in the Apify Console for manual runs.

| Start with a free preview | Input | n8n | Maximum for 20 results |
|---|---|---|---|
| [Remote jobs + employer boards](https://poetsc.github.io/apify-ai-quant-kyb-workflows/?export=remote#builder) | [JSON](remote-hiring.json) | [09](../../n8n/09-remote-hiring.json) | $0.04005 |
| [Android reviews with no visible reply](https://poetsc.github.io/apify-ai-quant-kyb-workflows/play-reviews.html) | [JSON](play-reviews.json) | [10](../../n8n/10-play-reviews.json) | $0.01005 |
| [Compare company news](https://poetsc.github.io/apify-ai-quant-kyb-workflows/company-news.html) | [JSON](company-news.json) | [11](../../n8n/11-company-news.json) | $0.04005 |
| [Find phrases shared by search engines](https://poetsc.github.io/apify-ai-quant-kyb-workflows/keyword-gap.html) | [JSON](keyword-gap.json) | [12](../../n8n/12-keyword-gap.json) | $0.02005 |
| [Tennis price coverage](https://poetsc.github.io/apify-ai-quant-kyb-workflows/tennis.html) | [JSON](itf-odds.json) | [13](../../n8n/13-itf-odds.json) | $0.04005 |

## Convert a combined search into change alerts

Workflow 09 returns the jobs and prepares a separate `watch` input from employers actually represented. It never starts a second Actor. If no direct listings appeared, watch is null. Review the company list and choose a private store. Paste the watch object into [ATS Jobs](https://apify.com/poetsc/ats-tech-jobs-api?utm_source=github&utm_medium=example&utm_campaign=remote_followup). Run it once to establish the baseline, then use the same input on a schedule if desired. Only complete scans of employer boards can support closure checks. Changes on third-party job feeds are outside that watch.

## Interpret the samples

Google Play reply status reflects the visible sample. News searches preserve redirect URLs and can infer a publisher from feed metadata. Keyword overlap counts engines within a run. The optional tennis workflow accepts matching same-day ITF player pairs, winners and set games without venue confirmation. Board odds have no verified closing time. Read the [source and licensing notes](../tennis-board).
