---
name: cinematic-intro
description: Build a cinematic opening for a website or web app. The brand's name draws itself in light on a dark sheet, its letters open into windows, and the view flies through one of them onto the page, or on through the owner's own pictures and back out to an end card. Use this whenever someone asks for an intro, an opening animation, a title sequence, a logo or wordmark reveal, a splash screen, a preloader that is really a show, a "coming soon" or launch reveal, or says they want their site to open like a film, a trailer or a game. Works in any stack (plain HTML, Astro, Next.js, React with Vite, Vue, Nuxt, SvelteKit, a theme). Also use it to change, slow down, shorten, restyle, check or remove an intro made with it. It ships a tested canvas starter and a checker that plays the result in a real browser, so prefer it to building an intro from scratch.
license: MIT
compatibility: The checker needs Node 20 or later, the playwright-core package, and Chrome or Edge installed. The intro itself needs nothing.
---

# Cinematic intro

An intro of this kind is a short title sequence. It plays over a page once, then hands the page over. This skill carries a tested way to build one: a small canvas engine, the rules for wiring it into any stack, the choreography, and a checker that plays the result in a real browser.

Its files are in this skill's folder, written `${CLAUDE_SKILL_DIR}` below. If that name reaches you unfilled, it is the folder this file is in.

- `assets/starter/`: the working intro. `intro.js` (the engine), `intro.css` (the sheet), `gate.js` (decides whether it plays), `start.js` (the plan), `index.html` (all of it wired into one plain page), `intro.d.ts`.
- `scripts/check-intro.mjs`: plays an intro in a real browser and checks every way it can go.
- `references/plan.md`: every option of the plan, with a plan for each cut.
- `references/integration.md`: how to wire it into each stack. Read the part for the stack you find.
- `references/choreography.md`: pace, which letter to enter, and how to compose pictures. For the short cut its first three sections are enough. Read all of it before any intro with pictures.
- `references/checking.md`: what the checker proves, what it cannot, and how to look.

## What it plays

On a dark sheet that covers the page:

1. **Trace.** The outline of the name draws itself, one letter after another, in a line of light.
2. **Light.** Light comes up behind the letters and they fill.
3. **Open.** The letters turn into windows. Through them is the page itself, or the first picture.
4. **Dive.** The view glides to one letter and flies through the space it holds.
5. **Worlds**, only with pictures. It flies on at one steady speed through one to three scenes, each seen first through a doorway in the one before, and comes to rest.
6. **Card**, only when there is something to announce. It rushes back out through the letters of a second title, which close and light, with a line under them.
7. **Hand-over.** With no pictures, the letter it flew through becomes the page, so nothing has to move. With pictures, the sheet lifts off the page.

There are four cuts, by what the owner has:

| Cut | Needs | Plays | Lasts about |
| --- | --- | --- | --- |
| Short | a name | 1 to 4, then 7 | 6 s |
| Scene | and one picture or silent film | 1 to 5, then 7 | 8.5 s |
| Flight | and two or three pictures with doorways | 1 to 5, then 7 | 12 s |
| Announcement | and the words to end on | 1 to 7 | 14 s |

Default to the short cut. It needs nothing the project does not already have, it is the only one that hands over without a seam, and it is short enough that nobody reaches for Skip.

## The bar

Every intro this skill makes is held to these. The checker tests each one that a machine can test.

- **It plays once a visit, on the page it belongs to.** A reload or a second page does not replay it. An intro seen twice is an obstacle.
- **It can always be left.** Skip is on screen from the first frame, at least 44 px each way, and Escape does the same.
- **It is short.** Under 8 seconds, unless the owner asked for a flight and knows how long it runs.
- **It stays away when it is not wanted.** Reduced motion, data saver, a link to a place on the page, or no JavaScript: no intro, and none of its code or pictures is downloaded. Reduced motion gets the page, not a slower intro.
- **It covers from the first paint.** The page is never seen and then hidden.
- **It hands over without moving anything.** The hand-over itself shifts nothing. The checker sums every shift in the visit and allows 0.01, which leaves room for the page's own settling, such as a font arriving.
- **It cannot strand a visitor.** If its script or a picture never arrives, the page appears by itself.
- **While it plays it is a dialog.** The page behind is inert, Tab reaches Skip, and afterwards the keyboard lands on the page.
- **It holds on every screen.** 360 px wide, a phone on its side, a very wide monitor.
- **It costs the page nothing.** The engine loads only when it will play, after the page's own content. No library is added.
- **It uses only what belongs to the owner.** Their name, type, colours and pictures. Nothing from a film or a game, even when one is named as the reference.

## How to work

### 1. Read the project before asking anything

Most of the brief is already in the code. Find:

