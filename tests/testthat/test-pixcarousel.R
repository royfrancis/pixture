# pixcarousel -------------------------------------------------------------------
# deprecated wrapper around pixgallery(layout = "carousel")

test_that("No input", {
  expect_error(suppressWarnings(pixcarousel()))
})

test_that("Deprecation warning", {
  expect_warning(
    pixcarousel(paths),
    "pixgallery(layout = \"carousel\")",
    fixed = TRUE,
    class = "deprecatedWarning"
  )
})

test_that("Default", {
  obj <- suppressWarnings(pixcarousel(paths))
  expect_equal(class(obj), c("pixgallery", "htmlwidget"))
  expect_equal(unlist(obj$x$path), paths)
  expect_equal(obj$x$layout, "carousel")
  expect_equal(obj$x$gap, "0px")
  expect_equal(obj$x$h, "400px")
  expect_equal(obj$width, "100%")
  expect_equal(obj$height, "100%")
})

test_that("Same as pixgallery", {
  args <- list(
    path = paths,
    caption = captions,
    caption_valign = "bottom",
    caption_halign = "right",
    link = paste0("link_", seq_along(paths)),
    caption_lightbox = paste0("lightbox_", seq_along(paths)),
    gap = "3px",
    border_radius = "4px",
    shuffle = TRUE,
    fit = "contain",
    position = "top",
    carousel = list(slidesToShow = 2, scrollLock = FALSE),
    lightbox = list(loop = TRUE),
    h = "200px",
    width = "50%",
    height = "300px",
    elementId = "carousel",
    embed = FALSE
  )
  expect_setequal(names(args), names(formals(pixcarousel)))
  expect_equal(
    suppressWarnings(do.call(pixcarousel, args)),
    do.call(pixgallery, c(args, layout = "carousel"))
  )
})

test_that("Missing height keeps the natural height", {
  expect_equal(suppressWarnings(pixcarousel(paths, h = NULL))$x$h, "auto")
  expect_equal(suppressWarnings(pixcarousel(paths, h = NA))$x$h, "auto")
})

test_that("Incorrect input", {
  expect_error(suppressWarnings(pixcarousel(paths, caption = captions[-1])))
  expect_error(suppressWarnings(pixcarousel(paths, link = NA)))
  expect_error(suppressWarnings(pixcarousel(paths, shuffle = NA)))
})

test_that("Shiny output uses the pixgallery binding", {
  expect_warning(pixcarouselOutput("id"), class = "deprecatedWarning")
  html <- as.character(suppressWarnings(pixcarouselOutput("id")))
  expect_match(html, "class=\"pixgallery html-widget ", fixed = TRUE)
  expect_match(html, "height:auto", fixed = TRUE)
})

test_that("Shiny render", {
  skip_if_not_installed("shiny")
  expect_warning(
    renderPixcarousel(pixgallery(paths)),
    class = "deprecatedWarning"
  )
  local_paths <- paths[1:3]
  render <- suppressWarnings(
    renderPixcarousel(pixcarousel(local_paths, h = "100px"))
  )
  shiny::testServer(
    function(input, output, session) {
      output$carousel <- render
    },
    {
      json <- suppressWarnings(output$carousel)
      expect_match(json, "\"layout\":\"carousel\"", fixed = TRUE)
      expect_match(json, "\"h\":\"100px\"", fixed = TRUE)
    }
  )
})

test_that("Images can be kept out of self-contained documents", {
  sources <- function(...) {
    widget <- suppressWarnings(pixcarousel(paths, ...))
    as.character(widget$prepend[[1]])
  }
  expect_match(sources(), "<img", fixed = TRUE)
  expect_no_match(sources(embed = FALSE), "<img", fixed = TRUE)
})
