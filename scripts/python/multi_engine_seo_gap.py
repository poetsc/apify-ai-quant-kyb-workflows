#!/usr/bin/env python3
"""
6-Engine Cross-Platform SEO Autocomplete Keyword Gap & Intent Miner.
Queries Google Web, YouTube, Shopping, Amazon, Bing & DuckDuckGo in one API call.

Usage:
  export APIFY_TOKEN="apify_api_xxxx"
  python3 multi_engine_seo_gap.py
"""
import csv
import json
import os
import urllib.request

TOKEN = os.environ.get("APIFY_TOKEN")
if not TOKEN:
    raise SystemExit("Set APIFY_TOKEN env var first: https://console.apify.com/settings/integrations")


def main():
    url = f"https://api.apify.com/v2/acts/poetsc~keyword-autocomplete-seo-api/run-sync-get-dataset-items?maxTotalChargeUsd=0.25"
    payload = {
        "mode": "questions_expand",
        "seeds": ["ai agent", "crm software"],
        "engines": ["google", "youtube", "google_shopping", "amazon", "bing", "duckduckgo"],
        "maxModifiersPerSeed": 8,
        "maxItems": 100,
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": "Bearer "+TOKEN},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        rows = json.loads(resp.read().decode("utf-8"))

    print(f"Fetched {len(rows)} deduplicated multi-engine keywords. Top 15 by cross-engine demand:")
    for r in rows[:15]:
        print(
            f"  Score {r['crossEngineDemandScore']:3d} ({r['engineCount']} engines) | "
            f"{r['searchIntent']:13} | {r['keyword']}"
        )

    out_file = "seo_keywords_multi_engine.csv"
    with open(out_file, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=["seed", "keyword", "crossEngineDemandScore", "engineCount", "searchIntent", "isQuestion", "topicCluster"],
            extrasaction="ignore",
        )
        writer.writeheader()
        writer.writerows(rows)
    print(f"\nSaved {len(rows)} keywords to {out_file}")


if __name__ == "__main__":
    main()
