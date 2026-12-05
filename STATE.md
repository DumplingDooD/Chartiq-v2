# CHARTIQ V2 - STATE.md
# Regenerated 29 August 2026 by reading every file on disk in full.
# Nothing in this file is carried over from a previous version without re-verification.
# Anything that could not be confirmed by reading a file is marked UNVERIFIED.

Current git branch: codex/dojo-volume-review (not main).
Git remote origin: https://github.com/DumplingDooD/Chartiq-v2.git (verified with `git remote -v`).
Uncommitted changes at the time of writing: CLAUDE.md, STATE.md, app.jsx, index.html, lessons/candlesticks.js, visuals/candlesticks.js are modified. visuals/_chart_core.js, PRODUCT.md, .gitignore, .DS_Store are untracked.

---

## visuals/

| File | Lines | Registers in VisualRegistry | Key functions / components | Notes |
|---|---|---|---|---|
| _chart_core.js | 78 | Nothing (defines `window.ChartCore`, not a visual) | `boundsFromCandles`, `createPriceScale`, `createIndexScale`, `drawOhlcCandle`, `drawCandleSeries` | Shared canvas helpers. No issues found. |
| candlesticks.js | 682 | `candle_intro`, `candle_bull`, `candle_bear`, `candle_context`, `candle_strip` (via `Object.assign`), `candle_labels` (separate direct assignment line) | `CandleIntroVisual`, `CandleSeriesVisual`, `CandleBullVisual`, `CandleBearVisual`, `CandleContextVisual`, `CandleStrip`, `CandleLabelVisual`, `drawCandleVolumeBar` (local helper) | Also sets `window.ChartiqDrawOhlcCandle = window.ChartCore.drawOhlcCandle` (line 115). Hardcoded real-looking BTC data arrays: `BULL_DATA`, `BEAR_DATA`, `RANGE_DATA`, `FALL_DATA`. See findings below re: `candle_context` being unused and the `candle_labels` completion wiring. |
| macd.js | 171 | `macd_signals` (direct assignment) | `MacdSignalsVisual({ state })` | Entirely a hand-built static SVG (paths and rects with literal coordinates), not drawn through ChartCore. Uses `window.anime` for a looping pulse animation on bull/bear crossover points. See finding below: the `state` branch only recognises `"bull"`/`"bear"`, so the three `whatitis` parts that also use this visualKey never trigger a pulse. |
| moving_averages.js | 401 | `ma_intro`, `ma_ema_compare`, `ma_bull`, `ma_bear` (via `Object.assign`) | `getMovingAverageChartFrame` (local helper, not global), `MovingAverageVisual`, `MovingAverageChart`, `MaIntroVisual`, `MaEmaCompareVisual`, `MaBullVisual`, `MaBearVisual` | Contains a large hardcoded historical BTC dataset, `MOVING_AVERAGE_DATA` (39 days, with `sma15`/`ema15` fields). `MovingAverageChart` depends on `window.ChartiqDrawOhlcCandle`, which is only set by `visuals/candlesticks.js` (see note above), not by `_chart_core.js` itself. This is an implicit cross-file dependency that only works because of script load order in `index.html`. |
| rsi.js | 162 | `rsi_signals`, `rsi_bear_lag`, `rsi_bull_lag` (three separate direct assignments) | `RsiSignalsVisual`, `RsiBearLagVisual`, `RsiBullLagVisual` | Same pattern as macd.js: fully hand-built static SVGs with literal coordinates, no ChartCore usage. |
| support_resistance.js | 382 | `sr_intro`, `sr_support`, `sr_resistance`, `sr_flip` (via `Object.assign`) | `createSrRandom` (seeded PRNG), `bridgeSegment`, `buildPath`, `pathToCandles`, `buildSrChart`, `SrChartVisual`, `SrIntroVisual`, `SrSupportVisual`, `SrResistanceVisual`, `SrFlipVisual` | Candle data here is procedurally generated (seeded Gaussian random walk), not real market data, unlike candlesticks.js/moving_averages.js. No ticker or date is shown on these charts. See finding below on how this reads against PRODUCT.md's data rules. |
| trendlines.js | 149 | `trendline_intro`, `trendline_bull`, `trendline_bear` (via `Object.assign`) | `getPricePoints`, `getTrendlineGeometry`, `TrendlineVisual`, `TrendlineIntroVisual`, `TrendlineBullVisual`, `TrendlineBearVisual` | Read in full: this file is complete. The previous STATE.md flagged it as "suspiciously small, may be incomplete." That flag is wrong; it's just a simpler visual with no large embedded dataset or SVG path, so it's naturally smaller than its siblings. Corrected below. |
| volume.js | 142 | `volume_intro`, `volume_bull`, `volume_bear` (via `Object.assign`) | `VolumeVisual`, `VolumeIntroVisual`, `VolumeBullVisual`, `VolumeBearVisual` | Hand-coded canvas drawing using relative (0 to 1) proportions passed as props, not ChartCore, not real market data (illustrative shapes only). |

