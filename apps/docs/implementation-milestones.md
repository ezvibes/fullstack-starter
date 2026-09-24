# Swish ITSM - Milestone & Validation Plan

This document breaks down the implementation of **Swish** into 5 distinct milestones. Each milestone includes clear deliverables, technical steps, and an automated or manual validation checkpoint to ensure we never move forward on top of broken foundations.

---

## Milestone 1: pgvector Database Upgrade & Shared Contracts
*Establish the shared typescript schemas, upgrade PostgreSQL to support vectors, and register the database models.*

### Deliverables
*   [ ] Drop-in pgvector replacement inside `compose.yaml`.
*   [ ] Backend dependencies (`@anthropic-ai/sdk`, `@xenova/transformers`, `pdf-parse`, `csv-parse`) installed.
*   [ ] Shared types (`ChatHistoryItem`, `ChatResponseDto`, etc.) in `packages/contracts/src/index.ts`.
*   [ ] Database Entities: `TicketEntity`, `KnowledgeDocumentEntity`, `KnowledgeChunkEntity` (with `vector(384)` type).
*   [ ] Database Schema Migration creating tables and executing `CREATE EXTENSION IF NOT EXISTS vector;`.

### Validation Checkpoint 1
1. Run `docker compose up -d postgres` and verify the postgres container boots.
2. Log into PostgreSQL via terminal/tool and run: `SELECT * FROM pg_extension WHERE extname = 'vector';` to ensure the vector extension is active.
3. Run NestJS backend in dev mode (`npm run dev:api`) and verify it connects and creates tables successfully without startup exceptions.

---

## Milestone 2: RAG Pipeline & Local Transformers
*Implement local text embedding generation, PDF parsing, text chunking, and database seeding.*

### Deliverables
*   [ ] `DocumentService` with PDF parsing (`pdf-parse`) and CSV processing.
*   [ ] In-Memory Embedding Pipeline in `DocumentService` utilizing `@xenova/transformers` with `Xenova/all-MiniLM-L6-v2`.
*   [ ] Dynamic text chunker (paragraphs of ~500 characters) mapping chunks to vector records.
*   [ ] Automated seeder seeding 3+ help files and 3+ historical incidents.

### Validation Checkpoint 2
1. Trigger the seeding operation.
2. Query the PostgreSQL database to verify:
   *   `knowledge_document` contains seeded files (e.g. Cisco VPN SOP, Office Printer Setup).
   *   `knowledge_chunk` contains vectorized paragraphs, and the `embedding` column is populated with 384 numbers.
   *   `ticket` contains structured rows from our historical CSV seeds.
3. Call `DocumentService`'s test embedding function to confirm the local Hugging Face model loads, caches, and embeds text correctly.

---

## Milestone 3: Claude SDK & Agentic Tool-Calling Loop
*Integrate the Anthropic SDK, build the tool-calling loop, and implement semantic/simulated tool backings.*

### Deliverables
*   [ ] `SearchService` providing query-matching simulated search results.
*   [ ] `ClaudeService` holding Claude's ITSM developer/business system prompts and coordinating the multi-turn tool-calling loop.
*   [ ] Tool 1: `search_knowledge_base` using cosine similarity raw SQL matching query embeddings against `knowledge_chunk.embedding`.
*   [ ] Tool 2: `search_historical_incidents` querying `ticket` headers/descriptions.
*   [ ] Tool 3: `search_web` calling `SearchService`.

### Validation Checkpoint 3
1. Execute a mock backend runner or controller endpoint querying: *"How do I fix the Duo MFA timeout on Cisco VPN?"*
2. Verify terminal logs output:
   *   `[Claude Engine] Tool Call Request: search_knowledge_base`
   *   `[Vector DB Query] Running cosine similarity search for 'Duo MFA timeout'`
   *   `[Claude Engine] Tool Output Returned...`
3. Confirm the final text output solves the prompt using the seeded text context and returns a complete tool trace.

---

## Milestone 4: API Controllers & Persona Middleware
*Secure the endpoints, enable file uploads, and implement dynamic system prompt switching.*

### Deliverables
*   [ ] `SwishController` versioned at `v1`.
*   [ ] `POST /api/v1/swish/chat` accepting chat history and dynamic role (`dev_user`, `hr_user`, `admin_user`).
*   [ ] `POST /api/v1/swish/kb/upload` and `POST /api/v1/swish/tickets/upload` using NestJS `FileInterceptor` (Multer).
*   [ ] `GET /api/v1/swish/status` checking Postgres health, Anthropic key configuration, and table record counts.

### Validation Checkpoint 4
1. Execute a `curl` query to `/api/v1/swish/status` and verify it reports database connected, Claude key exists, and document counts.
2. Upload a custom PDF and verify it returns a HTTP 201 with chunk counts.
3. POST a chat request with role `dev_user` and role `hr_user` to verify Claude adapts its tone and checklist styles dynamically.

---

## Milestone 5: ITSM Splitted Dashboard & Remediation Widgets
*Build the complete web interface, including dynamic logins, visual diagnostic trees, checklists, and simulated flush DNS executions.*

### Deliverables
*   [ ] Vuetify multi-persona mock login screen.
*   [ ] Split screen layout: Chat on left, Control Center / System Health on right.
*   [ ] Interactive Markdown parser on the frontend that converts Claude's checklists to clickable checklist elements.
*   [ ] Local Terminal Console widget that boots an overlay when clicking "Flush DNS" or "Flush VPN DNS" buttons returned inside Claude's responses.
*   [ ] Real-time "Agent Thoughts" accordion mapping backend tool-call execution logs.

### Validation Checkpoint 5
1. Run `npm run dev` in the root (boots both apps).
2. Open the browser and select **Developer Login**.
3. Send VPN query, observe the accordion logs printing out each database tool-use execution in real-time.
4. Verify returned markdown checklists are clickable, and clicking remediation buttons fires the mock local terminal shell successfully.
