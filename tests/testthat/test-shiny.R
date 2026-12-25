# launchApp --------------------------------------------------------------------

test_that("Incorrect app name lists the available apps", {
  expect_error(launchApp(app = "bla"), "'pixfigure'.*'pixgallery-simple'")
  expect_error(launchApp(app = NULL), "Parameter 'app' must be one of")
  expect_error(launchApp(app = c("pixfigure", "pixgallery")), "must be one of")
})

test_that("Demo apps are available", {
  for (app in c("pixfigure", "pixgallery", "pixgallery-simple")) {
    file <- system.file(paste0("app-", app), "app.R", package = "pixture")
    expect_true(nzchar(file), info = app)
    expect_no_error(parse(file))
  }
})

test_that("Demo apps are started with the given options", {
  skip_if_not_installed("shiny")
  local_mocked_bindings(
    runApp = function(appDir, ...) list(app_dir = appDir, options = list(...)),
    .package = "shiny"
  )
  expect_equal(basename(launchApp()$app_dir), "app-pixgallery")
  for (app in c("pixfigure", "pixgallery", "pixgallery-simple")) {
    started <- launchApp(app, port = 1234, launch.browser = FALSE)
    expect_equal(basename(started$app_dir), paste0("app-", app))
    expect_true(file.exists(file.path(started$app_dir, "app.R")), info = app)
    expect_equal(started$options, list(port = 1234, launch.browser = FALSE))
  }
})

test_that("Demo apps need shiny", {
  local_mocked_bindings(is_installed = function(package) FALSE)
  expect_error(launchApp(), "The package 'shiny' is needed")
  expect_error(launchApp(app = "bla"), "must be one of")
})

# output and render functions --------------------------------------------------

test_that("Shiny output", {
  html <- as.character(pixgalleryOutput("id", height = "300px"))
  expect_match(html, "class=\"pixgallery html-widget ", fixed = TRUE)
  expect_match(html, "height:300px", fixed = TRUE)
  expect_match(as.character(pixgalleryOutput("id")), "height:auto", fixed = TRUE)
  html <- as.character(pixfigureOutput("id"))
  expect_match(html, "class=\"pixfigure html-widget ", fixed = TRUE)
  expect_match(html, "height:auto", fixed = TRUE)
})

test_that("Shiny render gives no warnings about hidden tags", {
  skip_if_not_installed("shiny")
  gallery <- pixgallery("a.jpg")
  render <- function(renderer, pattern) {
    shiny::testServer(
      function(input, output, session) output$x <- renderer,
      expect_match(output$x, pattern, fixed = TRUE)
    )
  }
  expect_no_warning(render(renderPixgallery(gallery), "a.jpg"))
  expect_no_warning(render(
    renderPixfigure({
      path <- "b.jpg"
      pixfigure(path)
    }),
    "b.jpg"
  ))
  expect_no_warning(render(
    renderPixgallery({
      if (TRUE) return(gallery)
      stop("Not used")
    }),
    "a.jpg"
  ))
  skip_if_not_installed("promises")
  expect_no_warning(render(
    renderPixgallery(promises::promise_resolve(gallery)),
    "a.jpg"
  ))
  user_content <- htmlwidgets::prependContent(gallery, htmltools::tags$p("a"))
  expect_warning(
    render(renderPixgallery(user_content), "a.jpg"),
    "Ignoring prepended content"
  )
})

test_that("Shiny render accepts quosures, NULL and only widgets", {
  skip_if_not_installed("shiny")
  render <- function(renderer) {
    result <- NULL
    shiny::testServer(
      function(input, output, session) output$x <- renderer,
      result <<- output$x
    )
    result
  }
  expect_match(render(renderPixgallery(NULL)), "\"x\":null", fixed = TRUE)
  expect_error(
    render(renderPixfigure("a.jpg")),
    "must return a widget, .* not an object of class 'character'"
  )
  path <- "a.jpg"
  expr <- structure(~ pixgallery(path), class = c("quosure", "formula"))
  expect_no_warning(json <- render(renderPixgallery(expr, quoted = TRUE)))
  expect_match(json, "a.jpg", fixed = TRUE)
})

test_that("Shiny can tell the cached values of different widgets apart", {
  skip_if_not_installed("shiny")
  hint <- function(renderer) attr(renderer, "cacheHint")
  a <- hint(renderPixgallery(pixgallery("a.jpg")))
  expect_false(is.null(a))
  expect_identical(a, hint(renderPixgallery(pixgallery("a.jpg"))))
  expect_false(identical(a, hint(renderPixgallery(pixgallery("b.jpg")))))
})

test_that("Shiny render", {
  skip_if_not_installed("shiny")
  render_gallery <- renderPixgallery(pixgallery("a.jpg", layout = "masonry"))
  render_figure <- renderPixfigure(pixfigure("b.jpg", h = "90px"))
  render_quoted <- renderPixfigure(
    quote(pixfigure("c.jpg", h = "80px")),
    quoted = TRUE
  )
  shiny::testServer(
    function(input, output, session) {
      output$gallery <- render_gallery
      output$figure <- render_figure
      output$quoted <- render_quoted
    },
    {
      expect_match(output$gallery, "\"layout\":\"masonry\"", fixed = TRUE)
      expect_match(output$figure, "\"h\":\"90px\"", fixed = TRUE)
      expect_match(output$quoted, "\"h\":\"80px\"", fixed = TRUE)
    }
  )
})
