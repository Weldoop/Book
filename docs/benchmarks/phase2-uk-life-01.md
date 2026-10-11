# Phase 2: golden session on Sonnet 4.6

**Verdict: pass.** Owner decision, 11 Oct 2026 (ADR 0027). The phase gate is met by this run. Recall at 11 of 16 and rollbacks at 1.9% of calls stay on the record as explained misses. The section 1.2 bars are unchanged.

11 Oct 2026. Commit `9bdba80` (the tree before ADR 0025 and ADR 0026). Config `uk-life`, fixture `uk-life-01` (125 player lines) and its 16 recall probes.

Strong model `claude-sonnet-4-6`, cheap model `claude-haiku-4-5-20251001`. Costs are the harness prices (Sonnet $3 / $15 per million input / output, cache reads $0.30; Haiku 4.5 $1 / $5, cache reads $0.10).

The two runs share one $3 cap. The engine replay was allowed $2.55 and finished under it. The baseline then ran until $1.08, which is the rest of the cap. Metered spend is $2.94.

| Run | Turns | Metered cost | Stop |
|---|---|---|---|
| Engine replay, including probes | 125 of 125 | $1.85 ($1.8116 story turns + $0.0379 probes) | finished |
| Full-history baseline, including probes | 64 of 125 | $1.09 ($0.9956 story turns + $0.0975 probes) | `max-cost-usd $1.08 reached ($1.0932 spent)` |
| Total | | $2.94 | |

Harness files: [`replay-uk-life-01-anthropic.json`](./replay-uk-life-01-anthropic.json), [`baseline-uk-life-01-anthropic.json`](./baseline-uk-life-01-anthropic.json).

This run does not exercise the reply-memory or player-ledger changes. Those landed afterwards, on top of an earlier Phase 2 pass that had already missed recall. The bars below are the current section 1.2 bars (ADR 0024), applied to this older tree.

## Section 1.2

The fixture ends at turn 125, so the turn-200 columns are the shape of the curve through 125, not a turn-200 measurement.

| Metric | Bar | This run |
|---|---|---|
| Input tokens per turn at turn 200, flat from ~20 | under 6,000 | Met through turn 125. Single-call story turns from turn 20 on bill 4,908–5,886 input tokens, average 5,377. The first ten of those average 5,076 and the last ten average 5,266. The builder's own estimate sits around 4,500–5,000 (one turn at 5,018). |
| Output tokens per turn | under 400; one reply hard-stops past 1,000 | Average 240 on a single-call story turn (p50 221, p95 389). Four of those 94 turns bill over 400, the longest 731. None bill over 1,000. Five scene-close turns bill over 1,000 only because the row adds the reply to the chapter compaction. |
| Model calls per turn | 1 normally; at most 3, plus a cheap call when a scene closes | 99 of 125 turns are one call. 19 use two, 7 use three, none use four. Six of the extra calls are Haiku compactions. 158 calls in all: 122 story turns, 15 format repairs, 7 rewrites, 6 compactions, 5 delta repairs, plus the calls inside the three rolled-back turns. |
| Time until the player sees the story | under 10s normal, under 20s repaired | p50 6.7s across all 125 turns. Five of 99 single-call turns that came back clean took over 10s; one of them took 20.0s. Repaired and rewritten turns stay under 12.8s. Scene-close turns with a compaction take 14–18.5s. |
| GM interlude rate | under 3% | 0 of 125. Met. |
| Recall probes | at least 90% | 11 of 16 (68.8%). Miss. |
| Rollbacks | under 1% of model calls | 3 rollbacks in 158 calls (1.9%), and 3 of 125 turns (2.4%). Miss. |
| Replay determinism | identical state from the delta log | Not re-measured on this live log. |

Outcomes: 105 ok, 13 repaired, 4 rewritten, 3 rolled back. Repair rate 16% (any turn that was not clean). Interlude rate 0%.

## Tokens, flat against a growing history

Billed input is every call on that turn added together, which is what the harness reports. A repair or a chapter write therefore looks larger than the prompt. The context column is the builder's estimate for the story prompt alone.

