# Arguments that pixgallery() and pixfigure() have in common

widgets <- list(pixgallery = pixgallery, pixfigure = pixfigure)

for (name in names(widgets)) {
  widget <- widgets[[name]]

  test_that(paste(name, "checks path"), {
    for (path in list(NULL, NA, NA_character_, 1, character(0), c("a.jpg", NA))) {
      expect_error(widget(path), "Parameter 'path' must be a character vector")
    }
    expect_equal(widget(factor(c("b", "a")))$x$path, list("b", "a"))
  })

  test_that(paste(name, "removes names"), {
    named <- c(x = "one", y = "two")
    x <- widget(
      c(p = "a.jpg", q = "b.jpg"),
      caption = named,
      link = named,
      caption_lightbox = named
    )$x
    expect_equal(x$path, list("a.jpg", "b.jpg"))
    expect_equal(x$caption, list("one", "two"))
    expect_equal(x$link, list("one", "two"))
    expect_equal(x$caption_lightbox, list("one", "two"))
  })

  test_that(paste(name, "uses names of path as captions"), {
    x <- widget(c(p = "a.jpg", q = "b.jpg"))$x
    expect_equal(x$caption, list("p", "q"))
    expect_equal(widget("a.jpg")$x$caption, list())
  })

  test_that(paste(name, "keeps HTML in captions"), {
    expect_equal(widget("a.jpg", caption = "<b>a</b>")$x$caption, list("<b>a</b>"))
    html <- htmltools::HTML("<b>a</b>")
    expect_equal(widget("a.jpg", caption = html)$x$caption, list("<b>a</b>"))
    tag <- htmltools::tags$b("a")
    expect_equal(widget("a.jpg", caption = tag)$x$caption, list("<b>a</b>"))
    expect_equal(
      widget(c("a.jpg", "b.jpg", "c.jpg"), caption = list(tag, NA, "c"))$x$caption,
      list("<b>a</b>", NA_character_, "c")
    )
  })

  test_that(paste(name, "accepts other types of captions"), {
    expect_equal(widget(c("a", "b"), caption = 1:2)$x$caption, list("1", "2"))
    expect_equal(
      widget(c("a", "b"), caption = factor(c("y", "x")))$x$caption,
      list("y", "x")
    )
  })

  test_that(paste(name, "checks the number of captions"), {
    expect_error(
      widget(c("a", "b"), caption = "x"),
      "Length of 'caption' (1) is not equal to the length of 'path' (2)",
      fixed = TRUE
    )
  })

  for (argument in c("link", "caption_lightbox")) {
    test_that(paste(name, "checks", argument), {
      call_widget <- function(path, value) {
        args <- list(path, value)
        names(args) <- c("path", argument)
        do.call(widget, args)$x[[argument]]
      }
      message <- paste0("Parameter '", argument, "' must be a logical or a character")
      for (value in list(NA, 1, 1:3, c(NA, NA))) {
        expect_error(call_widget(c("a", "b"), value), message)
      }
      args <- list("a")
      args[argument] <- list(NULL)
      expect_error(do.call(widget, args), message)
      expect_error(
        call_widget(c("a", "b"), "x"),
        paste0("Length of '", argument, "' (1) is not equal to the length of 'path' (2)"),
        fixed = TRUE
      )
      expect_error(call_widget(c("a", "b"), c(TRUE, FALSE, TRUE)), "is not equal")

      missing <- if (argument == "link") FALSE else ""
      expect_equal(call_widget(c("a", "b"), FALSE), list(FALSE))
      expect_equal(call_widget(c("a", "b"), c("x", NA)), list("x", missing))
      expect_equal(call_widget(c("a", "b"), c(TRUE, FALSE)), list(TRUE, FALSE))
      expect_equal(
        call_widget(c("a", "b", "c"), list(TRUE, "x", NA)),
        list(TRUE, "x", missing)
      )
    })
  }

  test_that(paste(name, "checks CSS values"), {
    for (argument in intersect(
      c("h", "w", "gap", "border_radius", "fit", "position"),
      names(formals(widget))
    )) {
      for (value in list(c("1px", "2px"), TRUE, list("1px"))) {
        args <- list("a")
        args[[argument]] <- value
        expect_error(
          do.call(widget, args),
          paste0("Parameter '", argument, "' must be a single CSS value")
        )
      }
      # missing values use the default
      default <- widget("a")$x[[argument]]
      for (value in list(NULL, NA, "")) {
        args <- list("a")
        args[argument] <- list(value)
        x <- do.call(widget, args)$x
        if (argument == "w" && name == "pixfigure") {
          expect_equal(x$w, "auto")
        } else {
          expect_equal(x[[argument]], default)
        }
      }
    }
    expect_equal(widget("a", h = 50)$x$h, "50px")
    expect_equal(widget("a", h = "calc(10vh + 5px)")$x$h, "calc(10vh + 5px)")
  })

  test_that(paste(name, "accepts factors and tags for each image"), {
    x <- widget(
      c("a", "b"),
      link = factor(c("y", "x")),
      caption_lightbox = factor(c("d", "c"))
    )$x
    expect_equal(x$link, list("y", "x"))
    expect_equal(x$caption_lightbox, list("d", "c"))
    x <- widget("a", caption_lightbox = htmltools::tags$b("a"))$x
    expect_equal(x$caption_lightbox, list("<b>a</b>"))
  })

  test_that(paste(name, "checks lightbox options"), {
    expect_equal(widget("a")$x$lightbox, list())
    expect_equal(widget("a", lightbox = NULL)$x$lightbox, list())
    expect_equal(widget("a", lightbox = list(loop = TRUE))$x$lightbox, list(loop = TRUE))
    expect_error(widget("a", lightbox = TRUE), "Parameter 'lightbox' must be a named list")
    expect_error(widget("a", lightbox = list(TRUE)), "must be a named list")
  })

  test_that(paste(name, "passes on width, height and elementId"), {
    obj <- widget("a", width = "50%", height = "30px", elementId = "id")
    expect_equal(obj$width, "50%")
    expect_equal(obj$height, "30px")
    expect_equal(obj$elementId, "id")
  })
}
