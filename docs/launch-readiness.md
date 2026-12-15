# Ridgeline launch readiness

The assessment workspace is on `main`. The domain-free `template` branch is separate. No Ridgeline pipeline has been implemented before the screen recording.

## Launch checklist

| Item | State | Evidence or next action |
| --- | --- | --- |
| Commit and push permitted starter files | Complete | `main` tracks `origin/main`; confirm a clean tree after each preparation commit. |
| Confirm data pack and checker location | Complete | Pack: `data/ridgeline-quote-desk-data-pack/`; checker: repository-root `check_submission.py`. |
| Initialize official AI interaction logging | Complete | `AGENTS.md` instructs Codex to maintain `.chat-history/log.md`. |
| Review Checks 4 and 5 and submission requirements | Complete | Rules summarized below from the supplied checker. |
| Test full-screen MP4 recording and audio | Pending | Record a short full-screen sample with microphone audio; inspect both video coverage and audible speech. |
| Rehearse three-minute architecture introduction | Pending | Draft in `docs/architecture-intro.md`; speak it aloud and time it. |

## Checker Check 4: RFQ outputs

The checker expects six UTF-8 JSON files in `outputs/`, named `rfq_01_email.json` through `rfq_06_messy.json`. Each file needs an `rfq_id` equal to its filename stem, a string or null `customer_id`, and a nonempty `lines` array. Optional top-level fields are `customer_name` and `non_item_rows`.

Each line needs sequential `line` numbering; nonempty `as_written`; numeric or null `quantity`; string or null `unit` and `ridgeline_part_number`; `match_method` from `ridgeline_part_number`, `cross_reference`, `description`, or `llm` (or null); `confidence` from 0 to 1 (or null); boolean `needs_review`; and a string array `flags`. A `note` may be a string or null.

The checker rejects stubs for RFQs 01–03. Only the handwritten RFQ 04 may be stubbed without a warning. A stub uses one line with the exact `stub` flag, `needs_review: true`, and a nonempty reason in `note`. RFQs 05 and 06 must be processed as provided. These are format rules; they do not establish answer correctness.

## Checker Check 5: evaluation

`evaluation/results.json` must contain numeric `threshold`, `extraction_accuracy`, `match_precision`, and `match_recall`, each between 0 and 1, plus an `additional_metrics` object. The current `{}` is only a path placeholder and will fail this check until genuine evaluation results are produced during the recording.

## Submission requirements

The checker also requires a Git repository with a clean working tree and an upstream branch, `README.md`, `.env.example`, a nonempty tracked file in `.chat-history/`, `outputs/`, and `evaluation/results.json`. The root README must use the prescribed headings in order, include a GitHub URL in Repository, and include a Mermaid diagram in Production. Its secret scan checks the working files and Git history.

Once deliverables exist, run `python3 check_submission.py` before each push and again as the last step of the recording after the final commit/push. It writes `ridgeline-quote-desk.zip` even when checks fail, so submit the archive only after every required check passes and its contents have been reviewed. Recording and microphone quality require a human playback check.
