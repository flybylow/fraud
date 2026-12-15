# Fraudster

**Live:** [https://fraudster.vercel.app](https://fraudster.vercel.app)

Some agent proposals are wrong. People can correct them.

You do not review every payment. You supervise a fleet by exception: most agents finish on their own, a few bring a case to the line-up, and you decide Clear, Report it, or Return to the agent. The graph is the evidence for that one finding.

## Claude vs you

Claude (live, except the planted clear) reads the same case you see and writes a short recommendation: file a SAR or clear it. You own the call. Clear, Report it, or send it back with a note. Catch rate is whether you notice a planted wrong answer, not how fast you click.

## Catch rate

A few recommendations are wrong on purpose. Agent 02 clears a fan-out that should be reported. If you rubber-stamp Clear, you miss it. If you Report it or Return the case, you caught it. That score is the point of the desk: trust calibration when agents propose and humans still decide.

## Supervising Claude Code

Same shape as this product. A swarm of agents can draft, search, and propose. Someone still has to catch the wrong clear. Fraudster is that desk for AML patterns on one screen; the habit is useful anywhere you supervise models instead of reading every log line.

## Screenshots

![Inspect desk](docs/screenshots/desk.png)

![Case graph](docs/screenshots/case.png)

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `ANTHROPIC_API_KEY` in `.env.local` for live readings. Successful replies are saved under `data/readings/` and reused if the API is unavailable.

The payment cases are drawn from IBM Transactions for Anti-Money Laundering, synthetic data under the Community Data License Agreement – Sharing, Version 1.0. The application code is under the MIT license.
