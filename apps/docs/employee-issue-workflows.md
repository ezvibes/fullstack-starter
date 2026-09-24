# Swish ITSM - Employee Issue Workflows & Diagnostic Case Studies

This document details the step-by-step troubleshooting workflows when an employee encounters an internal issue and turns to **Swish**. 

To demonstrate how the platform operates under real-world pressure, we outline three concrete, production-grade technical case studies:
1.  **Access & Permissioning**: Restoring credentials and MFA handshakes securely.
2.  **Infrastructure & Performance**: Diagnosing database latency and slow queries.
3.  **AI Operations**: Catching and resolving hallucinations and data drift in downstream AI models.

---

## 1. Core Employee-to-Agent Workflow Topology

When an employee initiates a session, Swish triggers a highly secure, automated diagnostic chain:

```
[Employee: Submits Query] 
       |
       v (Web Console)
[Extract Environmental Context] -> OS, local network status, session ID, user permissions
       |
       v (NestJS API Gateway)
[Point Guard: Triage & Plan]   -> Classify issue, assess risk, assign specialist agents
       |
       v (Multi-Turn Tool Loop)
[Hybrid RAG & DB Queries]      -> Dense Vector check + Sparse Keyword search + Ticket audit
       |
       v (Auditing & Refereing)
[Compliance Guardrails]        -> Verify suggested scripts are safe, strip PII, check permissions
       |
       v (User Consent)
[Slam Dunk: Resolution]        -> Stream answer with live checklists and executable sandboxed buttons
       |
       v (Continuous Learning)
[Cognitive Review Sync]        -> Auto-generate post-mortem SOP, vectorize into KB
```

---

## 2. Case Study 1: Duo MFA Timeout (Permissioning & Access)

### The Symptom
A senior software engineer logs in on their macOS workstation and attempts to connect to the corporate Cisco Secure Client VPN. Every handshake fails with a `403 Access Denied` error, but their password is correct, and they aren't receiving a Duo push notification on their phone.

### Diagnostic Play-by-Play (Swish Execution)
1.  **Context Extraction**: The Swish web console automatically appends the engineer's system state: `[OS: macOS Sonoma 14.4, VPN_State: Disconnected, Client_Version: Cisco AnyConnect 4.10, User_Role: Senior_Dev]`.
2.  **Point Guard Triage**: The Triage Agent identifies the category as `Access & Authentication` (Low-to-Medium Risk) and routes the task to the **CyberSec Specialist Agent**.
3.  **Tool Execution (`search_historical_incidents`)**: The CyberSec Agent queries the ticket history using the symptom `Cisco VPN 403 Duo MFA macOS`:
    *   *Result*: Finds Closed Ticket **INC-101** with the resolution: *"Corporate root certificate expired. Users must clear local keychain items for 'Duo Security' and force AnyConnect to pull down the newly pushed server certificate."*
4.  **Tool Execution (`search_knowledge_base`)**: The agent runs a similarity query to find the exact manual commands to safely clear the keychain entry:
    *   *Result*: Retrieves a chunk from `SOP_Security_Keychain_v2.pdf` containing: `security delete-generic-password -l "Duo Security"`.
5.  **Compliance Audit**: The CyberSec Agent evaluates the command. Since the script uses the standard macOS binary (`security`) to modify only the current user's *local non-system* keychain for a specific service label, it passes security auditing as **Low Risk**.

### Resolution (The Shot)
Swish streams a highly technical response to the developer, utilizing our basketball theme for tasteful feedback:
> 🏀 **Free Throw!** I've scanned corporate incidents and located a matching play (**INC-101**). A corrupted local AnyConnect credential cache is blocking your Duo push handshakes.
> 
> **Step-by-step resolution:**
> 1. [ ] Fully exit your Cisco AnyConnect client.
> 2. [ ] Click the button below to safely purge the local Duo cache key from your macOS keychain.
> 3. [ ] Re-open Cisco AnyConnect and log in.
>
> [🏀 SLAM DUNK: PURGE KEYCHAIN CACHE]

*When clicked, the button launches an overlay that securely invokes the child-process script. The keychain entry is purged, and the engineer immediately receives their Duo push, resolving the blocker in seconds.*

---

## 3. Case Study 2: Stale Statistics & Query Bottleneck (Slow DB Performance)

### The Symptom
A product analyst complains that their database queries against the reporting warehouse `analytical_orders_v2` are timing out or taking over 45 seconds, crippling their ability to compile weekly business metrics.

### Diagnostic Play-by-Play (Swish Execution)
1.  **Context Extraction**: The analyst's session context shows: `[Permissions: Analyst_Read_Only, Target_Database: PostgreSQL Analytical, Current_Query: SELECT COUNT(*) FROM analytical_orders_v2 WHERE order_date > '2026-01-01' GROUP BY category_id]`.
2.  **Point Guard Triage**: Classified as `Database Performance / Infrastructure` (Medium Risk). The router delegates the query to the **Database Engineer Specialist Agent**.
3.  **Tool Execution (`search_knowledge_base`)**: The agent queries the corporate KB using vector similarity:
    *   *Result*: Finds a manual entry in `Postgres_Analytical_Admin.pdf` stating: *"Large inserts on `analytical_orders_v2` degrade query plan accuracy. If queries exceed 15 seconds, the planner is likely selecting a sequential scan because statistics are stale. Run ANALYZE to refresh."*
