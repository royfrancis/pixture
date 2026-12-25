#' Create a carousel (deprecated)
#'
#' @description
#' `pixcarousel()` is deprecated. Use [pixgallery()] with `layout = "carousel"` instead.
#'
#' This function is a wrapper around [pixgallery()] kept for backwards compatibility. It uses `gap = "0px"` and `h = "400px"` by default, while [pixgallery()] uses `gap = "5px"`.
#'
#' @inheritParams pixgallery
#' @return An htmlwidget of class `pixgallery`.
#' @seealso [pixgallery()]
#' @examples
#' library(pixture)
#' paths <- c(
#'  "https://images.pexels.com/photos/572897/pexels-photo-572897.jpeg",
#'  "https://images.pexels.com/photos/7604425/pexels-photo-7604425.jpeg",
#'  "https://images.pexels.com/photos/4666748/pexels-photo-4666748.jpeg"
#' )
#'
#' # instead of pixcarousel(paths)
#' pixgallery(paths, layout = "carousel", gap = "0px")
#' @export
#'
pixcarousel <- function(
  path,
  caption = NULL,
  caption_valign = "none",
  caption_halign = "left",
  link = TRUE,
  caption_lightbox = TRUE,
  gap = "0px",
  border_radius = "0px",
  shuffle = FALSE,
  fit = "cover",
  position = "center",
  carousel = list(),
  lightbox = list(),
  h = "400px",
  width = "100%",
  height = "100%",
  elementId = NULL,
  embed = TRUE
) {
  .Deprecated(
    new = "pixgallery",
    package = "pixture",
    msg = paste0(
      "'pixcarousel()' is deprecated. ",
      "Use 'pixgallery(layout = \"carousel\")' instead."
    ),
    old = "pixcarousel"
  )

  # a missing height keeps the natural height of the images
  h <- check_css(h, "h", "auto")
  gap <- check_css(gap, "gap", "0px")

  pixgallery(
    path = path,
    caption = caption,
    caption_valign = caption_valign,
    caption_halign = caption_halign,
    link = link,
    caption_lightbox = caption_lightbox,
    h = h,
    gap = gap,
    border_radius = border_radius,
    layout = "carousel",
    shuffle = shuffle,
    lightbox = lightbox,
    width = width,
    height = height,
    elementId = elementId,
    fit = fit,
    position = position,
    carousel = carousel,
    embed = embed
  )
}

#' Shiny bindings for pixcarousel (deprecated)
#'
#' `pixcarouselOutput()` and `renderPixcarousel()` are deprecated. Use
#' [pixgalleryOutput()] and [renderPixgallery()] instead. They are kept for
#' backwards compatibility and use the pixgallery widget.
#'
#' @param outputId output variable to read from
#' @param width,height Must be a valid CSS unit (like \code{'100\%'},
#'   \code{'400px'}, \code{'auto'}) or a number, which will be coerced to a
#'   string and have \code{'px'} appended.
#' @param expr An expression that generates a carousel
#' @param env The environment in which to evaluate \code{expr}.
#' @param quoted Is \code{expr} a quoted expression (with \code{quote()})? This
#'   is useful if you want to save an expression in a variable.
#'
#' @return `pixcarouselOutput()` returns a Shiny output element for the user interface. `renderPixcarousel()` returns a render function, which is assigned to an output in the server function.
#' @name pixcarousel-shiny
#' @importFrom htmlwidgets shinyWidgetOutput
#' @export
#'
pixcarouselOutput <- function(outputId, width = "100%", height = "auto") {
  .Deprecated(
    new = "pixgalleryOutput",
    package = "pixture",
    msg = "'pixcarouselOutput()' is deprecated. Use 'pixgalleryOutput()' instead.",
    old = "pixcarouselOutput"
  )
  shinyWidgetOutput(outputId, "pixgallery", width, height, package = "pixture")
}

#' @rdname pixcarousel-shiny
#' @importFrom htmlwidgets shinyRenderWidget
#' @export
#'
renderPixcarousel <- function(expr, env = parent.frame(), quoted = FALSE) {
  .Deprecated(
    new = "renderPixgallery",
    package = "pixture",
    msg = "'renderPixcarousel()' is deprecated. Use 'renderPixgallery()' instead.",
    old = "renderPixcarousel"
  )
  if (!quoted) {
    expr <- substitute(expr)
  } # force quoted
  render_widget(expr, pixgalleryOutput, env)
}
