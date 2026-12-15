# Project agent instructions

This repository is an assessment workspace. All Ridgeline pipeline implementation must take place during the continuous screen recording. Preparation work may document the existing starter, inspect the supplied pack, and verify the environment.

At the start of each session, read `.chat-history/log.md` for prior context. Before finishing each response to a user prompt, append one entry to that file in this format:

---
- timestamp: "<ISO 8601 timestamp>"
- user_prompt: "<original user prompt>"
- assistant_response_summary: "<concise, specific summary of the response and key decisions>"
- files_affected: "<comma-separated paths explicitly created or modified in this response, or none>"

Create the directory and file if necessary. Preserve previous entries. Escape quotes and line breaks in fields so each value remains on one line. Replace API keys, tokens, passwords, and `.env` values with `***` in every field, including `user_prompt`. Do not log secret values or claim a file changed unless it did. Do this automatically without asking for confirmation.
