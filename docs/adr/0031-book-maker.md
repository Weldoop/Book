# ADR 0031: the book maker is a later print shop

Status: accepted (owner request, 5 Nov 2026). Not built.

## Context

The owner asked for a book maker. On a save they are done with, it makes one still and a narration for every turn, played in order as pictures and speech rather than a video, and they pay for it. The reference was the TikTok survival serials: one locked look, a part number, a time on the frame, a voice.

A turn already stores the narration and a one-line beat. The delta log can rebuild the world at that turn. Compaction clears `state.beats`, so the live beat list is the wrong source. Private GM notes are in the save and are not for the player.

Play is cheap next to pictures. Live turns on the cheap model were about $0.008, and an account is capped at $5. In November 2026 a character-locked still listed near $0.04 and a premium still from about $0.08 to $0.15; a quality voice listed at $0.08 per 1,000 characters, with 1,000 characters treated as about a minute. Uplands caps a turn at 90 words. Spoken in full, a 125-turn book is about an hour and a 200-turn book about an hour and a half, and the provider bill for locked stills plus that speech is several dollars before a retry. Those list prices will have moved by the time this is built. They are why the shape is a quote, not a number frozen here.

A run of turns in one room would be a new face each frame if every still were a fresh roll. The golden session's kitchen is that run. Out-of-character lines, including a "Dm" aside, are not scenes. Uplands can be loved for a long time and still never fire `charged` or `admitted`.

## Decisions

Book maker is a print shop on a finished save. It is not a module. It does not run inside a turn, add an op, enter the prompt, or write the save. A picture is never read back into state.

The player marks the save finished. The cover says which turn it runs through. When an ending has fired, the cover names it. Playing on does not change that edition. A later edition can cover the turns after it.

One frame per shipped turn. Out-of-character turns, rolled-back turns, and repair interludes are left out. The quote shows the illustratable count before they pay.

The voice reads the stored beat, or the first sentence of the narration when the beat is missing. The page shows the committed narration. Book maker does not write a new script. One narrator reads the whole edition. Autoplay speaks the beat. The full narration can be heard on the turn the player opens.

The still is prompted from the world replayed to that turn: the place, the people present, what they carry, and the beat as the action. A three-frame sample, including the face, is generated first and comes off the quote. The rest is paid only after the player accepts that face. The description is then copied into every prompt. When the place and the cast have not changed, the next still is a variation of the previous plate. The picture contains no letters. The clock and the place are drawn over the frame by the app.

A provider that refuses a turn leaves the narration and a typographic card. The prompt is not rewritten into a milder event, and that page is not billed as a picture. Private notes never enter a frame.

The purchase is separate from the play cap. The quote is the illustratable turns at the chosen still, voice for the beats, and a retry pool of about one frame in ten. Further rerolls bill that frame only. They buy one edition. Pages appear as they land, and a resumed job does not generate a stored frame again.

It waits until testers finish saves unprompted and a finished save is one someone would want bound. Image and voice providers are chosen then. That is a new runtime dependency and needs owner approval at that time. This ADR does not add one.

## Consequences

Section 13 of the architecture lists the book maker. The turn record (`narration`, `beat`, `kind`, `outcome`) and the delta log are the hooks. No schema change now.
