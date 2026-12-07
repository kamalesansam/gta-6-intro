# DESIGN.md: the demo page

Sources of truth, in order: the owner's design rules (private; cited here by rule number only), this file, the spec in `docs/specs/demo.md`. If this file and a source disagree, the source wins and this file is fixed.

This file covers the demo page in `site/`. It does not bind what the skill builds for other people: an intro takes its colours and type from the project it is built for.

## 1. Visual theme and atmosphere

The page is a title card. A film's titles are light lettering on a dark card, set large, with nothing else on the card. So the page is two grounds only, one voice set large, and long quiet stretches.

Pages are the colour of old title-card paper, a faint blush. Bands are a night blue. One idea to a screen.

Mood: dusk, hush, lettered, unhurried, exact.

## 2. Colour palette and roles

| Token | Hex | Role |
| --- | --- | --- |
| `--page` | `#f6e8e6` | The light ground, and text on the dark ground |
| `--dark` | `#101a2c` | The dark ground, and text on the light ground |
| `--accent` | `#ffa033` | The fill of the primary button, and focus rings. In the intro, the light round the lettering |
| `--skeleton` | `color-mix(in srgb, var(--dark) 12%, var(--page))` | Boxes that wait for a picture |
| `--rule` | `color-mix(in srgb, var(--dark) 20%, var(--page))` | Hairlines between rows on the light ground |
| `--rule-dark` | `color-mix(in srgb, var(--page) 20%, var(--dark))` | Hairlines between rows on the dark ground |
| `--soft` | `color-mix(in srgb, var(--dark) 72%, var(--page))` | Secondary text on the light ground |
| `--soft-dark` | `color-mix(in srgb, var(--page) 75%, var(--dark))` | Secondary text on the dark ground |

Measured contrast:

| Pair | Ratio |
| --- | --- |
| `--dark` on `--page`, and `--page` on `--dark` | 14.59 |
| `--dark` on `--accent` (button text) | 8.56 |
| `--accent` on `--dark` (button fill, focus ring) | 8.56 |
| `--accent` on `--page` | 1.70, so the accent is never used on the light ground alone |
| `--soft` on `--page` | 6.34 |
| `--soft-dark` on `--dark` | 8.59 |

Rules that follow from the numbers:

- On the dark ground the primary button is the accent alone. On the light ground it also carries a 2 px `--dark` edge, which is what gives it its 3 to 1.
- The focus ring is two-tone everywhere: a 2 px `--dark` ring (on the dark ground, a `--page` ring) drawn by `::after` inside a 2 px accent outline. No `box-shadow`.
- No other colour exists. No gradients, no shadows, no tints beyond the five mixes above.

```css
:root {
  --page: #f6e8e6;
  --dark: #101a2c;
  --accent: #ffa033;
  --skeleton: color-mix(in srgb, var(--dark) 12%, var(--page));
  --rule: color-mix(in srgb, var(--dark) 20%, var(--page));
  --rule-dark: color-mix(in srgb, var(--page) 20%, var(--dark));
  --soft: color-mix(in srgb, var(--dark) 72%, var(--page));
  --soft-dark: color-mix(in srgb, var(--page) 75%, var(--dark));
}
```

## 3. Typography

| Job | Family | Weight | File | Bytes |
| --- | --- | --- | --- | --- |
| The voice: h1 and h2 | Gloock | 400 | `site/fonts/gloock-400.woff2` | 26,356 |
| The fittings: everything else | Instrument Sans | 400 | `site/fonts/instrument-sans-400.woff2` | 16,860 |
| | Instrument Sans | 600 | `site/fonts/instrument-sans-600.woff2` | 17,408 |

Three files, 60,624 bytes. Both families are under the SIL Open Font License; the licence texts are beside the files. Latin subsets from Fontsource 5.3.1.

Why these two: Gloock is a high-contrast display serif with real stems, so its letters are wide enough to be windows, which is what the intro does with them. Instrument Sans is a plain grotesque with tabular figures for the timecodes. Cap heights are 0.750 and 0.720, close enough to share a line. Instrument Sans has the higher x-height (0.510 against 0.508) and carries everything under 17 px.

