"""Convert a JSON array downloaded from an Actor dataset to CSV on stdout."""
import csv
import json
import sys

columns = """matchId legacyMatchId sourceMatchId date dateBasis time startUtc tour
tournament surface player1 player2 winner score sets status finished agreement
oddsPlayer1 oddsPlayer2 openingOddsPlayer1 openingOddsPlayer2 quoteOddsPlayer1
quoteOddsPlayer2 availableOddsType oddsSource closingOrigin quoteSource quoteSourceUrl quoteMatchBasis quoteVenueVerified
comparedMatchId comparedSourceUrl source sourceTitle sourceUrl license modifications
scoreStatus retired walkover defaulted""".split()


def convert(rows, stream):
    if not isinstance(rows, list) or not all(isinstance(row, dict) and row.get("matchId") for row in rows):
        raise ValueError("Expected a JSON array of matches with matchId")
    writer = csv.DictWriter(stream, fieldnames=columns, lineterminator="\n")
    writer.writeheader()
    for row in rows:
        output = {}
        for key in columns:
            value = row.get(key)
            if isinstance(value, (dict, list)):
                value = json.dumps(value, separators=(",", ":"), ensure_ascii=False)
            if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@")):
                value = "'" + value
            output[key] = value
        writer.writerow(output)


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8-sig") as data:
        convert(json.load(data), sys.stdout)
