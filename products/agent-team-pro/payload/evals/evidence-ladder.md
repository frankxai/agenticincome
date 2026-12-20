# Evidence ladder

Use the highest rung available before saying something works.

| Rung | Evidence | Counts as proof of done? |
| --- | --- | --- |
| 0 | Agent assertion | No |
| 1 | Reading the diff or code | No |
| 2 | Static check, lint or typecheck | Partial |
| 3 | Reproducing command or failing-first test | Partial |
| 4 | Passing test suite or CI at the exact head | Yes, for covered behaviour |
| 5 | Independent verifier run plus user-flow measurement | Yes, strongest |

## Rules

- The maker is never the checker for the final verdict.
- Name the rung and the exact head when claiming done.
- For every untested part, write `Gap:` with the missing check and why it was not run.
- Failing required checks from unrelated infrastructure are blockers to report, not gates to skip.
