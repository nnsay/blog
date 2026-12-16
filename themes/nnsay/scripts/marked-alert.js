const fs = require('fs');
const path = require('path');
const markedAlert = require('marked-alert');

const TYPES = ['note', 'tip', 'important', 'warning', 'caution'];

hexo.extend.filter.register('marked:use', function (markedUse) {
  const variants = TYPES.map((type) => {
    let icon = '';
    try {
      icon = fs.readFileSync(path.join(hexo.theme_dir, 'source', 'svg', `alert-${type}.svg`), 'utf8').trim();
    } catch (e) {}
    return { type, icon, title: type.toUpperCase() };
  });
  markedUse(markedAlert({ variants }));
});
