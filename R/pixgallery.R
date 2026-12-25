#' Create an image gallery
#'
#' @description
#' Create an image gallery
#' @param path A character vector of full paths to images.
#' @param caption A character vector of captions for the images. If used, it must be equal to the length of path. Use NA for images without a caption. If not used, the names of path are used as captions. Captions can contain HTML. See details.
#' @param caption_valign A character denoting position of the caption. Options are 'none', 'top', 'center', 'bottom' or 'below'.
#' @param caption_halign A character denoting horizontal justification of the caption. Options are 'left', 'center' or 'right'.
#' @param link A logical or character vector. What happens when you click on the thumbnail? TRUE opens up the lightbox, FALSE to disable the lightbox. A character vector of custom URLs equal to length of path. A list equal to length of path can mix TRUE, FALSE and URLs. NA in a vector or list disables the link of that image.
#' @param caption_lightbox A logical or character vector. TRUE shows the caption of the image in the lightbox, FALSE disables captions in the lightbox. A character vector equal to length of path sets separate captions for the lightbox, which can contain HTML. A list equal to length of path can mix TRUE, FALSE and text.
#' @param h A character denoting height of the image thumbnails in valid CSS units. A number is a size in pixels. A percentage is relative to the width of the gallery. Defaults to "200px", and to "400px" in the "carousel" layout. Use "auto" for the natural height of the images. The "elastic", "rhombus" and "hexagon" layouts use the default size instead. No effect in the "masonry" layout.
#' @param w A character denoting width of the image thumbnails in valid CSS units. A percentage is relative to the width of the gallery. Defaults to "200px". Only used by the "grid", "fixed", "mosaic", "masonry" and "scroll" layouts. "auto" is the natural width of the images in the "scroll" layout, and the default size in the others.
#' @param gap A character denoting spacing between thumbnails in valid CSS units. A percentage is relative to the width of the gallery. Two values, such as "10px 20px", set the space between rows and between columns. The "rhombus" and "hexagon" layouts use the first value, and the "carousel" layout the second. These three layouts also have half of the space at their outer edges.
#' @param border_radius A character denoting corner radius of image thumbnails in valid CSS units. The "rhombus" and "hexagon" layouts use the first of several values. Captions on the images are cut off at the corners, so use \code{caption_halign = "center"} with a large radius.
#' @param layout A character denoting gallery layout type. Options are "grid", "fixed", "mosaic", "masonry", "justified", "scroll", "elastic", "rhombus", "hexagon" or "carousel". See details.
#' @param shuffle A logical indicating whether images are randomly shuffled.
#' @param fit A character passed to the \href{https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit}{object-fit} CSS property, which sets how images fill their frame, such as "cover" or "contain". No effect in the "masonry" layout, where images keep their proportions.
#' @param position A character passed to the \href{https://developer.mozilla.org/en-US/docs/Web/CSS/object-position}{object-position} CSS property, which sets the part of the image that is shown, such as "top". No effect in the "masonry" layout.
#' @param lightbox A list of options to customize the lightbox. See details.
#' @param carousel A list of options to customize the carousel. Only used by the "carousel" layout. See details.
#' @param embed A logical indicating whether images are embedded in self-contained HTML documents. FALSE keeps them as separate files or links. No effect in other documents. See details.
#' @param width A character denoting width of the widget in valid CSS units.
#' @param height A character denoting height of the widget in valid CSS units.
#' @param elementId A character string denoting parent container ID.
#' @importFrom htmlwidgets createWidget sizingPolicy
#' @importFrom utils modifyList
#' @return An htmlwidget of class `pixgallery`, which shows the gallery when it is printed or used in a document.
#' @details
#' \strong{layout options}\cr
#' \strong{grid}: Grid responsive layout. Width is fluid to fit parent. When using \code{caption_valign} options 'top', 'bottom' or 'center', \code{h} is the minimum height, so that long captions fit. \cr
#' \strong{fixed}: Same as grid but with strictly fixed dimensions. Defaults to square image. When using \code{caption_valign} options 'top', 'bottom' or 'center', note that long captions may extend below their image. Manually set height in this case. \cr
#' \strong{mosaic}: Grid layout with mixed sizes. \code{h} is the height of one row. When captions are shown on or below the images, it is the minimum height, so that long captions fit. \cr
#' \strong{masonry}: Column layout where images flow vertically. Image height cannot be set. \cr
#' \strong{justified}: Similar to masonry but images flow horizontally. Image width cannot be set. When using \code{caption_valign} options 'top', 'bottom' or 'center', note that long captions are clipped. Option 'below' may cause images to be stretched if captions are too long. \cr
#' \strong{elastic}: Single row layout where images are magnified on hover. Image width cannot be set. Captions cannot be displayed on thumbnails. \cr
#' \strong{scroll}: Single row layout with horizontal scrolling. Images go offscreen. Thumbnail height and width can be set. \cr
#' \strong{rhombus}: Diamond shaped layout. \code{h} sets the size of the images, up to the width of the gallery, and \code{w} is not used. When using \code{caption_valign} options 'top', 'bottom' or 'center', long captions are clipped. Option 'below' is shown as 'bottom'. \cr
#' \strong{hexagon}: Hexagon shaped layout. \code{h} sets the width of the images, up to the width of the gallery, and \code{w} is not used. When using \code{caption_valign} options 'top', 'bottom' or 'center', long captions are clipped. Option 'below' is shown as 'bottom'. \cr
#' \strong{carousel}: Slider layout with touch and drag support. Thumbnail height defaults to "400px". Image width cannot be set, use \code{slidesToShow} in \code{carousel} instead. Border radius is applied to the whole carousel. When using \code{caption_valign} options 'top', 'bottom' or 'center', long captions may overflow. Option 'below' does not show the caption on the image. \cr
#' \cr
#' \strong{captions}\cr
#' Captions are shown as HTML, so they can contain tags and links, such as \code{"<b>Night</b> sky"}. Write \code{&lt;} and \code{&amp;} to show the characters < and & as text. Text from users or other sources you do not control must be escaped, for example using \code{htmltools::htmlEscape()}, since HTML can run scripts. Tags are left out of the alternative text of the image. \cr
#' \cr
#' \strong{self-contained documents}\cr
#' Images are embedded in documents created using \code{self_contained: true} in R Markdown, \code{embed-resources: true} in Quarto or \code{htmlwidgets::saveWidget()}. This is done by Pandoc, as for other images in the document. Images from the internet are downloaded and embedded too, which needs internet access when the document is created. An image that is used several times is embedded several times. Use \code{embed = FALSE} to keep the document small. Images are not embedded in Shiny apps. \cr
#' \cr
#' \strong{lightbox options}\cr
#' The lightbox can be customized by passing a list of options to the \code{lightbox} parameter. Here is an example; \cr 
#' ```
#' pixgallery(
#'  paths,
#'  lightbox = list(
#'    touchNavigation = FALSE,
#'    loop = TRUE
#'  )
#')
#'```
#' The available options for glightbox can be found at \url{https://github.com/biati-digital/glightbox?tab=readme-ov-file#lightbox-options}. \cr
#' \cr
#' \strong{carousel options}\cr
#' The "carousel" layout can be customized by passing a list of options to the \code{carousel} parameter. Here is an example; \cr
#' ```
#' pixgallery(
#'  paths,
#'  layout = "carousel",
#'  carousel = list(
#'    slidesToShow = 3,
#'    slidesToScroll = 2
#'  )
#')
#'```
#' The available options for the carousel can be found at \url{https://nickpiscitelli.github.io/Glider.js/}. Options \code{dots} and \code{arrows} are set internally and cannot be changed. If \code{slidesToShow} is "auto", \code{itemWidth} is needed, which is the smallest width of an image in pixels.
#'
#' @examples
#' library(pixture)
#' paths <- c(
#'  "https://images.pexels.com/photos/572897/pexels-photo-572897.jpeg",
#'  "https://images.pexels.com/photos/7604425/pexels-photo-7604425.jpeg",
#'  "https://images.pexels.com/photos/4666748/pexels-photo-4666748.jpeg",
#'  "https://images.pexels.com/photos/4932184/pexels-photo-4932184.jpeg",
#'  "https://images.pexels.com/photos/4210900/pexels-photo-4210900.jpeg",
#'  "https://images.pexels.com/photos/3126574/pexels-photo-3126574.jpeg",
#'  "https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg",
#'  "https://images.pexels.com/photos/1376201/pexels-photo-1376201.jpeg"
#' )
#' pixgallery(paths)
#' pixgallery(paths, layout = "carousel")
#'
#' # local example
#' \dontrun{
#' library(pixture)
#' paths <- list.files(path=system.file("extdata/images",package="pixture"),full.names=TRUE)
#' pixgallery(paths)
#' }
#' @export
#'
pixgallery <- function(
  path,
  caption = NULL,
  caption_valign = "none",
  caption_halign = "left",
  link = TRUE,
  caption_lightbox = TRUE,
  h = NULL,
  w = NULL,
  gap = "5px",
  border_radius = "0px",
  layout = "grid",
  shuffle = FALSE,
  fit = "cover",
  position = "center",
  lightbox = list(),
  carousel = list(),
  embed = TRUE,
  width = "100%",
  height = "100%",
  elementId = NULL
) {
  path_names <- names(path)
  path <- check_path(path)
  caption <- check_caption(caption, path, path_names)

  caption_valign <- check_choice(
    caption_valign,
    "caption_valign",
    c("none", "top", "center", "bottom", "below")
  )
  caption_halign <- check_choice(
    caption_halign,
    "caption_halign",
    c("left", "center", "right")
  )
  layout <- check_choice(
    layout,
    "layout",
    c(
      "grid",
      "fixed",
      "mosaic",
      "elastic",
      "masonry",
      "scroll",
      "justified",
      "rhombus",
      "hexagon",
      "carousel"
    )
  )

  # forward options using x
  x <- list(
    path = as.list(path),
    caption = caption,
    caption_valign = caption_valign,
    caption_halign = caption_halign,
    link = check_per_image(link, "link", path, missing = FALSE),
    caption_lightbox = check_per_image(
      caption_lightbox,
      "caption_lightbox",
      path,
      missing = ""
    ),
    h = check_css(h, "h", max_values = 1),
    w = check_css(w, "w", max_values = 1),
    gap = check_css(gap, "gap", "5px", max_values = 2),
    border_radius = check_css(border_radius, "border_radius", "0px"),
    layout = layout,
    shuffle = check_flag(shuffle, "shuffle"),
    fit = check_css(fit, "fit", "cover", is_size = FALSE),
    position = check_css(position, "position", "center", negative = TRUE),
    carousel = check_carousel(carousel),
    lightbox = check_options(lightbox, "lightbox")
  )

  # create widget
  widget <- createWidget(
    name = "pixgallery",
    x = x,
    width = width,
    height = height,
    package = "pixture",
    elementId = elementId,
    sizingPolicy = sizingPolicy(
      defaultWidth = "100%",
      defaultHeight = "100%",
      padding = 5
    )
  )
  add_sources(widget, path, check_flag(embed, "embed"))
}

