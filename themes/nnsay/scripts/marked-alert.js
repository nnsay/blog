const markedAlert = require('marked-alert');

const VARIANTS = ['note', 'tip', 'important', 'warning', 'caution'].map((type) => ({
  type,
  icon: '',
  title: type.toUpperCase()
}));

hexo.extend.filter.register('marked:use', function (markedUse) {
  markedUse(markedAlert({ variants: VARIANTS }));
});