Gloock has one weight. It is never asked for bold, and `font-synthesis: none` is set.

Scale, generated from `slope = (max - min) / 890`, `intercept = min - slope * 390`:

| Token | Phone to laptop | Value |
| --- | --- | --- |
| `--fs-hero` | 36 to 80 px | `clamp(2.25rem, 1.045rem + 4.944vw, 5rem)` |
| `--fs-h2` | 32 to 56 px | `clamp(2rem, 1.343rem + 2.697vw, 3.5rem)` |
| `--fs-lede` | 19 to 24 px | `clamp(1.1875rem, 1.051rem + 0.562vw, 1.5rem)` |
| `--fs-prose` | 17 to 18 px | `clamp(1.0625rem, 1.035rem + 0.112vw, 1.125rem)` |
| `--fs-label` | 14 px | `0.875rem` |
| `--fs-button`, `--fs-input` | 16 px | `1rem` |
| `--fs-small` | 13 to 14 px | `clamp(0.8125rem, 0.785rem + 0.112vw, 0.875rem)` |

Leading: hero 1, h2 1.05, lede 1.35, prose 1.45, UI 1.4, small 1.5. Tracking: hero and h2 -0.015em, everything else 0. Measure: prose 34rem; the hero 11 zeros of Gloock and an h2 18, both with `text-wrap: balance`. Those two are written in em (`7.23em`, `11.83em`; a zero of Gloock is 0.657 em), because a measure in `ch` is taken from whichever face is showing and would change width when Gloock arrives.

Numerals: timecodes, lengths and measured values are Instrument Sans with `font-variant-numeric: tabular-nums`. No digits in an h1 or h2.

Loading: self-hosted WOFF2, `font-display: swap`, Gloock preloaded (it sets the largest text on the first screen). Fallbacks matched from the shipped files, one set for each kind of system, since no one system face is everywhere:

| Web face | Fallback face | Stands in on | size-adjust | ascent | descent | line-gap |
| --- | --- | --- | --- | --- | --- | --- |
| Gloock | Georgia Bold | macOS, Windows, iOS | 90.79% | 107.39% | 24.78% | 0% |
| Gloock | Times New Roman Bold, Liberation Serif Bold, Tinos Bold (one set of widths) | Linux, ChromeOS | 109.44% | 89.09% | 20.56% | 0% |
| Gloock | Noto Serif Bold | Android | 91.48% | 106.58% | 24.6% | 0% |
| Instrument Sans 400 | Arial, Liberation Sans, Arimo (one set of widths) | macOS, Windows, iOS, Linux, ChromeOS | 103.25% | 93.95% | 24.21% | 0% |
| Instrument Sans 600 | Arial Bold, Liberation Sans Bold, Arimo Bold | the same | 98.15% | 98.83% | 25.47% | 0% |
| Instrument Sans 400 | Roboto | Android | 102.7% | 94.45% | 24.34% | 0% |
| Instrument Sans 600 | Roboto Medium, or Roboto | Android | 104.62% | 92.71% | 23.9% | 0% |

A system that has none of a face's fonts goes on to the next family in the list. Measured on the built page with the web fonts held back: no block in the first screen moves, at seven widths from 360 to 1512, in the macOS, the Linux and the Android set (the Android faces from the font files, not on a device). With no fallback face at all, the command wraps to a third line at 360.

## 4. Component stylings

- **Focus ring.** `outline: 2px solid var(--accent); outline-offset: 4px`, with a 2 px inner ring by `::after` in the text colour of the ground it is on.
- **Primary button.** Accent fill, with a 2 px `--dark` edge when it stands on the light ground, `--dark` text, Instrument Sans 600 at 16 px, 48 px tall, 24 px side padding, square. Hover `translateY(-1px)`, press `scale(0.98)`, 150 ms on `--ease-standard`. No change of opacity or tint.
- **Text button and link.** Instrument Sans 600, no fill, no border, an underline at a 3 px offset on hover and focus. Hit area 44 px tall at least.
- **The command.** A read-only field: label above in 14 px 600, the command in 16 px 400, wrapping between its words and never inside one, a 1 px rule round it in the ground's own rule colour. Not a terminal: no prompt sign, no window buttons, no monospace.
- **Copied.** The button's words change to `Copied.` for two seconds and change back. Nothing moves. The same words go to a polite live region.
- **Error line.** One sentence, one next action: `Could not copy. The command is selected, so copy it by hand.`
- **Frame.** A still of the intro in a box of its own shape, on the skeleton colour until it loads, with its timecode and name under it. Square corners.
- **Row.** A check and what was measured, on one line where there is room, separated by a hairline. A `dl`.
- **Timecode.** Instrument Sans 600, tabular, as `0:04.7`.
- **404.** One headline, one sentence, one button back, one frame of the intro.

