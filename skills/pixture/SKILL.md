---
name: pixture
description: Create responsive HTML image galleries, carousels and figures in R with the pixture package. Use when the user wants to show images in a Quarto or R Markdown HTML document, an R script or a Shiny app, for example as a grid, masonry, mosaic, hexagon or carousel gallery with captions and a lightbox.
---

# pixture

`pixture` shows images as an HTML widget, with captions, links and a lightbox (the full-size view that opens on click). It works in HTML documents and Shiny apps, not in PDF, Word or Typst output. For a Quarto document without R, use the Quarto extension [quarto-pixture](https://github.com/royfrancis/quarto-pixture), which has the same layouts.

## Pick the function

| You want | Use |
|---|---|
| Several images as a gallery | `pixgallery(paths, layout = "grid")` |
| Slides, one or more images at a time | `pixgallery(paths, layout = "carousel")` |
| A single image, or images below each other, with the caption below | `pixfigure(path)` |
| A gallery in a Shiny app | `pixgalleryOutput()` and `renderPixgallery()` |
| A figure in a Shiny app | `pixfigureOutput()` and `renderPixfigure()` |

Do not use `pixcarousel()`, `pixcarouselOutput()` and `renderPixcarousel()`. They are deprecated.

## Quick start

```r
library(pixture)

paths <- c(
  "https://images.pexels.com/photos/572897/pexels-photo-572897.jpeg",
  "https://images.pexels.com/photos/7604425/pexels-photo-7604425.jpeg",
  "https://images.pexels.com/photos/4666748/pexels-photo-4666748.jpeg"
)
captions <- c("Night", "Forest", NA)

pixgallery(paths)
pixgallery(paths, caption = captions, caption_valign = "bottom")
pixgallery(paths, layout = "mosaic", h = "150px", w = "150px", gap = "8px")
pixgallery(paths, layout = "carousel", h = "300px", carousel = list(slidesToShow = 2))
pixfigure(paths[1], caption = "Night", w = "50%")
```

Captions are not shown on the images of a gallery unless `caption_valign` is set, since its default is `"none"`. They are still shown in the lightbox.

## Pick the layout

| Layout | Looks like | `h` | `w` |
|---|---|---|---|
| `grid` (default) | equal cells that fill the width | yes, minimum height with captions over the images | yes |
| `fixed` | cells with an exact size | yes | yes |
| `mosaic` | grid with some larger cells | yes, height of one row | yes |
| `masonry` | columns, images keep their proportions | no | yes |
| `justified` | rows of equal height, varying widths | yes | no |
| `scroll` | one row that scrolls sideways | yes | yes |
| `elastic` | one row, images grow on hover | yes | no |
| `rhombus`, `hexagon` | shaped images | yes, sets the size | no |
| `carousel` | slider with arrows and dots | yes, `"400px"` by default | no, use `slidesToShow` |

## Arguments of pixgallery()

| Argument | Values |
|---|---|
| `path` | character vector of file paths or URLs. If it has names, they are used as captions when `caption` is not set |
| `layout` | see above |
| `caption` | one per image, `NA` for none. Text, `htmltools::HTML()` or `htmltools` tags |
| `caption_valign` | `"none"`, `"top"`, `"center"`, `"bottom"` (over the image) or `"below"` |
| `caption_halign` | `"left"`, `"center"` or `"right"` |
| `link` | `TRUE` opens the lightbox, `FALSE` does nothing, or one URL per image, `NA` for none. Use a list to mix them |
| `caption_lightbox` | `TRUE` uses `caption`, `FALSE` shows none, or one text per image. Use a list to mix them |
| `h`, `w`, `gap`, `border_radius` | CSS values such as `"200px"` or `"10%"`. A number is in pixels. A percentage is relative to the width of the gallery, except in `border_radius`. Two values in `gap`, such as `"10px 20px"`, set the space between rows and between columns. `h = "auto"` is the natural height of the images, except in `elastic`, `rhombus` and `hexagon`, which use the default size. `w = "auto"` only works in `scroll`, and the other layouts use the default size. Negative sizes, several values in `h` or `w`, and a space before the unit are errors |
| `shuffle` | `TRUE` for a random order each time the page is loaded |
| `lightbox` | named list of [GLightbox options](https://github.com/biati-digital/glightbox?tab=readme-ov-file#lightbox-options), such as `list(loop = TRUE)` |
| `carousel` | named list of [Glider.js options](https://nickpiscitelli.github.io/Glider.js/), such as `list(slidesToShow = 3, slidesToScroll = 3)`. `dots` and `arrows` cannot be changed |
| `fit`, `position` | CSS `object-fit` and `object-position`, such as `"contain"` and `"top"`. The default `"cover"` crops images to fill their frame. No effect in `masonry` |
| `embed` | `FALSE` keeps images as separate files or links in self-contained documents. No effect in other documents |
| `width`, `height` | size of the whole gallery. `h` and `w` are the size of the images |
| `elementId` | ID of the gallery in the page, for example to style it using CSS |

`pixfigure()` has `path`, `caption`, `link`, `caption_lightbox`, `h`, `w`, `fit`, `position`, `lightbox`, `width`, `height`, `elementId` and `embed`, and always shows the caption below the image.

```r
# mix of links: lightbox, web page and nothing
pixgallery(paths, link = list(TRUE, "https://www.r-project.org", FALSE))

# HTML in captions
pixgallery(
  paths,
  caption = c("<b>Night</b> sky", "A <a href='https://www.r-project.org'>link</a>", "Shark"),
  caption_valign = "below"
)
```

## Shiny

`shiny` is not installed with pixture.

```r
library(shiny)
library(pixture)

ui <- fluidPage(
  selectInput("layout", "Layout", c("grid", "mosaic", "carousel")),
  pixgalleryOutput("gallery")
)
server <- function(input, output, session) {
  output$gallery <- renderPixgallery(pixgallery(paths, layout = input$layout))
}
shinyApp(ui, server)
```

- Local images must be in the `www` folder of the app, with paths relative to it (`www/a.jpg` is `"a.jpg"`), or in a folder added using `shiny::addResourcePath()`.
- `launchApp()` starts a demo app. The options are `"pixgallery"`, `"pixgallery-simple"` and `"pixfigure"`.

## Rules and common mistakes

- **Images are only embedded in self-contained documents**, that is with `embed-resources: true` in Quarto, `self_contained: true` in R Markdown (the default of `html_document`) or `htmlwidgets::saveWidget()`. Images from the internet are downloaded and embedded too, and an image that is used several times is embedded several times. Set `embed = FALSE` if the file gets too large or there is no internet access.
- In other documents, a path must be valid from where the HTML file is opened. Use paths relative to the HTML file and keep the images next to it.
- **Captions are HTML.** Text from users or other sources you do not control must be escaped using `htmltools::htmlEscape()`, since HTML can run scripts. Write `&lt;` and `&amp;` to show `<` and `&`.
- `caption`, and vectors for `link` and `caption_lightbox`, must have the same length as `path`. Missing and empty values in `path` are an error.
- `slidesToShow` must be at least 1 and `slidesToScroll` larger than 0, or `"auto"`. `slidesToShow = "auto"` needs `itemWidth`, the smallest width of an image in pixels, such as `list(slidesToShow = "auto", itemWidth = 200)`.
- `responsive` in `carousel` is a list of lists, such as `list(list(breakpoint = 700, settings = list(slidesToShow = 3)))`.
- `elastic` never shows captions on the images. In `rhombus` and `hexagon`, `"below"` is shown as `"bottom"`. In `carousel`, `"below"` hides the caption.
- Captions over the images are cut off at rounded corners. Use `caption_halign = "center"` with a large `border_radius`, such as `"50%"`.
- Long captions over the images can be cut off or overflow in all layouts but `grid`, `mosaic` and `masonry`. Set a larger `h` or use one of these.
- In a loop or `if` block of a Quarto or R Markdown document, widgets are not printed automatically. Collect them in `htmltools::tagList()`.

## More

Help pages: `?pixgallery`, `?pixfigure`, `?launchApp`. Vignettes: `vignette("pixgallery", package = "pixture")` and `vignette("pixfigure", package = "pixture")`. The website has more examples and a playground to try the options: <https://royfrancis.github.io/pixture>.
