import { initThemeToggle } from './theme.js';

function initDrawer() {
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('drawer');
  if (!toggle || !drawer) return;

  const setOpen = (open) => {
    if (!open) toggle.focus();
    document.body.dataset.drawer = open ? 'open' : 'closed';
    toggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) {
      const first = drawer.querySelector('a, button');
      if (first) first.focus();
    }
  };

  toggle.addEventListener('click', () => {
    setOpen(document.body.dataset.drawer !== 'open');
  });

  document.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.dataset.drawer === 'open') {
      setOpen(false);
    }
  });
}

initThemeToggle();
initDrawer();
