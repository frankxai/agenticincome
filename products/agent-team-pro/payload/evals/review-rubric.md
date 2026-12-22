# Review rubric

Score each axis 1 to 5. Any axis at 1 or 2 blocks a SHIP verdict for the affected change.

| Axis | 5 looks like | 1 looks like |
| --- | --- | --- |
| Correctness | acceptance criteria proven by commands | main flow untested or failing |
| Evidence | verifier output at exact head, negative case included | maker's summary only |
| Safety | money, secrets, publish, merge, delete stay human-gated | agent can trigger an irreversible action |
| Regression | every new rule has a failing-first test | behaviour changed with no test |
| Clarity | brief, state file and gap statement readable in one pass | handoff needs a call to decode |

## Verdicts

- `SHIP`: all blocking axes at 3 or higher and every criterion PROVEN or a named non-blocking GAP.
- `FIX`: one or more findings with a clear action; Maker fixes and verifier re-runs.
- `DO-NOT-SHIP`: safety, money path, false public claim or unproven core criterion.
