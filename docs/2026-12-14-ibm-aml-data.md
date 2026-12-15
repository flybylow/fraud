# IBM AML data

Decided 2026-12-14. Local only. No cloud.

The transactions are IBM Transactions for Anti-Money Laundering (AML), synthetic data, under the Community Data License Agreement – Sharing, Version 1.0 (CDLA-Sharing-1.0). Keep this notice with any copy of the data. The application code is separate and is under the repository license.

The Kaggle bundle `ealtman2019/ibm-transactions-for-anti-money-laundering-aml` is **41.6 GB** and 18 files (HI/LI × small/medium/large, each with transactions, accounts, and a patterns file). `kagglehub.dataset_download` pulls that whole bundle. v1 does not need it. There is no Kaggle token on this machine, so the small files came from the public Hugging Face copies of the same HI-Small release.

## What is on disk

`data/ibm-aml/`

| File | Size | Role |
| --- | --- | --- |
| `HI-Small_Trans.csv` | 454 MB | Source download. Leave this file untouched. |
| `HI-Small_Patterns.txt` | 316 KB | 370 labeled laundering attempts |
| `working/HI-Small_Trans.csv` | 454 MB | The file to work from. Same 5,078,345 rows, sorted by timestamp. |

`HI-Small_accounts.csv` (32 MB) is on disk. Header: `Bank Name, Bank ID, Account Number, Entity ID, Entity Name`. Names are synthetic (`Corporation #31445`, `Sole Proprietorship #38737`), not people and not sanctioned parties. Join on account number. This is the "who" layer.

## Working copy

`data/ibm-aml/working/HI-Small_Trans.csv` is a stable chronological sort of the source (`LC_ALL=C sort -t, -k1,1 -s`). Checked: 5,078,345 data rows, 0 timestamp inversions, 5,177 laundering rows. First timestamp `2022/09/01 00:00`. Last timestamp `2022/09/18 16:18` (the days after 10 Sep that finish patterns which started inside the main window).

The working header renames the two `Account` columns to `From Account` and `To Account`, so a normal CSV reader keeps both ends of the payment. The source file still has the duplicate name.

## Why this CSV is enough

v1 is two cases, run live, replayed on the timestamp clock. Read `working/HI-Small_Trans.csv`. It has `Timestamp`, `From Bank`, `From Account`, `To Bank`, `To Account`, amount received, receiving currency, amount paid, payment currency, payment format, and `Is Laundering`.

The patterns file is how a case is cut. It groups laundering rows into attempts:

| Pattern | Attempts |
| --- | ---: |
| CYCLE | 54 |
| GATHER-SCATTER | 51 |
| BIPARTITE | 49 |
| FAN-OUT | 48 |
| SCATTER-GATHER | 44 |
| STACK | 43 |
| RANDOM | 41 |
| FAN-IN | 40 |

Pick two attempts (a cycle and a fan-out are the clearest graphs). Extract those rows, plus the nearby legitimate transactions on the same accounts. That slice is what the app and the two agents read. Do not load the 5 million rows into the UI.

## Quirks

- The source file is not time-ordered, and both of its account columns are named `Account`. Do not parse it directly. Use the working copy.
- Rows that share a timestamp keep their original relative order.
- A fan-out is one source account paying many destinations. A cycle is a short loop back to the account that started it. Entity names come from the accounts file. Real ownership names would be the optional ICIJ enrichment, still open.
- Inside the pattern file, almost every laundering row is ACH. Cheque, card, cash, and wire show up in the ordinary traffic around those accounts. Do not treat the rail as the clue. The simulator wrote the patterns as ACH.
- Raw amounts are not one scale. A hop of `583907` rupees is the same order of value as a hop of about `10,000` dollars. A chart that ranks by the number, ignoring currency, makes the last hop look like the crime.

## Two cases pulled for v1

`data/ibm-aml/working/cases/`

| File | What it is |
| --- | --- |
| `cycle-20220902-2148.json` | 5 laundering hops, 2–6 Sep 2022, plus 35 ordinary payments on those accounts in the same window |
| `fan-out-20220902-2258.json` | 9 laundering hops from one account, 2–6 Sep 2022, plus 86 ordinary payments |
| `scatter-gather-20220903-0047.json` | 4 hops: one account pays two, then both pay one, in riyals, 3–5 Sep 2022, plus 49 ordinary payments |
| `stack-20220906-1323.json` | 6 hops in three separate pairs, 6–10 Sep 2022, plus 60 ordinary payments |
| `traces.ttl` | The original cycle and fan-out hops only, as RDF. The background payments stay in the JSON. |

The cycle leaves Corporation #31445 at India Bank #26 and returns to that same corporation on 6 Sep at 12:09, after Miami, Austria, the UK, and New York. Currencies along the way: dollar, euro, pound, dollar, rupee. The fan-out is Sole Proprietorship #38737 at India Bank #55 paying nine entities in seven currencies. One of those payees, Corporation #26213, also makes a separate small laundering payment to someone outside this attempt. Query the attempt, not every laundering row that touches an account.

## JSON and RDF

The case JSON is what the app and the live reading use. The Turtle is on disk for the original cycle and fan-out hops, and the app does not query it. Why that file stays interesting, and how it would be used, is in [2026-12-15-rdf.md](2026-12-15-rdf.md). Do not convert the 5 million rows.

SPARQL can return the same trace Neo4j would show here. Each hop is a `aml:Transfer` with from, to, amount, currency, and time. `ORDER BY ?time` is the path. A property path (`aml:sentTo+`) answers "does this return to the start?" and it does for the cycle, and does not for the fan-out. Property paths do not hand back the intermediate steps the way Cypher's path object does. These traces are 5 and 9 hops, so ordering the transfers is the path. Visualization reads those edges. It does not need Neo4j.

## Comunica on this graph

Timed 2026-12-14 on `traces.ttl` (249 triples) with `@comunica/query-sparql-file` and `oxigraph`, Node 25.

| Step | Time |
| --- | --- |
| Comunica import | 288 ms |
| `new QueryEngine()` | 394 ms |
| First cycle trace, including reading the file | 41 ms, 5 rows |
| Same query once the engine is warm | median 2.1 ms |
| Property-path ASK once warm | median 0.7 ms |
| Oxigraph load of the same file | 7 ms |
| Oxigraph warm cycle / ASK | 0.4 ms / 0.03 ms |

The slowness is the engine starting, once per process. After that, a case trace is a couple of milliseconds. Keep one `QueryEngine` alive. Do not construct one per click, and do not point Comunica at the 5 million-row file. The replay clock reads the case JSON. In this trial, SPARQL was the query for an opened case or a closed pattern. The app does not run it. Oxigraph is faster per query and unnecessary at this size.
