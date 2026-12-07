# The demo page

## Goal

Show the skill working on a real page in the time it takes to load one, and give a developer the install command before they scroll. It serves the repo's one goal: that a stranger installs the skill.

## Phone, 390 px

At rest, after the intro: a header with the skill's name and a GitHub link. Then the headline, one sentence under it, and the install command with one button, all on the light ground, which fills the first screen. Under the panel, a text button that plays the intro again.

On scroll: a dark band with five frames of the intro in a strip that scrolls sideways inside the band. Then three example requests, the four cuts as a list, the checker's report for this page, the install steps, and the footer.

On tap: "Copy the command" copies it and says "Copied." for two seconds. "Play the intro again" reloads the page with the intro on.

## Laptop, 1280 px

The hero is two columns, centred in the height of the first screen: headline and sentence on the left, the install panel on the right. The five frames sit in one row. The requests are three columns of text with no boxes. The report is two columns of rows. One wide layout from 900 px wide and 600 px tall; everything else is the phone layout.

## Content

Title: `Cinematic intro: a Claude Code skill`
Description: `A Claude Code skill that builds a film-style opening for any website from its own name, type and colours. One command to install.`

Header: `Cinematic intro` · `GitHub`

Hero
- h1: `Open your site like a film.`
- `A skill for Claude Code. It reads your project, takes the name, the type and the colours it finds there, and builds a title sequence that plays once, for about six seconds.`
- Panel label: `Install it`
- Command: `claude plugin install gta-6-intro --marketplace kamalesansam/gta-6-intro`
- Button: `Copy the command`. After: `Copied.` on the button, and the same word to a screen reader. If the clipboard is refused: `Could not copy. The command is selected, so copy it by hand.`
- Under the panel: `Needs Claude Code 2.1.292 or later.`
- Text button: `Play the intro again`

Beats (dark)
- h2: `Six seconds, five beats.`
- `Trace` · `The outline of the name draws itself, one letter after another.`
- `Light` · `Light comes up behind the letters and they fill.`
- `Open` · `The letters turn into windows. Through them is this page.`
- `Dive` · `The view flies through the space one letter holds.`
- `Page` · `That letter becomes the page. Nothing has to move.`
- Under the strip: `These are frames of the intro on this page, at the times shown.`
- Images: `site/frames/beat-1` to `beat-5`, stills of this page's own intro held at those times.

Requests
- h2: `Ask for it in one line.`
- `Add a cinematic intro to this site.` → `The short cut, from the name in your header and the colours in your stylesheet.`
- `Make the intro fly through our three studio photos and end on "Open studio, 14 March".` → `A flight through your own pictures, back out to an end card.`
- `The intro is too fast. Slow the drawing down and let the name stand longer.` → `Two numbers in the plan change, and the checker runs again.`

Cuts (dark)
- h2: `Four cuts, by what you have.`
- `Short` · `A name.` · `About 6 s`
- `Scene` · `And one picture, or a silent film.` · `About 8.5 s`
- `Flight` · `And two or three pictures with a doorway in each.` · `About 12 s`
- `Announcement` · `And the words to end on.` · `About 14 s`
- `With no pictures the letters open onto your own page, which is why the short cut can hand over without moving anything.`

Report
- h2: `It is checked in a real browser.`
- `The skill ships a checker. It plays the intro in Chrome and tests every way it can go. This is its report for this page.`
- Rows: from `site/data/check.json`, written by the checker. Each row is the check and what was measured.
- Under the rows: the date, the browser and the graphics chip from the same file, then `Not checked here: a real phone. The checker says the same.`

Install (dark)
- h2: `Install it.`
- `With one command` · the command above.
- `Inside Claude Code` · `/plugin marketplace add kamalesansam/gta-6-intro` then `/plugin install gta-6-intro@gta-6-intro`
- `By hand` · `Copy the folder skills/cinematic-intro from the repo into ~/.claude/skills.`
- `Then ask: "Add a cinematic intro to this site."`
- `What it needs` · `Claude Code. For the checker: Node 20 or later, and Chrome or Edge.`
- `What it does not do` · `No sound. No intro for visitors who ask for less motion. The flight needs pictures you own, made with a doorway in each. The checker drives Chromium only.`
- Button: `See the code on GitHub`

