hexo.extend.filter.register('after_post_render', function (data) {
  let count = 0;
  data.content = data.content.replace(/<figure class="highlight(?: ([^"]*))?">/g, function (match, lang) {
    count += 1;
    const label = (lang || 'code').split(/\s+/)[0].toUpperCase();
    const caption = '<figcaption class="listing-caption"><span>Listing ' +
      String(count).padStart(2, '0') + '</span><span>' + label + '</span></figcaption>';
    return match + caption;
  });
  return data;
}, 9);
