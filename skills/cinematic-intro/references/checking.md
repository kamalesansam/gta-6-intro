# Checking

Three kinds of check, in this order: the script, your eyes, a real playback. An intro is finished when all three are done, and the report says which were.

## Contents

- [Running the checker](#running-the-checker)
- [What each line means](#what-each-line-means)
- [What a failure usually is](#what-a-failure-usually-is)
- [What the checker cannot tell you](#what-the-checker-cannot-tell-you)
- [Real playback](#real-playback)
- [Weight and speed](#weight-and-speed)

## Running the checker

```bash
node "${CLAUDE_SKILL_DIR}/scripts/check-intro.mjs" http://localhost:4321/
```

Give it the page without `?intro=1`. It opens a fresh visit for each check, so the intro plays by itself, and one of the checks is that a reload does not replay it. If the page needs the project's dev server, start that in the background first and stop it afterwards. Check the built site as well when the project has a build: a bundler is where a gate gets moved or an import gets inlined.

| Option | What it does |
| --- | --- |
| `--serve <folder>` | Serves a folder of plain files itself, for a project with no dev server. The folder is a path from where you run the command. Add `--path /page.html` for a page that is not the index. |
| `--max <seconds>` | The longest the intro may last. Default 8. Give a flight its agreed length. |
| `--out <folder>` | Where the frames and the report go. Default `./intro-check`. The checker puts a `.gitignore` in that default folder, so the frames never reach a commit. A folder you name yourself is left as it is. |
| `--only phone` or `--only laptop` | One screen, for a quick run while fixing. |
| `--browser chrome` | Also `msedge` or `chromium`. By default the first one found. |
| `--json` | Prints the report as JSON as well. It is always saved as `report.json`. |

It needs the `playwright-core` package and Chrome or Edge on the machine. It downloads no browser. When the skill was installed as a plugin, the package is already beside the script and there is nothing to add. Otherwise it looks in the project and in the global folder, and if the package is missing it prints the line that adds it. `npm i --no-save playwright-core` puts the package in the project's `node_modules` and leaves `package.json` and the lock file alone, which is right for a check that is not the project's own. If the project has no `node_modules` to borrow, install it in a scratch folder and set `INTRO_CHECK_MODULES` to that folder.

A full run takes about a minute. Exit code 0 means nothing failed, 1 means something did, 2 means it could not run.

## What each line means

It runs these on a phone (390 by 844) and a laptop (1280 by 800), each as a first visit.

| Line | What was done | Why it matters |
| --- | --- | --- |
| the page is covered before it is first painted | Compared the moment the gate ran with the browser's first paint | A page seen and then hidden is the most visible fault an intro can have |
| the sheet is a named dialog | Read its role and label | A screen reader says what this is. If the label still says "Your name", the plan was never filled in, and that fails |
| Skip is there and large enough to tap | Measured the button | 44 px each way |
| the sheet covers the screen | Measured the canvas | |
| the page behind cannot be reached | Looked for `inert` on everything behind | Tab and assistive tech stay on the sheet |
| Tab reaches Skip | Pressed Tab | |
| the page does not scroll behind it | Turned the wheel | |
| it plays to its end | Waited for `intro:end` and read how it ended | `played`, not `failed` |
| it lasts no longer than N s | Read its length | |
| it flies through | Read which piece of the name the view entered | A note, not a check. `'auto'` chose it unless the plan gave a number; the frames show whether it is a good doorway |
| the sheet is gone afterwards, nothing is left inert, the keyboard lands on the page, the page scrolls again | Looked at the page after the end | The page is given back whole |
| no sideways scroll | Compared the page's width with the screen's | |
| nothing shifts when it hands over | Summed layout shift over the whole visit | 0.01 or less. The hand-over adds none; the allowance is for the page's own settling, such as a font arriving |
| no errors in the console | Listened, and listed any file that answered 404 | |
| the middle of the first screen is one ground | Read the background behind fifteen points round the middle of the page's first screen | The name is drawn there. With no pictures its letters open onto the page, and two grounds behind one name split the opening. It can warn, never fail: see `references/choreography.md`, "What shows through the letters" |
| frames kept up, in a browser with no screen | Read the engine's own count of late frames | It can warn, never fail, and a pass here is not a pass on a phone: see below. A busy machine, or a laptop saving its battery, warns here for any intro. Run it again |
| Skip ends it, Escape ends it, within a second and a half | Clicked and pressed, and timed | The fade is a third of a second; the rest is the page being given back |
| it does not play twice in one visit | Reloaded the same tab | |
| with reduced motion it never shows | Opened it as a visitor who asks for less motion | No sheet, no cover |
| its script is fetched only when it plays | Compared the scripts loaded with and without the intro | Visitors who do not get it should not pay for it |
| a link to a place on the page skips it | Opened the page with a `#` in the address | |
| with no scripts the page still appears | Blocked every script file and waited | The cover must lift by itself, within about five seconds |
| on a processor six times slower it still ends | Slowed the processor | It may draw coarser. It must end and give the page back |

Then one still on five other shapes: a 360 px phone, a phone on its side, a square, a short wide laptop and a very wide monitor.

## What a failure usually is

| It says | Look at |
| --- | --- |
| the intro starts: no sheet, `data-intro` is null | The gate is missing from the head, or its list of paths does not include this page, or it threw. Paste it into the console to see. |
| the intro starts: no sheet, `data-intro` is "play" | The gate ran but nothing called `mount()`. The start is not loaded on this page, or the import address is wrong. |
| covered before first paint fails | The gate is in a bundle, or has `defer`, `async` or `type="module"`, or sits below the page's content. It must be a plain inline script in the head. Or the stylesheet loads late. |
| ended "late" | The start ran more than four seconds after the page appeared, so the cover had already lifted and the intro rightly stood down. On a dev server this can be a slow first compile; run it again. If it repeats, the start is behind something slow. |
| ended "failed" | Open the console. A font or colour the canvas cannot read, or a picture address. |
| nothing shifts fails | Something in the page reacts to the intro ending: a class that changes layout, a scrollbar being hidden and shown. Or a font arrives late and the text takes a different amount of room: give the page fallback faces sized to match, and set headline measures in `em`, not `ch`, which is measured from whichever face is showing. The engine itself moves nothing. |
| the keyboard lands on the page: no `<main>` | Give the page a `<main>`, or set `returnFocus` to what it does have. |
| its script is fetched only when it plays: warning | `intro.js` is imported statically somewhere. Make it `import()`. |
| with no scripts the page still appears fails | The safety animation on the cover was removed or overridden in the stylesheet. |
| no sideways scroll fails | The page already scrolled sideways. Check it with `?intro=0`. |

## What the checker cannot tell you

- **Whether it looks good.** Open the frame sheets. `references/choreography.md`, "Looking at the result", is the list to go through.
- **Whether it is smooth on a real phone.** It prints which graphics chip drew the frames, and how many frames a second the browser was giving before the intro started. A laptop on low battery gives half as many, and the frame counts are then half for any intro. On a developer's laptop that is a fast chip. A browser with no screen also draws each frame to completion before anyone sees it, so it cannot show the kinds of fault that only appear when time really runs.
- **Safari and Firefox.** It drives a Chromium browser. The engine uses nothing unusual (canvas 2D, text drawing, `inert`, `fetch`), but look at it in Safari on a phone before a launch.

So the frames line is a warning line. It says the logic is sound and the machine was not struggling. It does not say a three-year-old phone will be.

## Real playback

Before calling it done, someone or something watches it play in a real browser window.

- **If you have browser tools**, open the page with `?intro=1` in a visible window, take screenshots across the dive and the hand-over, and read `intro:end` from the console:

  ```js
  document.addEventListener('intro:end', (e) => console.log(e.detail));
  ```

  `late` near 0 and `coarser` 0 on a laptop is the normal result. A window that is hidden or covered is given few frames by the browser, and the numbers from it mean nothing.
- **On a phone**, open the page with `?intro=1&intro-stats`. When it ends, the counts are written on the page. Tap them to dismiss.
- **If neither is possible**, tell the owner it has not been watched for real, and ask them to open it once and say what they saw. In a run with nobody to ask, the step stays open. Write it in the report as a thing not done. A passing checker does not close it.

Reading the counts: `frames` and `late` are over the whole intro. `worstMs` is the longest gap between two frames. `coarser` is how many times it lowered its drawing size to keep up: 0 on anything recent, 1 or 2 on a weak phone, which is the design working. `startMs` is how long it took to draw its first frame after the script arrived.

## Weight and speed

The intro is built to stay out of the page's own numbers, and it is worth confirming on a real project.

- **The engine** is about 21 kB compressed as shipped, and less than half that once a bundler minifies it. It is fetched only when the intro plays.
- **The gate and the stylesheet** are what every visitor gets: about 2 kB together, compressed.
- **Pictures** are fetched while the name draws, after the page's own.
- **Largest Contentful Paint** is measured on the page under the sheet, so it should not change. If a speed test reports a worse score with the intro on, compare with `?intro=0`. Speed Index will be worse, because it measures how soon the screen stops changing, and an intro changes the screen for six seconds by design. Report that plainly; do not hide it by making the intro shorter than it should be.
