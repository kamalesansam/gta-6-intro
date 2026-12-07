# Review of the demo page

## Round 1, 2026-12-07
Verdict: FAIL

Method: screenshots first (demo-390, demo-1280, demo-intro-390), then site/ and dist/ against the owner's rules, DESIGN.md and docs/specs/demo.md. Live checks in headless Chrome on dist/ served locally: overflow at 360, 390 and 1280, tab order and focus styles, copy success with clipboard permission, copy with the clipboard refused, reduced motion with ?intro=1, keyboard scroll of the frames strip. Contrast computed from the hex values and the color-mix definitions. Lighthouse was not re-run here (not installed locally); its numbers are the builder's.

### Checklist
A1 PASS No breach found in site/index.html, site/404.html, site/styles.css, site/site.js: no gradients, shadows, blur, pills, icons, emoji, italic (font-synthesis none set), banned faces, opacity hovers or scroll reveals (rules 1 to 45). Intro-only items are recorded exceptions (6, 10, 34, 38, 39). Note on 14: at 1280 the asks and the install steps are two consecutive three-column rows; no boxes or icons, so not a breach, but see the critique.
A2 PASS Every colour resolves to the eight tokens; the three --intro-* values are literal copies of --dark, --page and --accent.
A3 PASS Gloock 400 for h1 and h2 only, Instrument Sans 400 and 600 elsewhere, sentence case, no digits in headings, tabular timecodes and values, smallest text measured 13 px.
A4 FAIL The success state shows a string that is in neither the spec nor DESIGN.md: "The command is on your clipboard." (site.js line 14), visible under the button. Report details read as raw log output (see fix 6). No em dashes, emoji or buzzwords found.
A5 PASS Five real frames of this page's own intro, and the checker's real report.
B1 PASS Both full-page screenshots present and opened.
B2 PASS scrollWidth minus innerWidth is 0 at 360, 390 and 1280; 16 px gutters; no link or button under 44 px.
B3 PASS No app-scheme links; the gate falls back to window.name when sessionStorage is closed.
B4 PASS No dvh; 404 uses 100svh. DESIGN.md section 8 says the hero has an svh minimum height, but styles.css sets none (doc and code disagree, fix 8).
C1 PASS Page script 550 B gz against a 2 kB line. The spec's stated engine weight ("about 18 kB") is wrong: intro.js is 20,660 B gz (fix 8).
C2 PASS AVIF with WebP fallback, lazy below the fold, five frames 3.9 to 18.6 kB, size attributes set. One 640 w candidate per frame, so sizes has nothing to choose between; no hero image.
C3 PASS Page transitions are transform only; canvas drawing is the recorded intro exception.
C4 PASS Builder reports 100 with ?intro=0 and 100 with the intro on (LCP 0.9 s, CLS 0, TBT 30 ms). Not re-run in this review.
D1 PASS Nothing on the page waits at opacity 0; the intro is the recorded exception.
D2 FAIL With reduced motion (and with Save-Data) the gate returns before it reads ?intro=1, so both "Play the intro again" links reload the page and do nothing. Verified: reduced motion plus ?intro=1 gives no data-intro and no intro.js fetch, link still shown.
D3 FAIL Copy works and the refused path selects the command, but the refused sentence wraps to two lines at 390 while .status reserves one, pushing "Play the intro again" down one line; and the success state adds the unspecified sentence above.
D4 PASS Hover and press only on .button and .text-button, 150 ms, transform only.
E1 FAIL Interface audit findings left open: the strip's focus ring artefact, four dead tab stops on code elements, aria-labelledby on a code element (fixes 1 and 4).
E2 FAIL Critique findings below not yet addressed (fixes 5 and 6).
E3 FAIL Contrast passes (measured: 14.59, 8.56, 6.34, 8.59, matching DESIGN.md), but focus on the frames strip on a phone draws a stray 2 px vertical line through a frame once the strip is scrolled, and the tab order carries four stops that do nothing.
E4 PASS Nothing writes data; the only write is to the visitor's own clipboard.
F1 FAIL Acceptance criteria all pass (below), but the page ships a string outside the spec, which the spec's own content rule forbids.
F2 PASS No TODOs, placeholders, lorem ipsum or commented-out code; the build fills both markers.
G FAIL 404 in the brand, unique title and description on both pages, OG image 1200 x 630, favicon set and manifest, robots.txt, sitemap.xml, alt text on every image, no dead ends, no personal data collected. Missing: analytics, listed only under "Out of scope" with no owner decision recorded (fix 7).

