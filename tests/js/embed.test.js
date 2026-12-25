const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createPage, galleryValues, figureValues, layouts, imagesOf, linksOf } = require("./setup.js");

const embedded = "data:image/png;base64,AAAA";

function draw(sources, values, name = "pixgallery", page = createPage()) {
  const { el, widget } = page.addWidget(name);
  el.className = name;
  if (sources) page.addSources(el, sources);
  widget.renderValue((name === "pixgallery" ? galleryValues : figureValues)(values));
  return { page, el };
}

const sourcesOf = el => imagesOf(el).map(image => image.getAttribute("src"));

test("Images and lightbox links use the embedded images in all layouts", () => {
  for (const layout of layouts) {
    const { el } = draw([embedded, "b.jpg"], { path: ["a.jpg", "b.jpg"], caption: [], layout });
    assert.deepEqual(sourcesOf(el), [embedded, "b.jpg"], layout);
    assert.deepEqual(linksOf(el).map(link => link.getAttribute("href")), [embedded, "b.jpg"], layout);
  }
});

test("Figures use the embedded images", () => {
  const { el } = draw([embedded, "b.jpg"], {}, "pixfigure");
  assert.deepEqual(sourcesOf(el), [embedded, "b.jpg"]);
});

test("Paths of the widget are used if there are no tags, as in Shiny", () => {
  assert.deepEqual(sourcesOf(draw(null, {}).el), ["a.jpg", "b.jpg", "c.jpg"]);
  assert.deepEqual(sourcesOf(draw([null, "x.jpg"], {}).el), ["a.jpg", "x.jpg", "c.jpg"]);
});

test("The path is used if a tag was replaced", () => {
  const page = createPage();
  const { el, widget } = page.addWidget();
  page.addSources(el, ["a.svg", embedded]);
  el.previousElementSibling.firstElementChild.replaceWith(page.document.createElementNS("http://www.w3.org/2000/svg", "svg"));
  widget.renderValue(galleryValues({ path: ["a.svg", "b.jpg"], caption: [] }));
  assert.deepEqual(sourcesOf(el), ["a.svg", embedded]);
});

test("Other content can be between the tags and the widget", () => {
  const page = createPage();
  const { el, widget } = page.addWidget();
  page.addSources(el, [embedded]);
  el.before(page.document.createElement("p"));
  widget.renderValue(galleryValues({ path: ["a.jpg"], caption: [] }));
  assert.deepEqual(sourcesOf(el), [embedded]);
});

test("Tags of another widget are not used", () => {
  const { page } = draw([embedded], { path: ["a.jpg"], caption: [] });
  const { el, widget } = page.addWidget("pixfigure", "other");
  widget.renderValue(figureValues());
  assert.deepEqual(sourcesOf(el), ["a.jpg", "b.jpg"]);
});
