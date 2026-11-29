# ADR 0032: a missing place is the only repair

Status: accepted (owner decision, 10 Oct 2026). Supersedes the prose checks in ADR 0021 that
match a stated clock time or a cost of nothing, and the later checks that read a trip or a
purchase out of the narration.

Filed as 0032 on 29 Nov 2026. It was written as 0024 on a branch that had not reached main, and
main's ADR 0024 is the Phase 2 bars. On that date the engine on main does not work this way: the
validator still raises `clock_mismatch`, `unpaid_item`, `location_mismatch`, and
`npc_location_contradiction` from the narration, and the salvage pass of 12 Oct settles some of
those in code without a call. `docs/ECONOMICS.md` prices a repair against this rule. Whether it is
still the plan is the owner's decision.

## Context

The save was drifting from the sentence, so the engine grew a reader for it. A travel verb, a
catalog word, or a clock time could reject a turn and spend another call. That kept the status
line honest and spent tokens on turns where the story was fine and the bookkeeping was merely
unspoken. The place is the one fact the model already has a field for.

## Decision

A story turn names `at`, the place id where the narration stops. When `at` is missing, one cheap
repair asks for that field and nothing else. The engine then creates the place if the save does
not have it, and moves the player there. That repair is part of the gem already spent on the turn.
If the turn rolls back, the gem comes back.

When `at` is present, it is trusted. A purchase, a clock time, or a trip that the narration
describes and the delta does not record does not open a second call. The status line is the
correction, and the next turn is told the save.
