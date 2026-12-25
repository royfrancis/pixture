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
