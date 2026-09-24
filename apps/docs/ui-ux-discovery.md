# UI/UX Discovery & Product Design - Swish ITSM Agent

This document outlines the product design and user experience architecture for **Swish**, an intelligent, self-service IT Service Management (ITSM) assistant. The goal is to elevate Swish from a generic chatbot to a **cooperative diagnostic terminal** that engineers and workers *love* to use.

---

## 1. Core UX Personas & Adaptive Tone

When troubleshooting, users are often frustrated, blocked, or stressed. The interface must communicate **speed, clarity, and authority**, transitioning from "IT support ticket filler" to "co-pilot engineer."

To demonstrate the power of LLMs, we will implement a **Multi-Persona Login System** that changes the agent's behavior and UI controls based on the logged-in user:
*   **The Developer (`dev_user`)**: 
    *   *System tone*: Technical, command-line oriented, assumes knowledge of git, ssh, and system architecture.
    *   *Features enabled*: Interactive shell widgets, detailed raw logs inside the "Agent Thoughts" console.
*   **The Business User (`hr_user`)**: 
    *   *System tone*: Reassuring, visual, step-by-step instructions with interactive GUI checkboxes.
    *   *Features enabled*: Interactive checklists, automatic "Run Diagnostic" buttons.
*   **The System Administrator (`admin_user`)**:
    *   *System tone*: Diagnostic, high-level overview, security-oriented.
    *   *Features enabled*: Access to upload new Knowledge PDFs, import Incident CSVs, and inspect TypeORM query timelines.

---

## 2. Detailed Interface Components & Wireframe Structure

We will use a modern **split-screen ITSM command console** layout using Vue 3 and Vuetify.

```
+-----------------------------------------------------------------------------------------+
| [Swish logo]  ITSM Troubleshooting Console            | User: dev_user | [System Healthy] |
+-----------------------------------------------------------------------------------------+
|                                           |                                             |
|  LEFT PANEL: ACTIVE DIAGNOSTIC CHAT       |  RIGHT PANEL: KNOWLEDGE BASE & WORKSPACE    |
|                                           |                                             |
|  +-------------------------------------+  |  +---------------------------------------+  |
|  | [History Sidebar] (Collapsible)     |  |  | MY SYSTEM STATUS                      |  |
|  |  * INC-104: Outlook loop (Resolved) |  |  |  - Host: macOS 17.2 | IP: 10.0.12.4   |  |
|  |  * INC-101: Duo MFA Timeout (Active)|  |  |  - VPN Status: Disconnected           |  |
|  |                                     |  |  +---------------------------------------+  |
|  +-------------------------------------+  |                                             |
|  |                                     |  |  +---------------------------------------+  |
|  |  Swish: "Scanning system..."        |  |  | VECTOR SEARCH / KNOWLEDGE INDEX       |  |
|  |  [AGENT THOUGHTS ACCORDION]         |  |  |  [Upload PDF] [Seed Defaults]         |  |
|  |   - 🔍 pgvector Similarity Search..  |  |  |  - VPN_Config_SOP.pdf (98% loaded)    |  |
|  |   - 🎫 Searching tickets for VPN... |  |  |  - Outlook_MFA_Fix.pdf (89% loaded)   |  |
|  |                                     |  |  +---------------------------------------+  |
|  |  Swish: "Here is your resolution:   |  |                                             |
|  |  [ ] Click 'Approve' on Duo App.    |  |  +---------------------------------------+  |
|  |  [ ] Verify VPN terminal output."   |  |  | HISTORICAL INCIDENTS INDEX (CSV)      |  |
|  |                                     |  |  |  [Import CSV]                         |  |
|  |  User: [Type message...] [SEND]     |  |  |  - INC-102 (Closed) - Cisco VPN Fix   |  |
|  |  [Suggestions: "VPN issues", "Wifi"]|  |  |  - INC-105 (Closed) - Printer Error   |  |
|  +-------------------------------------+  |  +---------------------------------------+  |
+-----------------------------------------------------------------------------------------+
```

---

## 3. High-Value "Delight" Features to Showcase

To make this a highly interactive, enterprise-grade demo, we will implement several key features:

