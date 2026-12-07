---
title: "The Exquisite Final Dance: Architecting a Serverless Multiplayer TCG & Lessons from the Cloud"
description: "An unfiltered retrospective of my 3-month AWS FCAJ journey building Chrono Genesis TCG — a real-time multiplayer card game on Event-Driven Serverless architecture, four costly pitfalls, and a tribute to Team Lacrimosa."
order: 1
event: AWS Community Day · FCAJ
date: "2026"
location: 26th Floor, Bitexco Financial Tower, HCMC
audience: 100+ AWS community builders & engineers
role: Speaker · Lead Cloud Architect & Game Engine Dev
poster: /ii-stage/chrono-genesis/6C7A1569.jpg
topics:
  - AWS Serverless
  - API Gateway WebSocket
  - Lambda & DynamoDB
  - EventBridge Scheduler
  - SQS + DLQ
  - Cognito
  - PhaserJS & TypeScript
---

> *"A memory I will always hold in my heart—the exquisite final dance by the Lacrimosa team, which I represented."*

## 1. Overview & Context

At **AWS Community Day** on the 26th floor of Bitexco Financial Tower, I delivered the very first public speaking session of my career. Instead of merely showcasing a polished product, I shared the raw, unfiltered story of my **3-month journey at AWS First Cloud AI Journey (FCAJ)**—the architectural decisions, the costly mistakes, and the optimization breakthroughs behind **Chrono Genesis TCG**, a real-time multiplayer turn-based monster trading card web game.

My goal was simple: to give fellow builders stepping into the cloud a clearer roadmap so they can avoid the traps I fell into and move forward with confidence.

![Sharing my 3-month cloud journey on stage at AWS Community Day](/ii-stage/chrono-genesis/6C7A1581.jpg)
*Walking the audience through the 3-month progression from AWS foundations to a fully serverless multiplayer card game.*

<!-- TODO: Add public GitHub repository link for Chrono Genesis TCG when ready -->

---

## 2. Core Serverless Architecture: The 4 Patterns in Action

To support real-time turn-based gameplay without managing idle game servers, I designed a decoupled, event-driven serverless backend combining **WebSocket API Gateway** for live state synchronization with **4 foundational cloud patterns** (provisioned via the `ChronoGenesis` AWS CDK stack in `ap-southeast-1`):

![Serverless Architecture Diagram of Chrono Genesis TCG](/ii-stage/chrono-genesis/chrono-architecture.svg)
*End-to-End Event-Driven Serverless Architecture of Chrono Genesis TCG after 3 months of iteration.*

1. **Synchronous Request-Response (`API Gateway -> Lambda -> DynamoDB`)**: Handles immediate, low-latency game actions such as deck validation, card metadata lookups, and core turn state mutations in DynamoDB.
2. **Authenticated Access (`Cognito -> API Gateway -> Lambda`)**: Secures player identity, session tokens, and match authorization via Amazon Cognito before any gameplay payload reaches compute or storage layers.
3. **Scheduled Watchdog (`EventBridge Scheduler -> Lambda`)**: Acts as an automated match watchdog. Whenever a player goes AFK or stalls during a turn, EventBridge dynamically updates and triggers timeout schedules to notify the system, enforce turn forfeiture, and clean up orphaned match states.
4. **Asynchronous Decoupling (`SQS + DLQ -> Lambda`)**: Smooths out traffic spikes at the end of matches. Post-game statistics, match logs, and reward updates are queued in SQS to process writes sequentially rather than overwhelming DynamoDB. Paired with a **Dead-Letter Queue (DLQ)**, poison-pill messages are isolated immediately—preventing head-of-line blocking and ensuring subsequent match records process cleanly without full retries.

![Explaining the 3-month serverless architecture on stage](/ii-stage/chrono-genesis/6C7A1597.jpg)
*Breaking down the multi-service architecture and state synchronization flow on stage at Bitexco.*

### Core Contributions

- Architected the end-to-end AWS Serverless infrastructure (`API Gateway HTTP/WebSocket`, `Lambda`, `DynamoDB`, `Cognito`, `SQS + DLQ`, `EventBridge Scheduler`, `KMS`, `Secrets Manager`, `Amplify`) and real-time state synchronization layer.
- Engineered the interactive turn-based game engine using **PhaserJS** and **TypeScript**, translating complex card rules and game mechanics into smooth client-side gameplay.

---

## 3. Battle Scars: Pitfalls & Architectural Optimizations

Building a real-world serverless system taught me lessons no documentation ever could. During my talk, I broke down four critical mistakes I made—and how I fixed them:

- **The 850,000 "Ghost Requests" Incident (SQS Polling)**: Misconfiguring Lambda's polling behavior with SQS caused aggressive short-polling loops. Even when zero players were online, the system generated **~850,000 empty requests**. Adjusting polling intervals and batch configurations immediately eliminated idle invocation waste.
- **Bundle Bloat & 70% Artifact Reduction (`esbuild` & Lambda Layers)**: Initially, my build script bundled all third-party libraries and dependencies into the Lambda `.zip` artifact on every single deployment. By separating static runtime dependencies into **Lambda Layers** and refining the `esbuild` script to bundle only pure application code, deployment package sizes dropped by **70%**, drastically speeding up CI/CD iterations and cold-start times.
- **Over-Permissive IAM Roles**: Early in development, I grouped multiple service permissions into a single shared IAM Role for convenience, violating the **Principle of Least Privilege**. I refactored the security boundary so each Lambda function operates with granular, function-specific execution roles.
- **Uncontrolled Production Rollouts**: Deploying directly to `$LATEST` made rollbacks risky. Adopting **Lambda Versions and Aliases** enabled immutable releases, safer traffic shifting, and clean environment separation.

![Live demo of Chrono Genesis TCG at the AWS podium](/ii-stage/chrono-genesis/6C7A1600.jpg)
*Running the live browser demo of Chrono Genesis TCG from the AWS Community Day podium.*

---

## 4. Tribute to Team Lacrimosa & Mentors

This project was painstakingly crafted by **Team Lacrimosa**—**Tuong Vi**, **Anh Tien**, **Tran Dat**, and myself, **Phuc Khang**—from the rulebook and core engine down to the intricate, custom card artwork and one-of-a-kind UI.

We are souls who constantly seek artistic beauty within raw forms, fueled by the burning fire of youth. That session on the 26th floor was more than a technical retrospective; it was a tribute to my teammates. Even as life pulls us toward separate paths and responsibilities, I will carry our collective creation forward so more people can experience it—and I look forward to the day we reunite. Wishing my brothers stable careers, smooth journeys, and great fortune.

- **AWS FCAJ Leadership**: Heartfelt thanks to **Mr. Nguyen Gia Hung**, **Mr. Lu Hoan Thien**, and the entire **FCAJ team** for trusting me with the stage in front of hundreds of attendees and connecting me with the broader tech community.
- **Mentorship**: Deepest appreciation to **Mr. Long Huynh**, an extraordinary mentor who patiently guided me through every architectural bottleneck on my *"journey to the cloud."*
- **Team Lacrimosa**: Thank you—**Tuong Vi**, **Anh Tien**, and **Tran Dat**—for burning with passion day and night, for showing up to celebrate the fruits of our labor, and for being unforgettable companions.

*Muchas gracias.*
