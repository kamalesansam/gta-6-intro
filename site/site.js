// The page's own script: the copy button, and the replay links. Everything else works without it.

for (const button of document.querySelectorAll('[data-copy]')) {
  const source = document.getElementById(button.dataset.copy);
  const problem = button.parentElement.querySelector('[data-copy-problem]');
  const said = button.parentElement.querySelector('[data-copy-said]');
  const words = button.textContent;
  let timer = 0;

  button.addEventListener('click', async () => {
    window.clearTimeout(timer);
    problem.textContent = '';
    try {
      // The command is set in pieces so that it wraps between its words. Copied, it is one line.
      await navigator.clipboard.writeText(source.textContent.replace(/\s+/g, ' ').trim());
      button.textContent = button.dataset.copied;
      said.textContent = button.dataset.copied;
      timer = window.setTimeout(() => {
        button.textContent = words;
        said.textContent = '';
      }, 2000);
    } catch {
      // The clipboard was refused. The command is selected instead, so it can be copied by hand.
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      problem.textContent = 'Could not copy. The command is selected, so copy it by hand.';
    }
  });
}

// The gate never plays the intro for a visitor who is saving data, so the links that replay it go.
if (navigator.connection && navigator.connection.saveData) {
  for (const link of document.querySelectorAll('[data-replay]')) link.hidden = true;
}
