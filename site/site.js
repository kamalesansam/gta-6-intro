// The page's own script: the copy button. Everything else on the page works without it.

for (const button of document.querySelectorAll('[data-copy]')) {
  const source = document.getElementById(button.dataset.copy);
  const status = button.parentElement.querySelector('[data-copy-status]');
  const words = button.textContent;
  let timer = 0;

  button.addEventListener('click', async () => {
    window.clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      button.textContent = button.dataset.copied;
      if (status) status.textContent = 'The command is on your clipboard.';
      timer = window.setTimeout(() => {
        button.textContent = words;
        if (status) status.textContent = '';
      }, 2000);
    } catch {
      // The clipboard was refused. The command is selected instead, so it can be copied by hand.
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (status) status.textContent = 'Could not copy. The command is selected, so copy it by hand.';
    }
  });
}