`bollinger_bands.js` does not exist under `visuals/`. Confirmed by directory listing.

---

## lessons/

Each file pushes objects onto `window.ChartiqLessons`. Part `type` values seen across all lesson files: `"whatitis"` and `"signals"` only.

| File | Lines | Parts | visualKeys referenced | Notes |
|---|---|---|---|---|
| candlesticks.js | 26 | 2: part 1 `whatitis` (candle_intro), part 2 `whatitis` with `requiresCompletion: true` (candle_labels) | candle_intro, candle_labels | Only module with no `type: "signals"` part. See finding below on whether this is deliberate. |
| macd.js | 59 | 4: parts 1 to 3 `whatitis`, part 4 `signals` (bull/bear) | macd_signals (all 4 parts) | Header comment (lines 1 to 5) says the shared visual "reads the state prop to know which crossover point(s) to highlight for each part." Not accurate for parts 1 to 3, see finding below. |
| moving_averages.js | 73 | 5: parts 1 to 4 `whatitis`, part 5 `signals` | ma_intro, ma_ema_compare, ma_bull, ma_bear | All four registered visualKeys are referenced somewhere in this file. Nothing orphaned. |
| rsi.js | 61 | 4: parts 1 to 3 `whatitis`, part 4 `signals` | rsi_signals, rsi_bear_lag, rsi_bull_lag | All three registered visualKeys are used. |
| support_resistance.js | 71 | 5: parts 1 to 4 `whatitis`, part 5 `signals` | sr_intro, sr_support, sr_resistance, sr_flip | All four registered visualKeys are used. |
| trendlines.js | 71 | 5: parts 1 to 4 `whatitis`, part 5 `signals` | trendline_intro, trendline_bull, trendline_bear | All three registered visualKeys are used. |
| volume.js | 40 | 2: part 1 `whatitis`, part 2 `signals` | volume_intro, volume_bull, volume_bear | All three registered visualKeys are used. |

`bollinger_bands.js` does not exist under `lessons/`. Confirmed by directory listing.

---

## exercises/

Both files push objects onto `window.ChartiqExercises`. Every exercise object in both files uses `type: "spot"`. No other exercise type exists anywhere in the repo.

| File | Lines | Exercise count | visualKeys used | Notes |
|---|---|---|---|---|
| candlesticks.js | 274 | 10 | candle_strip (with chartData: context/target/continuation), candle_bull, candle_bear | candle_bull/candle_bear exercises pass no chartData, consistent with those visuals now rendering fixed hardcoded data. |
| volume.js | 318 | 8 | candle_strip only (chartData includes a `volume` field per candle) | |

`exercises/trendlines.js`, `support_resistance.js`, `moving_averages.js`, `macd.js`, `rsi.js`, `bollinger_bands.js` do not exist. Confirmed by directory listing. Only 2 of 8 modules have exercises on disk.

---

## app.jsx

1040 lines. This is the engine file described by CLAUDE.md's "record player rule."

Key pieces confirmed by reading the file in full:
- Part-type router `PartScreen` handles five types: `whatitis` (`WhatItIsPart`), `signals` (`SignalsPart`), `real` (`RealPart`), `build` (`BuildPart`), `spot` (`SpotPart`), plus `UnknownPart` as a fallback.
- **`real` and `build` types are fully implemented in the engine but are never used anywhere in `lessons/*.js` or `exercises/*.js`.** Confirmed by checking every lesson and exercise file: only `whatitis`, `signals`, and `spot` appear. Dead code paths, engine-ready but no content written for them yet.
- `WhatItIsPart` (around line 119) has a `part.requiresCompletion` branch: when true, it holds local `animDone` state, gates `nextUnlocked` on it, and passes `{ complete: () => setAnimDone(true) }` as the `state` prop to `VisualFrame` instead of a plain string. When falsy, `nextUnlocked` is always `true` and `state` is `{}`. This is a recent addition; `lessons/candlesticks.js` part 2 is the only lesson part in the repo currently using `requiresCompletion: true`, and `visuals/candlesticks.js`'s `CandleLabelVisual` is the only visual that calls `props.state?.complete?.()`. Traced end to end, this wiring works.
- Tabs: `Home`, `Learn`, `Trade`, `Dojo`, `Profile` (`TabBar`, line ~539). Of these, **Home, Learn, and Dojo are functionally implemented** (`HomeScreen`, `ModuleListScreen`/`LearnScreen`, `DojoScreen` with real shuffled exercise sessions). **Trade and Profile are static placeholders** (`PlaceholderScreen` with fixed title/subtext, no interactivity).
- Token logic found: `const earnedTokens = parts.length * 10;` in `LearnScreen`, shown once on the module completion screen as "You earned {earnedTokens} tokens." That is the only token-related code in the file. No persistent balance, no daily allocation, no spend/stake logic, no Trade-screen integration exists.
- No `fetch(`, no reference to Binance or any live price API anywhere in the file (checked with a repo-wide grep across app.jsx, visuals/, lessons/, exercises/, index.html: no matches).
- Dev bar (`DevBar`) only renders when `isLocalDevelopment()` is true (hostname is localhost or 127.0.0.1), with Skip and Reset buttons, styled with the `#FF6B35` dev-only colour from CLAUDE.md's palette.
- Styles object (`styles`, from line ~659) is a single large plain-object stylesheet, inline-style only, consistent with CLAUDE.md's "no CSS frameworks" rule.