Footer
- `Made by Sam Kamalesan. MIT licence.`
- `The repo is named for the title reveal it takes its craft from. It uses none of that game's art, logo, lettering or music, and is not affiliated with Rockstar Games or Take-Two Interactive.`
- `GitHub` · `Play the intro again`

404
- h1: `This page is not here.`
- `The address may be old, or mistyped.`
- Button: `Back to the start`
- Image: `beat-2`, the lit name.

## Motion

| Moment | Trigger | Reduced motion |
| --- | --- | --- |
| The intro (the skill's own short cut, name `Cinematic intro` on two lines) | First visit in a tab, or `?intro=1` | Does not play. The page is there. |
| Button press and hover | Pointer | Kept: 150 ms, transform only. |
| `Copied.` | Tap | Appears and goes with no movement. |

Nothing else moves. No reveal on scroll.

## Data and states

Inputs: none from the visitor. The report rows come from a file made at build time.

| State | Design |
| --- | --- |
| Empty | n/a. The page has no lists that can be empty: the report file is checked at build, and the build fails without it. |
| Loading | n/a for data: everything is in the HTML. Frames below the fold load lazily into boxes with their size set, on the skeleton colour. |
| Error | Clipboard refused: the command is selected and one sentence says so. |
| Offline | The page is static. Once loaded it works. |
| Slow network | Text first. The intro's script is fetched after the page; if it takes over four seconds the cover lifts by itself. |
| No results | n/a. No search. |
| Permission denied | The clipboard case above. |
| Validation | n/a. No input. |
| Success | `Copied.` for two seconds, then the button's own words. |

## Budget

JS: under 2 kB for the page's own script. The intro engine is fetched only when it plays (20,660 bytes compressed, as shipped). Images: five frames under 20 kB each. Fonts: 61 kB for three files.

## Acceptance criteria

1. The intro on this page is the skill's own starter, unchanged, and its checker reports no failure for this page (A5, E1, F1).
2. At 390 px and 1280 px the install command is on the first screen after the intro (B1).
3. No sideways scroll of the page at 360 px; the frames strip scrolls inside its band (B2).
4. Every colour in the stylesheet is one of the tokens in DESIGN.md (A2).
5. Headlines are Gloock, in sentence case, with no digits; everything else is Instrument Sans (A3).
6. The copy button works, says `Copied.` for two seconds, and has a fallback when the clipboard is refused (D3).
7. With reduced motion the page shows at once and nothing is fetched for the intro (D2).
8. Layout shift for the visit is 0.01 or less with the intro on (B, C).
9. Lighthouse mobile performance is 90 or more with `?intro=0`, and the score with the intro on is reported beside it (C4).
10. The page names no brand but its own, except in the install command, the repo link and the footer line that says it is not affiliated (A4).

## Out of scope

A flight through pictures on this page. A gallery of other people's intros. Analytics.

## Decisions taken

- The page plays the short cut, because it is what a one-line request produces and it needs no pictures.
- The name the intro draws is the skill's own, `Cinematic intro`, on two lines so it is large on a phone.
- The first screen is one light ground from top to bottom, so the letters of the intro open onto light wherever they stand. The install panel was dark in the first build and the letters over it opened onto nothing.
- The hero is at least the height of the first screen (`100svh` less the header). On a short hero the dark band below came up into the letter the view flies through, and the opening was half light and half dark.
- The accent is 1.70 to 1 against the page and 8.56 to 1 against the dark. So on the light ground the primary button carries a 2 px dark edge.

## Owner decisions and exceptions

- 2026-12-07, repo name. Sam chose it in his own words: "GTA 6 Intro". The slug is `gta-6-intro`. The skill inside keeps the plain name `cinematic-intro`.
- 2026-12-07, the private project the technique was first built for is not named or shown. Sam: "Keep it out."
- Pending, default shipped: the page's own intro and headline do not use the game's name. It appears only in the install command, the repo link and the not-affiliated line. If Sam wants the name drawn as the page's title, the change is the `text` in `site/intro/start.js` and the header.
- Pending, default shipped: analytics. The page ships with none, so no visit is counted and no consent is needed. If Sam wants visits counted, a cookieless counter is added and this line becomes its record.
- Exceptions to the owner's design rules, all inside the intro and all part of the style Sam asked this skill to make: a full-screen opening on load (rules 34 and 39), light and glow round the lettering (10), the accent used as that light (6), and drawing on a canvas each frame where the rules ask for transform and opacity (38). If withdrawn, the page ships with no intro and the frames strip becomes the hero.
