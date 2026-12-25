# pixgallery -------------------------------------------------------------------

test_that("No input", {
  expect_error(pixgallery())
})

test_that("Default", {
  expect_no_error(pixgallery(paths))
  obj <- pixgallery(paths)
  expect_equal(class(obj), c("pixgallery", "htmlwidget"))
  expect_equal(unlist(obj$x$path), paths)
  expect_equal(length(obj$x$path), length(paths))
})

test_that("Captions", {
  expect_no_error(pixgallery(paths, caption = captions))
  obj <- pixgallery(paths, caption = captions)
  expect_equal(length(obj$x$caption), length(paths))
  expect_error(pixgallery(paths, caption = captions[-1]))
})

test_that("Captions with NA", {
  captions1 <- captions
  captions1[2] <- NA
  expect_no_error(pixgallery(paths, caption = captions1))
  expect_error(pixgallery(paths, caption = NA))
  expect_no_error(pixgallery(paths, caption = NULL))
})

test_that("Captions with all NA", {
  captions1 <- rep(NA, length(paths))
  expect_no_error(pixgallery(paths, caption = captions1))
})

test_that("Captions as path names", {
  paths1 <- paths
  names(paths1) <- captions
  expect_no_error(pixgallery(paths1))
})

test_that("Captions and captions as path names", {
  paths1 <- paths
  names(paths1) <- captions
  expect_no_error(pixgallery(paths1, caption = captions))
})

test_that("Captions caption_valign", {
  expect_no_error(pixgallery(paths, caption = captions, caption_valign = "top"))
  expect_no_error(pixgallery(
    paths,
    caption = captions,
    caption_valign = "center"
  ))
  expect_no_error(pixgallery(
    paths,
    caption = captions,
    caption_valign = "bottom"
  ))
  expect_no_error(pixgallery(
    paths,
    caption = captions,
    caption_valign = "below"
  ))
  expect_error(pixgallery(paths, caption = captions, caption_valign = "bla"))
  expect_error(pixgallery(paths, caption = captions, caption_valign = NA))
  expect_error(pixgallery(paths, caption = captions, caption_valign = NULL))
})

test_that("Captions caption_halign", {
  expect_no_error(pixgallery(
    paths,
    caption = captions,
    caption_halign = "center"
  ))
  expect_no_error(pixgallery(
    paths,
    caption = captions,
    caption_halign = "right"
  ))
  expect_error(pixgallery(paths, caption = captions, caption_halign = "bla"))
  expect_error(pixgallery(paths, caption = captions, caption_halign = NA))
  expect_error(pixgallery(paths, caption = captions, caption_halign = NULL))
})

test_that("Captions and link", {
  expect_no_error(pixgallery(paths, caption = captions, link = FALSE))
  expect_no_error(pixgallery(
    paths,
    caption = captions,
    link = rep("bla", length(captions))
  ))
  expect_error(pixgallery(paths, caption = captions, link = "bla"))
  expect_error(pixgallery(paths, caption = captions, link = NA))
  expect_error(pixgallery(paths, caption = captions, link = NULL))
  expect_error(pixgallery(paths, caption = captions, link = c(T, F)))
})

test_that("Captions and caption_lightbox", {
  expect_no_error(pixgallery(paths, caption = captions, caption_lightbox = captions))
  obj <- pixgallery(paths, caption = captions, caption_lightbox = captions)
  expect_equal(length(obj$x$caption_lightbox), length(paths))
  expect_error(pixgallery(paths, caption = captions, caption_lightbox = captions[-1]))
})

test_that("Caption_lightbox", {
  expect_no_error(pixgallery(paths, caption_lightbox = FALSE))
  expect_no_error(pixgallery(paths, caption_lightbox = rep("bla", length(paths))))
  expect_error(pixgallery(paths, caption_lightbox = NULL))
  expect_error(pixgallery(paths, caption_lightbox = NA))
  expect_error(pixgallery(paths, caption_lightbox = "bla"))
  expect_error(pixgallery(paths, caption_lightbox = c(FALSE, FALSE)))
})

