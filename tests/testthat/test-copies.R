# Content that is repeated in several files must be the same. Articles are not
# part of the built package, so the first test needs the folder of the package

test_that("Code of the demo apps is the same in the article", {
  article <- "../../vignettes/articles/shiny.qmd"
  apps <- list.files("../../inst", pattern = "^app-", full.names = TRUE)
  skip_if_not(file.exists(article) && length(apps) > 0, "Articles are not available")

  # comments, empty lines, indentation and loading of packages can differ
  code_lines <- function(x) {
    x <- trimws(x)
    x[nzchar(x) & !grepl("^(#|library\\()", x)]
  }
  text <- readLines(article)
  starts <- grep("^```\\{r\\}", text)
  ends <- grep("^```$", text)
  chunks <- lapply(starts, function(start) {
    code_lines(text[(start + 1):(min(ends[ends > start]) - 1)])
  })

  for (app in apps) {
    code <- code_lines(readLines(file.path(app, "app.R")))
    expect_true(any(vapply(chunks, identical, logical(1), code)), info = basename(app))
  }
})

test_that("Scripts and styles have the version of the package", {
  version <- as.character(packageVersion("pixture"))
  for (widget in c("pixgallery", "pixfigure")) {
    yaml <- readLines(
      system.file("htmlwidgets", paste0(widget, ".yaml"), package = "pixture")
    )
    for (name in c("pixcommon", widget)) {
      start <- grep(paste0("- name: *", name, " *$"), yaml)
      expect_length(start, 1)
      expect_equal(
        sub("^ *version: *", "", yaml[start + 1]),
        version,
        info = paste(name, "in", widget)
      )
    }
  }
})
