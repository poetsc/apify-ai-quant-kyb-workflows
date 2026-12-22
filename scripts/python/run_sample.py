"""Run either example with a USD 0.05 total charge limit. No third-party dependencies."""
import argparse
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen

SAMPLES = {
    "jobs": ("ats-tech-jobs-api", "ats-5-boards-20-jobs"),
    "tennis": ("tennis-results", "tennis-history-20-singles"),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("example", choices=SAMPLES)
    parser.add_argument("--store", help="Use the same private store name on consecutive runs for changes")
    parser.add_argument("--changes-only", action="store_true", help="Skip the initial inventory. Requires jobs --store NAME")
    options = parser.parse_args()
    if options.changes_only and (options.example != "jobs" or not options.store):
        parser.error("--changes-only requires jobs and --store NAME")
    actor, folder = SAMPLES[options.example]
    directory = Path(__file__).resolve().parents[2] / "examples" / folder
    payload = json.loads((directory / "input.json").read_text())
    if options.store:
        payload.update(stateStoreName=options.store, onlyNewItems=True)
    if options.changes_only:
        payload["watchChangesOnly"] = True
        payload["includePreviousValues"] = True
    token = os.environ.get("APIFY_TOKEN")
    if not token:
        raise SystemExit("Set APIFY_TOKEN in your environment.")
    url = f"https://api.apify.com/v2/acts/poetsc~{actor}/run-sync-get-dataset-items?maxTotalChargeUsd=0.05"
    req = Request(url, data=json.dumps(payload).encode(), headers={
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json",
    })
    with urlopen(req, timeout=220) as response:
        rows = json.load(response)
    if not isinstance(rows, list) or len(rows)>20:
        raise ValueError("Unexpected response")
    print(json.dumps(rows, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
