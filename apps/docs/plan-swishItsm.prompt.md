# Plan - Swish IT Service Management (ITSM) Troubleshooting Agent

Swish is an intelligent IT Service Management (ITSM) system designed to help workers troubleshoot IT issues quickly and independently. Using an AI-powered agent connected to Anthropic's **Claude API**, the system can answer questions, diagnose issues, and provide step-by-step guidance. It retrieves relevant information by searching through **Knowledge Base PDFs (stored as vector chunks)**, **Historical Incidents (CSVs)**, and the **Web (via high-fidelity simulation)** using tool call orchestration.

## Architectural Decisions

### 1. Secure Server-Side Agent Loop (Backend-driven Orchestration)
The tool-use execution loop (Claude agent loop) will reside entirely on the NestJS backend inside a dedicated `ClaudeService`. The Vue 3 frontend will send the chat history and the latest user message to a single backend endpoint (`POST /api/v1/swish/chat`). The backend will coordinate with the Claude API, execute tools locally against the database, feed tool outputs back to Claude, and return the final solution alongside a sequential execution trace.

### 2. High-Fidelity Simulated Web Search
We will implement a lightweight, deterministic simulated search system inside `SearchService`. It will match key terms in the query and dynamically compile structured, realistic troubleshooting search results. This ensures reliability, ultra-low latency, and fully demonstrates Claude's capability to conditionally select and call the `search_web` tool when internal KB documents or historical tickets yield no answers.

### 3. Vector Similarity Search (RAG) via pgvector & Local Transformers
We will upgrade our database to support Vector Semantic Search for the Knowledge Base:
- Change the Postgres Docker image to `pgvector/pgvector:16-pgvector` (a direct, drop-in replacement).
- Install `@xenova/transformers` in NestJS to run the `Xenova/all-MiniLM-L6-v2` model (384-dimensional embeddings) locally in-memory (no external embedding key required).
- Split uploaded PDFs into semantic paragraph chunks (~500 characters) and store them in a `knowledge_chunk` table with a `vector(384)` embedding column.
- Run Cosine Similarity searches using the `<=>` operator when Claude triggers the `search_knowledge_base` tool.

### 4. Step-by-Step Visual "Agent Thoughts" Audit Trail
The backend response payload (`ChatResponseDto`) will include a detailed, sequential audit log of every tool Claude invoked. The Vue 3 frontend will render these as a dynamic progress chain (e.g., “🔍 Searching internal KB...” -> “Found 0 matches” -> “🎫 Checking historical incidents...” -> “Found ticket INC-101”).

---

## Steps

### Phase 1: Shared Contracts & Database Setup
1. **Define Types & Shared Contracts**:
   - Update `packages/contracts/src/index.ts` to add TypeScript types shared between the API and Frontend:
     - `ChatHistoryItem`: Represents messages in the conversation (role, text, tool calls, timestamp).
     - `KbDocumentDto`: Struct for KB articles (id, title, fileSize, createdAt).
     - `TicketDto`: Struct for incident records (id, ticketId, title, description, status, priority, category, resolution, createdAt).
     - `SwishStatusDto`: Status of services (database connected, Claude key configured, KB document count, incident count).
     - `ChatResponseDto`: Output from the chat agent containing the reply and audit logs of tool executions.
2. **TypeORM Database Entities**:
   - Create `apps/api/src/db/entities/ticket.entity.ts`:
     - `id`: primary UUID
     - `ticketId`: string (e.g., "INC-101")
     - `title`: string
     - `description`: text
     - `status`: string
     - `priority`: string
     - `category`: string
     - `resolution`: text
     - `createdAt`: date
   - Create `apps/api/src/db/entities/knowledge-document.entity.ts`:
     - `id`: primary UUID
     - `title`: string (filename)
     - `fileSize`: integer
     - `createdAt`: date
   - Create `apps/api/src/db/entities/knowledge-chunk.entity.ts`:
     - `id`: primary UUID
     - `documentId`: UUID (foreign key to knowledge-document)
     - `text`: text
     - `embedding`: custom TypeORM type representing `vector(384)`
     - `createdAt`: date
3. **Database Migration**:
   - Enable `pgvector` extension by executing `CREATE EXTENSION IF NOT EXISTS vector;` in a migration.
   - Create tables for `ticket`, `knowledge_document`, and `knowledge_chunk`.

### Phase 2: Backend Core Services
1. **Processing Dependencies**:
   - Install `@anthropic-ai/sdk`, `pdf-parse`, `csv-parse`, and `@xenova/transformers` to `apps/api/package.json` dependencies.
   - Install `@types/multer` to `apps/api` devDependencies.
