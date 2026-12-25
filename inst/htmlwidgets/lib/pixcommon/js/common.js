/* Helpers shared by the pixture widgets */

var pixture = (function() {

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str).replace(/[&<>"']/g, function(c) { return "&#" + c.charCodeAt(0) + ";"; });
  }

  /* Close open tags, so that a caption cannot break the markup around it */
  function balanceHtml(html) {
    var template = document.createElement("template");
    template.innerHTML = html;
    return template.innerHTML;
  }

  /* Text of a caption without the markup */
  function plainText(html) {
    var template = document.createElement("template");
    template.innerHTML = html.replace(/<(br|\/?(p|div|li|tr|h[1-6]))\b/gi, " <$1");
    return template.content.textContent.replace(/\s+/g, " ").trim();
  }

  function captionHtml(caption) {
    return caption === null || caption === undefined ? "" : balanceHtml(String(caption));
  }

  /* The paths are also in hidden tags before the widget, where Pandoc can embed the images and Quarto can change the paths */
  function imagePaths(el, x) {
    var before = el.previousElementSibling;
    while (before && !before.matches(".pixgallery, .pixfigure, .pixture-sources")) before = before.previousElementSibling;
    if (!before || !before.matches(".pixture-sources")) return x.path;

    var sources = before.children;
    return x.path.map(function(path, i) {
      return sources[i] && sources[i].getAttribute("src") || path;
    });
  }

  /* One object per image. A single TRUE or FALSE applies to all images */
  function createItems(el, x) {
    function valueAt(values, i) {
      return values.length === 1 && typeof values[0] === "boolean" ? values[0] : values[i];
    }

    return imagePaths(el, x).map(function(src, i) {
      var caption = captionHtml(x.caption[i]);
      var lightboxCaption = valueAt(x.caption_lightbox, i);
      if (lightboxCaption === true) lightboxCaption = caption;
      else if (lightboxCaption === false) lightboxCaption = "";
      else lightboxCaption = captionHtml(lightboxCaption);

      return {
        src: src,
        caption: caption,
        alt: plainText(caption),
        link: valueAt(x.link, i),
        lightboxCaption: lightboxCaption
      };
    });
  }

  function shuffle(items) {
    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var item = items[i];
      items[i] = items[j];
      items[j] = item;
    }
  }

  /* Class and style attributes */
  function attributes(classes, style) {
    return 'class="' + classes + '"' + (style ? ' style="' + escapeHtml(style) + '"' : '');
  }

  /* Link attributes: open in the lightbox, no link, or open an address */
  function linkAttributes(el, item) {
    if (item.link === false) return 'class="disabled"';
    if (item.link !== true) return 'href="' + escapeHtml(item.link) + '" target="_blank"';
    /* GLightbox reads a description starting with a dot as a selector, so it is wrapped */
    var description = item.lightboxCaption ? "<div>" + item.lightboxCaption + "</div>" : "";
    return 'href="' + escapeHtml(item.src) + '" class="glightbox" data-type="image" data-gallery="' + escapeHtml(el.id) +
      '" data-alt="' + escapeHtml(item.alt) + '" data-description="' + escapeHtml(description) + '"';
  }

  /* The lightbox shows the images of one widget. On slides, it takes over the keyboard while it is open */
  function addLightbox(el, items, options) {
    if (!items.some(function(item) { return item.link === true; })) return null;

    var defaults = { selector: "#" + CSS.escape(el.id) + " .glightbox" };
    /* GLightbox removes the markup when it shortens captions on small screens */
    if (items.some(function(item) { return /[<&]/.test(item.lightboxCaption); })) defaults.moreLength = 0;
    var lightbox = GLightbox(Object.assign(defaults, options));

    if (window.Reveal && Reveal.configure) {
      var keyboard;
      var isOpen = false;
      var restore = function() {
        if (!isOpen) return;
        isOpen = false;
        Reveal.configure({ keyboard: keyboard });
      };
      lightbox.on("open", function() {
        if (!isOpen) keyboard = Reveal.getConfig().keyboard;
        isOpen = true;
        Reveal.configure({ keyboard: false });
      });
      lightbox.on("close", restore);
      /* GLightbox removes the "close" event before it is sent */
      var destroy = lightbox.destroy;
      lightbox.destroy = function() {
        destroy.call(lightbox);
        restore();
      };
    }
    return lightbox;
  }

  return {
    escapeHtml: escapeHtml,
    createItems: createItems,
    shuffle: shuffle,
    attributes: attributes,
    linkAttributes: linkAttributes,
    addLightbox: addLightbox
  };
})();
