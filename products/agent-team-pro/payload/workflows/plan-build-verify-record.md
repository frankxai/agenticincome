# Plan - Build - Verify - Record

Every slice moves through four gates. Do not enter the next gate until the current one has its stated evidence.

## 1. Plan

- Write `.loop/<slug>.md`: goal, non-goals, acceptance criteria, test command and one `next:` line.
- Exit: a stranger can read the criteria and state how to check each one.

## 2. Build

- Maker edits on a branch, runs the stated commands and lists files changed.
- Exit: build and tests run; known gaps are listed.

## 3. Verify

- Reviewer checks the brief and regression coverage.
- Verifier runs independent acceptance at the exact head and fills the evidence table.
- Exit: every criterion is `PROVEN` or has a named `GAP`; no required gate is red.

## 4. Record

- Update `.loop/<slug>.md` with the verdict, evidence row and the next `next:` line.
- Human gates: money, credentials, publishing, merging, deletion and product decisions are never automated. Ask the human for the exact action.

## Stop conditions

- Two failed attempts on the same error without new evidence: stop, record the evidence and ask for direction.
- Required check red for a reason unrelated to the slice: report it as an external blocker instead of bypassing it.
