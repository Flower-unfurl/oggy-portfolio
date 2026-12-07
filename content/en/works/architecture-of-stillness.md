---
title: The Architecture of Stillness
description: AWS infrastructure built entirely as code, so every environment can be recreated in minutes.
year: 2026
order: 1
role: DevOps Engineer
medium: [Terraform, AWS VPC, Amazon ECS, Amazon RDS]
dimensions: 3 environments · 40+ resources
motif: swan
frame: ornate
---

<!-- SAMPLE: replace with one of OggyKhang's real projects. -->

::canvas-blueprint
#canvas
## The story

There is a very quiet fear in operations work: the fear that nobody remembers how the system was built.

This work began with that fear. Every subnet, every security rule, every database is written as code, readable like a score of music. The surface is still; beneath it lie hundreds of carefully reviewed declarations.

### What I learned

Being meticulous does not slow me down. It is what lets me dare to change things.

#blueprint
## Architecture

| Component | Technology |
|---|---|
| Network | VPC, 2 AZs, public and private subnets |
| Compute | Amazon ECS Fargate |
| Data | Amazon RDS PostgreSQL, Multi-AZ |
| Terraform state | S3 + DynamoDB lock |

## Workflow

- Each environment is its own workspace: `dev`, `staging`, `prod`
- `terraform plan` runs automatically on every pull request
- Nobody runs `apply` by hand against `prod`

## Results

- Rebuilding an environment from scratch: **under 15 minutes**
- Configuration drift: **0** after 3 months
::
