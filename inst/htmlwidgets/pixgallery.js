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
    return 'border-radius:' + x.border_radius + ';' +
      (position === "below" && item.caption ? 'border-bottom-left-radius:0;border-bottom-right-radius:0;' : '');
  }

  function captionRadius(x, position) {
    return position === "below" ?
      'border-radius:' + x.border_radius + ';border-top-left-radius:0;border-top-right-radius:0;' : '';
  }

  /* Captions on an image are cut off at the corners of the element around both, since a radius in percent
     or a large radius would give the caption other corners than the image */
  function overRadius(x) {
    return 'border-radius:' + x.border_radius + ';';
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

  /* Swiping over an element that scrolls sideways does not change the RevealJS slide */
  function preventSwipe(element) {
    element.setAttribute('data-prevent-swipe', '');
  }

  /* The size depends on the content, such as "auto" or "fit-content" */
  function isContentSize(value) {
    return /auto|content/.test(value);
  }

  /* Convert any CSS length to pixels. Percentages are relative to the width of the gallery. Values that
     depend on the content, such as "auto", have no length, so the default is used */
  function toPixels(el, value, defaultValue) {
    if (isContentSize(value)) return defaultValue;
    if (/^-?[\d.]+$/.test(value)) value += "px";
    var probe = document.createElement("div");
    probe.style.cssText = "visibility:hidden;box-sizing:content-box;flex:none;height:0;max-width:none;margin:0;padding:0;border:0;";
    probe.style.width = value;
    if (!probe.style.width) return defaultValue;
    el.appendChild(probe);
    var pixels = parseFloat(getComputedStyle(probe).width);
    probe.remove();
    return isNaN(pixels) ? defaultValue : pixels;
  }

  /* Values separated by spaces or slashes. They can contain functions such as calc() */
  function splitValues(value) {
    var depth = 0;
    var values = [''];
    value.trim().split('').forEach(function(character) {
      if (character === '(') depth++;
      if (character === ')') depth--;
      if (depth === 0 && /[\s/]/.test(character)) values.push('');
      else values[values.length - 1] += character;
    });
    return values.filter(function(part) { return part !== ''; });
  }

  /* Space between the rows and between the columns */
  function gapStyle(x) {
    return 'gap:' + x.row_gap + ' ' + x.column_gap + ';';
  }

  /* The number of columns depends on their width, so it cannot be a size such as "auto" */
  function columnWidth(x) {
    return x.w && !isContentSize(x.w) ? x.w : "200px";
  }

  /* Columns that share the width of the gallery. They are never wider than the gallery */
  function fluidColumns(w) {
    return 'repeat(auto-fit, minmax(min(' + w + ',100%),1fr))';
  }

  /* grid and fixed --------------------------------------------------------- */

  function pixgallery_grid(el, x, fixed) {
    var h = x.h || "200px";
    var w = columnWidth(x);
    var position = captionPosition(x);
    var over = position !== "none" && position !== "below";

    /* Rows can grow to fit long captions. The image fills its cell, but only makes the row higher
       if the height of the rows depends on it */
    var height = 'height:' + h + ';';
    if (over && !fixed) height = isContentSize(h) ? 'height:100%;' : 'height:0;min-height:100%;';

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
        /* A long caption in the same row does not move the other captions off their images */
        d.childStyle = overRadius(x) + (fixed ? 'align-self:start;' : '');
      } else {
        d.childClass += ' pixgallery-grid-child-below';
        d.childStyle = 'grid-template-rows:' + h + ' 1fr;';
        d.imageClass += ' pixgallery-grid-image-below';
      }
      return d;
    });

    var style = gapStyle(x);
    if (fixed) {
      style += 'grid-template-columns:repeat(auto-fit, ' + w + ');';
    } else {
      style += 'grid-template-columns:' + fluidColumns(w) + ';';
      if (position === "none") style += 'grid-auto-rows:' + h + ';';
      if (over) style += 'grid-auto-rows:minmax(' + h + ',1fr);';
    }
    setGallery(el, 'grid', style, html);
  }

  /* mosaic ----------------------------------------------------------------- */

  function pixgallery_mosaic(el, x) {
    var h = x.h || "200px";
    var w = columnWidth(x);
    var position = captionPosition(x);

    var html = itemsHtml(el, x, function(item) {
      var d = {
        childClass: 'pixgallery-child pixgallery-mosaic-child',
        imageClass: 'pixgallery-mosaic-image',
        imageStyle: imageRadius(x, item, position)
      };
      if (position === "none") return d;
      /* The image does not make the row higher, unless the height of the rows depends on it */
      if (!isContentSize(h)) d.imageClass += ' pixgallery-mosaic-image-caption';
      if (position === "below") {
        d.childClass += ' pixgallery-mosaic-child-below';
        d.childStyle = 'grid-template-rows:minmax(' + h + ',1fr) min-content;';
      } else {
        d.childClass += ' pixgallery-child-over';
        d.childStyle = overRadius(x);
      }
      d.captionClass = 'pixgallery-caption pixgallery-caption-' + position;
      d.captionStyle = captionRadius(x, position) + captionAlign(x);
      return d;
    });

    /* Rows can grow to fit long captions */
    var style = gapStyle(x) + 'grid-template-columns:' + fluidColumns(w) + ';';
    style += 'grid-auto-rows:' + (position === "none" ? h : 'minmax(' + h + ',auto)') + ';';
    setGallery(el, 'mosaic', style, html);
    var gallery = el.firstElementChild;

    /* Wide images would add a narrow second column if there is only space for one. The columns are counted
       without wide images */
    function update() {
      gallery.classList.add('pixgallery-mosaic-single');
      var columns = getComputedStyle(gallery).gridTemplateColumns.split(' ').length;
      gallery.classList.toggle('pixgallery-mosaic-single', columns < 2);
    }

    update();

    return { resize: update, destroy: function() {} };
  }

  /* masonry ---------------------------------------------------------------- */

  function pixgallery_masonry(el, x) {
    var w = columnWidth(x);
    var position = captionPosition(x);
    var over = position !== "none" && position !== "below";

    var html = itemsHtml(el, x, function(item) {
      var d = {
        childClass: 'pixgallery-child pixgallery-masonry-child',
        childStyle: 'margin-bottom:' + x.row_gap + ';',
        imageClass: 'pixgallery-masonry-image',
        imageStyle: imageRadius(x, item, position) + (over ? 'height:100%;' : '')
      };
      if (position === "none") return d;
      d.childClass += over ? ' pixgallery-child-over' : ' pixgallery-child-below';
      if (over) d.childStyle += overRadius(x);
      d.captionClass = 'pixgallery-caption pixgallery-caption-' + position;
      d.captionStyle = captionRadius(x, position) + captionAlign(x);
      return d;
    });

    setGallery(el, 'masonry', 'column-gap:' + x.column_gap + ';column-width:' + w + ';', html);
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
        d.childStyle = overRadius(x);
        /* Images of different heights fill the height of the row, so that the captions are on the images */
        d.linkStyle = 'height:' + (isContentSize(h) ? '100%' : h) + ';';
        d.imageClass = 'pixgallery-justified-over-image';
        d.imageStyle = imageRadius(x, item, position);
        d.captionClass = 'pixgallery-caption pixgallery-justified-caption-' + position;
      }
      return d;
    });

    setGallery(el, 'justified', gapStyle(x), html);
  }

  /* elastic ---------------------------------------------------------------- */

  function pixgallery_elastic(el, x) {
    /* The natural height would change with the width when an image is magnified */
    var h = x.h && !isContentSize(x.h) ? x.h : "200px";

    var html = itemsHtml(el, x, function(item) {
      return {
        childClass: 'pixgallery-child pixgallery-elastic-child',
        imageClass: 'pixgallery-elastic-image',
        imageStyle: imageRadius(x, item, "none")
      };
    });

    setGallery(el, 'elastic', 'height:' + h + ';' + gapStyle(x), html);
  }

  /* scroll ----------------------------------------------------------------- */

  /* Scroll by dragging with the mouse. Touch screens and touchpads scroll without it */
  function addDrag(track) {
    var start = null;
    var dragged = false;

    function stop() {
      start = null;
      track.classList.remove('pixgallery-scroll-dragged');
      /* The click comes after the button is released */
      setTimeout(function() { dragged = false; });
    }

    track.addEventListener('dragstart', function(event) { event.preventDefault(); });
    track.addEventListener('pointerdown', function(event) {
      if (event.pointerType === 'mouse' && event.button === 0) start = { x: event.clientX, left: track.scrollLeft };
    });
    track.addEventListener('pointermove', function(event) {
      if (!start) return;
      if (event.buttons === 0) return stop();
      /* RevealJS changes the size of slides using a scale */
      var scale = track.getBoundingClientRect().width / track.offsetWidth || 1;
      var distance = (event.clientX - start.x) / scale;
      if (!dragged && Math.abs(distance) < 5) return;
      if (!dragged) {
        dragged = true;
        track.setPointerCapture(event.pointerId);
        track.classList.add('pixgallery-scroll-dragged');
      }
      track.scrollLeft = start.left - distance;
    });
    track.addEventListener('pointerup', stop);
    track.addEventListener('pointercancel', stop);
    /* Dragging does not open the image */
    track.addEventListener('click', function(event) {
      if (!dragged) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }

  function pixgallery_scroll(el, x) {
    var h = x.h || "200px";
    var w = x.w || "200px";
    var position = captionPosition(x);
    var html = itemsHtml(el, x, function(item) {
      var d = {
        childClass: 'pixgallery-child pixgallery-scroll-child',
        childStyle: 'height:' + h + ';width:' + w + ';',
        imageClass: 'pixgallery-scroll-image',
        imageStyle: imageRadius(x, item, position) + 'height:' + h + ';'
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
        d.childStyle += overRadius(x);
        d.imageClass += ' pixgallery-scroll-image-over';
        if (position !== "bottom") d.captionStyle += 'height:' + h + ';';
      }
      return d;
    });

    setGallery(el, 'scroll', gapStyle(x), html);
    preventSwipe(el.firstElementChild);
    addDrag(el.firstElementChild);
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

  /* Clip path of a polygon with rounded corners. The radius is at most half of an edge */
  function roundedPath(shape, size, radius) {
    var points = shape.corners.map(function(corner) {
      return { x: corner[0] * size, y: corner[1] * size * shape.height };
    });

    /* Point at a distance of 'radius' from one corner towards another */
    function towards(from, to) {
      var dx = to.x - from.x;
      var dy = to.y - from.y;
      var length = Math.sqrt(dx * dx + dy * dy);
      var part = Math.min(radius / length, 0.5);
      return (from.x + dx * part) + ' ' + (from.y + dy * part);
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
    /* The corners of a shape have the same radius */
    var borderRadius = splitValues(x.border_radius)[0];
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
      d.captionStyle = captionAlign(x);
      /* At the top and bottom, the style sheet places the caption where the shape is wide enough */
      if (position === "center") d.captionStyle += 'justify-content:' + x.caption_halign + ';';
      d.captionInnerClass = prefix + '-caption-inner';
      return d;
    });
    setGallery(el, name, '', '<div class="' + prefix + '-container">' + html + '<div style="clear:both;height:0;"></div></div>');

    var gallery = el.firstElementChild;
    var container = el.querySelector('.' + prefix + '-container');
    var children = Array.from(container.querySelectorAll('.' + prefix + '-child'));

    /* The container element does not follow the height of the images, so its height is set here */
    var original = ['height', 'overflow'].map(function(property) {
      return [property, el.style.getPropertyValue(property), el.style.getPropertyPriority(property)];
    });

    function update() {
      /* There is the same space on all sides of a shape, which is half of the space between two shapes */
      var margin = toPixels(el, x.row_gap, 5) / 2;
      var width = parseFloat(getComputedStyle(gallery).width) || gallery.clientWidth;
      /* A shape is never wider than the gallery */
      var size = Math.max(Math.min(toPixels(el, x.h, 200), width - 2 * margin), 1);
      /* Every second row is moved by half a shape. If such a row has no space for a shape, the shapes are
         below each other without overlap. One pixel is added for rounding */
      var single = width < 1.5 * size + 3 * margin + 1;
      var radius = /%$/.test(borderRadius) ?
        parseFloat(borderRadius) / 100 * size : toPixels(el, borderRadius, 0);
      var clipPath = roundedPath(shape, size, radius);

      container.style.setProperty('--pixgallery-indent', (single ? 0 : size / 2 + margin) + 'px');
      container.style.setProperty('--pixgallery-row', shape.row(size, margin) + 'px');
      children.forEach(function(child) {
        child.style.width = size + 'px';
        child.style.height = size * shape.height + 'px';
        child.style.margin = margin + 'px';
        child.style.marginBottom = (single ? margin : margin - size * shape.overlap) + 'px';
        child.style.clipPath = clipPath;
      });

      if (children.length === 0) return;
      container.style.minHeight = '';
      var last = children[children.length - 1];
      var height = last.offsetTop + last.offsetHeight - container.offsetTop + margin;
      container.style.minHeight = height + 'px';
      var marginBottom = parseFloat(getComputedStyle(gallery).marginBottom) || 0;
      el.style.setProperty('height', (height + marginBottom) + 'px', 'important');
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

  /* Dragging does not open the image. Glider only stops the click after a slow drag */
  function preventDragClick(track, glider) {
    var start = 0;
    track.addEventListener('mousedown', function(event) { start = event.clientX; }, true);
    track.addEventListener('click', function(event) {
      /* 'detail' is 0 if the link is opened using the keyboard */
      if (!glider.opt.draggable || event.detail === 0 || Math.abs(event.clientX - start) < 5) return;
      event.preventDefault();
      event.stopPropagation();
      glider.preventClick = false;
    }, true);
  }

  function pixgallery_carousel(el, x) {
    var h = x.h || "400px";
    /* Each image has half of the space on both sides */
    var gap = 'calc(' + x.column_gap + ' / 2)';
    var position = captionPosition(x);
    var icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 477.175 477.175"><path d="{path}"></path></svg>';
    var buttonLeft = icon.replace("{path}", "M145.188,238.575l215.5-215.5c5.3-5.3,5.3-13.8,0-19.1s-13.8-5.3-19.1,0l-225.1,225.1c-5.3,5.3-5.3,13.8,0,19.1l225.1,225c2.6,2.6,6.1,4,9.5,4s6.9-1.3,9.5-4c5.3-5.3,5.3-13.8,0-19.1L145.188,238.575z");
    var buttonRight = icon.replace("{path}", "M360.731,229.075l-225.1-225.1c-5.3-5.3-13.8-5.3-19.1,0s-5.3,13.8,0,19.1l215.5,215.5l-215.5,215.5c-5.3,5.3-5.3,13.8,0,19.1c2.6,2.6,6.1,4,9.5,4c3.4,0,6.9-1.3,9.5-4l225.1-225.1C365.931,242.875,365.931,234.275,360.731,229.075z");

    var slides = itemsHtml(el, x, function() {
      var d = {
        childClass: 'pixgallery-carousel-child',
        imageClass: 'pixgallery-carousel-image',
        imageStyle: 'height:' + h + ';padding-right:' + gap + ';padding-left:' + gap + ';'
      };
      /* There is no space below the images, as the buttons are placed there */
      if (position === "none" || position === "below") return d;
      d.childClass += ' pixgallery-carousel-child-over';
      /* Images of the same height stay in line if one has a long caption */
      if (!isContentSize(h)) d.childStyle = 'align-content:start;';
      d.captionClass = 'pixgallery-carousel-caption pixgallery-carousel-caption-' + position;
      d.captionStyle = captionAlign(x) + 'margin-right:' + gap + ';margin-left:' + gap + ';';
      return d;
    });

    el.innerHTML = '<div class="pixgallery-carousel glider-contain">' +
      '<div ' + attributes('glider', 'border-radius:' + x.border_radius + ';') + '>' + slides + '</div>' +
      '<div class="pixgallery-carousel-controls">' +
      '<button type="button" aria-label="Previous" class="glider-prev">' + buttonLeft + '</button>' +
      '<div role="tablist" class="dots"></div>' +
      '<button type="button" aria-label="Next" class="glider-next">' + buttonRight + '</button>' +
      '</div></div>';

    /* Captions can contain elements with the same classes, so only the controls are searched */
    var track = el.firstElementChild.firstElementChild;
    var controlsElement = track.nextElementSibling;
    preventSwipe(track);

    /* dots and arrows are always set here, also for breakpoints */
    var controls = {
      dots: controlsElement.querySelector('.dots'),
      arrows: {
        prev: controlsElement.querySelector('.glider-prev'),
        next: controlsElement.querySelector('.glider-next')
      }
    };
    var options = Object.assign({}, x.carousel, controls);
    options.responsive = (options.responsive || []).map(function(item) {
      return { breakpoint: item.breakpoint, settings: Object.assign({}, item.settings, controls) };
    });
    var glider = new Glider(track, options);

    preventDragClick(track, glider);

    /* Option of the current breakpoint, or of the carousel */
    function currentOption(name) {
      var current = options.responsive.filter(function(item) { return item.breakpoint === glider.breakpoint; })[0];
      return current && name in current.settings ? current.settings[name] : options[name];
    }

    function update() {
      /* Glider cannot measure the images while they are hidden */
      if (track.clientWidth === 0) return;
      var slide = glider.slide;
      /* Glider replaces "auto" with a number, and keeps the number until the breakpoint changes */
      if (currentOption('slidesToScroll') === 'auto') glider.opt.slidesToScroll = 'auto';
      glider.refresh();
      /* The number of dots changes with the number of images shown */
      glider.buildDots();
      /* Glider scrolls later, and gets the current image wrong if it is refreshed again before that */
      if (glider.opt.resizeLock) track.scrollLeft = slide * glider.itemWidth;
      glider.updateControls();
    }

    /* Replaces the listener of Glider. Breakpoints depend on the width of the window */
    window.removeEventListener('resize', glider.resize);
    window.addEventListener('resize', update);

    return {
      resize: update,
      destroy: function() {
        window.removeEventListener('resize', update);
        glider.destroy();
      }
    };
  }

  /* entry point ------------------------------------------------------------ */

  /* CSS variables for sizes in percent, and the pixels used if a size is not valid */
  var percentVariables = {
    h: { name: '--pixgallery-height', defaultValue: 200 },
    w: { name: '--pixgallery-width', defaultValue: 200 },
    row_gap: { name: '--pixgallery-row-gap', defaultValue: 5 },
    column_gap: { name: '--pixgallery-column-gap', defaultValue: 5 }
  };

  /* Names of the sizes in percent that CSS cannot use, or does not take from the width of the gallery.
     The shapes convert their sizes. Masonry has no height, and is the only layout where CSS cannot use the width */
  function percentSizes(x) {
    if (x.layout === "rhombus" || x.layout === "hexagon") return [];
    return [x.layout === "masonry" ? "w" : "h", "row_gap", "column_gap"].filter(function(size) {
      return /%/.test(x[size]);
    });
  }

  /* These layouts measure the element, so they are drawn when it is visible */
  function isMeasured(x) {
    return ["rhombus", "hexagon", "carousel", "mosaic"].indexOf(x.layout) !== -1 || percentSizes(x).length > 0;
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

  /* Sizes in percent are relative to the width of the gallery, and are set in pixels */
  function drawPercentSizes(el, x) {
    var sizes = percentSizes(x);

    function setSizes() {
      sizes.forEach(function(size) {
        var variable = percentVariables[size];
        el.style.setProperty(variable.name, toPixels(el, x[size], variable.defaultValue) + 'px');
      });
    }

    /* The layouts can measure the gallery, so the sizes are set first */
    setSizes();
    var values = Object.assign({}, x);
    sizes.forEach(function(size) { values[size] = 'var(' + percentVariables[size].name + ')'; });
    var layout = drawLayout(el, values);

    return {
      resize: function() {
        setSizes();
        if (layout) layout.resize();
      },
      destroy: function() {
        sizes.forEach(function(size) { el.style.removeProperty(percentVariables[size].name); });
        if (layout) layout.destroy();
      }
    };
  }

  function pixgallery(el, x) {
    var layout = null;
    var lightbox = null;
    var observer = null;
    var frame = null;
    var drawn = false;
    var width = 0;

    x.items = pixture.createItems(el, x);
    if (x.shuffle) pixture.shuffle(x.items);

    /* The first value is the space between rows, and the second the space between columns */
    var gaps = splitValues(x.gap);
    x.row_gap = gaps[0];
    x.column_gap = gaps[1] || gaps[0];

    function draw() {
      drawn = true;
      width = el.offsetWidth;
      layout = percentSizes(x).length > 0 ? drawPercentSizes(el, x) : drawLayout(el, x);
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
