// Loaded before the stylesheet so the saved theme applies without a flash.
(() => {
  let saved;
  try { saved = localStorage.getItem('theme'); } catch { /* storage blocked */ }
  const theme = saved === 'light' || saved === 'dark' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.add('js');
})();
