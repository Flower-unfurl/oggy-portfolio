---
title: Chrono Genesis
description: A turn-based multiplayer card game running fully serverless and event-driven on AWS.
year: 2026
order: 1
role: Cloud Architect & Serverless Backend
medium:
  - AWS Lambda
  - API Gateway WebSocket
  - DynamoDB
  - EventBridge Scheduler
  - SQS
  - Cognito
  - AWS CDK
  - TypeScript
  - Next.js
  - Phaser
dimensions: 17 AWS CDK resources · Jul–Nov 2026
motif: swan
frame: ornate
poster: /iii-gallery/chrono/4.jpg
---

<!-- TODO: Add repo:, demo:, and video: to frontmatter when ready. -->

::canvas-blueprint
#canvas
## My Role

A 4-person team project (until Jul 2026), which I then continued on my own until Nov 2026. I split the backend into AWS Lambda functions, configured the AWS services, moved the infrastructure to AWS CDK, and consolidated data into a single AWS account.

![Chrono Genesis Prism Arena lobby](/iii-gallery/chrono/1.jpg)
*The Prism Arena main lobby — entry point to ranked duels, deck management, and the global leaderboard.*

## Experience & Match Lifecycle

Every duel runs end-to-end online: from deck loadout and matchmaking over WebSocket to real-time turn-based play and asynchronous post-match ELO ranking.

![Battle Deployment and deck loadout screen](/iii-gallery/chrono/2.jpg)
*Battle Deployment screen displaying combat ELO, win rate, active deck loadout, and ranked matchmaking.*

![Match found VS screen between two operatives](/iii-gallery/chrono/3.jpg)
*Match-found VS screen once WebSocket pairs two players and synchronizes the combat room.*

![Live turn-based card battle arena](/iii-gallery/chrono/4.jpg)
*In-match arena: every move is validated server-side, opponent cards are redacted, and the turn clock counts down from 30 seconds.*

![Global ELO leaderboard](/iii-gallery/chrono/5.jpg)
*Global leaderboard rebuilt every 10 minutes after SQS processes completed match results.*

![Player profile and account dossier](/iii-gallery/chrono/6.jpg)
*Player profile authenticated via Amazon Cognito, tracking match history, win ratio, and ELO standing.*

## Mindset

- **Cost is a design requirement.** With no match running, the turn clock costs nothing.
- **Assume clients will disconnect.** The server always has a fallback.
- **Choose what is enough.** X-Ray is off for cost reasons; I would enable it when cross-service tracing is needed.
- **Name things honestly.** This is event-driven FaaS, not microservices.

## What's Next

Backend CI/CD · distributed tracing · a more robust retry path for timeouts.

#blueprint
## The Problem & Decision (AWS 7R)

A Socket.IO server held match state in memory: if it stopped, matches were lost, and it had to run even with nobody playing.

**Decision:** Refactor (AWS 7R) into a serverless, event-driven architecture.

```text
Player ─ Amplify
   ├─ HTTP API ──────── Lambda (Express) ── Cognito · DynamoDB
   └─ WebSocket API ─── Lambda per route ── DynamoDB
                           ├─ EventBridge Scheduler ─ HandleTimeout
                           └─ SQS ─ PostMatchWorker (ELO, history)
```

![Chrono Genesis AWS Serverless Architecture Diagram](/iii-gallery/chrono/chrono-architecture.svg)
*Full AWS serverless architecture for the `ChronoGenesis` stack in `ap-southeast-1` (AWS CDK).*

## Engineering Highlights

- **Server-authoritative:** every move is validated server-side; the opponent's cards are redacted before reaching the client.
- **Optimistic locking:** conditional writes on `state_version`, so concurrent actions never overwrite each other.
- **Two-tier turn clock:** clients report timeouts first; EventBridge Scheduler steps in only when nobody does.
- **Async post-match processing:** SQS keeps ELO calculation out of the gameplay path.
- **Infrastructure as Code:** adopted 17 live resources into CDK with `cdk import`, without recreating them.
- **Least privilege:** one IAM role per Lambda; the Cognito client secret lives in SSM Parameter Store.

## Mistakes and Lessons

| What I did | What it cost | The fix | Lesson |
| :--- | :--- | :--- | :--- |
| Used delayed SQS as the turn clock | Hundreds of thousands of requests with nobody playing | One schedule per match | Pay-per-request means designing for idle time |
| Configured by hand in the console | Hard to reproduce or audit | AWS CDK | Infrastructure is code |
| Shared one IAM role | Broader access than needed | A role per function | Grant by job, not by convenience |
| Spread data across free-tier accounts | Risk of losing it at expiry | Consolidated into one account | Design for the whole lifecycle, not the demo |

## Operations

CloudWatch metrics and logs track load. A matchmaking bug that caused an abnormal CPU/utilization spike was traced in **15 minutes**.

<!-- TODO: Add CloudWatch dashboard screenshot when ready. -->
::
