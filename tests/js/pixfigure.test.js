const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createPage, figureValues, imagesOf, linksOf } = require("./setup.js");

function draw(values, page = createPage()) {
  const { el, widget } = page.addWidget("pixfigure", "figure");
  widget.renderValue(figureValues(values));
  return { page, el, widget };
}

test("Each image is a figure, with a caption if there is one", () => {
  const { el } = draw({ caption: ["<b>A</b>", null] });
  const figures = [...el.querySelectorAll("figure.pixfigure")];
  assert.equal(figures.length, 2);
  assert.equal(figures[0].querySelector("figcaption").innerHTML, "<b>A</b>");
  assert.equal(figures[1].querySelector("figcaption"), null);
  assert.deepEqual(imagesOf(el).map(image => image.alt), ["A", ""]);
});

test("The height in percent is relative to the width of the widget", () => {
  const { el } = draw({ h: "50%" });
  assert.match(imagesOf(el)[0].getAttribute("style"), /^height:50cqw;/);
  assert.ok(el.querySelector(".pixfigure-wrapper-percent"));
  assert.equal(draw({ h: "50px" }).el.querySelector(".pixfigure-wrapper-percent"), null);
});

test("The size and fit of the images are set", () => {
  const { el } = draw({ h: "100px", w: "50%", fit: "contain", position: "top" });
  assert.equal(imagesOf(el)[0].getAttribute("style"), "height:100px;width:50%;object-fit:contain;object-position:top;");
});

test("Links open the lightbox, an address or nothing", () => {
  const { el } = draw({ path: ["a", "b", "c"], caption: [], link: [true, "https://example.com", false] });
  assert.deepEqual(linksOf(el).map(link => link.className), ["glightbox", "", "disabled"]);
  assert.deepEqual(linksOf(el).map(link => link.getAttribute("href")), ["a", "https://example.com", null]);
});

test("Paths cannot add HTML", () => {
  const { el } = draw({ path: ['"><script class="added"></script>'], caption: [] });
  assert.equal(el.querySelectorAll(".added").length, 0);
});

test("Rendering again replaces the figures and the lightbox", () => {
  const { page, el, widget } = draw({});
  widget.renderValue(figureValues({ path: ["d.jpg"], caption: ["D"] }));
  assert.equal(el.querySelectorAll("figure").length, 1);
  assert.equal(page.document.querySelectorAll(page.lightboxes.at(-1).options.selector).length, 1);
});

test("The keys of slides are back if a widget is drawn again while the lightbox is open", () => {
  const page = createPage();
  const reveal = { keyboard: true };
  page.window.Reveal = { getConfig: () => ({ ...reveal }), configure: options => Object.assign(reveal, options) };
  const { widget } = page.addWidget("pixfigure");
  widget.renderValue(figureValues());
  page.lightboxes[0].lightbox.open();
  assert.equal(reveal.keyboard, false);
  widget.renderValue(figureValues());
  assert.equal(reveal.keyboard, true);
  page.lightboxes[1].lightbox.open();
  assert.equal(reveal.keyboard, false);
});
