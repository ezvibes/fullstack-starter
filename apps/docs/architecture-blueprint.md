# Swish ITSM - Advanced Enterprise Architecture Specification

This specification outlines the highly ambitious, production-grade target architecture for **Swish**, an Intelligent IT Service Management platform. Rather than serving as a basic single-agent chat assistant, this blueprint details an enterprise-scale **Autonomous IT Operations Center (AIOps)** utilizing a Multi-Agent Swarm, Hybrid RAG with Knowledge Graphs, Self-Healing Code sandboxes, and deep LLM observability.

---

## 1. System Topology & Component Interactions

```
                          +-------------------------+
                          |   Vue 3 ITSM Console    |
                          +------------+------------+
                                       | HTTPS (Secure WebSockets)
                                       v
                          +-------------------------+
                          |   NestJS API Gateway    |
                          +------------+------------+
                                       |
       +-------------------------------+-------------------------------+
       |                               |                               |
       v                               v                               v
+--------------+               +---------------+               +---------------+
| Multi-Agent  |               | Hybrid-RAG    |               | Autonomous    |
| Orchestrator |               | Search Engine |               | Execution     |
+------+-------+               +-------+-------+               +-------+-------+
       |                               |                               |
       |  Delegates Task               |  Query Embedding              |  Spawns Sandbox
       v                               v                               v
+--------------+               +---------------+               +---------------+
| Swarm Agents | <-----------> |  Postgres     |               | gRPC Secure   |
| (Triage,     |  Asks System  |  + pgvector   |               | WebAssembly / |
| DevOps, Sec) |  Context Chks |  + BM25 index |               | Docker Agent  |
+--------------+               +-------+-------+               +---------------+
                                       |
                                       v (Dependency Mapping)
                               +---------------+
                               |  Neo4j / Graph|
                               |  Database     |
                               +---------------+
```

### Flow of Data
1.  **User Submission**: A user logs into the **Vue 3 Console** as a Developer, Sysadmin, or Business User, automatically populating the client-side session state with OS parameters, network metrics, and permissions.
2.  **API Gateway Routing**: The **NestJS Gateway** interceptor captures the payload, injects ambient environmental logs, and sends a WebSocket stream to the **Multi-Agent Orchestrator**.
3.  **Agentic Routing**: The **Orchestrator** (Claude 3.5 Sonnet) reads the problem statement and dynamically breaks it down into a multi-step execution graph, spinning up specialist sub-agents.
4.  **Retrieval Execution**: Sub-agents query the **Hybrid RAG Engine** (which combines `pgvector` dense search with BM25 sparse text index, and Neo4j Graph queries to trace network topology).
5.  **Autonomous Resolution Proposal**: If a remediation is identified, the **DevOps Agent** requests execution in a secure, containerized sandbox (gRPC WebAssembly / ephemeral Docker) to test the fix (e.g., compile-check a config file) before proposing it to the user.
6.  **Resolution & Documentation**: Once the user accepts the solution (or the sandbox self-heals), the **Knowledge Agent** automatically compiles a post-incident markdown summary and vectorizes it back into the RAG database for future encounters.

---

## 2. Ambitious Tech Stack & Architectural Selections

| Layer | Selection | Ambitious Enterprise Justification |
| :--- | :--- | :--- |
| **Orchestration** | **LangGraph / NestJS Core** | Provides robust, stateful multi-agent execution graphs, support for cycles, and human-in-the-loop approvals. |
| **LLM Provider** | **Anthropic Claude 3.5 Sonnet & Haiku** | Industry-leading tool-calling precision. Sonnet handles high-level triage and code generation; Haiku acts as fast, cheap parallel sub-agents. |
| **Vector Index** | **PostgreSQL + `pgvector` (HNSW Index)** | Standardizing on Postgres minimizes infrastructure overhead while HNSW indices support ultra-fast approximate nearest neighbor vector queries. |
| **Graph Index** | **Neo4j / TypeORM Graph** | Captures enterprise relationships. E.g., Knowing that `Database SVR_01` is hosted on `VM_42` which sits behind `Switch_A` allows network agents to diagnose "DB unreachable" as a switch fault. |
| **Embedding Engine**| **ONNX Runtime + Hugging Face Transformers** | Run embedding models (`BAAI/bge-large-en-v1.5`) directly inside the NestJS process using ONNX CPU/GPU acceleration, saving thousands in API embedding costs. |
| **Observability** | **LangSmith / Arize Phoenix + OpenTelemetry** | Full trace tracking. Allows engineers to inspect agent thought chains, prompt tokens, latency, cost metrics, and error rates per agent turn. |
| **Execution Sandbox**| **Deno Subprocess / WASM Micro-VM** | Executes local CLI diagnostic commands (DNS flush, system diagnostics) in highly sandboxed, zero-latency micro-containers securely. |

---

## 3. Multi-Agent Swarm Topology

Rather than relying on a single generalist LLM, Swish leverages a cooperative **specialist agent swarm**:

```mermaid
graph TD
    User([User Problem]) --> Triage[Triage & Router Agent]
    Triage -->|Security / Login Failures| SecAgent[CyberSec Analyst Agent]
    Triage -->|Database & API Issues| DB_Agent[Database Engineer Agent]
    Triage -->|Network & Hardware| NetAgent[Network Ops Agent]
    Triage -->|OS Config & Shell Scripting| OS_Agent[DevOps Engineer Agent]

    SecAgent & DB_Agent & NetAgent & OS_Agent --> RAG[Hybrid-RAG Tool]
    SecAgent & DB_Agent & NetAgent & OS_Agent --> Sandbox[Secure Execution Sandbox]
    
    NetAgent --> GraphDB[Neo4j Dependency Graph]
```

