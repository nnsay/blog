import { initThemeToggle } from './theme.js';
import { initLangToggle } from './i18n.js';
import { initSearch } from './search.js';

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

function initScrollspy() {
  const toc = document.getElementById('toc');
  if (!toc) return;

  const links = Array.from(toc.querySelectorAll('a[href^="#"]'));
  const pairs = links
    .map((link) => {
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      return { link, target: document.getElementById(id) };
    })
    .filter((pair) => pair.target);

  if (!pairs.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        pairs.forEach((pair) => pair.link.classList.remove('is-active'));
        const pair = pairs.find((item) => item.target === entry.target);
        if (pair) pair.link.classList.add('is-active');
      });
    },
    { rootMargin: '0px 0px -70% 0px', threshold: 0 }
  );

  pairs.forEach((pair) => observer.observe(pair.target));
}

initThemeToggle();
initLangToggle();
initSearch();
initDrawer();
initScrollspy();
