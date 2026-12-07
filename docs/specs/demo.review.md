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

## Round 2, 2026-12-07
Verdict: FAIL

Method: the three retaken screenshots first, then the diff from round 1 to ef15f5f in site/, scripts/build-site.mjs, DESIGN.md and the spec. dist/ rebuilt with `node scripts/build-site.mjs` (byte-identical to the committed build; dot folders no longer copied) and served locally. Headless Chrome at 320x568, 360x740, 390x844, 390x664, 430x932, 768x1024, 844x390, 1024x600, 1280x609, 1280x800, 1366x657. Lighthouse 13.7.0 mobile run here on both modes.

Round 1 fixes: 1, 3, 4, 5, 6, 7 and 8 verified. Fix 2 is half done: the reduced-motion rule works, the Save-Data path does not (below).

### Checklist
A1 PASS No breach of rules 1 to 45 in the changed files: no shadows, gradients, blur, pills, icons, emoji, italic or opacity hovers; `.visually-hidden` and `.arg` add no colour or motion. Intro-only items remain the recorded exceptions.
A2 PASS Only the eight DESIGN.md tokens; `.path` and `.visually-hidden` add none.
A3 PASS Gloock 400 for h1 and h2, Instrument Sans 400 and 600 elsewhere, `.path` uses the shipped 600, smallest text 13 px, timecodes and values tabular.
A4 FAIL The report rows are now plain sentences, but their wording ("The cover was up at ... ms", "Played in full, in ... s", "On the main part of the page", and the rest) exists only in the `shown` map of build-site.mjs; the spec's Report content does not carry these strings. No em dashes, emoji or buzzwords.
A5 PASS Five regenerated frames of this page's own intro (trace now at 0:02.2, fully drawn) and the checker's real report.
B1 PASS Both full-page screenshots retaken and opened.
B2 PASS Page overflow 0 at every size tested, command fields 0 px internal overflow, gutters 16 px, no target under 44 px.
B3 PASS No app-scheme links; gate still falls back to window.name.
B4 PASS `100svh` is a layout height only (hero minimum, 404); nothing animates in a viewport unit; DESIGN.md section 8 and styles.css now agree.
C1 PASS Page script 718 B gz against 2 kB; engine 20,660 B gz, as the spec now states.
C2 PASS AVIF with WebP fallback, lazy below the fold, frames 4.6 to 13.4 kB; single 640 w candidate per frame.
C3 PASS Page transitions transform only.
C4 PASS Re-run here: performance, accessibility, best practices and SEO all 100 with ?intro=0 (LCP 0.9 s, CLS 0, TBT 0 ms) and with the intro on (LCP 0.9 s, CLS 0, TBT 20 ms).
D1 PASS Nothing waits at opacity 0; the intro is the recorded exception.
D2 FAIL Reduced motion: both replay links hidden, intro.js never requested (verified). Save-Data: site.js sets `hidden` on both links, but `.text-button { display: inline-flex }` overrides the attribute, so both stay visible (computed display inline-flex and flex) and still lead to a reload that plays nothing.
D3 FAIL Copy: clipboard gets exactly `claude plugin install gta-6-intro --marketplace kamalesansam/gta-6-intro`, button says "Copied." for 2 s, live region says "Copied." then clears. Refused: full command selected, the spec sentence shown, the link below moves 0 px. Hand copy by click and Cmd+C gives the exact text for all four commands. Fails only on the Save-Data replay links above.
D4 PASS Hover and press only on .button and .text-button.
E1 PASS Round 1 findings closed: no inner ring on the strip (screenshot after ArrowRight shows none), no dead tab stops (tab order: skip link, GitHub, Copy, Play again, frames strip, See the code, GitHub, Play again), no naming on code. The one open finding is the Save-Data one under D2.
E2 FAIL Critique findings 1 and 2 below; finding 1 ties to fix 2.
E3 PASS Contrast unchanged and measured (14.59, 8.56, 6.34, 8.59); focus visible on both grounds; Lighthouse accessibility 100.
E4 PASS Nothing writes data.
F1 FAIL All ten acceptance criteria pass, but the D2 and A4 items stand.
F2 PASS No TODOs, placeholders or commented-out code; the build fills both markers.
G PASS 404, unique titles and descriptions, OG image 1200 x 630, favicon set and manifest, robots.txt, sitemap.xml, alt text, no dead ends; analytics now recorded as a pending owner decision with none shipped.