### A. Live Interactive Checklists (Structured LLM Outputs)
Instead of returning long walls of text, Claude will generate markdown lists containing interactive checkboxes.
*   **The UX**: As Claude lists instructions (e.g., *"1. [ ] Disconnect from Wi-Fi. 2. [ ] Open Terminal and run... 3. [ ] Reconnect."*), the frontend renders these as live clickable checkboxes.
*   **The Delight**: Checking an item logs progress, and a "Report Success to Agent" chip updates the LLM context, making the conversation feel fully cooperative.

### B. Interactive Mock Remediation Action Buttons
One of the most powerful agent patterns is **AI-directed action execution**. We will embed interactive buttons inside Claude's chat bubbles.
*   **Scenario**: User reports *"My internet connection is slow."*
*   **The UX**: Claude calls the simulated search tool, determines a DNS flush is needed, and outputs: *"I've found that flushing your local DNS cache resolves 80% of these issues. Would you like me to attempt this now?"* followed by a custom **[Run Mock DNS Flush]** button.
*   **The Delight**: Clicking the button spawns a progress bar and terminal log overlay:
    ```
    $ dscacheutil -flushcache; sudo killall -HUP mDNSResponder
    [INFO] DNS cache flushed successfully.
    [INFO] Testing ping to 8.8.8.8... Reply in 11ms.
    ```
    The button transitions to a green "Success" checkmark, and sends an automated system message back to Claude: `[Action executed: DNS Flush succeeded]`, prompting Claude to respond with: *"Excellent! I see your DNS is flushed. Is your internet feeling snappier now?"*

### C. Collapsible "Agent Thoughts" Progress Scanners
When a user asks a question, we display what the Agent is doing **in real-time** using animated loaders:
*   🔄 **Thinking...**
*   🔍 **Scanning Local Vector Database (pgvector similarity search)**: Finding chunks in corporate manuals...
    *   *Result*: Found 2 matching fragments in `Cisco_VPN_Security_Manual.pdf` (Confidence: 94.2%)
*   🎫 **Querying Historical Incidents (TypeORM)**: Searching historical tickets matching "VPN"...
    *   *Result*: Found Closed Ticket `INC-101` (Topic: VPN MFA Timeout)
*   🌐 **Querying Web Search (Heuristic Simulation)**: Grabbing general guides on Cisco Secure Client...
    *   *Result*: Found 1 public recovery guide on Cisco forums.
*   🧠 **Formulating Solution...**

### D. System Health Widget (Dynamic Context Insertion)
The frontend will feature a "System Health" mockup card.
*   It displays a simulated system state (IP Address, VPN status, DNS server, CPU load).
*   Users can click "Simulate VPN Error" or "Simulate Printer Offline".
*   This changes the local state. When the user types a chat message, the frontend secretly appends the system health state to the prompt payload (e.g., `[System State: OS=macOS, VPN_Connected=false, Error_Code=VPN_403]`).
*   Claude reads this background context and immediately addresses it: *"I see your macOS Cisco VPN client is currently reporting error 403. Let's fix that."* This creates a highly immersive "device-aware" troubleshooting experience.

---

## 4. UI/UX Refinement Checklist

- [ ] **1. Clean Dashboard Theme**: Establish a professional, dark/light toggle terminal aesthetic using deep teal (`#0f766e`), slate grey (`#475569`), and rich charcoal backgrounds for code blocks.
- [ ] **2. Quick Action Suggestion Chips**: Place 3-4 interactive chip buttons right above the input bar (e.g., *"VPN MFA Timed Out"*, *"Outlook Password Loop"*, *"Install Network Printer"*). Clicking a chip instantly populates the text field and submits it.
- [ ] **3. Collapsible Sidebar Drawer**: Keep a clean list of "Previous Troubleshooting Sessions" (e.g., `INC-101`, `INC-102`) that users can click to switch contexts or clear history to start fresh.
- [ ] **4. File Upload Previews**: Design drag-and-drop file regions for PDFs (Knowledge Base) and CSVs (Tickets) with green progress loaders and parsed item count banners (e.g., *"Successfully vectorized and uploaded 24 text chunks"*).
- [ ] **5. Mock Login Interface**: A beautiful overlay on first load allowing users to log in with different roles, triggering personalized system instruction headers.
