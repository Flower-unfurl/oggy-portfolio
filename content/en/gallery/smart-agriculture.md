---
title: Smart Agriculture
description: A farm management system that turns data into the next thing to do — auto-generated crop schedules, weather alerts, and AI that reads disease on lime leaves.
year: 2026
order: 2
role: AI Integration · Full-stack
medium:
  - Spring Boot 4
  - Java 21
  - React 19
  - TypeScript
  - MySQL
  - FastAPI
  - TensorFlow
  - MobileNetV2
  - WebSocket STOMP
  - Open-Meteo
dimensions: Team of 5 · 9 lime-leaf classes · Mar 2026
motif: peacock
frame: simple
poster: /iii-gallery/smart-agri/6.jpg
video: https://www.youtube.com/watch?v=mfvUgZpqmaw
---

::canvas-blueprint
#canvas
## The story

Growers are not short of data. They are short of an answer to one question: **what should I do today?**

Smart Agriculture closes that loop: **define a process → generate tasks → watch the sky → examine a leaf → act.**

## My role

In a team of 5, I owned the AI flow end to end: the FastAPI inference service, its integration API in Spring Boot, the analysis and history screens in React, and a job that asks for a new leaf photo when a batch has gone 3 days unchecked.

## Four moments

![AI diagnosing disease on a lime leaf](/iii-gallery/smart-agri/6.jpg)
*Photograph a leaf and get the disease name, confidence and care advice. Every result is saved to its batch.*

![Seed inventory with expiry dates and stock thresholds](/iii-gallery/smart-agri/3.jpg)
*Every supply lot carries its own expiry date and stock threshold; lots about to expire are flagged right in the table.*

![Automatically generated farming calendar](/iii-gallery/smart-agri/5.jpg)
*Create a planting batch from a process and its schedule appears.*

![Growth status and AI insights on the dashboard](/iii-gallery/smart-agri/4.jpg)
*One screen to decide from: which batches need attention, and what the AI just detected, with how to treat it.*

## Mindset

- **Return an action, not just a label.** "Sooty Mould" helps no one; "treat mealybugs, clear weeds around the base" does.
- **AI is allowed to say "I'm not sure".** Below 50% confidence, the system asks for another photo.
- **Write the process once, reuse it every season.** People should not copy schedules by hand.
- **Thresholds belong to the crop.** Each crop has its own limits for heat, humidity, rain and wind.

#blueprint
## Architecture

```text
React SPA ── REST ───────▶ Spring Boot ── JPA ──▶ MySQL
    ▲                       │
    └── STOMP / WebSocket ──┤
                            ├─ multipart ──▶ FastAPI · MobileNetV2
                            ├─ hourly ─────▶ Open-Meteo
                            └─ 08:00 ──────▶ Stock emails · photo reminders
```

**Key decision:** serve the model from a separate Python service. Java owns the business rules, Python owns inference; swapping the model leaves the business logic alone.

## Engineering highlights

- **One place for preprocessing:** `preprocess_input` is baked into the model graph, so inference never normalizes twice.
- **Defensive input handling:** file type check, 10 MB limit, EXIF rotation before the model sees the image.
- **Rules kept apart from the model:** the model only classifies; soil and care advice come from a mapping table in Java.
- **Template → Task:** due date = planting date + `offsetDay`; a task cannot be completed before it is due.
- **Frugal API calls:** batches sharing coordinates use one request, and one scan produces one summary email.
- **Inventory:** alerts for low stock and items expiring within 30 days.

## Mistakes and lessons

| What happened | What it cost | The fix | Lesson |
| :--- | :--- | :--- | :--- |
| Ignored EXIF on phone photos | The model could see a rotated leaf | `exif_transpose` · **fixed** | Real data is not as clean as training data |
| The hourly job always wrote new alerts | The dashboard repeats the same warning | Deduplicate by batch, type and time window | Repeated alerts are noise |
| Called the AI inside `@Transactional` | A DB connection held while waiting on the model | Call first, then open a short transaction | Keep slow I/O out of transactions |
| Unknown labels fell back to "Healthy Leaf" | An error looks like good news | Return "unknown" | A default value is a decision too |
| Guarded routes on the client, API left `permitAll` | The UI is locked, the data is open | JWT and authorization on the server | Security belongs on the server |

## What's next

JWT and authorization · real image storage on object storage · URLs from environment variables · tests and CI/CD.

## Keywords

`REST API` · `Layered Architecture` · `DTO / Mapper` · `Spring Scheduler` · `Pub/Sub` · `Transfer Learning` · `Image Classification` · `Model Serving` · `Confidence Threshold`
::
