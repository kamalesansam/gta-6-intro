/*
  gate.js: decides, before the page first paints, whether the intro plays.

  Put this inline in the <head> (a <script> with this text, not a file that loads later), so
  the cover is there at the first paint and the page is never seen and then hidden.

  It plays when all of these hold:
    - the visitor has not asked for less motion, or to save data;
    - it has not played yet in this visit (one tab, until it is closed);
    - the address does not point at a place on the page (#pricing), which they asked to see;
    - this is a page it is meant for. On a site of separate pages, put the gate only in the
      home page's <head> and leave `pages` as null. In an app where every route shares one
      <head>, list the paths instead, for example ['/'].
  "?intro=1" plays it again. "?intro=0" keeps it away.
*/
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
