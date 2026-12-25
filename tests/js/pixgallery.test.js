const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createPage, galleryValues, layouts, captionsOf, imagesOf, linksOf } = require("./setup.js");

function draw(values, page = createPage()) {
  const { el, widget } = page.addWidget();
  widget.renderValue(galleryValues(values));
  return { page, el, widget };
}

test("Only the names of the package and its libraries are global", () => {
  const page = createPage();
  const added = Object.getOwnPropertyNames(page.window).filter(name => !page.globalsBefore.has(name));
  assert.deepEqual(added.sort(), ["GLightbox", "Glider", "pixture"]);
});

for (const layout of layouts) {
  test(`${layout}: draws all images`, () => {
    const { el } = draw({ layout });
    assert.deepEqual(imagesOf(el).map(image => image.getAttribute("src")), ["a.jpg", "b.jpg", "c.jpg"]);
    assert.deepEqual(imagesOf(el).map(image => image.alt), ["A", "B", "C"]);
    assert.equal(captionsOf(el).length, 0);
  });

  for (const position of ["top", "center", "bottom", "below"]) {
    test(`${layout}: captions at ${position}, none for images without a caption`, () => {
      const { el } = draw({ layout, caption_valign: position, caption: ["<b>A</b>", null, "C"] });
      const hidden = layout === "elastic" || (layout === "carousel" && position === "below");
      assert.deepEqual(captionsOf(el).map(caption => caption.innerHTML), hidden ? [] : ["<b>A</b>", "C"]);

      const shown = (layout === "rhombus" || layout === "hexagon") && position === "below" ? "bottom" : position;
      captionsOf(el).forEach(caption => {
        assert.match(caption.parentElement.className, new RegExp(`caption-${shown}$`));
      });
    });
  }

  test(`${layout}: shuffle keeps images, captions and links together`, () => {
    const names = ["1", "2", "3", "4", "5"];
    const orders = new Set();
    for (let i = 0; i < 20; i++) {
      const { el } = draw({
        layout,
        shuffle: true,
        path: names,
        caption: names,
        caption_lightbox: names,
        link: names.map(name => name === "1" ? true : "link-" + name)
      });
      const order = imagesOf(el).map(image => image.getAttribute("src"));
      assert.deepEqual([...order].sort(), names);
      assert.deepEqual(imagesOf(el).map(image => image.alt), order);
      assert.deepEqual(
        linksOf(el).map(link => link.getAttribute("href")),
        order.map(name => name === "1" ? "1" : "link-" + name)
      );
      assert.equal(el.querySelector(".glightbox").dataset.description, "<div>1</div>");
      orders.add(order.join());
    }
    assert.ok(orders.size > 1);
  });

  test(`${layout}: rendering again leaves nothing behind`, () => {
    const page = createPage();
    const { el, widget } = page.addWidget();
    el.style.height = "300px";
    for (let i = 0; i < 5; i++) widget.renderValue(galleryValues({ layout }));
    assert.equal(imagesOf(el).length, 3);
    assert.ok(page.observers.size <= 1);

    widget.renderValue(galleryValues({ layout: "grid" }));
    assert.equal(page.observers.size, 0);
    assert.equal(el.style.height, "300px");
    assert.equal(el.style.overflow, "");
  });
}

test("Paths and captions with special characters are kept", () => {
  const { el } = draw({ path: ["$&'\"<i>.jpg"], caption: ["$& {src} $1"], caption_valign: "top" });
  assert.equal(imagesOf(el)[0].getAttribute("src"), "$&'\"<i>.jpg");
  assert.equal(captionsOf(el)[0].textContent, "$& {src} $1");
});

test("Values other than captions cannot add HTML", () => {
  const code = '"><script class="added"></script>';
  for (const layout of layouts) {
    const { el } = draw({
      layout,
      path: [code],
      caption: ["A"],
      caption_valign: "bottom",
      link: [code],
      h: code,
      w: code,
      gap: code,
      border_radius: code,
      fit: code,
      position: code
    });
    assert.equal(el.querySelectorAll(".added").length, 0, layout);
  }
});

test("Captions with open tags do not change the markup around them", () => {
  const { el } = draw({ caption: ["<b>A", "</div></div>B", "C"], caption_valign: "top" });
  assert.equal(el.querySelectorAll(".pixgallery-grid > .pixgallery-child").length, 3);
  assert.deepEqual(captionsOf(el).map(caption => caption.innerHTML), ["<b>A</b>", "B", "C"]);
});

