/*
  start.js: the plan, and the one place the intro is started from.

  The engine (intro.js) is fetched only when the gate has decided the intro will play, so a
  visitor who has seen it, or who asks for less motion, never downloads it.

  Edit the plan. Leave intro.js alone unless the choreography itself has to change.
  Colours come from intro.css and the type from the page's own <h1>, unless the plan says
  otherwise. Every option is listed at the top of intro.js and in the skill's references/plan.md.
*/
const plan = {
  wordmark: { text: 'Your name' },
};

if (document.documentElement.dataset.intro === 'play') {
  import('./intro.js')
    .then(({ mount }) => mount(plan))
    .catch(() => {
      // The engine did not arrive. Take the cover away at once instead of waiting for it to lift.
      document.documentElement.dataset.intro = 'done';
    });
}