test_that("Layouts default", {
  expect_no_error(pixgallery(paths, layout = "fixed"))
  expect_no_error(pixgallery(paths, layout = "mosaic"))
  expect_no_error(pixgallery(paths, layout = "masonry"))
  expect_no_error(pixgallery(paths, layout = "justified"))
  expect_no_error(pixgallery(paths, layout = "elastic"))
  expect_no_error(pixgallery(paths, layout = "rhombus"))
  expect_no_error(pixgallery(paths, layout = "hexagon"))
  expect_no_error(pixgallery(paths, layout = "scroll"))
  expect_error(pixgallery(paths, layout = "bla"))
  expect_error(pixgallery(paths, layout = NA))
  expect_error(pixgallery(paths, layout = NULL))
})

test_that("Layouts default with caption", {
  expect_no_error(pixgallery(paths, caption = captions, layout = "fixed"))
  expect_no_error(pixgallery(paths, caption = captions, layout = "mosaic"))
  expect_no_error(pixgallery(paths, caption = captions, layout = "masonry"))
  expect_no_error(pixgallery(paths, caption = captions, layout = "justified"))
  expect_no_error(pixgallery(paths, caption = captions, layout = "elastic"))
  expect_no_error(pixgallery(paths, caption = captions, layout = "rhombus"))
  expect_no_error(pixgallery(paths, caption = captions, layout = "hexagon"))
  expect_no_error(pixgallery(paths, caption = captions, layout = "scroll"))
})

test_that("Dimensions", {
  expect_no_error(pixgallery(paths, layout = "grid", h = "50px", w = "50px"))
  expect_no_error(pixgallery(paths, layout = "fixed", h = "50px", w = "50px"))
  expect_no_error(pixgallery(paths, layout = "mosaic", h = "50px", w = "50px"))
  expect_no_error(pixgallery(paths, layout = "masonry", h = "50px", w = "50px"))
  expect_no_error(pixgallery(
    paths,
    layout = "justified",
    h = "50px",
    w = "50px"
  ))
  expect_no_error(pixgallery(paths, layout = "elastic", h = "50px", w = "50px"))
  expect_no_error(pixgallery(paths, layout = "rhombus", h = "50px", w = "50px"))
  expect_no_error(pixgallery(paths, layout = "hexagon", h = "50px", w = "50px"))
  expect_no_error(pixgallery(paths, layout = "scroll", h = "50px", w = "50px"))
  expect_no_error(pixgallery(paths, h = NA, w = NA))
  expect_no_error(pixgallery(paths, h = NULL, w = NULL))
})

test_that("Shuffle default", {
  expect_no_error(pixgallery(paths, shuffle = TRUE))
  obj <- pixgallery(paths, shuffle = TRUE)
  expect_equal(length(obj$x$path), length(paths))
})

test_that("Shuffle with caption", {
  expect_no_error(pixgallery(paths, caption = captions, shuffle = TRUE))
  obj <- pixgallery(paths, caption = captions, shuffle = TRUE)
  expect_equal(length(obj$x$path), length(paths))
})

test_that("Shuffle incorrect input", {
  expect_error(pixgallery(paths, shuffle = NA))
  expect_error(pixgallery(paths, shuffle = NULL))
})

test_that("Shuffle with caption_lightbox", {
  expect_no_error(pixgallery(paths, caption = captions, caption_lightbox = captions, shuffle = TRUE))
  obj <- pixgallery(paths, caption = captions, caption_lightbox = captions, shuffle = TRUE)
  expect_equal(length(obj$x$path), length(paths))
})

test_that("Shuffle with caption, link and caption_lightbox", {
  expect_no_error(pixgallery(
    paths,
    caption = captions,
    link = rep("bla", length(captions)),
    caption_lightbox = rep("bli", length(captions)),
    shuffle = TRUE
  ))
  obj <- pixgallery(
    paths,
    caption = captions,
    link = rep("bla", length(captions)),
    caption_lightbox = rep("bli", length(captions)),
    shuffle = TRUE
  )
  expect_equal(length(obj$x$path), length(paths))
})