test("Alternative text has no tags", () => {
  const { el } = draw({ caption: ["<b>A</b><br>text &amp; more", null, "C"] });
  assert.deepEqual(imagesOf(el).map(image => image.alt), ["A text & more", "", "C"]);
});

test("Links open the lightbox, an address or nothing", () => {
  const { el } = draw({ link: [true, "https://example.com", false] });
  const [lightbox, address, none] = linksOf(el);
  assert.equal(lightbox.className, "glightbox");
  assert.equal(lightbox.getAttribute("href"), "a.jpg");
  assert.equal(address.getAttribute("href"), "https://example.com");
  assert.equal(address.target, "_blank");
  assert.equal(address.className, "");
  assert.equal(none.className, "disabled");
  assert.equal(none.hasAttribute("href"), false);
});

test("Captions of the lightbox can differ from those of the images", () => {
  const descriptions = values => [...draw(values).el.querySelectorAll(".glightbox")].map(link => link.dataset.description);
  assert.deepEqual(descriptions({}), ["<div>A</div>", "<div>B</div>", "<div>C</div>"]);
  assert.deepEqual(descriptions({ caption_lightbox: [false] }), ["", "", ""]);
  assert.deepEqual(descriptions({ caption_lightbox: [true, false, "<i>D</i>"] }), ["<div>A</div>", "", "<div><i>D</i></div>"]);
});

test("Each gallery has its own lightbox", () => {
  const page = createPage();
  const first = page.addWidget("pixgallery", "a.b");
  const second = page.addWidget("pixgallery", "c");
  first.widget.renderValue(galleryValues());
  second.widget.renderValue(galleryValues({ path: ["d.jpg"], caption: [] }));
  assert.deepEqual(
    page.lightboxes.map(item => page.document.querySelectorAll(item.options.selector).length),
    [3, 1]
  );
});

test("There is no lightbox if no image opens it", () => {
  const { page } = draw({ link: [false] });
  assert.equal(page.lightboxes.length, 0);
});

test("Lightbox options are passed on", () => {
  const { page } = draw({ lightbox: { loop: true, moreLength: 9 }, caption: ["<b>A</b>", "B", "C"] });
  assert.equal(page.lightboxes[0].options.loop, true);
  assert.equal(page.lightboxes[0].options.moreLength, 9);
});

test("Captions with HTML are not shortened in the lightbox", () => {
  assert.equal(draw({ caption: ["<b>A</b>", "B", "C"] }).page.lightboxes[0].options.moreLength, 0);
  assert.equal(draw({}).page.lightboxes[0].options.moreLength, undefined);
});

test("The keys of slides are off while the lightbox is open", () => {
  const page = createPage();
  const reveal = { keyboard: true };
  page.window.Reveal = { getConfig: () => ({ ...reveal }), configure: options => Object.assign(reveal, options) };
  draw({}, page);
  const { lightbox } = page.lightboxes[0];
  lightbox.trigger("open");
  assert.equal(reveal.keyboard, false);
  lightbox.trigger("close");
  assert.equal(reveal.keyboard, true);
});

test("The keys of slides are back if a widget is drawn again while the lightbox is open", () => {
  const page = createPage();
  const reveal = { keyboard: true };
  page.window.Reveal = { getConfig: () => ({ ...reveal }), configure: options => Object.assign(reveal, options) };
  const { widget } = page.addWidget();
  widget.renderValue(galleryValues());
  page.lightboxes[0].lightbox.open();
  assert.equal(reveal.keyboard, false);
  widget.renderValue(galleryValues());
  assert.equal(reveal.keyboard, true);
  page.lightboxes[1].lightbox.open();
  assert.equal(reveal.keyboard, false);
});

test("Rows of the mosaic layout use the height, and grow with captions", () => {
  const style = values => draw({ layout: "mosaic", h: "120px", ...values }).el.querySelector(".pixgallery-mosaic").getAttribute("style");
  assert.match(style({}), /grid-auto-rows:120px;/);
  assert.match(style({ caption: [], caption_valign: "top" }), /grid-auto-rows:120px;/);
  for (const position of ["top", "center", "bottom", "below"]) {
    assert.match(style({ caption_valign: position }), /grid-auto-rows:minmax\(120px,auto\);/);
  }
  const { el } = draw({ layout: "mosaic", h: "120px", caption_valign: "below" });
  assert.match(el.querySelector(".pixgallery-mosaic-child").getAttribute("style"), /grid-template-rows:minmax\(120px,1fr\) min-content;/);
});

