(function() {

  function pixfigure(el, x) {
    var items = pixture.createItems(el, x);
    /* Heights in percent are relative to the width of the widget, as in pixgallery */
    var isPercent = /%/.test(x.h);
    var h = isPercent ? x.h.replace(/%/g, 'cqw') : x.h;
    var imageStyle = 'height:' + h + ';width:' + x.w + ';object-fit:' + x.fit + ';object-position:' + x.position + ';';

    var figures = items.map(function(item) {
      return '<figure class="pixfigure">' +
        '<a ' + pixture.linkAttributes(el, item) + '>' +
        '<img ' + pixture.attributes('pixfigure-image', imageStyle) +
        ' src="' + pixture.escapeHtml(item.src) + '" alt="' + pixture.escapeHtml(item.alt) + '"></a>' +
        (item.caption ? '<figcaption>' + item.caption + '</figcaption>' : '') +
        '</figure>';
    });

    el.innerHTML = '<div class="pixfigure-wrapper' + (isPercent ? ' pixfigure-wrapper-percent' : '') + '">' + figures.join('') + '</div>';
    return pixture.addLightbox(el, items, x.lightbox);
  }

  HTMLWidgets.widget({

    name: 'pixfigure',
    type: 'output',

    factory: function(el, width, height) {
      var lightbox = null;

      return {
        renderValue: function(x) {
          if (lightbox) lightbox.destroy();
          lightbox = pixfigure(el, x);
        },
        /* The browser adapts the images to the new size */
        resize: function(width, height) {}
      };
    }
  });
})();