### Acceptance criteria
1 PASS The build still refuses a starter that differs; check.json (09:59 UTC today) has failed 0 and warned 0 at phone and laptop size.
2 PASS Copy button bottom: 543 of 844 and 543 of 664 at 390, 567 of 740 at 360, 437 of 800 and 342 of 609 at 1280, 366 of 657 at 1366, 338 of 600 at 1024. No overlaps among header, headline, sentence, label, command, button, notes and link at any size tested.
3 PASS Page overflow 0 at 360; the strip scrolls inside its band.
4 PASS Tokens only.
5 PASS Gloock headings, sentence case, no digits; Instrument Sans elsewhere.
6 PASS See D3.
7 PASS Reduced motion with ?intro=1: no data-intro, no intro.js request.
8 PASS check.json layout shift 0.0000; Lighthouse CLS 0 with the intro on.
9 PASS 100 with ?intro=0, 100 with the intro on, re-run in this review.
10 PASS The game and publishers appear only in the footer line; the slug only in the commands, links and URLs.

### Design critique
At 390 the first screen is now one light ground to its foot, and the intro captures at 390x664, 844x390 and 1280x609 show every letter opening onto light only, which was the point of the change. The commands now break between words ("gta-6-intro" then "--marketplace ..."), and the paths in "By hand" sit at prose size. What still reads unfinished: (1) under reduced data the two "Play the intro again" links offer something that cannot happen; (2) in the report, "The slowest took 17 ms." breaks with "ms." alone on the next line at 390, number apart from its unit. Not blocking: at 390x844 about 180 px of empty ground sits under "Play the intro again" before the band, and on a phone on its side (844x390) the command starts below the first screen, which acceptance criterion 2 does not cover; the checker's row label "in a browser with no screen" sits oddly beside the footnote's "drawn by Apple M3 Pro".

### To fix (most important first)
1. styles.css: make the `hidden` attribute win over the text button's display, for example `[data-replay][hidden] { display: none; }`, so the Save-Data path in site.js actually removes both replay links. Unblocks D2, D3, E2, F1.
2. docs/specs/demo.md, Report content: write out each row's wording as build-site.mjs now produces it (with the measured values as named slots), so every visible string is in the spec; in the same templates join each number to its unit with a no-break space so "17 ms" never splits. Unblocks A4, E2, F1.

## Round 3, 2026-12-07
Verdict: PASS

