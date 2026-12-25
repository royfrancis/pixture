(function() {

  var escapeHtml = pixture.escapeHtml;
  var attributes = pixture.attributes;

  /* helpers ---------------------------------------------------------------- */

  /* Position of the captions on the images, "none" if there is nothing to show */
  function captionPosition(x) {
    return x.items.some(function(item) { return item.caption !== ""; }) ? x.caption_valign : "none";
  }

  /* Corner radius of the image and the caption, which form one box when the caption is below */
  function imageRadius(x, item, position) {
    var r = x.border_radius;
    return 'border-radius:' + (position === "below" && item.caption ? r + ' ' + r + ' 0 0' : r) + ';';
  }

  function captionRadius(x, position) {
    var r = x.border_radius;
    return 'border-radius:' + (position === "below" || position === "bottom" ? '0 0 ' + r + ' ' + r : r) + ';';
  }

  function captionAlign(x) {
    return 'text-align:' + x.caption_halign + ';';
  }

  /* How the image fills its frame */
  function imageFit(x) {
    return 'object-fit:' + (x.fit || 'cover') + ';object-position:' + (x.position || 'center') + ';';
  }

  /* HTML of all images. 'describe' returns the classes and styles of one image, its link and its caption */
  function itemsHtml(el, x, describe) {
    return x.items.map(function(item) {
      var d = describe(item);
      var caption = '';
      if (d.captionClass && item.caption) {
        caption = '<div ' + attributes(d.captionClass, d.captionStyle) + '>' +
          '<div class="' + (d.captionInnerClass || 'pixgallery-caption-inner') + '">' + item.caption + '</div></div>';
      }
      return '<div ' + attributes(d.childClass, d.childStyle) + '>' +
        '<a ' + pixture.linkAttributes(el, item) + (d.linkStyle ? ' style="' + escapeHtml(d.linkStyle) + '"' : '') + '>' +
        '<img ' + attributes(d.imageClass, (d.imageStyle || '') + imageFit(x)) +
        ' src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.alt) + '"></a>' +
        caption + '</div>';
    }).join('');
  }

  function setGallery(el, layout, style, html) {
    el.innerHTML = '<div ' + attributes('pixgallery-gallery pixgallery-' + layout, style) + '>' + html + '</div>';
  }

  /* Convert any CSS length to pixels, as the shapes are drawn in pixels */
  function toPixels(el, value, defaultValue) {
    if (/^-?[\d.]+$/.test(value)) value += "px";
    var probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;box-sizing:content-box;padding:0;border:0;";
    probe.style.width = value;
    if (!probe.style.width) return defaultValue;
    el.appendChild(probe);
    var pixels = parseFloat(getComputedStyle(probe).width);
    probe.remove();
    return isNaN(pixels) ? defaultValue : pixels;
  }

  /* grid and fixed --------------------------------------------------------- */

  function pixgallery_grid(el, x, fixed) {
    var h = x.h || "200px";
    var w = x.w || "200px";
    var position = captionPosition(x);
    var over = position !== "none" && position !== "below";

    /* Rows can grow to fit long captions. The image fills its cell, but only makes the row higher
       if the height of the rows depends on it */
    var height = 'height:' + h + ';';
    if (over && !fixed) height = /%|auto|content/.test(h) ? 'height:100%;' : 'height:0;min-height:100%;';

    var html = itemsHtml(el, x, function(item) {
      var d = {
        childClass: 'pixgallery-child pixgallery-grid-child',
        imageClass: 'pixgallery-grid-image',
        imageStyle: imageRadius(x, item, position) + height
      };
      if (position === "none") return d;
      d.captionClass = 'pixgallery-caption pixgallery-caption-' + position;
      d.captionStyle = captionRadius(x, position) + captionAlign(x);
      if (over) {
        d.childClass += ' pixgallery-child-over';
        d.imageClass += ' pixgallery-grid-image-over';
      } else {
        d.childClass += ' pixgallery-grid-child-below';
        d.childStyle = 'grid-template-rows:' + h + ' 1fr;';
        d.imageClass += ' pixgallery-grid-image-below';
      }
      return d;
    });

    var style = 'gap:' + x.gap + ';';
    if (fixed) {
      style += 'grid-template-columns:repeat(auto-fit, ' + w + ');';
    } else {
      style += 'grid-template-columns:repeat(auto-fit, minmax(' + w + ',1fr));';
      if (position === "none") style += 'grid-auto-rows:' + h + ';';
      if (over) style += 'grid-auto-rows:minmax(' + h + ',1fr);';
    }
    setGallery(el, 'grid', style, html);
  }

  /* mosaic ----------------------------------------------------------------- */

  function pixgallery_mosaic(el, x) {
    var h = x.h || "200px";
    var w = x.w || "200px";
    var position = captionPosition(x);

    /* Rows can grow to fit long captions. Such rows can't have a height in percent */
    if (position !== "none" && h.includes("%")) h = toPixels(el, h, 200) + "px";

    var html = itemsHtml(el, x, function(item) {
      var d = {
        childClass: 'pixgallery-child pixgallery-mosaic-child',
        imageClass: 'pixgallery-mosaic-image',
        imageStyle: imageRadius(x, item, position)
      };
      if (position === "none") return d;
      d.imageClass += ' pixgallery-mosaic-image-caption';
      if (position === "below") {
        d.childClass += ' pixgallery-mosaic-child-below';
        d.childStyle = 'grid-template-rows:minmax(' + h + ',1fr) min-content;';
      } else {
        d.childClass += ' pixgallery-child-over';
      }
      d.captionClass = 'pixgallery-caption pixgallery-caption-' + position;
      d.captionStyle = captionRadius(x, position) + captionAlign(x);
      return d;
    });

    var style = 'gap:' + x.gap + ';grid-template-columns:repeat(auto-fit, minmax(' + w + ',1fr));';
    style += 'grid-auto-rows:' + (position === "none" ? h : 'minmax(' + h + ',auto)') + ';';
    setGallery(el, 'mosaic', style, html);
  }

  /* masonry ---------------------------------------------------------------- */

  function pixgallery_masonry(el, x) {
    var w = x.w || "200px";
    var position = captionPosition(x);
    var over = position !== "none" && position !== "below";

    var html = itemsHtml(el, x, function(item) {
      var d = {
        childClass: 'pixgallery-child pixgallery-masonry-child',
        childStyle: 'margin-bottom:' + x.gap + ';',
        imageClass: 'pixgallery-masonry-image',
        imageStyle: imageRadius(x, item, position) + (over ? 'height:100%;' : '')
      };
      if (position === "none") return d;
      d.childClass += over ? ' pixgallery-child-over' : ' pixgallery-child-below';
      d.captionClass = 'pixgallery-caption pixgallery-caption-' + position;
      d.captionStyle = captionRadius(x, position) + captionAlign(x);
      return d;
    });

    setGallery(el, 'masonry', 'column-gap:' + x.gap + ';column-width:' + w + ';', html);
  }

  /* justified -------------------------------------------------------------- */

  function pixgallery_justified(el, x) {
    var h = x.h || "200px";
    var position = captionPosition(x);

    var html = itemsHtml(el, x, function(item) {
      var d = {
        captionStyle: captionRadius(x, position) + captionAlign(x)
      };
      if (position === "none" || position === "below") {
        d.childClass = 'pixgallery-child pixgallery-justified-child';
        d.imageClass = 'pixgallery-justified-image';
        d.imageStyle = 'height:' + h + ';' + imageRadius(x, item, position);
        if (position === "below") {
          d.childClass += ' pixgallery-child-below';
          d.captionClass = 'pixgallery-caption pixgallery-caption-below';
        }
      } else {
        d.childClass = 'pixgallery-child pixgallery-justified-over-child';
        d.linkStyle = 'height:' + h + ';';
        d.imageClass = 'pixgallery-justified-over-image';
        d.imageStyle = imageRadius(x, item, position);
        d.captionClass = 'pixgallery-caption pixgallery-justified-caption-' + position;
      }
      return d;
    });

    setGallery(el, 'justified', 'gap:' + x.gap + ';', html);
  }

  /* elastic ---------------------------------------------------------------- */

  function pixgallery_elastic(el, x) {
    var h = x.h || "200px";

    var html = itemsHtml(el, x, function(item) {
      return {
        childClass: 'pixgallery-child pixgallery-elastic-child',
        imageClass: 'pixgallery-elastic-image',
        imageStyle: imageRadius(x, item, "none")
      };
    });

    setGallery(el, 'elastic', 'height:' + h + ';gap:' + x.gap + ';', html);
  }

  /* scroll ----------------------------------------------------------------- */

  function pixgallery_scroll(el, x) {
    var h = x.h || "200px";
    var w = x.w || "200px";
    var position = captionPosition(x);
    var size = 'height:' + h + ';width:' + w + ';';

    var html = itemsHtml(el, x, function(item) {
      var d = {
        childClass: 'pixgallery-child pixgallery-scroll-child',
        childStyle: size,
        imageClass: 'pixgallery-scroll-image',
        imageStyle: imageRadius(x, item, position) + size
      };
      if (position === "none") return d;
      d.captionClass = 'pixgallery-caption pixgallery-caption-' + position;
      d.captionStyle = captionRadius(x, position) + captionAlign(x);
      if (position === "below") {
        d.childClass += ' pixgallery-scroll-child-below';
        d.childStyle = 'grid-template-rows:' + h + ' 1fr;width:' + w + ';';
        d.imageClass += ' pixgallery-scroll-image-below';
        d.imageStyle = imageRadius(x, item, position);
      } else {
        d.childClass += ' pixgallery-child-over';
        d.imageClass += ' pixgallery-scroll-image-over';
        if (position !== "bottom") d.captionStyle += 'height:' + h + ';';
      }
      return d;
    });

    setGallery(el, 'scroll', 'gap:' + x.gap + ';', html);
  }

  /* rhombus and hexagon ---------------------------------------------------- */

  /* 'height' and 'overlap' are relative to the width of a shape. 'row' is the height of two rows in pixels */
  var shapes = {
    rhombus: {
      height: 1,
      overlap: 0.5,
      corners: [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]],
      row: function(size, margin) { return size + 4 * margin - 2; }
    },
    hexagon: {
      height: 1.1547,
      overlap: 0.2885,
      corners: [[0.5, 0], [1, 0.25], [1, 0.75], [0.5, 1], [0, 0.75], [0, 0.25]],
      row: function(size, margin) { return 1.732 * size + 4 * margin - 1; }
    }
  };

  /* Clip path of a polygon with rounded corners */
  function roundedPath(shape, size, radius) {
    var points = shape.corners.map(function(corner) {
      return { x: corner[0] * size, y: corner[1] * size * shape.height };
    });

    /* Point at a distance of 'radius' from one corner towards another */
    function towards(from, to) {
      var dx = to.x - from.x;
      var dy = to.y - from.y;
      var length = Math.sqrt(dx * dx + dy * dy);
      return (from.x + dx / length * radius) + ' ' + (from.y + dy / length * radius);
    }

    var path = points.map(function(point, i) {
      var previous = points[(i - 1 + points.length) % points.length];
      var next = points[(i + 1) % points.length];
      return (i === 0 ? 'M ' : 'L ') + towards(point, previous) +
        ' Q ' + point.x + ' ' + point.y + ' ' + towards(point, next);
    });
    return "path('" + path.join(' ') + " Z')";
  }

  function pixgallery_shape(el, x, name) {
    var shape = shapes[name];
    var prefix = 'pixgallery-' + name;
    /* These layouts have no space below the images */
    var position = captionPosition(x) === "below" ? "bottom" : captionPosition(x);

    var html = itemsHtml(el, x, function() {
      var d = {
        childClass: 'pixgallery-child ' + prefix + '-child',
        imageClass: prefix + '-image'
      };
      if (position === "none") return d;
      d.captionClass = prefix + '-caption ' + prefix + '-caption-' + position;
      d.captionStyle = 'justify-content:' + x.caption_halign + ';' + captionAlign(x);
      d.captionInnerClass = prefix + '-caption-inner';
      return d;
    });
    setGallery(el, name, '', '<div class="' + prefix + '-container">' + html + '<div style="clear:both;height:0;"></div></div>');

    var container = el.querySelector('.' + prefix + '-container');
    var children = Array.from(container.querySelectorAll('.' + prefix + '-child'));

    /* The container element does not follow the height of the images, so its height is set here */
    var original = ['height', 'overflow'].map(function(property) {
      return [property, el.style.getPropertyValue(property), el.style.getPropertyPriority(property)];
    });

    function update() {
      var size = toPixels(el, x.h, 200);
      var margin = toPixels(el, x.gap, 5);
      var radius = /%$/.test(x.border_radius) ?
        parseFloat(x.border_radius) / 100 * size : toPixels(el, x.border_radius, 0);
      var clipPath = roundedPath(shape, size, radius);

      container.style.setProperty('--pixgallery-indent', (size / 2 + margin) + 'px');
      container.style.setProperty('--pixgallery-row', shape.row(size, margin) + 'px');
      children.forEach(function(child) {
        child.style.width = size + 'px';
        child.style.height = size * shape.height + 'px';
        child.style.margin = margin + 'px';
        child.style.marginBottom = (margin - size * shape.overlap) + 'px';
        child.style.clipPath = clipPath;
      });

      if (children.length === 0) return;
      container.style.minHeight = '';
      var last = children[children.length - 1];
      var height = last.offsetTop + last.offsetHeight - container.offsetTop + size * shape.overlap - margin;
      container.style.minHeight = height + 'px';
      el.style.setProperty('height', (height + 20) + 'px', 'important');
      el.style.setProperty('overflow', 'visible', 'important');
    }

    update();

    return {
      resize: update,
      destroy: function() {
        original.forEach(function(style) { el.style.setProperty(style[0], style[1], style[2]); });
      }
    };
  }

  /* carousel --------------------------------------------------------------- */

  function pixgallery_carousel(el, x) {
    var h = x.h || "400px";
    var position = captionPosition(x);
    var icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 477.175 477.175"><path d="{path}"></path></svg>';
    var buttonLeft = icon.replace("{path}", "M145.188,238.575l215.5-215.5c5.3-5.3,5.3-13.8,0-19.1s-13.8-5.3-19.1,0l-225.1,225.1c-5.3,5.3-5.3,13.8,0,19.1l225.1,225c2.6,2.6,6.1,4,9.5,4s6.9-1.3,9.5-4c5.3-5.3,5.3-13.8,0-19.1L145.188,238.575z");
    var buttonRight = icon.replace("{path}", "M360.731,229.075l-225.1-225.1c-5.3-5.3-13.8-5.3-19.1,0s-5.3,13.8,0,19.1l215.5,215.5l-215.5,215.5c-5.3,5.3-5.3,13.8,0,19.1c2.6,2.6,6.1,4,9.5,4c3.4,0,6.9-1.3,9.5-4l225.1-225.1C365.931,242.875,365.931,234.275,360.731,229.075z");

    var slides = itemsHtml(el, x, function() {
      var d = {
        childClass: 'pixgallery-carousel-child',
        imageClass: 'pixgallery-carousel-image',
        imageStyle: 'height:' + h + ';padding-right:' + x.gap + ';padding-left:' + x.gap + ';'
      };
      /* There is no space below the images, as the buttons are placed there */
      if (position === "none" || position === "below") return d;
      d.childClass += ' pixgallery-carousel-child-over';
      d.captionClass = 'pixgallery-carousel-caption pixgallery-carousel-caption-' + position;
      d.captionStyle = captionAlign(x) + 'margin-right:' + x.gap + ';margin-left:' + x.gap + ';';
      return d;
    });

    el.innerHTML = '<div class="pixgallery-carousel glider-contain">' +
      '<div ' + attributes('glider', 'border-radius:' + x.border_radius + ';') + '>' + slides + '</div>' +
      '<div class="pixgallery-carousel-controls">' +
      '<button aria-label="Previous" class="glider-prev">' + buttonLeft + '</button>' +
      '<div role="tablist" class="dots"></div>' +
      '<button aria-label="Next" class="glider-next">' + buttonRight + '</button>' +
      '</div></div>';

    /* dots and arrows are always set here */
    var glider = new Glider(el.querySelector('.glider'), Object.assign({}, x.carousel, {
      dots: el.querySelector('.dots'),
      arrows: {
        prev: el.querySelector('.glider-prev'),
        next: el.querySelector('.glider-next')
      }
    }));

    return {
      resize: function() { glider.refresh(); },
      destroy: function() { glider.destroy(); }
    };
  }

  /* entry point ------------------------------------------------------------ */

  /* These layouts measure the element, so they are drawn when it is visible */
  function isMeasured(x) {
    return ["rhombus", "hexagon", "carousel"].indexOf(x.layout) !== -1 ||
      (x.layout === "mosaic" && /%/.test(x.h));
  }

  function drawLayout(el, x) {
    switch (x.layout) {
      case "grid":      return pixgallery_grid(el, x, false);
      case "fixed":     return pixgallery_grid(el, x, true);
      case "masonry":   return pixgallery_masonry(el, x);
      case "justified": return pixgallery_justified(el, x);
      case "elastic":   return pixgallery_elastic(el, x);
      case "mosaic":    return pixgallery_mosaic(el, x);
      case "rhombus":   return pixgallery_shape(el, x, "rhombus");
      case "hexagon":   return pixgallery_shape(el, x, "hexagon");
      case "scroll":    return pixgallery_scroll(el, x);
      case "carousel":  return pixgallery_carousel(el, x);
    }
  }

  function pixgallery(el, x) {
    var layout = null;
    var lightbox = null;
    var observer = null;
    var frame = null;
    var drawn = false;
    var width = 0;

    x.items = pixture.createItems(x);
    if (x.shuffle) pixture.shuffle(x.items);

    function draw() {
      drawn = true;
      width = el.offsetWidth;
      layout = drawLayout(el, x);
      lightbox = pixture.addLightbox(el, x.items, x.lightbox);
    }

    /* Only the width matters, as the layouts set the height themselves. The width is reset when the
       element is hidden, since Glider also measures it then if the window changes size */
    function update() {
      if (el.getClientRects().length === 0) {
        width = 0;
        return;
      }
      if (!drawn) {
        draw();
      } else if (layout && el.offsetWidth !== width) {
        width = el.offsetWidth;
        layout.resize();
      }
    }

    if (!isMeasured(x)) {
      draw();
    } else {
      el.innerHTML = "";
      update();
      observer = new ResizeObserver(function() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
      });
      observer.observe(el);
    }

    return {
      resize: update,
      destroy: function() {
        if (observer) observer.disconnect();
        cancelAnimationFrame(frame);
        if (lightbox) lightbox.destroy();
        if (layout) layout.destroy();
      }
    };
  }

  /* For drawing a gallery without htmlwidgets. The element must have an id. */
  pixture.gallery = pixgallery;

  HTMLWidgets.widget({

    name: 'pixgallery',
    type: 'output',

    factory: function(el, width, height) {
      var gallery = null;

      return {
        renderValue: function(x) {
          if (gallery) gallery.destroy();
          gallery = pixgallery(el, x);
        },
        resize: function(width, height) {
          if (gallery) gallery.resize();
        }
      };
    }
  });
})();
