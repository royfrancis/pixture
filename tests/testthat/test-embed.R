# Images are embedded by Pandoc, which reads hidden tags before the widget

source_tags <- function(x) {
  html <- as.character(htmltools::renderTags(x)$html)
  regmatches(html, gregexpr("<(img|source)[^>]*>", html))[[1]]
}

test_that("Paths are in hidden tags before the widget", {
  for (widget in list(pixgallery, pixfigure)) {
    x <- widget(c("a.jpg", "b \"c\".svg"))
    expect_equal(
      source_tags(x),
      c(
        "<img src=\"a.jpg\" alt=\"\" loading=\"lazy\"/>",
        "<source src=\"b &quot;c&quot;.svg\"/>"
      )
    )
    html <- as.character(htmltools::renderTags(x)$html)
    expect_lt(regexpr("pixture-sources", html), regexpr("html-widget", html))
    expect_match(html, "display:none !important")
  }
})

test_that("Embedding can be turned off", {
  for (widget in list(pixgallery, pixfigure)) {
    expect_match(source_tags(widget(paths, embed = FALSE)), "data-external=\"1\"")
    expect_no_match(source_tags(widget(paths)), "data-external")
    expect_error(widget(paths, embed = NA), "'embed' must be TRUE or FALSE")
    expect_error(widget(paths, embed = "yes"), "'embed' must be TRUE or FALSE")
  }
})

test_that("Images that are already embedded are not repeated", {
  x <- pixgallery(c("data:image/png;base64,AAAA", "b.jpg"))
  expect_equal(source_tags(x)[1], "<source/>")
  expect_match(source_tags(x)[2], "src=\"b.jpg\"")
  expect_equal(x$x$path[[1]], "data:image/png;base64,AAAA")
})

test_that("Images are embedded in self-contained documents", {
  skip_on_cran()
  skip_if_not_installed("rmarkdown")
  skip_if_not(rmarkdown::pandoc_available("2.19"), "Pandoc is not available")

  folder <- tempfile()
  dir.create(folder)
  on.exit(unlink(folder, recursive = TRUE))
  svg <- "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"9\" height=\"9\"/>"
  writeLines(svg, file.path(folder, "a.svg"))
  file.create(file.path(folder, "b.png"))

  save <- function(embed) {
    file <- file.path(folder, paste0(embed, ".html"))
    htmlwidgets::saveWidget(pixgallery(c("a.svg", "b.png"), embed = embed), file)
    html <- paste(readLines(file, warn = FALSE), collapse = " ")
    html <- sub("</div>.*", "", sub(".*<div class=\"pixture-sources\"", "", html))
    regmatches(html, gregexpr("<(img|source)[^>]*>", html))[[1]]
  }
  expect_match(save(TRUE), "src=\"data:image/")
  expect_match(save(FALSE), "src=\"[ab][.]")
})