for (const layout of ["rhombus", "hexagon", "carousel", "mosaic"]) {
  test(`${layout}: is drawn when it is shown`, async () => {
    const page = createPage();
    page.width = 0;
    const { el } = draw({ layout }, page);
    assert.equal(imagesOf(el).length, 0);
    await page.resize(600);
    assert.equal(imagesOf(el).length, 3);
    assert.equal(page.lightboxes.length, 1);
    await page.resize(0);
    await page.resize(400);
    assert.equal(imagesOf(el).length, 3);
    assert.equal(page.lightboxes.length, 1);
  });
}

test("The carousel gets its options and adapts to its container", async () => {
  const { page, el } = draw({ layout: "carousel", carousel: { slidesToShow: 2 } });
  const slideWidth = () => imagesOf(el)[0].closest(".glider-slide").style.width;
  assert.equal(slideWidth(), "300px");
  await page.resize(400);
  assert.equal(slideWidth(), "200px");
});

test("The height in percent is set in pixels, and follows the width", async () => {
  for (const layout of ["grid", "fixed", "mosaic", "justified", "elastic", "scroll", "carousel"]) {
    for (const caption_valign of ["none", "top", "below"]) {
      const { page, el } = draw({ layout, caption_valign, h: "50%" });
      const height = () => el.style.getPropertyValue("--pixgallery-height");
      assert.match(height(), /px$/, layout);
      assert.match(el.innerHTML, /var\(--pixgallery-height\)/, layout);
      assert.doesNotMatch(el.innerHTML, /50%/, layout);
      el.style.removeProperty("--pixgallery-height");
      await page.resize(400);
      assert.match(height(), /px$/, layout);
    }
  }
});

test("The width of images in the scroll layout is only used once", () => {
  for (const caption_valign of ["none", "top", "below"]) {
    const { el } = draw({ layout: "scroll", w: "50%", caption_valign });
    assert.equal(el.querySelector(".pixgallery-scroll-child").style.width, "50%");
    assert.equal(imagesOf(el)[0].style.width, "");
  }
});

test("Columns are not wider than the gallery", () => {
  for (const layout of ["grid", "mosaic"]) {
    const { el } = draw({ layout, w: "300px" });
    assert.match(el.firstElementChild.getAttribute("style"), /minmax\(min\(300px,100%\),1fr\)/);
  }
});

test("Shapes fit into the gallery, and do not overlap if there is one column", async () => {
  for (const layout of ["rhombus", "hexagon"]) {
    const { page, el } = draw({ layout, h: "200px", gap: "5px" });
    const shape = () => el.querySelector(`.pixgallery-${layout}-child`).style;
    const indent = () => el.querySelector(`.pixgallery-${layout}-container`).style.getPropertyValue("--pixgallery-indent");
    assert.equal(indent(), "102.5px");
    assert.ok(parseFloat(shape().marginBottom) < 0);
    await page.resize(300);
    assert.equal(indent(), "0px");
    assert.equal(shape().width, "200px");
    assert.equal(shape().marginBottom, "2.5px");
    await page.resize(150);
    assert.equal(shape().width, "145px");
    await page.resize(600);
    assert.equal(indent(), "102.5px");
  }
});

test("Breakpoints of the carousel cannot change dots and arrows", () => {
  const { el } = draw({
    layout: "carousel",
    carousel: { responsive: [{ breakpoint: 1, settings: { slidesToShow: 2, dots: false, arrows: false } }] }
  });
  const { opt } = el.querySelector(".glider")._glider;
  assert.equal(opt.slidesToShow, 2);
  assert.equal(opt.dots, el.querySelector(".dots"));
  assert.equal(opt.arrows.next, el.querySelector(".glider-next"));
  assert.equal(el.querySelectorAll(".glider-dot").length, 2);
});

