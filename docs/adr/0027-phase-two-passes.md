# ADR 0027: Phase 2 passes on the three-dollar golden session

Status: accepted (owner decision, 11 Oct 2026)

## Context

The Phase 2 gate is a real-model run of the golden session against the full-history baseline, and it
passes when the run meets the section 1.2 bars or the misses are explained. The run is written up in
`docs/benchmarks/phase2-uk-life-01.md`.

On 11 Oct 2026 the `uk-life-01` fixture (125 player lines, 16 probes) was replayed on Sonnet 4.6
with Haiku 4.5 for the cheap calls, at commit `9bdba80`, under one $3 cap. Metered spend was $2.94.
The engine finished all 125 turns for $1.85. The baseline stopped at turn 64 for $1.09.

From turn 20 onward a single story call billed between 4,908 and 5,886 input tokens, average 5,377,
and the change across that span was about flat. The baseline gained about 140 tokens a turn, passed
the engine between turn 40 and turn 50, and at turn 64 billed 9,061 against the engine's 5,175.
After turn 1 the engine cached a 2,393-token prefix on ordinary turns. The baseline cached nothing.
Ninety-nine turns were one call, none took a fourth, and no turn was an interlude. A single-call
story reply averaged 240 output tokens. Median wait was 6.7 seconds.

Recall was 11 of 16. Two of those passes name the keyword and get the fact wrong, so a strict
reading is 9 of 16. The misses are lines the player typed that left the six-turn window and were
never stored. Three turns rolled back, 3 of 158 calls (1.9%). The fixture ends at turn 125, so the
turn-200 column is the shape of this curve. Replay determinism was not re-measured on the live log.

ADR 0025 and ADR 0026, which answer the recall misses, were already on the tree when this decision
was made. They were not in the measured commit.

## Decisions

Phase 2 is passed on this benchmark.

The section 1.2 bars stay where ADR 0024 and ADR 0025 put them. Recall at 11 of 16 and rollbacks at
1.9% of calls are explained misses. They do not leave the phase open, and they do not move the bars.
Later sessions are still scored against those bars.

ADR 0025 and ADR 0026 stay in the build as the follow-up to the recall misses. Re-running the golden
session on that later tree is not a condition of this pass.

## Consequences

Phase 3 is unblocked. The thesis under test held for this session: the engine's input stayed under
6,000 and flat while the baseline's history grew past it. The benchmark record remains
`docs/benchmarks/phase2-uk-life-01.md`.
