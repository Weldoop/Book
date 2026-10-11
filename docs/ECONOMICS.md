# Pricing and gems

Owner notes, 10 Oct 2026. What a save costs to run, what the player pays, and what they see.
The Haiku figures are measured sessions. The Sonnet figures are the price table applied to those
token counts, because none of the logged sessions were played on Sonnet.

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
so a longer save costs more turns, not a growing bill per turn. Two hundred turns, one long save,
is about **$1.80** on Haiku.

Sonnet 4.6 is the default storyteller. Its token price is three times Haiku's, and its prefix is
long enough to cache (the minimum is 1,024). A clean turn is closer to **2 cents** than to 3.
Plan a 200-turn save at **$4**. That figure is the expected model bill. It is not a stop. The harness cost cap is for test runs. The player is stopped by gems.

A sitting of about 50 turns is about $0.45 on Haiku and about $1 on Sonnet.

## What the player pays

The player buys gems. A gem is a turn that reaches them. They never see tokens, a dollar balance,
or a repair cost.

| Offer | Price | Gems | What you keep after the card fee |
|---|---|---|---|
| Month | $7.99 | 200 | $7.46 |
| Pouch | $5.99 | 200 | $5.52 |

The card fee used here is 2.9% + $0.30.

The month's 200 gems lapse when it renews. They are added to any free gems still unspent, and a player
can subscribe as soon as they have an account. While a month, free gems, and a pouch are all held, they are spent in that order: the month, then
the free gems, then the pouch. A pouch stays until the player spends it, and it is sold only to
a subscriber. Gems already in a pouch can still be spent after the month lapses. A new pouch waits
until they subscribe again. The balance is the player's, not the save's, and it spends on any book.

One gem pays for one turn the player reads. A turn that rolls back and asks them to try again
spends nothing. A repair spends nothing extra. Typing `...` spends one gem, because the world
moves. An aside spends half a gem. It is answered from the state and the story so far, not from
the last six turns.

The count sits in the app chrome, outside the narration, so it never mixes with the character's
cash:

```
Gems 186

You rinse the mugs and leave them on the rack. Cerys is still at the table.

£13.67 | Health: Good | Swansea | Sun 4 Oct, 16:33
```

The harness dollar cap is not shown, and it does not end a player's save. Gems are the only limit.
At zero the player takes no turn on any book. The saves stay where they are. Someone who is not
subscribed is offered the month. A subscriber is offered a pouch.

## Profit

Profit is what you keep after the card fee and the model bill.

| What they do | You keep | Model bill | Profit |
|---|---|---|---|
| Month, one Sonnet save at the planned $4 cost | $7.46 | $4.00 | $3.46 |
| Month, one Haiku save at the measured rate | $7.46 | $1.80 | $5.66 |
| Each extra Sonnet save at the planned $4 cost | $5.52 | $4.00 | $1.52 |
| Each extra Haiku save at the measured rate | $5.52 | $1.80 | $3.72 |
| Month, one sitting of about 50 turns on Sonnet | $7.46 | $1.00 | $6.46 |

$3.46 is a full included save on Sonnet at the planned cost. There is no dollar stop if a save
runs past that. A second save at the same planned cost still clears about $1.50.

## Free trial

**5 turns** before an account, then **25 more** when the account is opened. That is 30 free gems,
once per player, not per book. The 5 live on the device until an account claims that save. Any of
them still unspent stay, and the 25 are added. An account that has already received its 25 cannot
claim another device's 5. The free gems stay until they are spent. They are not the month. After
those gems, play stops until they subscribe.

Five turns on Sonnet cost about **$0.10**. All 30 cost about **$0.60**. A subscriber who then
plays out the full paid month still leaves about $3.46 on Sonnet, so one paying player covers
about thirty people who stop before an account, or about six who take the whole free grant.

A repair that only fills in a missing place is part of the gem already spent. If that turn rolls
back, the gem comes back. A balance of half a gem can ask an aside and cannot take a story turn.