---

## index.html

62 lines. Loads React 18, ReactDOM 18, Babel standalone, and animejs from CDN (all external, all already present, none of this was added by any of my recent edits). Script load order for local files:

```
visuals/_chart_core.js
visuals/candlesticks.js
visuals/volume.js
visuals/trendlines.js
visuals/support_resistance.js
visuals/moving_averages.js
visuals/macd.js
visuals/rsi.js
lessons/candlesticks.js
lessons/volume.js
lessons/trendlines.js
lessons/support_resistance.js
lessons/moving_averages.js
lessons/macd.js
lessons/rsi.js
exercises/candlesticks.js
exercises/volume.js
app.jsx
```

`_chart_core.js` loads first, before any visuals file. All `visuals/*.js` load before all `lessons/*.js`, which load before all `exercises/*.js`, which load before `app.jsx`. No script tags exist for `bollinger_bands.js` anywhere (consistent with it not existing on disk yet).

---

## Root docs

| File | Lines | Notes |
|---|---|---|
| CLAUDE.md | 255 | Read in full from disk. Its "Project overview" section (lines 21 to 26) still describes the content model as three single files: `visuals.jsx`, `lessons.jsx`, `app.jsx`. That does not match the actual repo, which splits visuals and lessons into per-module files under `visuals/` and `lessons/`, plus a separate `exercises/` directory that CLAUDE.md's overview doesn't mention at all. See finding below. |
| PRODUCT.md | 251 | Read in full from disk. File permission is owner-only (`-rw-------`), unlike the other three root docs. Contains an append-only decision log; the newest entry is "Lesson modules teach the concept, not its sub-features" (27 Aug 2026), which matches what's actually on disk in `lessons/candlesticks.js` (2 parts, no named sub-features). |
| README.md | 12 | Read in full. Describes the same stale single-file model as CLAUDE.md's overview (`lessons.jsx`, `visuals.jsx`), not the current per-module directory structure. Also stale. |
| STATE.md | (this file) | Being replaced entirely by this write. Previous version was 280 lines. See corrections list below for what changed and why. |

---

## Findings: incomplete or suspicious

1. **Em dash rule is being broken repo-wide.** CLAUDE.md states, twice, with "zero tolerance": never use an em dash anywhere in any file, content or comments or strings. A repo-wide search found em dashes (—) in:
   - `lessons/moving_averages.js` (3 instances, inside lesson explanation copy shown to users)
   - `exercises/candlesticks.js` (13 instances, inside confirm/hint/answer text)
   - `exercises/volume.js` (16 instances, inside confirm/hint/answer text)
   - `PRODUCT.md` (14 instances, all in the title and decision-log entry headers)
   This is real, user-facing content in the lesson and exercise copy, not just documentation. Flagging as-is; not fixed, since this read-and-report task didn't ask for edits.

2. **CLAUDE.md and README.md describe an outdated file structure.** Both say content lives in single files `visuals.jsx` and `lessons.jsx`. The actual, current structure is `visuals/[module].js`, `lessons/[module].js`, and `exercises/[module].js`, confirmed by directory listing and by every file read above. CLAUDE.md is supposed to win conflicts, but this specific section is just factually behind the repo as it exists on disk.

3. **CLAUDE.md's repo URL doesn't match git.** CLAUDE.md says `github.com/DumplingDooD/Chartiq`. `git remote -v` returns `github.com/DumplingDooD/Chartiq-v2.git`. Unverified which name is actually intended as canonical.

