# Daily shipping loop

One slice per day. The loop is finished when the record is updated, not when the code is written.

1. Open `.loop/<slug>.md`; read `next:`.
2. Orchestrator confirms the slice and acceptance criteria.
3. Maker implements, runs the test command and lists evidence.
4. Reviewer checks the brief; Maker answers findings or fixes them.
5. Verifier runs acceptance on the exact head and writes the evidence table.
6. Record the verdict, remaining gap and tomorrow's `next:` line.
7. Stop for human approval before any money, credential, publishing, merge or deletion step.

## Weekly review

- Count slices with a Verifier verdict, not commits.
- Keep one improvement: a missing test, a repeated mistake or a slow gate.
