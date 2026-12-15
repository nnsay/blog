const MAX_RESULTS = 10;

function stripHtml(html) {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  return holder.textContent.replace(/\s+/g, ' ').trim();
}

function parseIndex(xml) {
  return Array.from(xml.querySelectorAll('entry')).map((entry) => {
    const content = entry.querySelector('content');
    return {
      title: (entry.querySelector('title')?.textContent || '').trim(),
      url: (entry.querySelector('url')?.textContent || '').trim(),
      tags: Array.from(entry.querySelectorAll('tags tag')).map((tag) => tag.textContent.trim()),
      text: content ? stripHtml(content.textContent) : ''
    };
  });
}

function loadIndex(dialog) {
  const url = dialog.dataset.index || '/search.xml';
  return fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(response.status);
      return response.text();
    })
    .then((text) => parseIndex(new DOMParser().parseFromString(text, 'application/xml')));
}

function score(entry, term) {
  if (entry.title.toLowerCase().includes(term)) return 4;
  if (entry.tags.some((tag) => tag.toLowerCase().includes(term))) return 3;
  if (entry.text.toLowerCase().includes(term)) return 1;
  return 0;
}

function search(index, raw) {
  const term = raw.trim().toLowerCase();
  if (!term) return [];
  return index
    .map((entry) => ({ entry, score: score(entry, term) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map((hit) => hit.entry);
}

function snippet(entry, term) {
  const text = entry.text;
  const at = text.toLowerCase().indexOf(term);
  if (at < 0) return '';
  const start = Math.max(0, at - 30);
  const end = Math.min(text.length, at + term.length + 60);
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
}

function highlight(container, text, term) {
  const lower = text.toLowerCase();
  let cursor = 0;
  let at = lower.indexOf(term);
  while (at >= 0) {
    container.append(text.slice(cursor, at));
    const mark = document.createElement('mark');
    mark.textContent = text.slice(at, at + term.length);
    container.append(mark);
    cursor = at + term.length;
    at = lower.indexOf(term, cursor);
  }
  container.append(text.slice(cursor));
}

function render(list, results, term) {
  list.textContent = '';
  results.forEach((entry, i) => {
    const item = document.createElement('li');
    item.className = 'search-result';

    const link = document.createElement('a');
    link.href = entry.url;

    const num = document.createElement('span');
    num.className = 'search-result-num';
    num.textContent = String(i + 1).padStart(2, '0');

    const body = document.createElement('span');
    body.className = 'search-result-body';

    const title = document.createElement('span');
    title.className = 'search-result-title';
    highlight(title, entry.title, term);

    body.append(title);

    const meta = [entry.tags.join(' · '), snippet(entry, term)].filter(Boolean).join(' — ');
    if (meta) {
      const detail = document.createElement('span');
      detail.className = 'search-result-meta';
      detail.textContent = meta;
      body.append(detail);
    }

    link.append(num, body);
    item.append(link);
    list.append(item);
  });
}

export function initSearch() {
  const dialog = document.getElementById('search-dialog');
  const trigger = document.getElementById('search-open');
  if (!dialog || !trigger || typeof dialog.showModal !== 'function') return;

  const input = document.getElementById('search-input');
  const list = document.getElementById('search-results');
  const empty = document.getElementById('search-empty');
  const error = document.getElementById('search-error');

  let indexPromise = null;

  const ensureIndex = () => {
    if (!indexPromise) {
      indexPromise = loadIndex(dialog).catch((err) => {
        indexPromise = null;
        throw err;
      });
    }
    return indexPromise;
  };

  const run = () => {
    const raw = input.value.trim();
    empty.hidden = true;
    error.hidden = true;
    list.textContent = '';
    if (!raw) return;

    ensureIndex()
      .then((index) => {
        const results = search(index, raw);
        empty.hidden = results.length > 0;
        render(list, results, raw.toLowerCase());
      })
      .catch(() => {
        error.hidden = false;
      });
  };

  trigger.addEventListener('click', () => {
    dialog.showModal();
    input.focus();
    input.select();
  });

  document.getElementById('search-close').addEventListener('click', () => dialog.close());

  input.addEventListener('input', run);

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    trigger.focus();
  });
}
