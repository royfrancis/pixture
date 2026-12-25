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
  html <- as.character(pixfigureOutput("id"))
  expect_match(html, "class=\"pixfigure html-widget ", fixed = TRUE)
  expect_match(html, "height:auto", fixed = TRUE)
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
