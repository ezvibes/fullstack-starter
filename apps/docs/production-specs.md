# Swish ITSM - Production Specifications & API Blueprint

This document details the concrete production specifications, TypeORM database schemas (including vector definitions), API payloads, and LangGraph-equivalent tool-use logic for the **Swish Autonomous ITSM** platform.

---

## 1. Relational & Vector Schema Design (PostgreSQL + pgvector)

We will configure TypeORM to model our tables. Below are the physical NestJS/TypeORM entity specifications.

### A. Ticket Entity (`TicketEntity`)
Stores raw imported CSV incidents, user-submitted tickets, and automatically generated post-incident reports.

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';

@Entity('ticket')
export class TicketEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  ticketId!: string; // e.g. "INC-10023"

  @Column()
  title!: string;

  @Column('text')
  description!: string;

  @Column({ type: 'varchar', default: 'Open' })
  status!: TicketStatus;

  @Column({ type: 'varchar', default: 'Medium' })
  priority!: TicketPriority;

  @Column()
  category!: string; // e.g., "Network", "Hardware", "Access"

  @Column('text', { nullable: true })
  resolution!: string;

  @Column({ nullable: true })
  assignedTo!: string; // User ID

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

### B. Knowledge Document Metadata Entity (`KnowledgeDocumentEntity`)
Stores references to parent uploaded PDFs, user handbooks, and crawled online guides.

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { KnowledgeChunkEntity } from './knowledge-chunk.entity';

@Entity('knowledge_document')
export class KnowledgeDocumentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string; // File name (e.g., "VPN_Troubleshooting_Guide.pdf")

  @Column()
  fileSize!: number; // Bytes

  @Column()
  mimeType!: string;

  @OneToMany(() => KnowledgeChunkEntity, (chunk) => chunk.document)
  chunks!: KnowledgeChunkEntity[];

  @CreateDateColumn()
  createdAt!: Date;
}
```

### C. Knowledge Chunk Vector Entity (`KnowledgeChunkEntity`)
Stores vectorized text blocks with 384-dimensional dense embeddings for high-speed similarity checks.

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { KnowledgeDocumentEntity } from './knowledge-document.entity';

@Entity('knowledge_chunk')
export class KnowledgeChunkEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  documentId!: string;

  @ManyToOne(() => KnowledgeDocumentEntity, (doc) => doc.chunks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'documentId' })
  document!: KnowledgeDocumentEntity;

  @Column('text')
  text!: string; // The raw ~500 character text paragraph chunk

  // pgvector type is mapped via raw SQL. In TypeORM, we define it as 'vector' 
  // and use a custom query runner inside our services to insert and search.
  @Column({ type: 'custom', name: 'embedding', select: false, nullable: false })
  embedding!: string; // Mapped as a custom column string representing vector array '[0.12, -0.4, ...]'

  @CreateDateColumn()
  createdAt!: Date;
}
```

---

## 2. API Contract Specifications (REST / WebSockets)

All endpoints conform to version `v1` prefix and return standard structured JSON envelopes.

### A. System & Agent Status Check
*   **Endpoint**: `GET /api/v1/swish/status`
*   **Response Payload (`SwishStatusDto`)**:
    ```json
    {
      "apiConnected": true,
      "database": {
        "connected": true,
        "pgvectorActive": true,
        "ticketCount": 1420,
        "kbDocumentCount": 42,
        "kbChunkCount": 846
      },
      "claudeAgent": {
        "status": "Ready",
        "model": "claude-3-5-sonnet-20241022",
        "keyConfigured": true
      },
      "systemHealthSimulated": {
        "os": "macOS 17.2",
        "vpnConnected": false,
        "localIP": "192.168.1.124"
      }
    }
    ```

### B. Agentic Chat Endpoint
*   **Endpoint**: `POST /api/v1/swish/chat`
*   **Request Payload**:
    ```json
    {
      "message": "My Cisco VPN gets a 403 authorization error during handshake.",
      "role": "dev_user",
      "history": [
        { "role": "user", "text": "Hi, I have network issues." },
        { "role": "assistant", "text": "I can help with that! What network issue are you experiencing?" }
      ],
      "systemState": {
        "os": "macOS 17.2",
        "vpnConnected": false,
        "localIP": "192.168.1.124"
      }
    }
    ```