# carousel layout --------------------------------------------------------------

test_that("Carousel default", {
  obj <- pixgallery(paths, layout = "carousel")
  expect_equal(class(obj), c("pixgallery", "htmlwidget"))
  expect_equal(obj$x$layout, "carousel")
  expect_null(obj$x$h)
  expect_equal(obj$x$fit, "cover")
  expect_equal(obj$x$position, "center")
  expect_equal(obj$x$carousel, list(draggable = TRUE, scrollLock = TRUE))
})

test_that("Carousel fit and position", {
  obj <- pixgallery(
    paths,
    layout = "carousel",
    fit = "contain",
    position = "top"
  )
  expect_equal(obj$x$fit, "contain")
  expect_equal(obj$x$position, "top")
})

test_that("Carousel options", {
  obj <- pixgallery(
    paths,
    layout = "carousel",
    carousel = list(slidesToShow = 5, slidesToScroll = 2, scrollLock = FALSE)
  )
  expect_equal(
    obj$x$carousel,
    list(
      draggable = TRUE,
      scrollLock = FALSE,
      slidesToShow = 5,
      slidesToScroll = 2
    )
  )
})

test_that("Carousel captions", {
  for (valign in c("none", "top", "center", "bottom", "below")) {
    expect_no_error(pixgallery(
      paths,
      layout = "carousel",
      caption = captions,
      caption_valign = valign
    ))
  }
})

test_that("Carousel dependencies are available", {
  yaml <- readLines(
    system.file("htmlwidgets/pixgallery.yaml", package = "pixture")
  )
  names <- sub("^ *- name: *", "", grep("- name:", yaml, value = TRUE))
  expect_true("glider" %in% names)
  # styles of the package override those of the library
  expect_lt(match("glider", names), match("pixgallery", names))
})

test_that("Carousel options are checked", {
  carousel <- function(...) {
    pixgallery(paths, layout = "carousel", carousel = list(...))
  }
  for (value in list(0, 0.5, -1, NA, Inf, "2", c(1, 2))) {
    expect_error(carousel(slidesToShow = value), "Option 'slidesToShow'")
  }
  for (value in list(0, -1, NA, Inf, "2", c(1, 2))) {
    expect_error(carousel(slidesToScroll = value), "Option 'slidesToScroll'")
  }
  expect_no_error(carousel(slidesToShow = 2.5, slidesToScroll = 0.5))
  expect_no_error(carousel(
    slidesToShow = "auto",
    slidesToScroll = "auto",
    itemWidth = 100
  ))
  expect_error(
    carousel(
      responsive = list(list(breakpoint = 700, settings = list(slidesToShow = 0)))
    ),
    "Option 'slidesToShow'"
  )
  expect_error(carousel(slidesToShow = "auto"), "Option 'itemWidth'")
  expect_error(carousel(slidesToShow = "auto", itemWidth = 0), "Option 'itemWidth'")
  expect_error(carousel(slidesToShow = "auto", itemWidth = Inf), "Option 'itemWidth'")
  expect_error(carousel(exactWidth = TRUE), "Option 'itemWidth'")
  for (value in list(NA, "x", 1, c(TRUE, FALSE))) {
    expect_error(carousel(draggable = value), "Option 'draggable'")
    expect_error(carousel(scrollLock = value), "Option 'scrollLock'")
  }
  for (value in list(-1, NA, Inf, "x", c(1, 2))) {
    expect_error(carousel(duration = value), "Option 'duration'")
  }
  expect_no_error(carousel(rewind = TRUE, resizeLock = FALSE, duration = 0, scrollLockDelay = 100))
  expect_error(
    carousel(responsive = list(list(breakpoint = 700, settings = list(rewind = 1)))),
    "Option 'rewind'"
  )
  expect_error(
    pixgallery(paths, carousel = 3),
    "Parameter 'carousel' must be a named list"
  )
})

