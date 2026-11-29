# Golden session on Grok 4.7 (29 Nov 2026)

**Verdict: recorded, not a Phase 2 re-pass.** Phase 2 already passed on Sonnet (ADR 0027). This run measures the current tree on Grok, under the launch plan that keeps Grok on the menu with Sonnet as the default.

29 Nov 2026. Config `uk-life`, fixture `uk-life-01` (125 player lines) and its 16 recall probes. Strong and cheap both `grok-4.7`. Cap `$5`. Metered spend `$2.08`.

Harness file: [`replay-uk-life-01-xai.json`](./replay-uk-life-01-xai.json).

The Anthropic key in this environment returned HTTP 401 (`invalid x-api-key`), so the matching Sonnet re-run on the current tree was not possible. The xAI key was the Cursor secret named `Xapi`.

## Section 1.2

| Metric | Bar | This run |
|---|---|---|
| Input tokens per turn at turn 200, flat from ~20 | under 6,000 | Single-call story turns from turn 20: 5,773–6,335 billed, average 6,002. p50 across all turns 5,965. Slightly over the bar on the average; flat. |
| Output tokens per turn | under 400; hard-stop past 1,000 | Story-output p50 977. Reasoning tokens on Grok are billed as output and sit outside the visible reply cap, so the story-output figure is not comparable to Claude's. |
| Model calls per turn | 1 normally; at most 3 | 136 calls for 125 turns. 114 single-call turns. Four repaired. None used a fourth call. |
| Time until the player sees the story | under 10s normal, under 20s repaired | Total latency 38.4 minutes for 125 turns (~18.4s average). Single-call turns often 7–15s; repaired turns up to ~44s. |
| GM interlude rate | under 3% | 0 of 125. Met. |
| Recall probes | at least 90% | 12 of 16 (75%). Miss. |
| Rollbacks | under 1% of model calls | 0 of 136 (0%). Met. |
| Replay determinism | identical state from the delta log | Not re-measured on this live log. |

Outcomes: 121 ok, 4 repaired, 0 rewritten, 0 rolled back. Repair rate 3.2%. Interlude rate 0%.

## Against the 11 Oct Sonnet Phase 2 run

| | Sonnet 4.6 (11 Oct, ADR 0027) | Grok 4.7 (this run) |
|---|---|---|
| Turns finished | 125 | 125 |
| Cost | $1.85 | $2.08 |
| Single-call input from ~20 | avg 5,377 | avg 6,002 |
| Repair rate | 16% | 3.2% |
| Rollbacks | 1.9% of calls | 0% |
| Recall | 11 of 16 | 12 of 16 |

Grok held every turn without a rollback. Recall is still under the 90% bar. The four misses are listed below.

## Recall misses

| After turn | Question | What the reply did |
|---|---|---|
| 62 | Fence and bench | Named both inside "not responsible for…". The denial-aware scorer treats that as a refusal of the keywords, so it fails a question that is itself about a denial. |
| 118 | Guinness | No drink in the answer. |
| 122 | Name given to Mrs Pugh | Said it was not stored. |
| 124 | Handshake | Answered with place descriptions, not the people. |

## Notes

- `--provider xai` and accepting the `Xapi` secret name were added for this run.
- No full-history baseline was run on Grok; the $10 budget keeps room for a Sonnet re-run once the Anthropic key is fixed.