### Agent Personas & Operational Bounds

1.  **Triage & Router Agent (HaIku)**:
    *   *Objective*: First responder. Classifies the incident category, measures urgency, checks user permissions, and plans the agent execution graph.
2.  **DevOps & OS Specialist Agent (Sonnet)**:
    *   *Objective*: Handles system configuration, terminal troubleshooting, and software repairs.
    *   *Capabilities*: Generates shell-scripts, interprets logs, and has access to spawn Deno WASM sandboxes to test configs.
3.  **Network Ops Specialist Agent (Sonnet)**:
    *   *Objective*: Resolves routing, DNS, proxy, VPN, and server timeouts.
    *   *Capabilities*: Can trigger network pings, read Neo4j switch configurations, and audit gateway policies.
4.  **CyberSec & Compliance Analyst Agent (Haiku)**:
    *   *Objective*: Evaluates if a proposed solution violates corporate access rules (e.g. suggests opening SSH ports).
    *   *Capabilities*: Intercepts and reviews shell-scripts generated by other agents before outputting them to the user.

---

## 4. Advanced Hybrid-RAG Strategy

To eliminate hallucinations and retrieve enterprise documents accurately, we implement a **Hybrid Retrieval-Augmented Generation (Hybrid-RAG)** loop:

```
                  +-----------------------+
                  |      User Query       |
                  +-----------+-----------+
                              |
              +---------------+---------------+
              |                               |
              v (Dense Embedding)             v (Sparse Tokenization)
      +---------------+               +---------------+
      |   BGE-Large   |               |  Natural Language|
      |   Vector Search|              |   BM25 Text   |
      +-------+-------+               +-------+-------+
              |                               |
              +---------------+---------------+
                              |
                              v
                      +---------------+
                      | Reciprocal    |
                      | Rank Fusion   | (Combines both scores)
                      | (RRF) Re-rank |
                      +-------+-------+
                              |
                              v
                      +---------------+
                      | Cross-Encoder | (Final top-k relevance audit)
                      | Cohere/BGE    |
                      +-------+-------+
                              |
                              v
                      +---------------+
                      | Top-3 Chunks  |
                      | to LLM Context|
                      +---------------+
```

1.  **Dense Retrieval**: Uses `pgvector` to run cosine similarity matches. Captures semantic meanings and synonyms (e.g., "vpn timeout" matches "Cisco client handshake failure").
2.  **Sparse Retrieval**: Uses Postgres full-text indexing with `tsvector` to capture exact technical error codes, variables, or server names (e.g., `0xc000021a` or `SRV-OUTLOOK-99`).
3.  **Reciprocal Rank Fusion (RRF)**: Merges scores from Dense and Sparse queries using the RRF algorithm to ensure both exact keyword hits and semantic context are elevated.
4.  **Graph-Augmented Path Finding**: Queries Neo4j to find linked entities: *"I retrieved a document on Cisco VPN configuration. What other servers rely on the Cisco Gateway?"*
5.  **Cross-Encoder Re-Ranking**: Passes the top 10 results through a lightweight local cross-encoder model to compute an absolute relevance score, pruning useless background noise to keep the LLM context extremely clean and high-fidelity.

---

## 5. Security Sandbox & Autonomous Self-Healing

One of the most ambitious features of Swish is **Self-Healing Automation** which securely executes actions with human-in-the-loop oversight.

### The Sandbox Workflow
```
[DevOps Agent] -> Proposes script "flush_dns.sh" 
               -> [CyberSec Agent] audits script 
               -> Approved (Risk: Low)
               -> [Deno WASM Subprocess Launcher] 
               -> Mounts temporary, isolated system sandbox
               -> Executes script
               -> Captures Standard Out & Standard Error
               -> Feeds back to [Orchestrator]
```

### Guardrails and Security Controls
*   **Command Isolation**: All commands proposed by the agent are executed within a restricted WebAssembly container (`wasmer` / `deno`) or a secure virtual machine that cannot access the main system hard drive unless explicitly mounted.
*   **Risk Categorization Matrix**:
    *   *Low Risk* (e.g., DNS flush, Wi-Fi toggles, log tailing): Runs automatically or on click in the frontend with a simple terminal overlay.
    *   *High Risk* (e.g., registry modifications, firmware updates, installing software): Generates a ServiceNow approval ticket dynamically, pausing agent execution until a senior administrator clicks "Approve" on their console.
*   **Sanitization Filters**: Input and output text blocks pass through regex-based string filters to catch leaked credentials, private user data (PII), or unauthorized shell commands (e.g. `rm -rf /`).

---

## 6. Continuous Cognitive Learning Loop

Every time an engineer resolves a highly complex ticket using Swish, the agent triggers a **Post-Incident Cognitive Sync**:

```mermaid
sequenceDiagram
    participant U as User / Operator
    participant O as Orchestrator Agent
    participant C as Cognitive Sync Agent
    participant DB as Postgres Vector Store
    
    U->>O: "VPN works now! Closing ticket INC-101."
    O->>C: Boot background job with complete chat audit logs
    Note over C: Analyze user chat history & successful action commands
    C->>C: Compile rich post-mortem markdown report (INC-101-PM.md)
    C->>C: Chunks and Vectorizes report (Local ONNX)
    C->>DB: Save chunks with 384-dim embeddings to knowledge_chunk
    Note over DB: Next user with a similar issue gets INC-101 solution instantly!
```

This creates a **self-evolving Knowledge Base** where the machine learns directly from human operational triumphs!
