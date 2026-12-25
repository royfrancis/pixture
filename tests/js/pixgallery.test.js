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

for (const layout of ["rhombus", "hexagon", "carousel"]) {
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

test("The grid layout uses the height with captions on the images", () => {
  const style = values => imagesOf(draw({ layout: "grid", ...values }).el)[0].getAttribute("style");
  for (const caption_valign of ["top", "center", "bottom"]) {
    assert.match(style({ caption_valign, h: "50px" }), /;height:0;min-height:100%;/);
    // The height of the rows depends on the images
    for (const h of ["50%", "auto"]) {
      assert.match(style({ caption_valign, h }), /;height:100%;/);
    }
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
  assert.equal(slideWidth(), "0px");
  await page.resize(600);
  assert.equal(slideWidth(), "600px");
});