## 5. Layout principles

Spacing scale: 8, 12, 16, 24, 32, 48 px (`--s1` to `--s6`), plus `--s7: 96px`, used only between a band's edge and its content on the wide layout. Side inset `clamp(16px, 3.5vw, 56px)`. `gap` on flex and grid; no margins between siblings.

Named sizes that are not spacing: `--tap: 44px`, `--button: 48px`, `--header: 56px`.

One wide layout at `(min-width: 900px) and (min-height: 600px)`. Everything else is the phone layout. Tested at 360, 390, 430, 768, 1024, 1280.

Radius: `--radius-none: 0` everywhere. There is no rounded panel on this page.

## 6. Depth and elevation

Depth comes from the two grounds and from the frames of the intro. No shadows.

| Layer | z-index |
| --- | --- |
| The page | auto |
| Skip link, when focused | 10 |
| The intro's sheet, while it plays | 2147483000 |

## 7. Do's and don'ts

Do: keep one idea to a screen; let the headline be the largest thing; say what was measured and how.

Do not: add a third colour, a gradient, a shadow, an icon, a card with a border, a pill, a code window, a reveal on scroll, or a number that was not measured. Rule numbers this page is checked against: all of 1 to 45, with the exceptions below.

Exceptions, all inside the intro, which is the style this repo exists to make: a full-screen opening on load (34, 39), light and glow round the lettering (10), the accent used as that light (6), drawing on a canvas each frame where the rules ask for transform and opacity (38). Recorded with dates in `docs/specs/demo.md`.

## 8. Responsive behaviour

- Phone layout: one column, the hero's content in the middle of the first screen's height, like a title on its card. The frames strip scrolls sideways inside its band with scroll snap; the page itself never scrolls sideways.
- Wide layout: the hero is two columns, centred in the same way, the frames are one row of five, the requests are three columns, the report and the install steps are rows with the label on the left.
- `svh` for the two full-height screens. The hero is at least `100svh` less the header, so the first screen is one ground on any screen and the intro's letters open onto light alone. The 404 page is the other. `env(safe-area-inset-*)` on the side inset. Tap targets 44 px at least.

## 9. Agent prompt guide

```
grounds  --page #f6e8e6   --dark #101a2c      accent --accent #ffa033 (dark ground only)
voice    Gloock 400 (h1, h2, sentence case, no digits; measures in em, never ch)
fittings Instrument Sans 400 / 600 (all else; tabular for numbers)
space    8 12 16 24 32 48 (96 for bands, wide only)   inset clamp(16px, 3.5vw, 56px)
radius   0      motion  cubic-bezier(0.2, 0, 0, 1), 150 ms press
```

Prompts that work:

- "Add a row to the report. Take the value from `site/data/check.json`; do not type a number."
- "Set a new band. Dark follows light. One h2 in Gloock, one sentence, then the content. No boxes."
- "Change the intro on this page only through `site/intro/start.js` and the three `--intro-*` variables."

Before handing off: screenshots at 390 and 1280, the intro checker on the built page, a search for em dashes, emojis and any hex that is not a token.

## 10. Motion

`--ease-standard: cubic-bezier(0.2, 0, 0, 1)`, `--dur-press: 150ms`.

| Moment | What moves | Reduced motion |
| --- | --- | --- |
| The intro | The skill's short cut, about six seconds, once a visit | Does not play |
| Button hover and press | 1 px lift, 0.98 scale | Kept |
| Copied | Words only | Same |

The intro has a Skip button and ends by itself, so nothing on the page moves for more than five seconds without a way to stop it.