### Acceptance criteria
1 PASS build-site.mjs fails unless intro.js, intro.css and the gate match the starter byte for byte; check.json has failed 0 across phone and laptop.
2 PASS Copy button bottom at 543 px of 844 (390), 543 of 740 (360), 278 of 800 (1280); the intro frames at 6.1 s show the command in view.
3 PASS 0 px page overflow at 360; ArrowRight scrolls the strip 295 px inside its band with snap.
4 PASS Only the DESIGN.md tokens appear in styles.css.
5 PASS h1 and h2 are Gloock, sentence case, digit free; all else inherits Instrument Sans, including the code fields.
6 PASS "Copied." for 2 s then the button's own words (measured); clipboard refused selects the full command and shows the spec's sentence.
7 PASS Reduced motion: page shown at once, intro.js never requested.
8 PASS check.json layout shift 0.0000; builder's Lighthouse CLS 0 with the intro on.
9 PASS Reported in the hand-off: 100 with ?intro=0, 100 with the intro on.
10 PASS The game and its publishers appear only in the footer line; the slug only in the command, the links and URLs. Other names on the page (Claude Code, Chrome, Edge, Chromium, Node, Apple M3 Pro, GitHub) are the product's host and its stated requirements.

### Design critique
At 390 the hierarchy is right: the headline is the largest thing, the command and its button sit on the first screen, and the light and night-blue grounds alternate with a steady 48 px rhythm. Three things read as unfinished. The install command breaks inside its own flag ("gta-6-intro --" then "marketplace"), which a reader will retype with a space; at 1280 the band also splits the repo name as "gta-" and "6-intro". The report rows switch voice from plain sentences to log output ("Focus on main#main", "intro.js", "coarser 1", "Gone", straight quotes against curly quotes everywhere else), and "Skip ends it at once" sits beside "Gone 520 ms", which reads as a contradiction. The paths in "By hand" are set at 14 px inside 18 px prose and look shrunken. Smaller notes, not blocking: the first frame of the strip (Trace, 0:01.4) is mostly empty with broken glyph fragments and reads like a rendering fault as the band's first image; the report is the longest stretch on the phone at about one and a half screens of rows; at 1280 two three-column rows in a row (asks, then install steps) edge toward the stock three-up layout.

### To fix (most important first)
1. styles.css: the inner focus ring on .beats is an absolutely placed ::after inside a scroll container, so it scrolls with the frames and leaves a 2 px vertical line through a frame on a phone after one ArrowRight. Add `.beats:focus-visible::after { content: none; }` and rely on the accent outline, which is 8.56 to 1 on the dark band. Unblocks E1, E3.
2. Hide both "Play the intro again" links when the intro cannot play: a `@media (prefers-reduced-motion: reduce)` rule that sets them to display none, and the same from site.js when navigator.connection.saveData is true. Unblocks D2, D3.
3. site.js: make the live region say what DESIGN.md section 4 says, the same words as the button ("Copied."), or add the new sentence to the spec first. Give .status a min-height of 3em so the two-line refused sentence at 390 does not push the link below it. Unblocks A4, D3, F1.
4. index.html: remove tabindex="0" from the four code.command elements (they wrap, never scroll, and focus does not select them; the copy button is the keyboard route) and remove aria-labelledby from the hero code element, where naming is not allowed. Unblocks E1, E3.
5. Keep each argument of the commands whole: wrap each token (for example `--marketplace`, `kamalesansam/gta-6-intro`) in a span with white-space nowrap so lines break only between arguments, at 390 in the hero and band and at 1280 in the band. Copying must still give the exact command. Unblocks E2.
6. build-site.mjs: map the report details to plain words while keeping every measured value from check.json, use curly quotes, and word the Skip row so the label and the 520 ms agree. Set the "By hand" paths at the prose size, 600 weight, instead of the 14 px label class. Unblocks A4, E2.
7. docs/specs/demo.md: record analytics under "Owner decisions and exceptions" as pending, with the default shipped (no analytics) and what ships if the owner decides otherwise. Unblocks G.
8. Correct two stale statements: the spec's Budget line gives the engine as about 18 kB compressed, measured 20,660 B gz; DESIGN.md section 8 says the hero has an svh minimum height that styles.css does not set. Fix the docs or the code so they agree. Unblocks C1 and F1 evidence.