test_that("Carousel breakpoints are checked", {
  responsive <- function(x, ...) {
    pixgallery(
      paths,
      layout = "carousel",
      carousel = list(responsive = x, ...)
    )$x$carousel$responsive
  }
  breakpoint <- list(breakpoint = 700, settings = list(slidesToShow = 2))
  expect_equal(responsive(list(breakpoint)), list(breakpoint))
  # names would change the list to an object in the browser
  expect_equal(responsive(list(a = breakpoint)), list(breakpoint))
  no_number <- lapply(list(c(1, 2), NA_real_, Inf), function(i) {
    list(list(breakpoint = i, settings = list()))
  })
  no_name <- list(list(breakpoint = 700, settings = list(2, slidesToShow = 2)))
  for (value in c(list(breakpoint, 700, list(700), list(breakpoint[1]), no_name), no_number)) {
    expect_error(responsive(value), "Option 'responsive'")
  }

  # breakpoints use the other options
  auto <- list(breakpoint = 700, settings = list(slidesToShow = "auto"))
  expect_error(responsive(list(auto)), "Option 'itemWidth'")
  expect_no_error(responsive(list(auto), itemWidth = 100))
})

# sizes ------------------------------------------------------------------------

test_that("Several numbers are sizes in pixels", {
  expect_equal(pixgallery("a", gap = "10 20")$x$gap, "10px 20px")
  expect_equal(pixgallery("a", gap = "10 2em")$x$gap, "10px 2em")
  expect_equal(pixgallery("a", border_radius = "10 20 / 5")$x$border_radius, "10px 20px / 5px")
})

test_that("Sizes with several values are checked", {
  expect_error(pixgallery("a", gap = "1px 2px 3px"), "Parameter 'gap' must have at most 2 values")
  expect_error(pixgallery("a", gap = "1px -2px"), "Parameter 'gap' cannot be negative")
  expect_error(pixgallery("a", gap = "5 % 3px"), "Parameter 'gap' has a space")
  expect_error(pixgallery("a", border_radius = "1px / -2px"), "'border_radius' cannot be negative")
  expect_equal(pixgallery("a", gap = "calc(1px + 2px) 3px")$x$gap, "calc(1px + 2px) 3px")
  expect_equal(
    pixgallery("a", border_radius = "1px 2px 3px 4px / 5px")$x$border_radius,
    "1px 2px 3px 4px / 5px"
  )
})

# error messages ---------------------------------------------------------------

test_that("Vectors give a clear error", {
  two <- c("grid", "top")
  expect_error(pixgallery(paths, layout = two), "Parameter 'layout' must be one of")
  expect_error(
    pixgallery(paths, caption_valign = two),
    "Parameter 'caption_valign' must be one of"
  )
  expect_error(
    pixgallery(paths, caption_halign = two),
    "Parameter 'caption_halign' must be one of"
  )
  expect_error(
    pixgallery(paths, shuffle = c(TRUE, FALSE)),
    "Parameter 'shuffle' must be TRUE or FALSE"
  )
})

test_that("All layouts keep the options", {
  for (layout in layouts) {
    x <- pixgallery(
      paths,
      layout = layout,
      gap = "3px",
      border_radius = "4px",
      shuffle = TRUE
    )$x
    expect_equal(x$layout, layout)
    expect_equal(x$gap, "3px")
    expect_equal(x$border_radius, "4px")
    expect_true(x$shuffle)
  }
})

test_that("Names of single values are removed", {
  x <- pixgallery(
    paths,
    layout = c(a = "mosaic"),
    caption_valign = c(a = "top"),
    caption_halign = c(a = "right"),
    link = c(a = TRUE),
    caption_lightbox = c(a = FALSE),
    shuffle = c(a = FALSE),
    h = c(a = "50px")
  )$x
  expect_identical(x$layout, "mosaic")
  expect_identical(x$caption_valign, "top")
  expect_identical(x$caption_halign, "right")
  expect_identical(x$link, list(TRUE))
  expect_identical(x$caption_lightbox, list(FALSE))
  expect_identical(x$shuffle, FALSE)
  expect_identical(x$h, "50px")
})