*   **Response Payload (`ChatResponseDto`)**:
    ```json
    {
      "solution": "### Diagnostic Solution: Duo MFA Handshake Failure\n\nBased on historical tickets (**INC-101**) and our security logs, your Cisco VPN client is failing authentication because the Duo MFA endpoint is registering an outdated certificate on your system.\n\nPlease complete the following steps:\n1. [ ] Terminate your Cisco Client.\n2. [ ] Click the **Flush Duo Tokens** action button on the right console or execute `$ security delete-generic-password -l \"Duo Security\"`.\n3. [ ] Reopen Cisco and try logging in.",
      "role": "dev_user",
      "history": [
        { "role": "user", "text": "Hi, I have network issues." },
        { "role": "assistant", "text": "I can help with that!..." },
        { "role": "user", "text": "My Cisco VPN gets a 403 authorization error during handshake." },
        { "role": "assistant", "text": "Based on historical tickets..." }
      ],
      "agentThoughts": [
        {
          "step": 1,
          "action": "search_knowledge_base",
          "query": "Cisco VPN handshake failure 403 macOS",
          "result": "Found 2 matching vector segments in 'VPN_Troubleshooting_Guide.pdf' (Similarity: 91.4%)"
        },
        {
          "step": 2,
          "action": "search_historical_incidents",
          "query": "Cisco VPN 403 Duo MFA",
          "result": "Found 1 matching closed ticket 'INC-101' with resolution 'Deleted cached Duo generic keys'"
        }
      ],
      "suggestedAction": {
        "label": "Flush Duo Cache Keys",
        "actionType": "flush_duo_cache",
        "shellCommand": "security delete-generic-password -l \"Duo Security\""
      }
    }
    ```

---

## 3. Tool Specifications & Engine System Prompt

### Claude System Prompt (The Orchestrator Core)
```text
You are Swish, an elite, autonomous IT Service Management (ITSM) diagnostic agent. 
Your goal is to troubleshoot worker technical problems with extreme speed and accuracy, getting them back to work quickly.

You are equipped with 3 advanced tools: 
- `search_knowledge_base` (Vector Semantic Search)
- `search_historical_incidents` (Historical Ticket Database Index)
- `search_web` (Simulated Global Web Troubleshooter)

Operational Guidelines:
1. Always analyze the user's local 'systemState' parameters (OS, VPN status, localIP) to customize your solution.
2. If the problem is specialized or internal, use `search_knowledge_base` or `search_historical_incidents` first.
3. If no internal solutions exist, invoke `search_web` to retrieve global technical guidelines.
4. Format your output using elegant Markdown. Present step-by-step procedures as clickable markdown checklists: `1. [ ] Disconnect. 2. [ ] Flush.`
5. If a terminal/command execution is required, return a `suggestedAction` block with the command and a descriptive title, enabling the UI to render executable actions.
6. Adopt an active, helpful, and technically precise tone depending on the logged-in 'role' parameter.
```

### Tool Mappings (JSON Definitions)

#### A. `search_knowledge_base`
```json
{
  "name": "search_knowledge_base",
  "description": "Searches the internal corporate technical documentation (PDF chunks) using vector similarity (pgvector). Ideal for internal SOPs, network credentials, and hardware setup guides.",
  "input_schema": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "The search string to vectorize and query against internal documentation."
      }
    },
    "required": ["query"]
  }
}
```

#### B. `search_historical_incidents`
```json
{
  "name": "search_historical_incidents",
  "description": "Queries the historical ticket database (imported via CSV) for closed incident reports matching technical symptoms. Best for checking previous solutions to common problems.",
  "input_schema": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "The symptom, error code, or system name to query (e.g., 'Duo MFA timeout', 'INC-101', 'printer offline')."
      }
    },
    "required": ["query"]
  }
}
```

#### C. `search_web`
```json
{
  "name": "search_web",
  "description": "Performs a global search query against web forums, technical boards, and corporate wikis. Best for public software error codes, OS patch bugs, or cloud system outages.",
  "input_schema": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "General search query (e.g., 'Windows 11 update error 0xc000021a')."
      }
    },
    "required": ["query"]
  }
}
```