test("The number of images to scroll follows the number shown", async () => {
  const auto = { slidesToShow: "auto", slidesToScroll: "auto", itemWidth: 100 };
  const scroll = async carousel => {
    const { page, el } = draw({ layout: "carousel", carousel });
    await page.resize(200);
    return el.querySelector(".glider")._glider.opt.slidesToScroll;
  };
  assert.equal(await scroll(auto), 2);
  assert.equal(await scroll({ ...auto, responsive: [{ breakpoint: 1, settings: {} }] }), 2);
  assert.equal(await scroll({ ...auto, responsive: [{ breakpoint: 1, settings: { slidesToScroll: 3 } }] }), 3);
});

test("Images of all layouts use fit and position", () => {
  for (const layout of layouts) {
    for (const caption_valign of ["none", "top", "below"]) {
      const { el } = draw({ layout, caption_valign, fit: "contain", position: "top" });
      imagesOf(el).forEach(image => {
        assert.match(image.getAttribute("style"), /object-fit:contain;object-position:top;/, layout);
      });
    }
  }
});

test("The mosaic layout uses the natural height of the images if the height is auto", () => {
  const hasCaptionClass = values => imagesOf(draw({ layout: "mosaic", ...values }).el)[0].className.includes("image-caption");
  for (const caption_valign of ["top", "center", "bottom", "below"]) {
    assert.equal(hasCaptionClass({ caption_valign, h: "50px" }), true);
    assert.equal(hasCaptionClass({ caption_valign, h: "50%" }), true);
    assert.equal(hasCaptionClass({ caption_valign, h: "auto" }), false);
  }
});

test("The elastic layout has the default height if the height is auto", () => {
  const height = h => draw({ layout: "elastic", h }).el.firstElementChild.style.height;
  assert.equal(height("auto"), "200px");
  assert.equal(height("50px"), "50px");
});

test("Layouts with columns have the default width if the width is auto", () => {
  const styles = w => ["grid", "fixed", "mosaic", "masonry"].map(layout =>
    draw({ layout, w }).el.firstElementChild.getAttribute("style"));
  for (const w of ["auto", "min-content", "fit-content(50px)"]) assert.deepEqual(styles(w), styles(null));
  assert.notDeepEqual(styles("50px"), styles(null));
  assert.equal(draw({ layout: "scroll", w: "auto" }).el.querySelector(".pixgallery-child").style.width, "auto");
});

test("Images fill the rows of the justified layout if the height is auto", () => {
  const height = h => linksOf(draw({ layout: "justified", caption_valign: "top", h }).el)[0].style.height;
  assert.equal(height("auto"), "100%");
  assert.equal(height("50px"), "50px");
});

test("Shapes have the default size if the height is auto", () => {
  for (const layout of ["rhombus", "hexagon"]) {
    const { el } = draw({ layout, h: "auto" });
    assert.equal(el.querySelector(`.pixgallery-${layout}-child`).style.width, "200px");
  }
});

test("Two values in gap are the space between rows and between columns", () => {
  const style = (layout, selector) => {
    const { el } = draw({ layout, gap: "10px calc(10px + 10px)" });
    return el.querySelector(selector).getAttribute("style");
  };
  for (const layout of ["grid", "fixed", "mosaic", "justified", "elastic", "scroll"]) {
    assert.match(style(layout, ".pixgallery-gallery"), /gap:10px calc\(10px \+ 10px\);/, layout);
  }
  assert.match(style("masonry", ".pixgallery-gallery"), /column-gap:calc\(10px \+ 10px\);/);
  assert.match(style("masonry", ".pixgallery-child"), /margin-bottom:10px;/);
  assert.match(style("carousel", "img"), /padding-right:calc\(calc\(10px \+ 10px\) \/ 2\);padding-left:calc\(calc\(10px \+ 10px\) \/ 2\);/);
  for (const layout of ["rhombus", "hexagon"]) {
    assert.match(style(layout, `.pixgallery-${layout}-child`), /margin: 5px 5px /, layout);
  }
});

