const fs = require('fs');
const path = require('path');

hexo.extend.helper.register('icon', function (name) {
  const file = path.join(hexo.theme_dir, 'source', 'svg', `${name}.svg`);
  try {
    return fs.readFileSync(file, 'utf8').trim();
  } catch (e) {
    return '';
  }
});
