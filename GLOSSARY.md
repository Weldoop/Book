# Book

A book is a world the engine can run. A save is one playthrough of a book. Gems belong to the player, and the host keeps them.

## Language

**Book**:
One configured world, such as Uplands.
_Avoid_: Game, config

**Save**:
One playthrough of a book, kept and resumed as a single record.
_Avoid_: Game, session, run

**Turn**:
One player input together with the narration released for it.
_Avoid_: Message, prompt

**Aside**:
A question asked beside the story. It does not continue the save.
_Avoid_: OOC, hint, help

**Gem**:
A unit of play the player holds, spent to release a turn on any of their books.
_Avoid_: Credit, token, coin

**Host**:
The operator of accounts and gem balances. The engine is not a host.
_Avoid_: App, platform

**Account**:
A player's identity. It holds their gem balance and their saves.
_Avoid_: User, login, profile

**Trial**:
The free gems a new player receives before a subscription. One player, not one book. The first five turns live on a device until an account claims that save.
_Avoid_: Demo, preview

**Month**:
A grant of gems that lapse when the membership renews. It is added to any free gems still unspent, and it is spent before them.
_Avoid_: Plan, allowance

**Subscriber**:
A player with a current month.
_Avoid_: Member, customer

**Pouch**:
A purchased grant of gems, sold only to a subscriber, that stays until the player spends it. It is spent after free gems. Gems already bought survive a lapsed month.
_Avoid_: Pack, top-up, bolt-on