- **The stack**, and where the home page and its `<head>` live.
- **The name as it is drawn**: the logo's text, the `<title>`, the header. An SVG logo counts. Use the short form people say, not the legal name.
- **The display face and weight**: what the `<h1>` is set in, and how fonts load.
- **The colours**: the dark neutral, the light neutral, the accent, by token name.
- **The first screen of the home page**: is it light or dark, and what sits in the middle of it. With no pictures, that is what the letters open onto.
- **Pictures or film the project already owns**, such as its hero image.
- **An intro that is already there.** Search for `data-intro`, `intro:seen` and an `intro` folder. If this skill made it, change that one (see "Changing one later") and wire nothing twice: two gates cover the page twice. If the project has some other opening or preloader, say what you found, and replace it only if that is what was asked.
- **The project's own rules**: `CLAUDE.md`, `AGENTS.md`, `DESIGN.md`, a brand guide. If one of them forbids something an intro needs (a full-screen opening, glow, motion on load), say which rule once, build what was asked, and record the exception where the project records such things.
- **A Content-Security-Policy.** The gate is an inline script.

### 2. Settle the brief, asking at most once

You need five things: the name, an optional line to set under it, whether there is something to announce at the end, which pictures are the owner's to use, and how long it may run.

If the request and the project answer them, do not ask. Build the short cut and say what you chose. Ask, in one message, only for what nothing can tell you: usually just the name, when the project is empty or has several. If the project has no page at all, make the smallest honest one (the name as a heading, and the owner's own sentence if they gave one) and say that you did. Never invent a tagline, a product claim or a picture to fill the gap.

A project with no brand yet has no colours or type to take. Keep the starter's own three colours, which were chosen to work together, and set the name in a serif the visitor's system already has (`Georgia, serif`, at 700), since there is no font file to load. Say in the report that both are stand-ins, and which two places change when the brand arrives: the three variables in `intro.css`, and `family` and `weight` in `start.js`.

The reason to show before asking: someone who asks for an intro wants to see one, and taste shows up when they watch it. Pace above all. Expect "slower" or "faster" after the first showing, and treat it as the normal next step, not a failure. The dials are in "Changing one later".

If they name a film, a game or another site as the reference, study its craft: the order of the beats, the timing, how the layers move. Take none of its art, logo, lettering, music or name. The result has to belong to the owner.

### 3. Pick the cut

Pick by what exists, not by what would impress. One good photograph makes a scene. A flight needs pictures made for it, with a doorway in each; `references/choreography.md` says what that takes. If the owner asked for a flight and has no such pictures, build the short cut now and tell them what the flight needs.

Check the contrast between the sheet and what is behind the letters. A dark sheet over a light first screen reads at once. If the first screen is dark, either use a light sheet (light ground, dark ink, and `--intro-glow: none`) or put a picture behind the letters.

The name stands in the middle of the screen, so look at what the page has there, at 390 px and at 1280 px. If the first section ends near the middle and a band of another ground begins, the letters open onto two grounds at once. `references/choreography.md`, "What shows through the letters", has the ways round it.

### 4. Write the plan before the code

Put a short beat sheet in your reply, or in the project's spec file if it keeps specs: the cut, the name as drawn, the letter entered, the three colours by token, each beat with its seconds, the total length, and what a reduced-motion visitor gets (the page). It takes a minute and it is what the owner corrects.

### 5. Put the starter in

Copy `intro.css`, `intro.js` and `start.js` from `assets/starter/` into the project (and `intro.d.ts` if it is TypeScript). Then wire three things. `references/integration.md` has the exact form for each stack.

1. **The stylesheet in the `<head>`**, loaded the ordinary blocking way, so the cover exists at the first paint.
2. **The gate, inline in the `<head>`.** Paste the `<script>` block from `references/integration.md`, "The three wires". It is `gate.js` without its comment, so there is nothing to cut out by hand. It must run before the first paint, so it cannot live in a bundle or load `async`.
3. **The start.** Load `start.js` once, on the client, on the page that plays it. It holds the plan, and fetches the engine only when the gate has said the intro will play.

Then fill in what the starter cannot know.

- **The name.** In `start.js`, replace `'Your name'`.
- **The type.** Beside the name, give the family and weight the page sets its headline in: `family: '"Fraunces", Georgia, serif', weight: 600`. Left out, the engine reads them from the page's `<h1>` at the moment it starts. That is right on a page served as HTML, and a guess in an app that draws its page by script, where the heading may not be there yet.
- **The three colours**, at the top of `intro.css`. `--intro-ground` is the sheet (the project's dark neutral). `--intro-ink` is the outline and the letters (the colour of the page's own ground, so the letters turn into the page as they open). `--intro-glow` is the light (its accent). A mid-tone or brighter gives light; an accent nearer black than the middle, such as a navy or a bottle green, gives almost none, so lighten it for the glow or set `none`. Write each as a plain value such as `#14161b`, with the token it copies named in a comment, and not as `var(--token)`: the cover is painted before any other stylesheet is sure to be there, and on a dev server the app's own styles arrive by script, after it. A variable that is still empty leaves the cover see-through.

Everything else has a default.

Leave `intro.js` as it is. It is the part that took the testing, and the plan can express every cut. Change it only when the choreography itself needs a beat it does not have, and run the whole checker afterwards.

### 6. Check it in a real browser, then look at it

```bash
node "${CLAUDE_SKILL_DIR}/scripts/check-intro.mjs" http://localhost:5173/
```

For a folder of plain files with no dev server, use `--serve <folder>` in place of the address: `--serve .` from the folder that holds the page. Where the project needs its dev server to show the page, start it in the background, give the checker its address, and stop it when you have finished. For a flight, pass `--max` with the length the owner agreed to. Installed as a plugin, the checker has what it needs beside it. Otherwise it needs the `playwright-core` package, and says how to add it without touching the project's `package.json`. It never downloads a browser. Its frames go to `./intro-check`, a folder that ignores itself: `git add` passes over it, so it is safe to leave, and safe to delete once you have looked.

Then do the two things the checker cannot:

- **Look at the frames it saves.** Open `phone-frames.jpg`, `laptop-frames.jpg` and `other-shapes.jpg` and read them as a visitor would. Does the name fit with air round it at 390 px? Is the line of light visible? Is the letter it enters a good doorway: a round one where the name has one? What shows through the letters? Is the last frame before the hand-over clean? If the checker warned that two grounds meet in the middle of the first screen, look at the frames where the letters open and decide whether it shows.
- **Play it for real.** A check that passes in a browser without a screen proves the logic, not the smoothness. If you have browser tools, play `?intro=1` in a real window and read the frame counts. Otherwise ask the owner to open it once. In a run with nobody there to ask, this step stays open: the report says so in plain words, and a passing checker does not close it.

Fix what fails and run it again. Do not loosen a check to pass it. `references/checking.md` explains each line.

### 7. Report

Say, briefly: which cut plays and for how long; the name, letter and colours used; where the files are and how it is wired; how to replay it (`?intro=1`) and how to turn it off; what the checker reported; and how it was checked. Say plainly which results came from a browser without a screen and whether anyone has watched it on a real phone. An unwatched intro is not a finished one.

## Changing one later

Everything lives in the plan in `start.js` and the three colours in `intro.css`.

| They say | Change |
| --- | --- |
| Slower, or faster, drawing | `time.each` (one letter's outline, 1.5 s) and `time.apart` |
| Let the name stand longer | `time.hold` |
| The flight is too quick | `time.dive`, `time.world`, `time.rest` |
| Enter a different letter | `through` (count from 0 along the whole name, a second line included; spaces are not counted). Left alone, it takes the roundest letter near the middle, and the checker's report says which |
| The name is too small on a phone | Put it on two lines with `\n`, or raise `fit.tall` |
| Different colours | The three variables at the top of `intro.css` |
| No glow | `--intro-glow: none` |
| Add a line under the name | `line: { text }` |
| It should end on an announcement | `card: { text, line }`, which needs at least one picture |
| Turn it off | Remove the gate from the `<head>`. Nothing else runs without it |

Run the checker after any change.

## Shortcuts that are not

Each of these has cost someone a rebuild.

- **Rebuilding it from stacked elements** (CSS 3D, a timeline library, one element per layer) "to fit the stack". The sheet grows to many times its size as the view passes through it. Browsers keep a large scaled element in tiles, and some show an unfinished tile as a hole, on some machines and not others. It can look perfect in a test browser and fall apart on the owner's laptop. One canvas, drawn whole each frame, has nothing to drop. That is why the starter is a canvas, and why it stays one in every stack.
- **Calling it verified from paused frames or a browser without a screen.** A seeked frame is not what a browser draws when time runs. Play it.
- **Blur, filters or shadows drawn on every frame.** The starter makes its glow by drawing small and scaling up. A filter per frame is the first thing a weak phone cannot afford.
- **Moving the gate into a bundle.** It then runs after the first paint and the page flashes before the sheet covers it.
- **Making it wait for the page to load.** This is not a loading screen. It never shows progress and never holds the page back; the page loads underneath as it would anyway.
- **Sound.** Browsers block it until a tap, and nobody asked their laptop to speak.
- **Playing it on every page, or every visit.**
- **Borrowing from the reference.** Its timing is a lesson. Its art is someone else's.
