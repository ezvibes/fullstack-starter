# Swish ITSM - The Basketball Troubleshooting Playbook

This document outlines the **Basketball-Themed Concept Overlay** for **Swish ITSM**. By leaning into the name "Swish", we transform standard IT helpdesk jargon into a high-energy, engaging basketball metaphor. The UI, agent orchestration, and problem-solving mechanics are styled as plays on the court, making self-service troubleshooting a fun, gamified experience for workers.

---

## 1. Core Jargon Translation: From IT Desk to The Court

To bring the theme to life, we translate enterprise IT concepts into basketball plays:

| Standard IT Jargon | Swish Playbook Term | Description |
| :--- | :--- | :--- |
| **Simple Fix / Standard KB Hit** | 🏀 **The Layup** | An easy, direct fix found immediately in the local database (e.g., standard Wi-Fi password or mapping a printer). Zero-friction resolution. |
| **Standard Incident Resolution** | 🏀 **The Free Throw** | A steady, uncontested shot. Solved by searching the historical incident database (`ticket` table). A classic, repeatable resolution path. |
| **Complex Web Search / Swarm RAG**| 🏀 **The Three-Pointer** | A long-range, high-difficulty shot. Triggered when local documentation fails, forcing the agent to execute global web searches or multi-agent reasoning to secure the fix. |
| **Multi-Agent Task Delegation** | 🏀 **The Alley-Oop** | One agent passes the assist to another. For example, the **Network Specialist** diagnoses a port block and "lobs" the system context to the **DevOps Specialist** to execute the firewall script. |
| **Autonomous Remediation Script**| 🏀 **The Slam Dunk** | A high-impact, definitive action. Clicking the "Flush DNS" or "Reboot Service" button slams the issue home with 100% resolution confidence. |
| **Agent Router / Triage Engine** | 🏀 **The Point Guard** | The coordinator of the court. Runs the play, triages the user's initial message, and calls the appropriate specialist "offensive sets". |
| **CyberSec Auditor / Safeguards** | 🏀 **The Referee** | Audits commands for violations. Blows the whistle (throws a security exception) if an agent proposes a command that violates firewall or access rules. |
| **System Outage / Error Code** | ⚠️ **Turnover / Double Dribble** | A system fault or network block. Halts standard play and requires a "Full-Court Press" or "Timeout" (admin escalation). |

---

## 2. Gamified UI/UX Elements (The Arena Console)

We can translate these themes into modern, delightful Vuetify visual widgets:

```
+-----------------------------------------------------------------------------------------+
| 🏀 Swish ITSM: The Diagnostic Arena                   | User: dev_mvp  | [Full-Court Green] |
+-----------------------------------------------------------------------------------------+
|                                           |                                             |
|  LEFT COURT: DYNAMIC CHAT BOX             |  RIGHT COURT: STATS, GAME-STATE & ROSTER   |
|                                           |                                             |
|  +-------------------------------------+  |  +---------------------------------------+  |
|  | Swish (Point Guard):                |  |  | MY SNEAKER TELEMETRY (System Status)  |  |
|  |  "Scanning system telemetry..."     |  |  |  - Host OS: macOS Sonoma              |  |
|  |                                     |  |  - Connection: Off-Court (Disconnected)|  |
|  |  [AGENT SHOT CLOCK ACTIVE: 24s]     |  |  +---------------------------------------+  |
|  |   🔍 Scanning pgvector RAG...       |  |                                             |
|  |   🎫 Checking incident tickets...   |  |  +---------------------------------------+  |
|  |                                     |  |  | SHOT SELECTION (Knowledge Base)       |  |
|  | Swish: "ALLEY-OOP ASSIST! I found   |  |  |  [Upload PDF Playbook] [Seed Defaults] |  |
|  | the VPN resolution in Ticket #101.  |  |  |  - 3 Layups Loaded (Simple FAQs)      |  |
|  | Click below to Slam Dunk the fix!"  |  |  |  - 2 Three-Pointers Cached (Web SOPs) |  |
|  |                                     |  |  +---------------------------------------+  |
|  | +---------------------------------+ |  |                                             |
|  | | [🏀 SLAM DUNK: FLUSH DNS]       | |  |  +---------------------------------------+  |
|  | +---------------------------------+ |  |  | ARENA ROSTER (Active Swarm Agents)    |  |
|  |                                     |  |  |  - Point Guard (Triage)    [ON COURT] |  |
|  | User: [Type play...]                |  |  |  - Network Center (NetOps) [BENCHED]  |  |
|  | [Suggestion Chips: "Quick Layup"]   |  |  |  - DevOps Forward (Scripts) [ON COURT] |  |
|  +-------------------------------------+  |  +---------------------------------------+  |
+-----------------------------------------------------------------------------------------+
```

