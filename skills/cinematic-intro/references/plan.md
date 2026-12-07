# The plan

The plan is the object passed to `mount()` in `start.js`. Everything has a default, so a plan can be one line. The same list, with the defaults, is at the top of `intro.js`.

## Contents

- [A plan for each cut](#a-plan-for-each-cut)
- [wordmark](#wordmark)
- [line](#line)
- [through](#through)
- [colours](#colours)
- [worlds](#worlds)
- [card](#card)
- [exit](#exit)
- [time](#time)
- [fit, patience, label, skip, returnFocus](#fit-patience-label-skip-returnfocus)
- [Switches in the address](#switches-in-the-address)
- [What the page can rely on](#what-the-page-can-rely-on)

## A plan for each cut

Short. The letters open onto the page itself.

```js
const plan = {
  wordmark: { text: 'Halden' },
};
```

Short, with a line under the name, on two lines for a long name.

```js
const plan = {
  wordmark: { text: 'Northwind\nTrading', leading: 0.95, tracking: -0.01 },
  line: { text: 'Tea, since 1962', family: '"Work Sans", system-ui, sans-serif' },
  through: 1,
};
```

`family` takes a font-family list as written in CSS, not a `var()`: the canvas cannot read a custom property. Write the family the token stands for.

Scene. One picture the owner already has.

```js
const plan = {
  wordmark: { text: 'Halden' },
  worlds: [{ image: ['/img/studio.avif', '/img/studio.webp'], focus: [0.5, 0.42] }],
};
```

Flight. Three worlds, each with a doorway to the next.

```js
const plan = {
  wordmark: { text: 'Halden' },
  worlds: [
    {
      image: '/intro/workshop.avif',
      layers: [
        { image: '/intro/lathe.avif', x: -32, y: 14, w: 26, depth: 0.3 },
        { image: '/intro/kiln.avif', x: 0, y: 0, w: 58, depth: 0 }, // the hero, with a hole where its door is
        { image: '/intro/stool.avif', x: 30, y: 22, w: 18, depth: -0.2 },
      ],
      door: { x: 0, y: 2, w: 22, h: 30, r: 2 },
    },
    {
      image: '/intro/shelves.avif',
      layers: [{ image: '/intro/mirror.avif', x: 0, y: 0, w: 60, depth: 0 }],
      door: { shape: 'ellipse', x: 0, y: 0, w: 28, h: 32 },
    },
    { image: '/intro/table.avif' },
  ],
  time: { rest: 1.2 },
};
```

Announcement. The same, ending on a card.

```js
const plan = {
  wordmark: { text: 'Halden' },
  worlds: [/* as above */],
  card: { text: 'Open studio', line: '14 March, Leith' },
};
```

## wordmark

| Option | Default | What it is |
| --- | --- | --- |
| `text` | `''` | The name. `\n` starts a second line. |
| `family` | the page's `<h1>` | A CSS font-family list, with a fallback: `'"Fraunces", Georgia, serif'`. |
| `weight` | the page's `<h1>` | A number. Use a weight the page really loads. Both defaults are read when the engine starts. In an app that draws its page by script the `<h1>` may not be there yet, so give both. |
| `style` | `'normal'` | |
| `tracking` | `0` | Space between letters, in em. Display type usually wants about `-0.01`. |
| `leading` | `1` | Line pitch in em, for two lines. |
| `split` | `'auto'` | The pieces traced one after another: `'letters'`, `'words'` or `'none'`. `'auto'` keeps scripts whose letters join (Arabic and its relatives) in whole words. |
| `paths` | `null` | Instead of text: SVG path data, one string for each piece of a logo. Each entry may be `{ d, rule }`. |
| `viewBox` | `null` | `[x, y, width, height]` those paths are drawn in. |

The name is drawn with the browser's own text drawing, in the page's font, so no font file has to be converted. The engine waits up to 2.5 s for that font and then draws in whatever is there. A font the page has already loaded costs no wait.

For a logo, copy the `d` of each shape from its SVG file and give the file's `viewBox`. Shapes that are not paths (`<rect>`, `<circle>`, a `transform`) have to be turned into plain path data first. One entry is traced as one piece, so split a logo into the pieces that should draw in turn.

Thin faces work, but the letters are the windows, so a face with real stems shows more through them. If the project's display face is a hairline, set a heavier weight that the page also loads, or accept a subtler opening.

## line

`line: { text, family, weight, size }`. A short line under the name while it stands lit. It fades before the dive. `family` defaults to the wordmark's; a UI sans usually reads better small. `size` is a share of the letters' size (default `0.16`, never under 14 px on screen).

## through

Which piece the view flies through: a number, or `'auto'`. Pieces are counted from 0 along the whole name, on through a second line. Spaces and line breaks are not counted. In `'Northwind\nTrading'`, `0` is the N and `9` is the T.

The opening is the letter's own outline with its dents filled in, so the letter decides the shape of the window:

| Letters | Open as |
| --- | --- |
| o, O, e, c, Q, 0 | A round window. The best doorway |
| a, s, S, g, C, G | A rounded one. Nearly as good |
| H, M, N, K, X, U, B, n, u, m, d, b, p | A box, or a box with a corner cut. Reads as a slab |
| W, V, A, w, v, y, L | A wedge |
| l, i, I, t, f, j | A slit |
| &, +, and other signs | A blob |

`'auto'` scores each letter by how round its outline is, then by how roomy it is and how near the middle it stands, and takes a letter before a sign. So it enters an o where the name has one, and otherwise an e, an a or a c. It takes a capital only in a name with nothing round, and it avoids the first and last letters when it can, because entering one sends the rest of the name off one side. The checker's report names the letter it took. If a better one is nearby, set a number.

## colours

Leave these out and set the three variables at the top of `intro.css` instead. The engine reads them from there, so the cover that stands before the script arrives and the sheet the script draws can never disagree. Write the three as plain values, not as `var()` pointing at a token in another stylesheet: the cover is drawn before that stylesheet is sure to have arrived.

| Option | From | What it is |
| --- | --- | --- |
| `ground` | `--intro-ground` | The sheet. |
| `line` | `--intro-ink` | The outline. |
| `fill` | `--intro-ink` | What the letters fill with. A list of two or more colours blends from top to bottom. |
| `glow` | `--intro-glow` | The light round the outline and behind the letters. `null`, or `none` in the stylesheet, for no light. |

Light only shows on a dark ground. On a light sheet the engine draws the outline plain and skips the glow, whatever is set.

With no pictures, the letters should fill with the colour of the page's own ground. The fill then turns into the page as the letters open, and the opening reads as one move. That is why `--intro-ink` is set to the page's ground. If the outline should be another colour than the fill, give `line` and `fill` separately in the plan.

If the letters come out black, a token is written in a notation the canvas cannot read. Give that colour as plain hex in the plan.

## worlds

A list of pictures to fly through, nearest first. Leave it empty for the short cut.

Each world may have:

| Option | What it is |
| --- | --- |
| `image` | The backdrop. An address, or a list tried in order: `['a.avif', 'a.webp']`. |
| `video`, `poster` | A silent film as the backdrop, and the picture used if the browser will not play it. |
| `colour` | A flat ground, if there is no backdrop. |
| `focus` | The point of the backdrop that sits on the line of flight, as shares of its width and height. Default `[0.5, 0.5]`. |
| `layers` | Cut-out pictures standing in front of the backdrop. |
| `door` | The opening the next world is seen through. |

A world with only an `image` is one photograph hung far back. The view drifts toward it and stops. Nothing more is needed for a scene.

**Units.** A world's own plane is laid out in units of which 100 make the shorter side of the screen, with `0, 0` on the line of flight. The view comes to rest one flight unit in front of the last world, and at that distance a layer is exactly the size given. The middle 100 by 100 is in sight on every screen, so keep what matters inside it.

**A layer** is `{ image, x, y, w, depth, turn, flip }`. `x` and `y` place its middle, `w` is its width, `turn` is in degrees. `depth` says how far behind (+) or in front of (-) the world's plane it stands, in flight units:

| Stands | `depth` |
| --- | --- |
| At the corners, nearest the eye | about `-0.5` |
| In front of the hero | `-0.25` to `-0.15` |
| The hero, with the doorway | `0` |
| Behind the hero | `0.2` to `0.7` |
| The backdrop | hung by the engine at `1.3` |

Near things pass quickly and far things slowly, which is all the depth there is. A layer fades out as it reaches the eye.

**A door** is `{ shape, x, y, w, h, r }` with `shape` `'rect'` (the default; `r` rounds its corners) or `'ellipse'`, or `{ d }` with any outline as SVG path data in the world's units. It lies in the world's plane and should enclose `0, 0`, since that is where the view goes through. Make it the size of the hole in the hero picture, measured from the picture: a hole that is 40% of a hero drawn 60 wide is 24 wide.

**Pictures.** Give AVIF with a WebP fallback. A backdrop about 2,000 px on its longer side is enough for any screen; the engine never keeps one larger than the screen can show. Keep the whole set near 1 MB. They are fetched while the name draws, after the page's own content, and only when the intro plays.

**If a picture does not arrive**, the whole flight is left out and the short cut plays instead: better no flight than one with a hole in it. The lit name waits up to `patience` seconds for slow pictures first.

## card

`card: { text, line, family, weight, tracking, through }`. After resting in the last world, the view rushes back out through the letters of this second title, which settle from huge, close, and light. `line` is set under it. Type defaults to the wordmark's.

A card needs at least one world to come back out of. With no worlds, use `line`.

## exit

`'auto'` (default), `'through'`, `'lift'` or `'fade'`.

- `'through'`: the opening of the entered letter grows until it is the page. Only possible with no worlds, and the default then.
- `'lift'`: the sheet slides up off the page. The default with worlds.
- `'fade'`: the sheet fades.

## time

Seconds.

| Option | Default | What it is |
| --- | --- | --- |
| `settle` | `0.3` | Dark, before the first line. |
| `each` | `1.5` | One letter's outline. |
| `apart` | `0.12` | Each letter starts this long after the one before. Long names are squeezed so the whole trace stays near 2.7 s. |
| `light` | `0.8` | The light coming up. |
| `fill` | `0.6` | The letters filling. |
| `hold` | `0.7` | The lit name standing still. A `line` adds half a second. |
| `open` | `0.8` | The letters turning to windows. |
| `dive` | `1.5` | From setting off to passing through the letter. |
| `world` | `1.6` | From one world to the next. |
| `rest` | `1.1` | Standing in the last world. |
| `rush` | `0.7` | The pull back out to the card. |
| `card` | `1.4` | The lit card standing still. |
| `lift` | `0.8` | The sheet leaving. |

The whole length is in the `intro:end` event as `length`, and the checker prints it.

## fit, patience, label, skip, returnFocus

| Option | Default | What it is |
| --- | --- | --- |
| `fit` | `{ wide: 0.56, tall: 0.82, high: 0.34 }` | How much of the screen's width the name may take on a wide screen and on a tall one, and how much of its height. |
| `patience` | `4` | Seconds the lit name waits for slow pictures. |
| `label` | the words shown | The sheet's name for a screen reader. |
| `skip` | `'Skip'` | The button's word. Translate it with the site. |
| `returnFocus` | `'main, [role="main"]'` | Where the keyboard lands afterwards. |

## Switches in the address

| Address | What it does |
| --- | --- |
| `?intro=1` | Plays it again, whatever was seen before. Never overrides reduced motion. |
| `?intro=0` | Keeps it away. |
| `&intro-at=3.2` | Holds it at that second, for looking at one moment. |
| `&intro-stats` | Writes how it went on the page afterwards. The way to read frame counts on a phone. |
| `&intro-timer` | Draws from a timer, for a page that is not on a screen and so is given no frames. |

## What the page can rely on

- `<html data-intro>` is `play` from the gate until the engine takes over, `playing` while it plays, and `done` afterwards. It is absent when the intro was never going to play.
- `<html data-intro-end>` says how it ended: `played`, `skipped`, `failed` or `late`.
- The document gets an `intro:end` event, with `detail` holding `how`, `seconds`, the frame counts, and `through` and `piece`: the letter the view entered and its number. Start the page's own entrance from it if it has one:

```js
const start = () => document.body.classList.add('is-ready');
if (document.documentElement.dataset.intro === 'play' || document.documentElement.dataset.intro === 'playing') {
  document.addEventListener('intro:end', start, { once: true });
} else start();
```

- The sheet is `.intro-sheet` and its button `.intro-skip`. Restyle the button in the project's own CSS.
- `sessionStorage` holds `intro:seen` once it has been decided for this visit.