test("Percentages in gap, and in the width of masonry, are set in pixels", async () => {
  const property = (el, name) => el.style.getPropertyValue(`--pixgallery-${name}`);
  for (const layout of ["grid", "fixed", "mosaic", "masonry", "justified", "elastic", "scroll", "carousel"]) {
    const { page, el, widget } = draw({ layout, w: "30%", gap: "5% 10px" });
    assert.match(property(el, "row-gap"), /px$/, layout);
    assert.equal(property(el, "column-gap"), "", layout);
    assert.equal(property(el, "width") !== "", layout === "masonry", layout);
    el.style.removeProperty("--pixgallery-row-gap");
    await page.resize(400);
    assert.match(property(el, "row-gap"), /px$/, layout);
    widget.renderValue(galleryValues({ layout: "grid" }));
    assert.equal(el.getAttribute("style") || "", "", layout);
  }
  assert.match(draw({ layout: "masonry", w: "30%" }).el.innerHTML, /column-width:var\(--pixgallery-width\)/);
});

test("The buttons of the carousel do not submit forms", () => {
  const buttons = [...draw({ layout: "carousel" }).el.querySelectorAll(".pixgallery-carousel-controls > button")];
  assert.deepEqual(buttons.map(button => button.type), ["button", "button"]);
});

test("The grid layout uses the height with captions on the images", () => {
  const style = values => imagesOf(draw({ layout: "grid", ...values }).el)[0].getAttribute("style");
  for (const caption_valign of ["top", "center", "bottom"]) {
    assert.match(style({ caption_valign, h: "50px" }), /;height:0;min-height:100%;/);
    // The height of the rows depends on the images
    assert.match(style({ caption_valign, h: "auto" }), /;height:100%;/);
  }
  for (const caption_valign of ["none", "below"]) {
    assert.match(style({ caption_valign, h: "50px" }), /;height:50px;/);
  }
});

test("The carousel is correct if the window changes size while it is hidden", async () => {
  const { page, el } = draw({ layout: "carousel" });
  const slideWidth = () => el.querySelector(".glider-slide").style.width;
  assert.equal(slideWidth(), "600px");
  await page.resize(0);
  page.window.dispatchEvent(new page.window.Event("resize"));
  assert.equal(slideWidth(), "600px");
  await page.resize(600);
  assert.equal(slideWidth(), "600px");
});

test("The carousel shows the same image after the window changes size", async () => {
  const { page, el, widget } = draw({ layout: "carousel", path: ["1", "2", "3", "4", "5", "6", "7", "8"], caption: [] });
  const track = el.querySelector(".glider");
  track.scrollLeft = 3 * 600;
  track.dispatchEvent(new page.window.Event("scroll"));
  assert.equal(track._glider.slide, 3);
  for (const width of [350, 700]) {
    page.width = width;
    // The window, htmlwidgets and the observer all report the change
    page.window.dispatchEvent(new page.window.Event("resize"));
    widget.resize(width, 0);
    await page.resize(width);
    assert.equal(track.scrollLeft, 3 * width);
    assert.equal(track._glider.slide, 3);
  }
});

test("The carousel does not follow the window after it is removed", () => {
  const { page, el, widget } = draw({ layout: "carousel" });
  const track = el.querySelector(".glider");
  widget.renderValue(galleryValues({ layout: "grid" }));
  page.width = 300;
  page.window.dispatchEvent(new page.window.Event("resize"));
  assert.equal(track._glider.itemWidth, 600);
});

test("Dragging the carousel does not open an image", () => {
  const { page, el } = draw({ layout: "carousel" });
  const link = linksOf(el)[0];
  let opened = 0;
  link.addEventListener("click", () => { opened++; });
  const send = (type, clientX, detail = 1) => {
    const event = new page.window.MouseEvent(type, { bubbles: true, cancelable: true, clientX, detail });
    link.dispatchEvent(event);
    return event;
  };
  send("mousedown", 100);
  assert.equal(send("click", 40).defaultPrevented, true);
  assert.equal(opened, 0);
  send("mousedown", 100);
  send("click", 98);
  assert.equal(opened, 1);
  // The enter key
  send("click", 0, 0);
  assert.equal(opened, 2);
});

test("A long caption does not move the other images and captions", () => {
  const childStyle = values => imagesOf(draw(values).el)[0].parentElement.parentElement.getAttribute("style") || "";
  assert.match(childStyle({ layout: "fixed", caption_valign: "bottom" }), /align-self:start/);
  assert.doesNotMatch(childStyle({ layout: "grid", caption_valign: "bottom" }), /align-self/);
  assert.match(childStyle({ layout: "carousel", caption_valign: "bottom" }), /align-content: ?start/);
  assert.doesNotMatch(childStyle({ layout: "carousel", caption_valign: "bottom", h: "auto" }), /align-content/);
});

