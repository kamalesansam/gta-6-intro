/*
  start.js: the plan, and the one place the intro is started from.

  The engine (intro.js) is fetched only when the gate has decided the intro will play, so a
  visitor who has seen it, or who asks for less motion, never downloads it.

  Edit the plan. Leave intro.js alone unless the choreography itself has to change.
  Give the name, and beside it the family and weight the page sets its headline in:
    wordmark: { text: 'Halden', family: '"Fraunces", Georgia, serif', weight: 600 }
  Left out, the type is read from the page's own <h1> when the engine starts, which an app that
  draws its page by script may not have yet. Colours come from intro.css.
  Every option is listed at the top of intro.js and in the skill's references/plan.md.
*/
const plan = {
  wordmark: { text: 'Cinematic\nintro', family: '"Gloock", "Gloock Fallback", Georgia, serif', weight: 400, leading: 0.95 },
};

if (document.documentElement.dataset.intro === 'play') {
  import('./intro.js')
    .then(({ mount }) => mount(plan))
    .catch(() => {
      // The engine did not arrive. Take the cover away at once instead of waiting for it to lift.
      document.documentElement.dataset.intro = 'done';
    });
}
