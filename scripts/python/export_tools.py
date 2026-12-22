"""Offline helpers for Apify JSON exports. Reads local files and writes JSON to stdout."""
import argparse
import collections
import datetime as dt
import json
from pathlib import Path
from urllib.parse import urlsplit


def load(file):
    return json.loads(Path(file).read_text(encoding="utf-8"))


def board_list(companies, mapping):
    boards, unknown = set(), set()
    for row in companies:
        if not row.get("isHiring"):
            continue
        domain = (row.get("domain") or "").lower().removeprefix("www.")
        board = mapping.get(domain) if domain else None
        if board and board.split(":")[0] in {"greenhouse", "ashby", "lever", "smartrecruiters"} and ":" in board:
            boards.add(board)
        else:
            unknown.add(domain or row.get("name") or "unknown")
    return {"input": {"preset": "NONE", "customBoards": sorted(boards), "maxItems": 20} if boards else None,
            "unverified": sorted(unknown)}


def reviews(rows, start):
    groups = {}
    for r in rows:
        day = r.get("publishedAt") or r.get("updatedAt")
        rating = r.get("reviewRating") or r.get("rating")
        if not day or not rating:
            continue
        age = (dt.date.fromisoformat(day[:10]) - start).days
        if not -7 <= age < 7:
            continue
        key = (r.get("platform") or r.get("recordType"), r.get("appId") or r.get("extensionId"),
               r.get("country"), r.get("version") or r.get("appVersion"))
        if key not in groups:
            groups[key] = [[], []]
        groups[key][int(age >= 0)].append(r)
    def summarize(batch):
        ratings = [r.get("reviewRating") or r.get("rating") for r in batch]
        return dict(count=len(batch), negativePct=round(100*sum(x<=2 for x in ratings)/len(batch),1) if batch else None,
                    oneStarTags=collections.Counter(t for r,v in zip(batch,ratings) if v==1 for t in r.get("bugTags",[])),
                    repliesUnknown=sum(r.get("hasDeveloperReply") is None for r in batch),
                    unanswered=sum(r.get("hasDeveloperReply") is False for r in batch),
                    ids=[r.get("reviewId") for r in batch])
    return [dict(platform=k[0], app=k[1], country=k[2], version=k[3], before=summarize(a), after=summarize(b))
            for k,(a,b) in groups.items()]


def change_rows(rows, previous):
    # No missing-row inference from partial feeds. Only compare a stable source key.
    def identity(r):
        if r.get("publicationNumber"):
            return ("ted",r["publicationNumber"])
        if r.get("opportunityId"):
            return (r.get("source"),r["opportunityId"])
        if r.get("postId"):
            return (r.get("publication"),r["postId"])
        if r.get("episodeKey"):
            return ("podcast",r["episodeKey"])
        if r.get("filingId"):
            return ("sec",r["filingId"])
        for field in ("jobKey","canonicalUrl","url","domain"):
            if r.get(field):
                return (field,r[field])
        return None
    fields = ("title","publishedAt","location","salaryMin","salaryMax","deadlineDate","deadlineAt","estimatedValue",
              "currency","noticeType","status","bodyStatus","markdown","contentHash","contentVersion","sslValidTo",
              "expiresAt","spfRecord","dmarcPolicy","hasSpf","hasDmarc","episodeTitle","audioUrl","filingKind")
    prior={identity(r):r for r in previous if identity(r)}
    output=[]
    for row in rows:
        key=identity(row)
        if key is None:
            continue
        old=prior.get(key)
        changed=[f for f in fields if old and row.get(f)!=old.get(f)]
        if not old or changed:
            output.append(dict(key=key, status="changed" if old else "first_seen", fields=changed, row=row))
    return output


def news(rows):
    sources=collections.defaultdict(collections.Counter)
    seen=set()
    for r in rows:
        source=r.get("sourceName") or r.get("sourceDomain") or "unknown"
        sources[source][r.get("urlStatus","unknown")]+=1
        url=r.get("canonicalUrl") or r.get("url")
        if url:
            seen.add(url)
    for data in sources.values():
        attempts=data["publisher"]+data["unresolved"]
        data["publisherPct"]=round(100*data["publisher"]/attempts,1) if attempts else None
    return dict(uniqueUrls=len(seen),bySource=sources)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("mode",choices=["boards","changes","reviews","pdf","news"])
    p.add_argument("file")
    p.add_argument("--map")
    p.add_argument("--previous")
    p.add_argument("--release",type=dt.date.fromisoformat)
    args=p.parse_args()
    rows=load(args.file)
    if args.mode=="boards":
        output=board_list(rows,load(args.map) if args.map else {})
    elif args.mode=="changes":
        if not args.previous:
            p.error("changes requires --previous")
        output=change_rows(rows,load(args.previous))
    elif args.mode=="reviews":
        if not args.release:
            p.error("reviews requires --release YYYY-MM-DD")
        output=reviews(rows,args.release)
    elif args.mode=="news":
        output=news(rows)
    else:
        urls=list(dict.fromkeys(r["pdfUrl"] for r in rows if r.get("isOpenAccess") and r.get("pdfUrl")
                                and urlsplit(r["pdfUrl"]).scheme=="https"))
        output={"urls":urls,"outputMode":"pages","maxItems":20} if urls else None
    print(json.dumps(output,ensure_ascii=False,indent=2))


if __name__=="__main__":
    main()
