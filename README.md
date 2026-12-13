# Ridgeline Quote Desk

This repository is the assessment workspace for Ridgeline Quote Desk. It currently contains a reusable Vue 3 and TypeScript NestJS starter, the supplied data pack, and the submission checker. No quote-processing pipeline has been implemented; that work belongs in the continuous screen recording.

## Repository

GitHub repository: https://github.com/ezvibes/fullstack-starter.git

The reusable starter guide is in [docs/fullstack-starter.md](docs/fullstack-starter.md). The app lives in `apps/web` and `apps/api`, with shared types in `packages/contracts`. The supplied files are in [data/ridgeline-quote-desk-data-pack](data/ridgeline-quote-desk-data-pack). A copy of `check_submission.py` is at the repository root for the final submission check.

### Pre-development readiness

| Item | Current state |
| --- | --- |
| Node.js, TypeScript, npm, Python | Verified: Node 22.22.1, TypeScript 5.9.3, npm 11.13.0, Python 3.14.5 |
| Git remote | `origin` points to the GitHub repository above; push access verified |
| Data pack and submission checker | Present in the repository |
| Environment | `.env` is ignored and currently has no configured variables; `.env.example` lists the two required variable names without values |
| AI interaction log | `.chat-history/log.md` is initialized; the supplied logging prompt has not been submitted or configured |
| Screen recording, microphone, visible clock | Require manual verification before implementation begins |
| Quote-processing pipeline | Not implemented; `outputs/` and `evaluation/results.json` are placeholders |

## How to Run

The current commands start and verify the fullstack starter. They do not run a Ridgeline pipeline.

```sh
test -f .env || cp .env.example .env
# Set POSTGRES_PASSWORD and DATABASE_URL in .env before continuing.
npm ci
npm run db:up
npm run doctor
npm run dev
```

The Vue app runs at `http://localhost:5173`; the NestJS API runs at `http://localhost:3001`. `npm run doctor` reports setup gaps without printing environment values. Run `npm run check` for the existing API tests and TypeScript/Vue builds. After building and starting PostgreSQL, run `npm run test:smoke` to check the live API and database together. GitHub Actions runs both checks on pushes and pull requests. Docker Compose setup and further starter instructions are in the [starter guide](docs/fullstack-starter.md).

The supplied `check_submission.py` is available at the repository root. Run it as the final submission check during the recorded implementation session, after the required deliverables exist. It has not been run as part of this preparation.

## Approach

The existing frontend displays connection status. The NestJS API provides health and status endpoints backed by PostgreSQL, and `packages/contracts` holds the shared response type. These are starter components only.

Document the actual extraction, matching, review, and output approach here after implementing it during the recording. Do not describe planned behavior as completed behavior.

## Evaluation

The starter's `npm run check` passed: four API tests and builds for the contracts, API, and web app. The separate smoke command checks the real PostgreSQL connection. `outputs/` is an empty scaffold and `evaluation/results.json` contains an empty object; no Ridgeline output files or evaluation results have been produced. Record the pipeline evaluation method, results, and limitations here once they exist.

The submission checker validates the format of deliverables. It does not establish answer correctness; review its report and the generated submission archive before submitting.

## Production

The diagram shows the current starter architecture. It does not represent a completed quote-processing system.

```mermaid
flowchart LR
    Browser[Browser] --> Vue[Vue 3 web app]
    Vue --> Nest[NestJS API]
    Nest --> PostgreSQL[(PostgreSQL)]
```

Before production use, add application-specific authentication, authorization, migrations, secret management, and operational monitoring. Update this section with the actual implemented architecture and deployment considerations after the recorded build.
