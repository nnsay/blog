const KEY = 'nnsay:lang';
const SOURCE = window.__NNSAY_I18N__ || {};
let current = 'zh-CN';

function storedLang() {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'en' || value === 'zh-CN' ? value : null;
  } catch (e) {
    return null;
  }
}

function interpolate(template, args) {
  let i = 0;
  return template.replace(/%s/g, () => (i < args.length ? String(args[i++]) : ''));
}

function argsOf(el) {
  if (!el.dataset.i18nArgs) return [];
  try {
    const value = JSON.parse(el.dataset.i18nArgs);
    return Array.isArray(value) ? value : [];
  } catch (e) {
    return [];
  }
}

export function applyLanguage(lang) {
  const dict = SOURCE[lang];
  if (!dict) return current;

  current = lang;
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const template = dict[el.dataset.i18n];
    if (template) el.textContent = interpolate(template, argsOf(el));
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    const template = dict[el.dataset.i18nAriaLabel];
    if (template) el.setAttribute('aria-label', template);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const template = dict[el.dataset.i18nPlaceholder];
    if (template) el.setAttribute('placeholder', template);
  });

  document.documentElement.dataset.i18nReady = '1';

  const toggle = document.getElementById('lang-toggle');
  if (toggle) {
    toggle.textContent = lang === 'en' ? '中文' : 'EN';
    const label = dict[lang === 'en' ? 'a11y.lang_zh' : 'a11y.lang_en'];
    if (label) toggle.setAttribute('aria-label', label);
  }

  return current;
}

export function initLangToggle() {
  const initial = storedLang() || document.documentElement.lang || 'zh-CN';
  applyLanguage(SOURCE[initial] ? initial : 'zh-CN');

  const button = document.getElementById('lang-toggle');
  if (!button) return;

  button.addEventListener('click', () => {
    const next = current === 'en' ? 'zh-CN' : 'en';
    try {
      localStorage.setItem(KEY, next);
    } catch (e) {}
    applyLanguage(next);
  });
}