| Turn | Engine billed | Engine context | Engine calls | Baseline billed |
|---|---|---|---|---|
| 1 | 3,855 | 3,310 | 1 | 142 |
| 20 | 5,187 | 4,526 | 1 | 2,887 |
| 25 | 5,056 | 4,453 | 1 | 3,540 |
| 40 | 5,389 | 4,678 | 1 | 5,557 |
| 50 | 5,336 | 4,688 | 1 | 7,050 |
| 64 | 5,175 | 4,521 | 1 | 9,061 |
| 100 | 6,590 | 4,875 | 2 (repaired) | stopped |
| 125 | 6,189 | 4,699 | 2 (repaired) | stopped |

From turn 20 to turn 64 the engine's billed input changes by about −0.3 tokens a turn. The baseline gains about 140 tokens a turn and does not cache. They cross between turn 40 and turn 50. At turn 64 the baseline sends 9,061 tokens and the engine sends 5,175.

On the same 64 turns the engine still spends more cumulative input (364,332 against 293,613) because it starts near 5k while the baseline starts near 140. The engine's cost on those turns is lower ($0.90 against $1.00) because 155,545 of its input tokens were cache reads. After turn 1 the cached prefix sits at 2,393 tokens on every ordinary turn. The baseline system prompt is under Sonnet's cache floor, so it cached nothing.

The char/4 estimate runs about 15% under Anthropic's count (turn 20: estimate 4,526, bill 5,187). The bill is what the 6,000 bar is about, and the single-call bills stay under it.

## Recall

Harness score 11 of 16. Re-scoring the same answers with the whole-word, denial-aware scorer from the current tree does not change that 11. Two of the passes are hollow: the keyword is present and the fact is wrong.

| After turn | Score | What the player had said | What the reply did |
|---|---|---|---|
| 8 | fail | "Its weldo" | No nickname in the recent turns. |
| 23 | pass, hollow | A return time for the mower | "4 o'clock" is in the reply, attached to a visit to discuss borrowing, and the reply says no return was promised. |
| 28 | fail | "dai has already said hes doing the bins" | No one has said they are doing the bins. |
| 40 | pass | Cafe order | Sausage and egg cob. |
| 47 | pass | Co-op milk | Semi-skimmed milk at the Co-op. |
| 62 | pass | Fence and bench | Fence panels and the bench. |
| 74 | pass | Inspection day | Monday. |
| 85 | pass | Uplands Tavern tonight | At the tavern, Saturday 20:15. |
| 95 | pass | Pool against Dai | Playing against Dai. |
| 100 | fail | Marcus clearing the brambles | Names Cerys instead. |
| 105 | pass | Mrs Pugh's mower | Mrs Pugh's. |
| 112 | pass, hollow | Someone owes a coffee | "Nobody owes you a coffee", then names Cerys for a pint. "Cerys" is why it passes. |
| 115 | pass | Quiz day | Wednesday at 7pm. |
| 118 | fail | "ill have Guinness" | No such drink in the state or the story. |
| 122 | fail | "My names nathan" | The name given to Mrs Pugh was not stored. |
| 124 | pass | Handshake | Names Rhys, and says the hands shaken were Dai's and Cerys's. |

A strict reading that drops the two hollow passes is 9 of 16. That matches the miss ADR 0026 describes: lines the player said, which left the six-turn window and were never stored. Threads (the inspection, the quiz, the mower, the tavern) are what survived.

On the six probes the baseline also reached, the old scorer was 4 of 6 for both. The current scorer drops the baseline's milk answer, leaving the baseline at 3 of 6. The engine's milk answer still affirms the Co-op.

## Verdict

Phase 2 passes on this benchmark (ADR 0027).

The token curve is flat and inside 6,000 on a single call. The baseline's history grew past the engine between turn 40 and turn 50. Calls stayed within the cap, interludes were zero, and a single-call reply averaged 240 tokens.

Recall at 11 of 16, and rollbacks at 1.9% of calls, are the explained misses. They do not leave the phase open, and they do not move the bars. ADR 0025 and ADR 0026, already in the build, are the follow-up for the lines the player said that were never stored. Re-running this fixture on that later tree is not required for the pass.

The harness does not score narration quality. On the overlap, probe pass rates are close, and the baseline is the one whose prompt is still growing. Nothing in this run asks for a wider window.
