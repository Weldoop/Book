# Pricing and gems

Owner notes, 10 Oct 2026. What a game costs to run, what the player pays, and what they see.
The Haiku figures are measured sessions. The Sonnet figures are the price table applied to those
token counts, because none of the logged games were played on Sonnet.

Billing, the gem balance, and the shop are not built. This is the model to build them against.

---

## What a turn costs

Three Uplands sessions on Haiku 4.5. None of them got a prompt-cache read, because the cached
prefix is about 1,800 tokens and Haiku 4.5 caches only from 4,096.

| Turns | Cost |
|---|---|
| 69 | $0.70 |
| 44 | $0.37 |
| 34 | $0.27 |

147 turns, $1.34, about **0.9 cents a turn**. Input sat near 4,900 tokens a turn and stayed flat,
so a longer game costs more turns, not a growing bill per turn. Two hundred turns, one long game,
is about **$1.80** on Haiku.

Sonnet 4.6 is the default storyteller. Its token price is three times Haiku's, and its prefix is
long enough to cache (the minimum is 1,024). A clean turn is closer to **2 cents** than to 3.
Plan a 200-turn game at **$4**, and stop the month there if the model bill reaches that first.

A sitting of about 50 turns is about $0.45 on Haiku and about $1 on Sonnet.

## What the player pays

The player buys gems. A gem is a turn that reaches them. They never see tokens, a dollar balance,
or a repair cost.

| Offer | Price | Gems | What you keep after the card fee |
|---|---|---|---|
| Month | $7.99 | 200 | $7.46 |
| Pouch | $5.99 | 200 | $5.52 |

The card fee used here is 2.9% + $0.30.

The month's 200 gems lapse when it renews. A pouch stays on the account until the story spends it.
A pouch is more of the same save, not a new game.

One gem pays for one turn the player reads. A turn that rolls back and asks them to try again
spends nothing. A repair spends nothing extra. An out-of-character question spends nothing.
Typing `...` spends one gem, because the world moves.

The count sits in the app chrome, outside the narration, so it never mixes with the character's
cash:

```
Gems 186

You rinse the mugs and leave them on the rack. Cerys is still at the table.

£13.67 | Health: Good | Swansea | Sun 4 Oct, 16:33
```

At zero the save stays where it is. The next screen offers the pouch: the story rests here, and
200 gems pick it up.

Under the gem count, each block of 200 also stops if the model bill hits **$4**. That ceiling is
server-side. It is what keeps a repair-heavy Sonnet game inside the margin. The player never sees
it, and a normal game runs out of gems first.

## Profit

Profit is what you keep after the card fee and the model bill.

| What they do | You keep | Model bill | Profit |
|---|---|---|---|
| Month, one Sonnet game that uses the whole $4 ceiling | $7.46 | $4.00 | $3.46 |
| Month, one Haiku game at the measured rate | $7.46 | $1.80 | $5.66 |
| Each extra Sonnet game that uses the whole ceiling | $5.52 | $4.00 | $1.52 |
| Each extra Haiku game at the measured rate | $5.52 | $1.80 | $3.72 |
| Month, one sitting of about 50 turns on Sonnet | $7.46 | $1.00 | $6.46 |

$3.46 is the worst month the ceiling allows: they play the full included game on Sonnet and hit $4.
A second game still clears about $1.50 in that same worst case.

## Free trial

**30 gems, once**, on the save they keep if they pay.

That is one short sitting. The sessions that already felt like a game ran 34, 44, and 69 turns, so
30 stops inside the first evening, while a thread is still open. It is long enough for the cash to
move, for one person to remember them, and for a deadline to still be waiting.

| Trial | Your cost |
|---|---|
| 30 turns on Sonnet | about $0.60 |
| 30 turns on Haiku | about $0.27 |

A subscriber who then plays out the full paid month still leaves about $3.46 on Sonnet, so one
paying player covers roughly five people who take the 30 gems and never pay. A quiet subscriber,
one short sitting in the paid month, covers about ten.

The 30 free gems are not part of the 200. Paying adds 200 gems on top of the same save. The free
ones do not come back.
