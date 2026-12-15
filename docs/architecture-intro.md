# Three-minute architecture introduction

Practice this aloud before recording. The timing assumes a calm pace with short pauses. Describe only the components that already exist; update the final section after implementation if the architecture changes.

**0:00–0:35 — Goal and baseline**

"I’m starting from a TypeScript fullstack starter for the Ridgeline Quote Desk challenge. The repository already has a Vue 3 interface, a NestJS API, shared TypeScript contracts, and PostgreSQL. At this point the app is a connectivity baseline, not a quote-processing solution. I’ve kept the supplied data pack and checker in the assessment branch, and I have a separate generic template branch for future projects."

**0:35–1:15 — Request flow**

"The browser runs the Vue app built with Vite and Vuetify. In local development, Vite proxies API requests to NestJS; in the Docker build, Nginx serves the frontend and proxies API requests. The Nest server exposes versioned REST routes. Right now it has process liveness, database readiness, and a small status endpoint that confirms the frontend, API, and database can communicate. Shared response types live in the contracts package, so both sides agree on the wire format."

**1:15–1:55 — Data and boundaries**

"PostgreSQL is configured through TypeORM, with schema synchronization disabled. The starter has no domain tables or seed data. That gives me a clean boundary for any persistent feature: I would add an entity and a reviewed migration when a feature actually needs storage. Environment values stay in a local ignored `.env` file; the committed example lists names only. The browser does not receive database credentials."

**1:55–2:35 — Verification and transparency**

"The repository has API contract tests and a full build check. A setup command checks Node, npm, Python, Docker, required environment variables, and a live PostgreSQL query without printing values. A separate smoke test starts the compiled API against PostgreSQL and calls its health and status routes. GitHub CI runs a clean install, the build and tests, and that live smoke check. This confirms the starter works before challenge logic is added."

**2:35–3:00 — Recorded work**

"During the continuous recording I’ll implement and explain the quote-processing work, produce the required JSON files, evaluate them, and run the submission checker. I’ll keep the README and interaction log aligned with what the code actually does. I’ll finish by reviewing the checker report and submission archive."
