const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

function flatten(source, prefix, out) {
  out = out || {};
  Object.keys(source || {}).forEach(function (key) {
    const value = source[key];
    const full = prefix ? prefix + '.' + key : key;
    if (value && typeof value === 'object') flatten(value, full, out);
    else out[full] = value;
  });
  return out;
}

hexo.extend.generator.register('i18n-data', function () {
  const dir = path.join(hexo.theme_dir, 'languages');
  const read = (name) => flatten(yaml.load(fs.readFileSync(path.join(dir, name), 'utf8')));

  return {
    path: 'js/i18n-data.js',
    data: 'window.__NNSAY_I18N__=' + JSON.stringify({
      'zh-CN': read('zh-CN.yml'),
      en: read('en.yml')
    }) + ';'
  };
});