Method: the three retaken screenshots first, then the diff from ef15f5f to 9fa7c11 in site/, scripts/build-site.mjs, DESIGN.md and the spec. dist/ rebuilt (byte-identical to the one on disk) and served locally. Headless Chrome at 360x740, 390x844, 390x664, 430x932, 768x1024, 844x390, 1024x600, 1280x609, 1280x800, 1366x657. Web fonts held back 700 ms by intercepting every request to fonts/*.woff2, with layout shift summed by a PerformanceObserver from the first paint. Lighthouse 13.7.0 mobile re-run on both modes.

Round 2 fixes: both verified. With Save-Data on, both replay links have `hidden` set, compute to display none and take 0 px; with reduced motion both are hidden too; with neither, both show. The spec's Report table matches the wording build-site.mjs writes, row for row, and every measured number in the report rows is joined to its unit by a no-break space.

Font fallbacks, attacked hardest:
- DESIGN.md section 3 and styles.css agree on all seven faces: size-adjust, ascent, descent and line-gap match to the hundredth.
- The new em measures are right. Gloock's zero is 0.657 em in the shipped file, so 11 zeros are 7.227 em and 18 are 11.826 em, against 7.23em and 11.83em in the CSS.
- No weight is asked for that is not shipped. The display faces carry 400 only, the UI faces 400 and 600; nothing asks for 700.
- Layout shift with the fonts held back, using the shipped fallbacks (the macOS set): 0 at 360, 0.0002 at 390, 0.0001 at 430, 0.0002 at 768, 0.0001 at 1024, 0.0000 at 1280.
- The Linux serif path, forced (the Times New Roman face, confirmed loaded): the same figures, 0 to 0.0002.
- Control with no fallback faces: 0.1009 at 360 and 0.0159 at 390. That reproduces the CI failure and shows the faces are what removes it.
- The Android faces (Noto Serif, Roboto) could not be exercised on this machine; DESIGN.md says they were checked from the font files, not on a device.

### Checklist
A1 PASS The changed CSS adds only @font-face blocks, measures, an alignment and a display rule: no colour, shadow, motion or decoration against rules 1 to 45; font-synthesis none still set (29); no banned family named, even as a fallback (28).
A2 PASS Only the eight DESIGN.md tokens.
A3 PASS Gloock 400 for h1 and h2, Instrument Sans 400 and 600 elsewhere, no unshipped weight requested, smallest text 13 px, tabular figures for measured values.
A4 PASS Every visible string is in the spec, including the report rows and the new footnote ("Checked on 7 December 2026 in Chrome 158, running with no screen, at phone size (390 by 844). Graphics chip: Apple M3 Pro."); no em dashes, emoji or buzzwords.
A5 PASS Real frames of this page's own intro and the checker's real report.
B1 PASS Both full-page screenshots retaken and opened.
B2 PASS Page overflow 0 at every size tested; gutters 16 px; targets 44 px or more.
B3 PASS No app-scheme links; window.name fallback in the gate unchanged.
B4 PASS svh only for the hero minimum and the 404; nothing animates in a viewport unit.
C1 PASS Page script 718 B gz; engine 20,786 B gz measured, as the spec now says; site/intro/intro.js is identical to the skill's starter.
C2 PASS Frames unchanged since round 2, AVIF with WebP fallback, lazy below the fold, all under 20 kB.
C3 PASS Page transitions transform only.
C4 PASS Re-run: performance, accessibility, best practices and SEO 100 with ?intro=0 (LCP 0.9 s, CLS 0, TBT 0 ms) and 100 with the intro on (LCP 0.9 s, CLS 0, TBT 20 ms).
D1 PASS Nothing waits at opacity 0; the intro is the recorded exception.
D2 PASS Reduced motion: no intro, no intro.js request, no replay links. Save-Data: the same.
D3 PASS Copy puts the exact command on the clipboard, the button and the live region say "Copied." for 2 s; the refused path was unchanged since round 2, where it passed.
D4 PASS Hover and press only on .button and .text-button.
E1 PASS No open interface findings; Lighthouse lists no failing binary audit in either mode.
E2 PASS Round 2 critique items resolved: replay links gone under Save-Data, number and unit kept together.
E3 PASS Contrast unchanged (14.59, 8.56, 6.34, 8.59); focus as verified in round 2; Lighthouse accessibility 100.
E4 PASS Nothing writes data.
F1 PASS All ten acceptance criteria pass (below).
F2 PASS No TODOs, placeholders or commented-out code.
G PASS 404, unique titles and descriptions, OG image, favicon set and manifest, robots.txt, sitemap.xml, alt text, no dead ends; analytics recorded as a pending owner decision.

### Acceptance criteria
1 PASS The build accepts the starter only as shipped; check.json (10:36 UTC today) has failed 0 and warned 0.
2 PASS Copy button bottom: 602 of 844 at 390, 543 of 664 at 390x664, 567 of 740 at 360, 437 of 800 and 342 of 609 at 1280, 366 of 657 at 1366, 338 of 600 at 1024. No overlaps among the hero's blocks at any size tested.
3 PASS Page overflow 0 at 360; the strip scrolls inside its band.
4 PASS Tokens only.
5 PASS Gloock headings, sentence case, no digits; Instrument Sans elsewhere.
6 PASS See D3.
7 PASS See D2.
8 PASS check.json layout shift 0.0002; measured 0 with the intro on at 390 and 360; at most 0.0002 with fonts held back.
9 PASS 100 with ?intro=0 and 100 with the intro on, re-run here.
10 PASS The game and publishers appear only in the footer line; the slug only in the commands, links and URLs.

### Design critique
At 390x844 the hero now sits in the middle of the first screen, 91 px of ground above the headline and 107 px below the replay link, and reads as a title on its card rather than a page with a hole at its foot. On shorter phones (390x664, 360x740) the content is taller than the screen, so it starts at the top as before and the command stays in view. The intro capture at 390 opens onto light in every window. Notes, none blocking: the 3em kept free for the clipboard error leaves a wider gap above "Play the intro again" than anywhere else in the panel; on a phone on its side (844x390) the command still starts below the first screen, which acceptance criterion 2 does not cover; the cut lengths ("About 6 s") use a plain space where the report rows now use a no-break one, harmless at every width tested.

### To fix (most important first)
None. Every checklist item and acceptance criterion passes.
