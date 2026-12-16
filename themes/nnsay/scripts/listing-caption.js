hexo.extend.filter.register('after_post_render', function (data) {
  data.content = data.content.replace(
    /<figure class="highlight(?: ([^"\s]*))?">(<figcaption>[\s\S]*?<\/figcaption>)?/g,
    function (match, lang, caption) {
      const label = (lang || 'code').toUpperCase();
      const meta = '<span class="listing-caption-meta"><span>' + label +
        '</span><button class="code-copy" type="button" data-code-copy aria-label="Copy code">COPY</button></span>';
      if (caption) {
        const name = caption.slice('<figcaption>'.length, -'</figcaption>'.length)
          .replace(/^<span>([\s\S]*)<\/span>$/, '$1');
        return match.replace(caption,
          '<figcaption class="listing-caption"><span class="listing-title">' + name + '</span>' + meta + '</figcaption>');
      }
      return match + '<figcaption class="listing-caption">' + meta + '</figcaption>';
    }
  );
  return data;
}, 9);
