# Pricing and gems

Owner notes, 10 Oct 2026. Weights added 11 Oct 2026. What a save costs to run, what the player pays, and what they see.
The Haiku figures are measured sessions. The Sonnet figures are the price table applied to those
token counts, because none of the logged sessions were played on Sonnet. The Gemini figures use
that same token shape at Gemini 3.8 Flash's published rates. None of these sessions were played
on Gemini. Thinking stays off. Those tokens would be billed as output.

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

Gemini 3.8 Flash, on the same uncached shape, is about **$1.35** for 200 turns through
31 December 2026 and about **$2.70** from 1 January 2027. The rate doubles on that date
($0.75 / $3.75 per million input and output tokens, then $1.50 / $7.50).

## What the player pays

The player buys gems. They never see tokens, a dollar balance, or a repair cost. The month and
the pouch keep these prices. A provider price change does not move them.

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

A turn the player reads spends that model's weight in gems. A turn that rolls back and asks them to
try again spends nothing. A repair spends nothing extra. Typing `...` spends a story turn, because
the world moves. An aside spends half of that model's turn. It is answered from the state and the
story so far, not from the last six turns. A balance that covers an aside and not a story turn can
ask and cannot move the save. On Sonnet that aside is half a gem.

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

## What a model spends

Sonnet stays at one gem a turn. The month, the pouch, and the free grant are planned against that.
A cheaper model spends less than a gem, so the same grant buys more turns. A model at about twice
Sonnet's 2 cents a turn spends two gems, so 200 gems buy about 100 turns and the bill stays about $4.

The weight is the number that moves when a provider changes its price. It moves only when a pouch
spent entirely on that model would keep less than the planned **$1.52**. A month already in
progress keeps the weights it started with. The new weight applies to the next purchase.

Gemini is set at **0.75** from the start. At half a gem, the January rate would turn a spent pouch
into about a $5.40 bill against $5.52 kept. At 0.75 the same pouch still keeps about $1.92, and
the weight does not have to be cut in January.

| Model | Gems per turn | Turns in 200 gems | Bill if the grant is spent | Left on a pouch |
|---|---|---|---|---|
| Haiku 4.5 | 0.5 | 400 | $3.60 | $1.92 |
| Gemini 3.8 Flash through 31 Dec 2026 | 0.75 | 267 | $1.80 | $3.72 |
| Gemini 3.8 Flash from 1 Jan 2027 | 0.75 | 267 | $3.60 | $1.92 |
| Sonnet 4.6 | 1 | 200 | $4.00 | $1.52 |

A half-gem model lets one grant buy two of the measured 200-turn saves. The bill for spending the
grant is two Haiku saves ($3.60), not one ($1.80).

## Profit

Profit is what you keep after the card fee and the model bill.

| What they do | You keep | Model bill | Profit |
|---|---|---|---|
| Month, one Sonnet save at the planned $4 cost | $7.46 | $4.00 | $3.46 |
| Month, one Haiku save at the measured rate (200 turns, 100 gems) | $7.46 | $1.80 | $5.66 |
| Month, all 200 gems on Haiku | $7.46 | $3.60 | $3.86 |
| Month, all 200 gems on Gemini at the January rate | $7.46 | $3.60 | $3.86 |
| Each extra Sonnet save at the planned $4 cost | $5.52 | $4.00 | $1.52 |
| Each extra Haiku save at the measured rate | $5.52 | $1.80 | $3.72 |
| Month, one sitting of about 50 turns on Sonnet | $7.46 | $1.00 | $6.46 |

$3.46 is a full included save on Sonnet at the planned cost. There is no dollar stop if a save
runs past that. A second save at the same planned cost still clears about $1.50.

### Three months and two pouches

A player who subscribes for three months and buys two pouches in that time pays for 1,000 gems.
You keep 3 × $7.46 + 2 × $5.52 = **$33.42** after card fees.

If those gems are all spent on Sonnet, the model bill is 5 × $4 = **$20.00** and the profit is
**$13.42**. That is three included saves and two pouch saves, each at the planned cost:
3 × $3.46 + 2 × $1.52. This is the figure to plan on. Sonnet is the default, and it is the
smallest profit of the weights above. Gems that lapse unspent are not in the model bill, so a
player who does not finish the grants leaves more than this.

| 1,000 gems spent entirely on | Model bill | Profit |
|---|---|---|
| Sonnet, 1 gem a turn | $20.00 | $13.42 |
| Haiku, 0.5 gem a turn | $18.00 | $15.42 |
| Gemini through 31 Dec 2026, 0.75 gem a turn | $9.00 | $24.42 |
| Gemini from 1 Jan 2027, 0.75 gem a turn | $18.00 | $15.42 |

The 30 free gems, if this player used them on Sonnet, add about $0.60 to the bill and leave
**$12.82**.

## Free trial

**5 turns** before an account, then **25 more** when the account is opened. That is 30 free gems,
once per player, not per book. The 5 live on the device until an account claims that save. Any of
them still unspent stay, and the 25 are added. An account that has already received its 25 cannot
claim another device's 5. The free gems stay until they are spent. They are not the month. After
those gems, play stops until they subscribe. The free gems spend at the same weights as paid gems.

Five turns on Sonnet cost about **$0.10**. All 30 cost about **$0.60**. A subscriber who then
plays out the full paid month still leaves about $3.46 on Sonnet, so one paying player covers
about thirty people who stop before an account, or about six who take the whole free grant.

A repair that only fills in a missing place is part of the gem already spent. If that turn rolls
back, the gem comes back. On Sonnet, a balance of half a gem can ask an aside and cannot take a
story turn.