4.  **Tool Execution (`search_historical_incidents`)**: The agent queries tickets for `analytical_orders_v2 timeout`:
    *   *Result*: Returns Closed Ticket **INC-402** where a DBA executed `ANALYZE analytical_orders_v2;` to restore sub-second index scans.
5.  **Compliance Audit (The Referee)**: The agent proposes executing `ANALYZE analytical_orders_v2`. The Security Auditor checks permissions:
    *   *The Verdict*: Running `ANALYZE` does not modify database data or schemas, but it does consume disk I/O. Since the user is a read-only analyst, they do not have direct permission to run write operations against production DBs. 
    *   *The Play*: Rather than throwing an error, Swish automatically generates an **Ad-hoc Execution Request** and pings the DB admin group for authorization.

### Resolution (The Shot)
Swish streams the diagnostic findings and coordinates the approval:
> 🏀 **Alley-Oop Assist!** I've diagnosed the performance play on `analytical_orders_v2`. The PostgreSQL query planner is running a full sequential table scan because database distribution statistics are stale.
> 
> **The Fix**: Refresh database stats by running:
> ```sql
> ANALYZE analytical_orders_v2;
> ```
> ⚠️ **Compliance Notice**: Since you are on a read-only analyst profile, I cannot run this directly for you. However, I have drafted an automated approval ticket and pinged the DBA Team. 
> 
> **Status**: [⏳ Waiting for DBA Team Approval...]

*Within 2 minutes, a DBA clicks "Approve" in their workspace. The background service triggers the analyze task, statistics are refreshed, and the analyst's queries immediately fall back to sub-second index scans.*

---

## 4. Case Study 3: LLM Drift & Out-of-Context Guidance (AI Hallucinations)

### The Symptom
A customer success agent is using an internal AI Customer Assistant model to generate client email drafts. The assistant has started hallucinating, telling clients that the enterprise platform supports a feature called *"SmartSync Auto-Archiving"* which does not exist, causing massive confusion and customer complaints.

### Diagnostic Play-by-Play (Swish Execution)
1.  **Context Extraction**: System logs are attached: `[Model: LLama-3-70B-CS, Prompt_Template: CS_Draft_v4, Temperature: 0.7, Vector_DB: Pinecone_CS_Index]`.
2.  **Point Guard Triage**: Classified as `Artificial Intelligence / Model Drift` (High Risk). Routed to the **AI Operations Specialist Agent**.
3.  **Tool Execution (`search_knowledge_base`)**: The AI Ops agent queries internal docs for `Pinecone_CS_Index drift hallucination`:
    *   *Result*: Retrieves a PDF snippet from `CS_AI_Ops_Handbook_2026.pdf`: *"When the Pinecone CS namespace is updated, cold documents from 2024 (which reference deprecated or speculative features like 'SmartSync') can bubble to the top if the namespace filtering query is omitted. Ensure `namespace: 'production_v2'` is specified in the retriever parameters."*
4.  **Tool Execution (`search_web`)**: The agent runs a simulated web query: `Llama 3 temperature hallucination prompt injection`:
    *   *Result*: Finds technical bulletins recommending lowering the temperature from `0.7` to `0.2` for structured client drafting to enforce strict grounding.
5.  **Remediation Mapping**: The agent maps two solutions:
    *   *Immediate Fix*: Lower model temperature.
    *   *System Fix*: Apply the missing namespace filter to the RAG database config.

### Resolution (The Shot)
Swish streams a highly structured diagnostic playbook:
> 🏀 **Deep Three-Pointer!** I've audited the prompt configurations and similarity scores for the CS Assistant. The model is hallucinating "SmartSync" because of **Retrieval Context Pollution** combined with a high temperature.
> 
> **System Diagnostic:**
> *   **The Problem**: The Pinecone vector query is scanning the legacy namespace, picking up old speculative product drafts from 2024. Llama 3's temperature is set to `0.7`, allowing it to confidently weave these outdated facts into customer emails.
> 
> **Step-by-step resolution:**
> 1. [ ] **Fix Temperature**: Click below to automatically update the CS model configuration parameters, lowering `temperature` from `0.7` to `0.2`.
> 2. [ ] **Update RAG Filters**: Apply the namespace filter in your code's pinecone query:
>    ```typescript
>    // Before: No namespace
>    const response = await index.query({ vector, topK: 3 });
>    
>    // After: Production namespace restricted
>    const response = await index.query({ 
>      vector, 
>      topK: 3, 
>      filter: { namespace: { "$eq": "production_v2" } } 
>    });
>    ```
> 
> [🏀 SLAM DUNK: LOWER TEMPERATURE TO 0.2]

---

## 5. Continuous Learning & Feedback (Closing the Loop)

After the Customer Success Team resolves **Case 3** using Swish, the **Cognitive Sync Engine** automatically triggers:
1.  **Extraction**: The sync background worker captures the conversation history, the code snippet fix, and the resolution parameters.
2.  **SOP Synthesis**: Claude writes a concise, professional markdown document: `SOP_AI_Hallucination_Pinecone_Namespace.md` summarizing the issue and its permanent code fix.
3.  **Local Embedding Generation**: `@xenova/transformers` generates a local 384-dimensional dense vector of the new SOP in **~12 milliseconds**.
4.  **Database Storage**: The vectorized SOP chunks are saved to PostgreSQL `knowledge_chunk`.
5.  **The Result**: The next engineer who types *"CS model hallucinating features"* does not need to search standard PDF manuals—Swish immediately retrieves our newly-learned SOP chunk, delivering a sub-second, highly contextual solution.
