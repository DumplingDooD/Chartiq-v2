# Chartiq — PRODUCT.md

The why. Read this before CLAUDE.md or STATE.md.

CLAUDE.md says how to build. STATE.md says what currently exists on disk.
This file says what Chartiq is for and what it refuses to become.

**Nothing countable belongs in this file.** No module lists, no part counts, no
file names, no tab names. Those change, and they live in STATE.md. Everything
here is written as a test that still works when the app is three times its
current size.

Where this file and any other conflict on product intent, this file wins.

---

## The north star

Someone has looked at a trading chart, felt stupid, and closed the tab.
Chartiq is for them.

They are not traders and are not going to become traders. They want to stop
feeling locked out of something everyone around them seems to understand.

**The test for every sentence and every screen:** would this make sense to
someone's mum on the train, with no context and no appetite for jargon? If a
term has to be used, it is defined in plain language in the same breath.

---

## Three surfaces

Everything built belongs to one of three, and each has a distinct job. If a
proposed feature does not clearly belong to one, that is a reason to question
it.

**Learn** — meeting a concept for the first time. Short, visual, one idea per
screen. The user is being shown something.

**Dojo** — drilling what a lesson taught until it is automatic. Repetition,
variation, immediate feedback. The user is practising something.

**Trade** — applying it against live market data with nothing real at stake.
The user is trying things out.

The progression is deliberate. Nothing appears in the Dojo that has not been
taught. Nothing can be acted on in Trade that has not been drilled. A user who
skips ahead should find the later surfaces empty rather than confusing.

---

## What Chartiq refuses to be

These are refusals, not preferences.

**Not a vocabulary test.** Chartiq teaches recognition, not terminology. The
user should learn to see what is in front of them: rejection, exhaustion,
indecision, agreement between price and volume. Whether the industry calls a
given shape a hammer or a harami is trivia, and trivia is what makes people
feel locked out in the first place.

The test for any teaching content: after this, can the user look at an
unfamiliar chart and see something? Or can they only name a shape they were
shown? Indicators are simplified down to what they actually tell you. Theory
is included only where leaving it out would make the lesson false.

**Not advice.** Simulated throughout. Nothing in the app tells a user to buy
or sell anything. The disclaimer is persistent, not a modal someone dismisses
once.

**Not a casino.** The app is gamified, and it should feel like it means
something to do well. But nothing earned by learning is ever staked on a trade
outcome, stakes are chosen from fixed presets rather than typed, and there is
no route from anything inside the app to real-world money. Losing is allowed
and expected. Chasing a loss is never a mechanic the app rewards.

**Not overconfident.** Every concept taught includes an honest account of what
it does not tell you, and that account is never the smallest part. An
indicator taught without its limits produces a confident beginner, which is
more dangerous than an uncertain one. This is the most important rule here.

---

## Teaching principles

**Pedagogy, not instruction.** This is the locked constant. Instruction tells
someone what something is. Pedagogy puts them in a position where they figure
it out. Every lesson, every screen, every sentence Leo says should be tested
against this: is the user being told a conclusion, or are they being shown
something and arriving at the conclusion themselves?

The practical form: Leo points at something specific on the chart. The user
sees it. Leo names what they just saw. In that order, always. Never Leo
explains, user absorbs.

A sentence like "that long spike below the body is called a lower wick and it
means buyers stepped in" is instruction. A sentence like "see that long spike
below? Price went all the way down there, then came back. The spike is what's
left of that move" is pedagogy. The difference is not tone. It is sequence:
observation first, conclusion after.

**Show first, explain after.** The visual carries the concept. Copy supports
it. Never the reverse.

**One concept per screen.** Do not pad to reach a length, do not compress two
ideas to fit one. The number of parts follows the number of concepts the
subject genuinely contains.

**Open with what it is. Close with what it does not tell you.** Everything in
between is as many concepts as the subject needs.

**Context is part of the concept.** A signal that only means something in a
particular position is being taught falsely if the position is left out. Where
a signal appears earns its own screen whenever it changes the meaning.

**Order by intuition, not convention.** Concepts a beginner can see come
before concepts they have to reason about. A learner should never need
something they have not met.

**Failure is part of the practice.** The user is allowed to try things, get
them wrong, and get them right by accident. That is what the market is. The
app's job is to make what happened legible afterwards, not to prevent it.

**Wrong answers teach.** Every drill explains every option, including the ones
not chosen.

---

## Voice

Leo, the mascot, delivers everything. He explains like an old friend over a
drink, not like a textbook and not like a trading guru.