2. **Document & File Service (`DocumentService`)**:
   - Create `apps/api/src/swish/document.service.ts` to:
     - Parse PDF files using `pdf-parse`, split extracted text into paragraph chunks (~500 characters).
     - Generate 384-dimension vector embeddings using `@xenova/transformers` and save chunks.
     - Parse CSV files mapping headers to ticket database fields.
     - Provide a `seedDefaultData()` function that populates pre-built mock tickets and mock KB guides (with generated embeddings) on initial startup if empty.
3. **Web Search Service (`SearchService`)**:
   - Create `apps/api/src/swish/search.service.ts` to return high-fidelity simulated web search results based on the query keywords.
4. **Claude AI & Agent Orchestration Service (`ClaudeService`)**:
   - Create `apps/api/src/swish/claude.service.ts` using `@anthropic-ai/sdk`.
   - Maintain the conversation history and define the system prompt instructing Claude to behave as an expert helpdesk engineer.
   - Define the 3 core tools: `search_knowledge_base` (semantic embedding similarity query against `knowledge_chunk`), `search_historical_incidents` (text query against `ticket`), and `search_web`.
   - Implement the tool-use loop: run service queries, submit results back to Claude, and log tool execution steps (tool name, query, result summary).

### Phase 3: Controller & Integration
1. **Swish Controller (`SwishController`)**:
   - Create `apps/api/src/swish/swish.controller.ts` with standard versioning `v1` and endpoints:
     - `POST /api/v1/swish/chat`: Handles user messages, triggers the Claude agent loop, and returns response content with tool audit logs.
     - `POST /api/v1/swish/kb/upload`: PDF upload endpoint extracting text, chunking, and storing vector embeddings.
     - `POST /api/v1/swish/tickets/upload`: CSV upload endpoint importing historical tickets.
     - `GET /api/v1/swish/kb`, `GET /api/v1/swish/tickets`, `POST /api/v1/swish/seed`, and `GET /api/v1/swish/status`.
2. **Swish Module Registration**:
   - Combine all swish services into `apps/api/src/swish/swish.module.ts` and import it in `AppModule`.

### Phase 4: Chat & ITSM Frontend Dashboard
1. **Interactive Chat & Control Center (`apps/web/src/App.vue`)**:
   - Redesign the frontend application into a complete IT support dashboard.
   - **Split Layout**: Left (7 cols) for the Interactive Chat; Right (5 cols) for Control Center & Data Management.
   - **Chat Interface**:
     - Dynamic message scroll with clean, color-coded user (grey-blue) and agent (deep teal) bubbles.
     - Prompt suggestion chips (e.g. "VPN connection issues", "Outlook prompting password loop", "Kyocera printer offline") that populate the input instantly.
     - Collapsible "Agent Thoughts / Tool Logs" container showing exactly what tools Claude invoked under-the-hood (e.g., "🔍 Searching KB for Duo MFA..." or "🌐 Searching Web for Win11 Update Error...").
   - **Control Center / Data Management**:
     - Status chips indicating API connection, Database status, and Anthropic API key availability.
     - "Seed Default Data" button with loading state to quickly load high-quality test data.
     - PDF and CSV file uploaders.
     - Reset chat button to wipe session conversation and start fresh.

---

## Relevant Files

### Backend (apps/api)
- `apps/api/package.json` — Add dependencies: `@anthropic-ai/sdk`, `pdf-parse`, `csv-parse`, `@xenova/transformers`, `@types/multer`.
- `apps/api/src/app.module.ts` — Import TypeORM entities and register `SwishModule`.
- `apps/api/src/db/entities/ticket.entity.ts` — Store historical incident data.
- `apps/api/src/db/entities/knowledge-document.entity.ts` — Store parent document metadata.
- `apps/api/src/db/entities/knowledge-chunk.entity.ts` — Store PDF chunks with `vector` embeddings.
- `apps/api/src/swish/swish.module.ts` — Module configuration.
- `apps/api/src/swish/swish.controller.ts` — Endpoints for chat, lists, seeds, and uploads.
- `apps/api/src/swish/claude.service.ts` — Claude SDK tool-calling loop logic.
- `apps/api/src/swish/document.service.ts` — CSV / PDF parser, chunker, vectorizer, and seeder.
- `apps/api/src/swish/search.service.ts` — Handles lightweight simulated web search.

### Shared (packages/contracts)
- `packages/contracts/src/index.ts` — Define shared TypeScript types for requests/responses.

### Frontend (apps/web)
- `apps/web/src/App.vue` — Single-page dashboard featuring the full support terminal, files management, status indicators, and streaming/audit views.