#' Shiny bindings for pixgallery
#'
#' Output and render functions for using pixgallery within Shiny
#' applications and interactive documents.
#'
#' @param outputId output variable to read from
#' @param width,height Must be a valid CSS unit (like \code{'100\%'},
#'   \code{'400px'}, \code{'auto'}) or a number, which will be coerced to a
#'   string and have \code{'px'} appended.
#' @param expr An expression that generates a pixgallery
#' @param env The environment in which to evaluate \code{expr}.
#' @param quoted Is \code{expr} a quoted expression (with \code{quote()})? This
#'   is useful if you want to save an expression in a variable.
#'
#' @return `pixgalleryOutput()` returns a Shiny output element for the user interface. `renderPixgallery()` returns a render function, which is assigned to an output in the server function.
#' @name pixgallery-shiny
#' @importFrom htmlwidgets shinyWidgetOutput
#' @export
#'
pixgalleryOutput <- function(outputId, width = "100%", height = "auto") {
  shinyWidgetOutput(outputId, "pixgallery", width, height, package = "pixture")
}

#' @rdname pixgallery-shiny
#' @importFrom htmlwidgets shinyRenderWidget
#' @export
#'
renderPixgallery <- function(expr, env = parent.frame(), quoted = FALSE) {
  if (!quoted) {
    expr <- substitute(expr)
  } # force quoted
  render_widget(expr, pixgalleryOutput, env)
}
