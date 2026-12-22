#!/usr/bin/env python3
"""
SEC 13F Hedge Fund Tracker (New Buys & Full Exits) + Audited XBRL FCF Analyzer.
Requires only Python 3 standard library (no pip installs needed).

Usage:
  export APIFY_TOKEN="apify_api_xxxx"
  python3 sec_13f_tracker.py
"""
import json
import os
import urllib.request

TOKEN = os.environ.get("APIFY_TOKEN")
if not TOKEN:
    raise SystemExit("Set APIFY_TOKEN env var first: https://console.apify.com/settings/integrations")


def run_actor(actor_slug: str, payload: dict) -> list[dict]:
    url = f"https://api.apify.com/v2/acts/{actor_slug}/run-sync-get-dataset-items?maxTotalChargeUsd=0.25"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": "Bearer "+TOKEN},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main():
    print("1) Fetching latest SEC 13F holdings with QoQ diff (incl. EXITED_POSITION)...")
    holdings = run_actor(
        "poetsc~sec-13f-tradingview-quant-api",
        {
            "mode": "sec_13f_holdings",
            "fundManagers": ["berkshire", "pershing_square", "scion"],
            "comparePriorQuarter": True,
            "includeExitedPositions": True,
            "maxItems": 30,
        },
    )

    for row in holdings:
        if row.get('comparisonStatus') != 'available' or row.get('amended'):
            continue
        status = row.get("qoqStatus") or "N/A"
        if status in ("NEW_POSITION", "EXITED_POSITION", "INCREASED", "DECREASED"):
            val_m = (row.get("valueUsd") or row.get("priorValueUsd") or 0) / 1e6
            print(
                f"  [{status:15}] {row.get('managerName', '')[:24]:24} | "
                f"{row.get('issuerName', '')[:24]:24} | ${val_m:8.1f}M | delta={row.get('shareChangePct')}%"
            )

    print("\n2) Fetching 5-year SEC XBRL audited revenue & Free Cash Flow for AAPL, MSFT, NVDA...")
    xbrl = run_actor(
        "poetsc~sec-13f-tradingview-quant-api",
        {
            "mode": "sec_xbrl_financials",
            "tickers": ["AAPL", "MSFT", "NVDA"],
            "fiscalYears": 5,
            "maxItems": 5,
        },
    )
    for co in xbrl:
        rev_b = (co.get("latestRevenueUsd") or 0) / 1e9
        fcf_b = (co.get("latestFreeCashFlowUsd") or 0) / 1e9
        print(
            f"  {co['ticker']:5} FY{co.get('latestFiscalYear')} | "
            f"Rev=${rev_b:6.1f}B ({co.get('latestRevenueYoYPct')}% YoY) | "
            f"FCF=${fcf_b:6.1f}B | NetMargin={co.get('latestNetMarginPct')}%"
        )


if __name__ == "__main__":
    main()
