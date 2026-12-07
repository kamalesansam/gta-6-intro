# gta-6-intro

A skill for Claude Code that opens a website like a film. The site's own name draws itself in light, the letters turn into windows, and the view flies through one of them onto the page.

![The demo page's intro on a laptop and a phone: the words "Cinematic intro" are drawn as a line of light, fill, open into windows, and the view flies through the last letter onto the page.](docs/intro.gif)

That is this repo's own [demo page](https://kamalesansam.github.io/gta-6-intro/), recorded as it plays on a laptop and on a phone. Add `?intro=1` to the address to play it again.

## Install

```bash
claude plugin install gta-6-intro --marketplace kamalesansam/gta-6-intro
```

That one line needs Claude Code 2.1.292 or later. From inside a session, on any version with plugins:

```text
/plugin marketplace add kamalesansam/gta-6-intro
/plugin install gta-6-intro@gta-6-intro
```

Or by hand: copy the folder `skills/cinematic-intro` into `~/.claude/skills/`, or into one project's `.claude/skills/`.

## Ask for it

The skill is called `cinematic-intro`. Claude picks it up when you ask for an intro, an opening, a title sequence or a logo reveal. Three requests it is built for:

> Add a cinematic intro to this site.

The short cut. It takes the name from your header, the type from your headings and the colours from your stylesheet.

> Make the intro fly through our three studio photos and end on "Open studio, 14 March".

A flight through your own pictures, back out to an end card.

> The intro is too fast. Slow the drawing down and let the name stand longer.

Two numbers in the plan change, and the checker runs again.

## What it builds

| Cut | You give it | It plays | Lasts about |
| --- | --- | --- | --- |
| Short | A name | The outline draws, the letters light and fill, open into windows on your page, and the view flies through one | 6 s |
| Scene | And one picture or a silent film | The same, into the picture, which then lifts off the page | 8.5 s |
| Flight | And two or three pictures with a doorway in each | On through each picture at one steady speed, to rest in the last | 12 s |
| Announcement | And the words to end on | Back out, fast, through the letters of an end card that lights | 14 s |

In your project it leaves three files (`intro.css`, `intro.js`, `start.js`) and one small inline script in the `<head>`. No library is added. The whole intro is described by a plan you can read:

```js
const plan = {
  wordmark: { text: 'Halden' },
};
```

Colours are three CSS variables, set to the values of your own tokens. The type is the face and weight your headline is set in.

It is fitted to the stack it finds. The skill carries wiring for plain HTML, Astro, Next.js, React or Vue with Vite, Nuxt, SvelteKit, and themes and server templates.

## The bar it holds every intro to

- It plays once a visit, on the page it belongs to.
- Skip is on screen from the first frame, 44 px each way at least, and Escape does the same.
- It is under 8 seconds unless you asked for a flight.
- Reduced motion, data saver, a link to a place on the page, or no JavaScript: no intro, and none of its code is downloaded.
- The page is covered from the first paint, never seen and then hidden.
- Nothing shifts when it hands over.
- If its script or a picture never arrives, the page appears by itself.
- While it plays it is a dialog: the page behind is inert and Tab reaches Skip.
- It uses only what is yours: your name, type, colours and pictures.

## The checker

The skill ships `check-intro.mjs`. It plays the intro in the Chrome or Edge you already have and tests every way it can go, on a phone-sized and a laptop-sized screen, then saves sheets of frames for you to look at.

```bash
node skills/cinematic-intro/scripts/check-intro.mjs http://localhost:4321/
```

Part of its report for this repo's demo page at phone size, from 2026-12-07 in Chrome 158:

```text
  PASS  the page is covered before it is first painted: gate at 14 ms, first paint at 36 ms
  PASS  Skip is there and large enough to tap: "Skip" 64 x 44 px
  PASS  it plays to its end: ended "played" after 6.02 s
  PASS  nothing shifts when it hands over: layout shift 0.0002
  PASS  the keyboard lands on the page: focus on main#main
  PASS  the middle of the first screen is one ground: rgb(246, 232, 230)
  PASS  frames kept up, in a browser with no screen: 360 frames, 0 late (0%), slowest 17 ms, first after 33 ms
  PASS  Skip ends it within a second and a half: gone 511 ms after the click
  PASS  Escape ends it within a second and a half: gone 465 ms after the key
  PASS  it does not play twice in one visit: the page shows at once
  PASS  with reduced motion it never shows: the page shows at once
  PASS  its script is fetched only when it plays: intro.js
  PASS  a link to a place on the page skips it: the page shows at once
  PASS  with no scripts the page still appears: after 4.3 s
  PASS  on a processor six times slower it still ends: ended "played" after 6.13 s: 342 frames, 13 late, coarser 1
```

A browser without a screen proves the logic, not the smoothness on a real phone, and the checker says so. The skill tells Claude to look at the frames and to play it in a real window before calling it done.

The demo page was also played in a real, visible Chrome window on a laptop with a 120 Hz screen, four times on 2026-12-07: 695 to 709 frames in the six seconds each time, one or two of them late, and the drawing never stepped down to a coarser size. Later the same day the laptop was on low battery, where Chrome holds a page to thirty frames a second. It played twice more in the real window, 181 and 178 frames at full size, with one frame late between them.

## What it needs

- Claude Code, to use the skill.
- For the checker: Node 20 or later, Chrome or Edge, and the `playwright-core` package, which is already beside it when the skill is installed as a plugin. It downloads no browser.
- The intro itself needs nothing but a browser with canvas. It is about 21 kB compressed as shipped, less than half that once your bundler minifies it, and it is fetched only when it is going to play.

## Limits

- It draws on a canvas. It is not built from your framework's components, on purpose: see "Shortcuts that are not" in the skill.
- No sound.
- A flight needs pictures you own, made with a doorway in each. With none, you get the short cut.
- An end card needs at least one picture to come back out of.
- The checker drives Chromium only. The engine was also looked at in WebKit, Safari's engine, at held moments. It has not been played in Firefox, and nobody has yet watched it on a real phone.
- The name is drawn with the browser's own text drawing. Scripts whose letters join are traced a word at a time.

## How this repo is checked

Every push runs three things: `npm run validate` (the plugin files, the skill's front matter, every file the skill points at), `npm run build` (the demo page, which refuses to build if its intro differs from the starter the skill ships), and the checker itself, in Chrome, against both the starter and the demo page.

## Where things are

```text
skills/cinematic-intro/
  SKILL.md               what Claude reads: the cuts, the bar, the order of work
  assets/starter/        the working intro: intro.js, intro.css, gate.js, start.js, index.html
  scripts/check-intro.mjs
  references/            the plan, wiring for each stack, choreography, checking
site/                    the demo page
tests/fixtures/          a test page with hostile CSS, and plain test pictures
scripts/                 validate and build
```

## The name

The repo is named for the title reveal it takes its craft from, the one for Grand Theft Auto VI. It uses none of that game's art, logo, lettering, footage or music. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. What the skill builds is made from your own name, type and pictures.

## Licence

MIT. The demo page's two typefaces, Gloock and Instrument Sans, are under the SIL Open Font License; their licence texts are beside the font files.
