# Fraudster

Fraudster is a portfolio prototype: an exception desk for anti-money-laundering. A fleet of AI agents works the payments; you only see the cases that still need a person.

**Live:** [https://fraudster.vercel.app](https://fraudster.vercel.app)  
**Case study:** [https://fraudster.vercel.app/about](https://fraudster.vercel.app/about)  
**Contact:** [https://fraudster.vercel.app/contact](https://fraudster.vercel.app/contact)

Most agents finish on their own. A few bring a case to Inspect. You decide Clear, Report it, or Return to the agent. The payment graph is the evidence for that one finding.

## Screenshots

![Inspect desk](docs/screenshots/desk.png)

*Inspect: the exception queue. Only cases that still need a person.*

![Case graph](docs/screenshots/case.png)

*Case: Claude’s recommendation beside the payment graph.*

## Claude vs you

Claude reads the same case you see and writes a short recommendation: file a SAR or clear it. You own the call. Clear, Report it, or send it back with a note. Catch rate is whether you notice a planted wrong answer, not how fast you click.

## Catch rate

A few recommendations are wrong on purpose. One agent clears a fan-out that should be reported. If you rubber-stamp Clear, you miss it. If you Report it or Return the case, you caught it. That score is the point of the desk: trust calibration when agents propose and humans still decide.

## Why this shape

Same habit as supervising coding agents. A swarm can draft and propose. Someone still has to catch the wrong clear. Fraudster is that desk for AML patterns on one screen.

## Stack

Next.js, React, TypeScript. Case graph with React Flow. Claude Haiku via `/api/read` for live readings (others use prepared JSON under `data/readings/`). IBM AML labelled synthetic data. No LangGraph commander in the running app; orchestration is a documented next step.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `ANTHROPIC_API_KEY` in `.env.local` for live readings. Successful replies are saved under `data/readings/` and reused if the API is unavailable.

The payment cases are drawn from IBM Transactions for Anti-Money Laundering, synthetic data under the Community Data License Agreement – Sharing, Version 1.0. The application code is under the MIT license.