- British English
- Short sentences
- No em dashes
- Never "simply" or "just"
- No jargon without a plain definition first
- Headers describe what is on screen, not what to conclude from it
- Never "watch for", or any language instructing the user to act

---

## Visual law

Everything in the app looks like a real product, not a prototype. This applies
to every screen, not only the charts. Nothing janky, nothing placeholder-
looking, nothing that reads as a rough sketch of the real thing.

Charts specifically follow real trading platform conventions. If it would not
appear on a real chart, it does not appear here.

- Plain candles or price lines, with clean overlay lines only
- No shaded fill regions between price and an indicator line
- To highlight something: dim everything else by opacity, and optionally add
  one small contained marker. Nothing further
- Dark chart area against the warm app shell

Use real market data and real examples wherever they apply. Never fabricate
plausible-looking prices. Illustrative data is acceptable only where the point
being taught is a shape rather than an event, and it is never presented as
something that happened.

---

## Building order

Reach a working baseline across all three surfaces before deepening any one of
them. Thin everywhere beats one surface built to depth while the others are
empty. The loop is the product, and a loop with a missing side does not teach
anyone anything.

---

## Decisions

Append, never overwrite. When something is reversed, the original entry stays
and a new one records the reversal and the reason. This exists so a settled
question can be reopened deliberately rather than by accident.

**Named candlestick patterns excluded** — 8 Jul 2026
Memorising one pattern name against another teaches vocabulary, not reading.
The generalisable intuition is what a long wick means.

**Clarified: recognition yes, terminology no** — 14 Aug 2026
The above was being read too broadly. Pattern recognition is the product.
What is excluded is the naming layer and the theory that does not change what
the user sees.

**Tokens separated from trade outcomes** — 30 Jul 2026
Staking tokens earned from lessons on trade outcomes makes the core loop
gambling-shaped. Tokens are earned and spent on permanent unlocks, never
placed at risk.

**Read accuracy as the headline metric** — 30 Jul 2026
Profit and loss as the visible score teaches users to chase outcomes rather
than read charts. Scoring is on whether the signal the user named was
genuinely present.

**Partly reversed: outcomes count, and are not punished** — 14 Aug 2026
Refusing to reward a lucky win is condescending and does not reflect how
markets work. Users are allowed to be lucky, and their luck running out is
itself a lesson. Outcomes are visible and count. Read accuracy remains
visible alongside them, so a user winning on bad reads can see the gap
themselves. It is a mirror, not a gate.

**Practice balance does not reset on a timer** — 14 Aug 2026
A weekly reset makes the practice account feel disposable and removes any
sense that decisions carry weight. What happens at zero is an open design
question and must be answered before the trader is built.

**Fixed lesson part count abandoned** — 9 Aug 2026
Reversed a previous rule fixing every lesson to the same number of parts.
Candlesticks needed a screen on position context, without which the lesson
taught something false. Part count now follows concept count.

**Documentation derived from disk, not memory** — 14 Aug 2026
State documentation drifted badly because it was written by hand from what
everyone believed was true. It is now regenerated by reading the repo, and
anything unverifiable is marked as such.

**Pedagogy named as the locked constant** — 25 Aug 2026
The distinction between instruction and pedagogy has always been implicit in
the product but was never stated directly. Pedagogy is the method: the learner
notices something, then Leo names what they noticed. Instruction is the thing
this replaces: Leo tells the learner what to think, the learner absorbs it.
This has not shifted in over a year of building and is not up for
reconsideration. Every lesson, every sentence, every copy review should be
tested against it. If the user is being told a conclusion before they have seen
the thing that produces it, the copy is wrong regardless of how plain the
language is.

**Lesson modules teach the concept, not its sub-features** — 27 Aug 2026
The candlesticks module settled at 2 parts: what a candle is, and what it does
not tell you. Named sub-features (long lower wick, long upper wick) were
removed. Once a user understands open, close, high, and low, they can read any
wick themselves. Naming the sub-features was vocabulary teaching, not reading
teaching. The Dojo is where those shapes become meaningful through recognition,
not through being handed a name. This applies to all modules: teach the
concept, not the catalogue of things the concept can produce.

---

## Open questions

Unresolved by design. Answer before building the thing they block.

**What happens when the practice balance hits zero?** Blocks the trader.
"Never trade again" kills the app. "Here is more" is a reset wearing a
disguise. Options include a slow drip, a floor, or a reset the user chooses
deliberately and that is recorded rather than hidden.
