# Wiring it in

The intro is three files and three wires. The files are the same in every stack. Only where the wires go changes.

## Contents

- [The three wires](#the-three-wires)
- [Which pages it plays on](#which-pages-it-plays-on)
- [Plain HTML](#plain-html)
- [Astro](#astro)
- [Next.js](#nextjs)
- [React or Vue with Vite](#react-or-vue-with-vite)
- [Nuxt](#nuxt)
- [SvelteKit](#sveltekit)
- [A theme or a server template](#a-theme-or-a-server-template)
- [A Content-Security-Policy](#a-content-security-policy)
- [Fonts](#fonts)
- [The page's own entrance](#the-pages-own-entrance)
- [Taking it out](#taking-it-out)

## The three wires

**1. The stylesheet, in the `<head>`, blocking.** `intro.css` draws a plain cover over the page from the first paint, with no script. If the stylesheet loads late, the page shows first and is then covered, which is the one thing a visitor always notices. Load it the ordinary way: a `<link rel="stylesheet">`, or an import in the global CSS that the framework puts in the head. Not lazily, not from JavaScript.

Its three colours are plain values for the same reason. `--intro-ground: var(--color-ink)` is empty until the stylesheet that defines `--color-ink` has arrived, and until then the cover has no colour and the page shows through it. Copy the value the token stands for and name the token in a comment.

**2. The gate, inline in the `<head>`.** The function in `gate.js`, in a `<script>` with no `src`, `async`, `defer` or `type="module"`. It runs before the first paint and sets `data-intro="play"` on `<html>` when the intro should play. In a bundle it would run too late. It is small on purpose. This is all of it, ready to paste:

```html
<script>
  (function (root, pages) {
    try {
      if (pages) {
        var here = location.pathname.replace(/index\.html$/, '').replace(/(.)\/$/, '$1');
        if (pages.indexOf(here) === -1) return;
      }
      var ask = new URLSearchParams(location.search).get('intro');
      var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      var lean = !!(navigator.connection && navigator.connection.saveData);
      if (ask === '0' || calm || lean || (location.hash && ask !== '1')) return;
      var seen = false;
      try {
        seen = sessionStorage.getItem('intro:seen') === '1';
        sessionStorage.setItem('intro:seen', '1');
      } catch (e) {
        // Storage is closed in some in-app browsers. The tab's own name remembers instead.
        seen = /\bintro:seen\b/.test(window.name);
        if (!seen) window.name += ' intro:seen';
      }
      if (ask === '1' || !seen) root.setAttribute('data-intro', 'play');
    } catch (e) {
      // No intro. The page is there.
    }
  })(document.documentElement, null);
</script>
```

Its last line names the pages it plays on. The next section says when to change `null`.

**3. The start.** `start.js` holds the plan and, at its foot, the few lines that start the intro. Load it once, on the client, on the page that plays it. It checks what the gate decided and fetches `intro.js` only if the answer was play:

```js
if (document.documentElement.dataset.intro === 'play') {
  import('./intro.js')
    .then(({ mount }) => mount(plan))
    .catch(() => {
      document.documentElement.dataset.intro = 'done';
    });
}
```

A bundler splits that `import()` into its own file by itself, so visitors who do not get the intro never download the engine. Keep it a dynamic import. In every stack below, the third wire is just "load `start.js`".

The engine makes its own sheet, canvas and Skip button and appends them to `<body>`. There is no markup to add to the page, and nothing for a framework to hydrate.

If the start never runs (a script error, a blocked file), the cover lifts by itself after four seconds. That is in the stylesheet and needs no script. Do not remove it.

## Which pages it plays on

The gate plays wherever it runs. On a site of separate pages, put the gate only in the home page's head and leave its last line as it is:

```js
})(document.documentElement, null);
```

In an app where every route shares one `<head>`, the gate would also cover routes that never start the intro, for four seconds. There, list the paths:

```js
})(document.documentElement, ['/']);
```

A site served under a folder (a project page on GitHub Pages, say) lists that folder: `['/my-site']`.

## Plain HTML

Keep the three files in a folder beside the page, for example `intro/`.

```html
<head>
  ...
  <link rel="stylesheet" href="intro/intro.css" />
  <script>
    /* the text of gate.js */
  </script>
</head>
<body>
  ...
  <script type="module" src="intro/start.js"></script>
</body>
```

`assets/starter/index.html` is this, complete and working. Paths inside `start.js` are relative to `start.js`, so `import('./intro.js')` needs no change.

## Astro

Put the files in `src/intro/`. In the layout the home page uses:

```astro
---
import '../intro/intro.css';
import gate from '../intro/gate.js?raw';
---
<html lang="en">
  <head>
    ...
    <script is:inline set:html={gate}></script>
  </head>
  <body>
    <slot />
    <script>
      import '../intro/start.js';
    </script>
  </body>
</html>
```

`is:inline` keeps Astro from bundling the gate and leaves it where it is written. The second script is an ordinary Astro script: it is bundled, and the engine is split out of it.

If the layout is shared by every page, render both scripts only on the home page:

```astro
{Astro.url.pathname === '/' && <script is:inline set:html={gate}></script>}
```

With the client router (view transitions), the gate runs once, on the first full page load, which is what is wanted.

## Next.js

App Router. Put the files in `app/intro/`. The gate goes in the root layout, with its list of paths, because every route shares that head.

```tsx
// app/layout.tsx
import './intro/intro.css';
import Intro from './intro/Intro';

const gate = `/* the text of gate.js, ending in: })(document.documentElement, ['/']); */`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: gate }} />
      </head>
      <body>
        {children}
        <Intro />
      </body>
    </html>
  );
}
```

`suppressHydrationWarning` on `<html>` is needed because the gate adds an attribute before React hydrates, the same as a theme switch does.

```tsx
// app/intro/Intro.tsx
'use client';

import { useEffect } from 'react';

export default function Intro() {
  useEffect(() => {
    import('./start.js');
  }, []);
  return null;
}
```

In development React runs the effect twice. A module is only ever run once, so the intro still starts once.

Pages Router: the same gate in `pages/_document.tsx` inside `<Head>`, the stylesheet imported in `pages/_app.tsx`, and the `Intro` component rendered in `_app.tsx`.

In a TypeScript project, keep `intro.d.ts` beside `intro.js`, and rename `start.js` to `start.ts` if you want the plan typed: `const plan: IntroPlan = { ... }`.

## React or Vue with Vite

`index.html` is a real file, so the two head wires go straight into it:

```html
<head>
  ...
  <link rel="stylesheet" href="/src/intro/intro.css" />
  <script>
    /* the text of gate.js */
  </script>
</head>
```

Keep the stylesheet as that `<link>`. The build folds it into the page's one stylesheet, which stays a blocking `<link>` in the head, so the first wire holds in production. Imported from the entry file instead, it would reach the dev server's page by script, after the first paint.

Load the start from the entry file:

```ts
// src/main.tsx or src/main.ts
import './intro/start.js';
```

Where that line sits makes no difference. An `import` runs before the rest of the file whatever its place, and the start only reads what the gate decided.

With a client router, give the gate its list of paths, since the one `index.html` serves every route.

The page is drawn by JavaScript here, which changes two things:

- When the engine starts, the app may not have rendered its `<h1>` yet. Give `family` and `weight` in the plan, so the name's type does not depend on which arrived first.
- On a slow connection the letters may open before the app has rendered. If the first screen is heavy, raise `time.hold` a little, or prefer a build that renders the home page ahead of time.

## Nuxt

Put the files in `app/intro/` (or `intro/` at the root in an older layout).

```ts
// nuxt.config.ts
import { readFileSync } from 'node:fs';

const gate = readFileSync('./app/intro/gate.js', 'utf8').replace('document.documentElement, null', "document.documentElement, ['/']");

export default defineNuxtConfig({
  css: ['~/intro/intro.css'],
  app: {
    head: {
      script: [{ innerHTML: gate, tagPosition: 'head' }],
    },
  },
});
```

```ts
// app/plugins/intro.client.ts
export default defineNuxtPlugin(() => {
  import('~/intro/start.js');
});
```

## SvelteKit

Put the files in `src/lib/intro/`. The gate goes in `src/app.html`, above `%sveltekit.head%`, with its list of paths:

```html
<head>
  ...
  <script nonce="%sveltekit.nonce%">
    /* the text of gate.js, ending in: })(document.documentElement, ['/']); */
  </script>
  %sveltekit.head%
</head>
```

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import '$lib/intro/intro.css';
  import { onMount } from 'svelte';
  let { children } = $props();

  onMount(() => {
    import('$lib/intro/start.js');
  });
</script>

{@render children()}
```

## A theme or a server template

WordPress, Shopify, Rails, Django, Hugo, Eleventy and the rest all come down to the plain HTML case:

- Put the `<link>` and the inline gate in the template of the home page's `<head>` only. Most template languages have a test for "is this the home page"; wrap both in it.
- Serve `intro.js` and `start.js` as static files in the same folder, so `import('./intro.js')` resolves, and load `start.js` with `<script type="module">`.
- If the platform renames or fingerprints assets (Shopify does), keep the import relative and let both files sit in the same assets folder, or replace the `import('./intro.js')` address with the platform's own URL for the file.

## A Content-Security-Policy

The gate is an inline script. Under a policy that forbids those, do one of these:

- Add the gate's hash to `script-src`. Compute it from the exact text between the tags (`openssl dgst -sha256 -binary | openssl base64`). It changes only if the gate does.
- Use the framework's nonce, as in the SvelteKit example.
- Serve `gate.js` as a file and load it with a plain `<script src="/intro/gate.js"></script>` in the head: no `async`, no `defer`, no `type="module"`. It costs one small blocking request and keeps the policy strict.

The engine itself needs nothing unusual. Pictures are fetched from the page's own origin, or from wherever the plan points, so those hosts need `img-src` and `connect-src`.

## Fonts

The name is drawn in the page's own font, so that font must be one the page loads. The engine asks the browser for it and waits up to 2.5 seconds. Three things keep that wait at zero:

- The face and weight in the plan match an `@font-face` the page declares. A weight that is not shipped is drawn in a fallback.
- The font file is preloaded, or used above the fold, so it is already there.
- `family` in the plan includes a fallback (`'"Fraunces", Georgia, serif'`), so a failed font still draws a name.

## The page's own entrance

The page is fully there under the sheet, which is why the hand-over is clean. If the page has its own entrance animation, it should wait for the intro, or it will play unseen. `references/plan.md`, "What the page can rely on", has the five lines for that.

Anything on the page that autoplays with sound, or opens a dialog on load (a cookie banner, a newsletter prompt), should wait the same way.

## Taking it out

Remove the gate from the head. With no gate nothing else runs: the stylesheet covers nothing and the start does nothing. Then delete the stylesheet link, the start, and the three files at leisure.
