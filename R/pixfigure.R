#' Create a simple layout of images
#' @description
#' Create a simple sequential layout of images
#'
#' @param path A character vector of full paths to images.
#' @param caption A character vector of captions for the images. If used, it must be equal to the length of path. Use NA for images without a caption. If not used, the names of path are used as captions. Captions can contain HTML. See details.
#' @param link A logical or character vector. What happens when you click on the image? TRUE opens up the lightbox, FALSE to disable the lightbox. A character vector of custom URLs equal to length of path. A list equal to length of path can mix TRUE, FALSE and URLs. NA in a vector or list disables the link of that image.
#' @param caption_lightbox A logical or character vector. TRUE shows the caption of the image in the lightbox, FALSE disables captions in the lightbox. A character vector equal to length of path sets separate captions for the lightbox, which can contain HTML. A list equal to length of path can mix TRUE, FALSE and text.
#' @param h A character denoting height of the image in valid CSS units. A percentage is relative to the width of the widget.
#' @param w A character denoting width of the image in valid CSS units.
#' @param fit String. Passed to \href{https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit}{object-fit} CSS property.
#' @param position String. Passed to \href{https://developer.mozilla.org/en-US/docs/Web/CSS/object-position}{object-position} CSS property.
#' @param lightbox A list of options to customize the lightbox. See details.
#' @param width A character denoting width of the widget in valid CSS units.
#' @param height A character denoting height of the widget in valid CSS units.
#' @param elementId A character string denoting parent container ID.
#' @param embed A logical indicating whether images are embedded in self-contained HTML documents. FALSE keeps them as separate files or links. No effect in other documents. See details.
#' @importFrom htmlwidgets createWidget sizingPolicy
#' @importFrom utils modifyList
#' @return An htmlwidget of class `pixfigure`, which shows the images when it is printed or used in a document.
#' @details
#' \strong{captions}\cr
#' Captions are shown as HTML, so they can contain tags and links, such as \code{"<b>Night</b> sky"}. Write \code{&lt;} and \code{&amp;} to show the characters < and & as text. Text from users or other sources you do not control must be escaped, for example using \code{htmltools::htmlEscape()}, since HTML can run scripts. Tags are left out of the alternative text of the image. \cr
#' \cr
#' \strong{self-contained documents}\cr
#' Images are embedded in documents created using \code{self_contained: true} in R Markdown, \code{embed-resources: true} in Quarto or \code{htmlwidgets::saveWidget()}. This is done by Pandoc, as for other images in the document. Images from the internet are downloaded and embedded too, which needs internet access when the document is created. An image that is used several times is embedded several times. Use \code{embed = FALSE} to keep the document small. Images are not embedded in Shiny apps. \cr
#' \cr
#' \strong{lightbox options}\cr
#' The lightbox can be customized by passing a list of options to the \code{lightbox} parameter. Here is an example; \cr
#' ```
#' pixfigure(
#'  paths,
#'  lightbox = list(
#'    touchNavigation = FALSE,
#'    loop = TRUE
#'  )
#')
#'```
#' The available options for glightbox can be found at \url{https://github.com/biati-digital/glightbox?tab=readme-ov-file#lightbox-options}.
#'
#' @examples
#' library(pixture)
#' paths <- c(
#'   "https://images.pexels.com/photos/572897/pexels-photo-572897.jpeg",
#'   "https://images.pexels.com/photos/7604425/pexels-photo-7604425.jpeg",
#'   "https://images.pexels.com/photos/4666748/pexels-photo-4666748.jpeg"
#' )
#' pixfigure(paths)
#'
#' # local example
#' \dontrun{
#' library(pixture)
#' paths <- list.files(path=system.file("extdata/images",package="pixture"),full.names=TRUE)
#' pixfigure(paths)
#' }
#' @export
#'
pixfigure <- function(
  path,
  caption = NULL,
  link = TRUE,
  caption_lightbox = TRUE,
  h = "auto",
  w = "100%",
  fit = "cover",
  position = "center",
  lightbox = list(),
  width = "100%",
  height = "100%",
  elementId = NULL,
  embed = TRUE
) {
  path_names <- names(path)
  path <- check_path(path)
  caption <- check_caption(caption, path, path_names)

  # forward options using x
  x <- list(
    path = as.list(path),
    caption = caption,
    link = check_per_image(link, "link", path, missing = FALSE),
    caption_lightbox = check_per_image(
      caption_lightbox,
      "caption_lightbox",
      path,
      missing = ""
    ),
    h = check_css(h, "h", "auto", max_values = 1),
    w = check_css(w, "w", "100%", max_values = 1),
    fit = check_css(fit, "fit", "cover", is_size = FALSE),
    position = check_css(position, "position", "center", negative = TRUE),
    lightbox = check_options(lightbox, "lightbox")
  )

  # create widget
  widget <- createWidget(
    name = "pixfigure",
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

#' Shiny bindings for pixfigure
#'
#' Output and render functions for using pixfigure within Shiny
#' applications and interactive documents.
#'
#' @param outputId output variable to read from
#' @param width,height Must be a valid CSS unit (like \code{'100\%'},
#'   \code{'400px'}, \code{'auto'}) or a number, which will be coerced to a
#'   string and have \code{'px'} appended.
#' @param expr An expression that generates a pixfigure
#' @param env The environment in which to evaluate \code{expr}.
#' @param quoted Is \code{expr} a quoted expression (with \code{quote()})? This
#'   is useful if you want to save an expression in a variable.
#'
#' @return `pixfigureOutput()` returns a Shiny output element for the user interface. `renderPixfigure()` returns a render function, which is assigned to an output in the server function.
#' @name pixfigure-shiny
#' @importFrom htmlwidgets shinyWidgetOutput
#' @export
#'
pixfigureOutput <- function(outputId, width = "100%", height = "auto") {
  shinyWidgetOutput(outputId, "pixfigure", width, height, package = "pixture")
}

#' @rdname pixfigure-shiny
#' @importFrom htmlwidgets shinyRenderWidget
#' @export
#'
renderPixfigure <- function(expr, env = parent.frame(), quoted = FALSE) {
  if (!quoted) {
    expr <- substitute(expr)
  } # force quoted
  render_widget(expr, pixfigureOutput, env)
}