4. **Previous STATE.md's flag on `visuals/trendlines.js` was wrong.** It called the file "suspiciously small... may be incomplete... verify before use." Having now read it in full, it's a complete, working file. It's smaller than its siblings only because it doesn't embed a large dataset or hand-built SVG path the way macd.js, rsi.js, and moving_averages.js do.

5. **`candle_context` visualKey is registered but never referenced.** `visuals/candlesticks.js` registers `candle_context` (`CandleContextVisual`), but no file under `lessons/` or `exercises/` references that key anywhere in the repo. It's a working but currently orphaned visual.

6. **`lessons/macd.js`'s header comment overstates what the shared visual does.** The comment (lines 1 to 5) says the `macd_signals` visual "reads the state prop to know which crossover point(s) to highlight for each part." In `visuals/macd.js`, `MacdSignalsVisual` only lights up a pulse when `state === "bull"` or `state === "bear"`, values that only ever come from the `type: "signals"` part (part 4). The three `type: "whatitis"` parts (1 to 3) that also use `macd_signals` never pass a value that matches, so they never show a highlighted pulse. This looks like a half-finished feature, working as described only for one of the four parts that use it.

7. **`support_resistance.js` visuals use synthetic, not real, price data.** Candle paths come from a seeded Gaussian random walk (`createSrRandom`), not real market history like `candlesticks.js`'s or `moving_averages.js`'s hardcoded BTC arrays. No ticker or date is shown on these charts, so this may fall inside PRODUCT.md's stated exception ("illustrative data is acceptable only where the point being taught is a shape rather than an event"). Flagging as worth a product-intent judgment call, not asserting it's wrong.

8. **`lessons/candlesticks.js` is the only module with no `signals`-type part.** Every other module (volume, trendlines, support_resistance, moving_averages, macd, rsi) has exactly one. Unverified whether this is a deliberate outcome of PRODUCT.md's 27 Aug decision to cut candlesticks down to 2 parts, or an unfinished gap.

9. **`real` and `build` part types are dead code.** Fully implemented in `app.jsx` (`RealPart`, `BuildPart`), but no lesson or exercise file anywhere uses `type: "real"` or `type: "build"`.

10. **Two root docs have restrictive file permissions.** `PRODUCT.md` and `STATE.md` are `-rw-------` (owner read/write only); `CLAUDE.md` and `README.md` are `-rw-r--r--`. Noted as an observed disk fact; unverified whether intentional.

---

## Corrections made to this file versus the previous STATE.md

- Removed the incompleteness flag on `visuals/trendlines.js`. Verified false by reading the full file (see finding 4).
- Removed the token economy section's framing as locked, working fact. It described tokens funding paper trades, a daily 50-token allocation, and Trade-screen spend logic. None of that exists in `app.jsx`; the only real code is a one-time `parts.length * 10` shown on a module's completion screen. Re-labelled as aspirational/not yet built.
- Corrected the navigation section. Previous version said "two tabs functional at launch: Learn and Trade." Verified against `app.jsx`: Home, Learn, and Dojo are functional; Trade and Profile are placeholders.
- Corrected the repo URL discrepancy explicitly rather than silently picking one (see finding 3).
- Added the `requiresCompletion` / `CandleLabelVisual` completion-callback mechanism, which the previous STATE.md predates entirely.
- Added the em dash violations, the `candle_context` orphan, the `macd_signals` header-comment mismatch, and the dead `real`/`build` part types, none of which appeared in the previous version.

---

## Missing / not yet built (confirmed via directory listing)

- `lessons/bollinger_bands.js`: does not exist.
- `visuals/bollinger_bands.js`: does not exist.
- `exercises/trendlines.js`, `exercises/support_resistance.js`, `exercises/moving_averages.js`, `exercises/macd.js`, `exercises/rsi.js`, `exercises/bollinger_bands.js`: none exist. Only `exercises/candlesticks.js` and `exercises/volume.js` are present.

---

## Unverified

- Whether `github.com/DumplingDooD/Chartiq` (named in CLAUDE.md) or `github.com/DumplingDooD/Chartiq-v2` (the actual git remote) is the intended canonical repo name.
- Whether `chart-lee.netlify.app` currently serves this codebase. Cannot be checked from local files.
- Whether a Binance API integration for live BTC/USD price is planned or in progress elsewhere; no trace of it exists in this repo (`fetch(` and "binance" both return zero matches repo-wide).
- Whether `lessons/candlesticks.js` having no `signals` part is deliberate or an in-progress gap.
- Whether the restrictive permissions on `PRODUCT.md` and `STATE.md` are intentional.
