const KEY = 'nnsay:theme';

export function storedTheme() {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch (e) {
    return null;
  }
}

export function effectiveTheme() {
  return storedTheme() || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

export function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  document.dispatchEvent(new CustomEvent('nnsay:themechange', { detail: { theme: value } }));
}

export function initThemeToggle() {
  const button = document.getElementById('theme-toggle');
  if (!button) return;

  const sync = () => {
    button.setAttribute('aria-pressed', String(effectiveTheme() === 'dark'));
  };
  sync();

  button.addEventListener('click', () => {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(KEY, next);
    } catch (e) {}
    applyTheme(next);
    sync();
  });
}
