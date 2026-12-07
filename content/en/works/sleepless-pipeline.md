---
title: The Sleepless Pipeline
description: A CI/CD pipeline that carries code from pull request to production without anyone staying up all night.
year: 2026
order: 2
role: DevOps Engineer
medium: [GitHub Actions, Docker, Amazon ECR, Amazon ECS]
dimensions: 12 services · ~30 deployments a week
motif: peacock
frame: simple
---

<!-- SAMPLE: replace with one of OggyKhang's real projects. -->

::canvas-blueprint
#canvas
## The story

Releases used to be tense evenings. Now each one is just a green tick.

I wanted deployment to become boring, in the best sense of the word: repeatable, predictable, and reversible within a minute.

#blueprint
## Stages

1. Lint and type checks
2. Tests with coverage
3. Docker image build and vulnerability scan
4. Push to Amazon ECR
5. Blue/green deployment to Amazon ECS

## Results

- Merge to production: **from 2 hours down to 12 minutes**
- Rollback: **under 1 minute**
::