test("The dots of the carousel follow the number of images shown", async () => {
  const { page, el } = draw({
    layout: "carousel",
    path: ["a.jpg", "b.jpg", "c.jpg", "d.jpg"],
    caption: [],
    carousel: { slidesToShow: "auto", itemWidth: 200 }
  });
  const dots = () => el.querySelectorAll(".glider-dot").length;
  assert.equal(dots(), 2);
  await page.resize(300);
  assert.equal(dots(), 4);
  await page.resize(600);
  assert.equal(dots(), 2);
});

test("Captions on an image are cut off at its corners", () => {
  for (const layout of ["grid", "fixed", "mosaic", "masonry", "justified", "scroll"]) {
    for (const caption_valign of ["top", "center", "bottom"]) {
      const { el } = draw({ layout, caption_valign, border_radius: "50%" });
      assert.equal(el.querySelector(".pixgallery-child").style.borderTopLeftRadius, "50%", layout);
      assert.equal(captionsOf(el)[0].parentElement.style.borderTopLeftRadius, "", layout);
    }
  }
});

test("Captions of the carousel can have the classes of its controls", () => {
  const caption = '<b class="dots">A</b><b class="glider-prev">B</b><b class="glider-next">C</b>';
  const { el } = draw({ layout: "carousel", caption_valign: "top", caption: [caption, null, null] });
  assert.equal(captionsOf(el)[0].textContent, "ABC");
  assert.equal(el.querySelectorAll(".pixgallery-carousel-controls .glider-dot").length, 3);
  assert.equal(el.querySelector(".glider")._glider.opt.arrows.next.tagName, "BUTTON");
});

test("Corners below an image are square if it has a caption there", () => {
  const { el } = draw({ caption_valign: "below", border_radius: "10px 20px", caption: ["A", null, "C"] });
  const styles = imagesOf(el).map(image => image.style);
  assert.deepEqual(styles.map(style => style.borderTopLeftRadius), ["10px", "10px", "10px"]);
  assert.deepEqual(styles.map(style => style.borderTopRightRadius), ["20px", "20px", "20px"]);
  assert.deepEqual(styles.map(style => style.borderBottomRightRadius), ["0px", "10px", "0px"]);
});

test("The scroll layout is dragged with the mouse without opening an image", async () => {
  const { page, el } = draw({ layout: "scroll" });
  const track = el.querySelector(".pixgallery-scroll");
  track.setPointerCapture = () => {};
  const send = (type, clientX, pointerType = "mouse") => {
    const event = new page.window.MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0, buttons: 1 });
    Object.assign(event, { pointerType, pointerId: 1 });
    linksOf(el)[0].dispatchEvent(event);
    return event;
  };
  let opened = 0;
  linksOf(el)[0].addEventListener("click", () => { opened++; });

  send("pointerdown", 100);
  send("pointermove", 98);
  assert.equal(track.scrollLeft, 0);
  send("pointerup", 98);
  send("click", 98);
  assert.equal(opened, 1);

  send("pointerdown", 100);
  send("pointermove", 40);
  assert.equal(track.scrollLeft, 60);
  send("pointerup", 40);
  assert.equal(send("click", 40).defaultPrevented, true);
  assert.equal(opened, 1);

  await new Promise(resolve => setTimeout(resolve));
  send("click", 40);
  assert.equal(opened, 2);

  send("pointerdown", 100, "touch");
  send("pointermove", 0, "touch");
  assert.equal(track.scrollLeft, 60);
});

test("Rounded corners use at most half of an edge", () => {
  for (const layout of ["rhombus", "hexagon"]) {
    const clipPath = border_radius => {
      const { el } = draw({ layout, h: "100px", border_radius });
      return el.querySelector(`.pixgallery-${layout}-child`).style.clipPath;
    };
    assert.match(clipPath("10px"), /^path\(/);
    assert.notEqual(clipPath("10px"), clipPath("20px"));
    assert.equal(clipPath("100px"), clipPath("500px"));
    // The first of several values is used
    assert.equal(clipPath("10% 20px"), clipPath("10%"));
    assert.equal(clipPath("10px 20px"), clipPath("10px"));
  }
});
