// Loads the scripts of the widgets into a page without a browser. Elements have
// no size there, so the width of the page is set by the tests.

const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const folder = path.join(__dirname, "../../inst/htmlwidgets");
const scripts = [
  "lib/glightbox/js/glightbox.min.js",
  "lib/glider/js/glider.js",
  "lib/pixcommon/js/common.js",
  "pixgallery.js",
  "pixfigure.js"
];

const layouts = [
  "grid", "fixed", "mosaic", "masonry", "justified",
  "elastic", "scroll", "rhombus", "hexagon", "carousel"
];

function createPage() {
  const window = new JSDOM("<!doctype html><body></body>", {
    runScripts: "outside-only",
    pretendToBeVisual: true
  }).window;

  const page = { window, document: window.document, width: 600, widgets: {}, observers: new Set(), lightboxes: [] };

  window.HTMLWidgets = { widget: definition => { page.widgets[definition.name] = definition; } };
  window.CSS = { escape: text => text.replace(/[^\w-]/g, "\\$&") };
  window.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
  window.ResizeObserver = class {
    constructor(callback) { this.callback = callback; }
    observe() { page.observers.add(this); }
    disconnect() { page.observers.delete(this); }
  };
  window.Element.prototype.getClientRects = () => page.width > 0 ? [{}] : [];
  for (const property of ["offsetWidth", "clientWidth"]) {
    Object.defineProperty(window.HTMLElement.prototype, property, { get: () => page.width });
  }

  page.globalsBefore = new Set(Object.getOwnPropertyNames(window));
  for (const script of scripts) {
    window.eval(fs.readFileSync(path.join(folder, script), "utf8"));
  }

  const GLightbox = window.GLightbox;
  window.GLightbox = options => {
    const lightbox = GLightbox(options);
    page.lightboxes.push({ options, lightbox });
    return lightbox;
  };

  page.addWidget = (name = "pixgallery", id = "gallery") => {
    const el = page.document.createElement("div");
    el.id = id;
    page.document.body.append(el);
    return { el, widget: page.widgets[name].factory(el, 0, 0) };
  };

  // The hidden tags that R places before a widget
  page.addSources = (el, sources) => {
    const holder = page.document.createElement("div");
    holder.className = "pixture-sources";
    for (const src of sources) {
      const source = page.document.createElement(src === null ? "source" : "img");
      if (src !== null) source.setAttribute("src", src);
      holder.append(source);
    }
    el.before(holder);
  };

  // Change the width of the page, as when a container is resized or shown
  page.resize = async width => {
    page.width = width;
    page.observers.forEach(observer => observer.callback());
    await new Promise(resolve => window.requestAnimationFrame(resolve));
  };

  return page;
}

// The values that R sends to pixgallery by default
function galleryValues(values) {
  return {
    path: ["a.jpg", "b.jpg", "c.jpg"],
    caption: ["A", "B", "C"],
    caption_valign: "none",
    caption_halign: "left",
    link: [true],
    caption_lightbox: [true],
    h: null,
    w: null,
    gap: "5px",
    border_radius: "0px",
    layout: "grid",
    shuffle: false,
    fit: "cover",
    position: "center",
    carousel: { draggable: true, scrollLock: true },
    lightbox: [],
    ...values
  };
}

// The values that R sends to pixfigure by default
function figureValues(values) {
  return {
    path: ["a.jpg", "b.jpg"],
    caption: ["A", null],
    link: [true],
    caption_lightbox: [true],
    h: "auto",
    w: "100%",
    fit: "cover",
    position: "center",
    lightbox: [],
    ...values
  };
}

const captionsOf = el => [...el.querySelectorAll("[class*=caption-inner]")];
const imagesOf = el => [...el.querySelectorAll("a > img")];
const linksOf = el => imagesOf(el).map(image => image.parentElement);

module.exports = { createPage, galleryValues, figureValues, layouts, captionsOf, imagesOf, linksOf };
