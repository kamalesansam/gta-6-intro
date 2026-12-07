/*
  start.js: the plan, and the one place the intro is started from.

  The engine (intro.js) is fetched only when the gate has decided the intro will play, so a
  visitor who has seen it, or who asks for less motion, never downloads it.

  Colours come from the three --intro-* variables (set in styles.css to this page's own
  tokens) and the type from the page's own <h1>.
*/
const plan = {
  // The skill's own name, on two lines so it is large on a phone.
  wordmark: { text: 'Cinematic\nintro', tracking: -0.015, leading: 0.94 },
};

if (document.documentElement.dataset.intro === 'play') {
  import('./intro.js')
    .then(({ mount }) => mount(plan))
    .catch(() => {
      // The engine did not arrive. Take the cover away at once instead of waiting for it to lift.
      document.documentElement.dataset.intro = 'done';
    });
}