### A. The "Shot Clock" Diagnostic Loader
Instead of a generic loading spinner, the chat window displays a **Shot Clock** countdown (starting at 24 seconds). 
* As the agent runs the background tool-calling loop (vector similarity search, SQL incident queries), the Shot Clock ticks down.
* When the solution is returned, a satisfying buzzer animation appears and the clock stops, displaying: *"Swish! Answer delivered in 4.2 seconds with 19.8 seconds remaining on the clock!"*

### B. "The Box Score" session Tracker
Instead of a boring list of "Closed Tickets", the user's sidebar displays **The Box Score**:
* **Wins**: 12 (Successfully resolved IT issues).
* **Assists**: 5 (Issues where the agent proposed the fix, and the user completed it).
* **Steals**: 3 (CyberSec referee blocking unauthorized attempts).
* **Game History**: Chronological list of past chats, styled as "Game 1 vs VPN Connection Error", "Game 2 vs Offline Printer Network".

### C. Live Shot-Type Log (Visual Agent Thoughts)
As Claude executes tools, the "Agent Thoughts" accordion renders the step-by-step reasoning styled as a play-by-play commentary:
*   🏃‍♂️ *0.2s* - **Point Guard** runs up the court, triaging user query...
*   ☄️ *1.1s* - **Passing to Vector RAG** for a **Layup** attempt... *Block!* No local documents match.
*   ☄️ *2.3s* - **Passing to Incident DB**... *Steal!* Found closed ticket `INC-101` (Duo MFA Timeout).
*   ⛹️‍♂️ *3.5s* - **DevOps Forward** gathers the ball and sets up the **Alley-Oop**...
*   🏀 *4.0s* - Solution formatted! Preparing the **Slam Dunk** action widget.

---

## 3. Playbook Seeding & System Scenarios

To make the demonstration highlight these sports metaphors, our database seeder will categorize entries into the following plays:

### 1. "The Layup" Setup (Direct FAQ matching)
*   **Topic**: Office Wi-Fi Password.
*   **Vector Search Response**: *"This is a classic Layup! The corporate Wi-Fi credential is `SwishNetwork2026!`. You are cleared to drive to the hoop!"*

### 2. "The Free Throw" Setup (Repeatable DB Ticket matching)
*   **Symptom**: "Outlook password prompt looping."
*   **Incident DB Match**: Found Historical Ticket `INC-402` (Outlook Credential Loop).
*   **Resolution Output**: *"Outlook is forcing a foul. Line up for your Free Throw: Go to Credential Manager, delete the loop entry, and restart."*

### 3. "The Three-Pointer" Setup (Complex multi-agent Web Retrieval)
*   **Symptom**: "Windows 11 Blue Screen 0xc000021a after monthly patch."
*   **Web Search Retrieval**: Synthesizes custom patch registry removal script.
*   **Resolution Output**: *"This is a deep Three-Pointer! We've scanned Cisco technical forums and verified the Windows monthly KB update conflicts with local security drivers. Run the rollback script in safe mode to sink the shot!"*
