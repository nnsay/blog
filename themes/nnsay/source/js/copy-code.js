function codeText(figure) {
  const code = figure.querySelector('td.code pre') || figure.querySelector('pre');
  return code ? code.innerText.replace(/\n$/, '') : '';
}

async function writeClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {}
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {}
  area.remove();
  return ok;
}

export function initCopyCode() {
  document.querySelectorAll('.article-body figure.highlight').forEach((figure) => {
    const button = figure.querySelector('[data-code-copy]');
    if (!button) return;

    button.addEventListener('click', async () => {
      if (!(await writeClipboard(codeText(figure)))) return;
      button.textContent = 'COPIED';
      button.classList.add('is-copied');
      clearTimeout(button._copyTimer);
      button._copyTimer = setTimeout(() => {
        button.textContent = 'COPY';
        button.classList.remove('is-copied');
      }, 1600);
    });
  });
}
