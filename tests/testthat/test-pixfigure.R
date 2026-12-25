# pixfigure --------------------------------------------------------------------

test_that("No input", {
  expect_error(pixfigure())
})

test_that("Default", {
  expect_no_error(pixfigure(paths))
  obj <- pixfigure(paths)
  expect_equal(class(obj), c("pixfigure", "htmlwidget"))
  expect_equal(unlist(obj$x$path), paths)
  expect_equal(length(obj$x$path), length(paths))
})

test_that("Link", {
  expect_no_error(pixfigure(paths, link = FALSE))
  expect_no_error(pixfigure(paths, link = rep("bla", length(paths))))
  expect_error(pixfigure(paths, link = NULL))
  expect_error(pixfigure(paths, link = NA))
  expect_error(pixfigure(paths, link = "bla"))
  expect_error(pixfigure(paths, link = c(FALSE, FALSE)))
})

test_that("Captions", {
  expect_no_error(pixfigure(paths, caption = captions))
  obj <- pixfigure(paths, caption = captions)
  expect_equal(length(obj$x$caption), length(paths))
  expect_error(pixfigure(paths, caption = captions[-1]))
})

test_that("Captions with NA", {
  captions1 <- captions
  captions1[2] <- NA
  expect_no_error(pixfigure(paths, caption = captions1))
  expect_error(pixfigure(paths, caption = NA))
  expect_no_error(pixfigure(paths, caption = NULL))
})

test_that("Captions with all NA", {
  captions1 <- rep(NA, length(paths))
  expect_no_error(pixfigure(paths, caption = captions1))
})

test_that("Captions as path names", {
  paths1 <- paths
  names(paths1) <- captions
  expect_no_error(pixfigure(paths1))
})

test_that("Captions and captions as path names", {
  paths1 <- paths
  names(paths1) <- captions
  expect_no_error(pixfigure(paths1, caption = captions))
})

test_that("Caption_lightbox", {
  expect_no_error(pixfigure(paths, caption_lightbox = FALSE))
  expect_no_error(pixfigure(paths, caption_lightbox = rep("bla", length(paths))))
  expect_error(pixfigure(paths, caption_lightbox = NULL))
  expect_error(pixfigure(paths, caption_lightbox = NA))
  expect_error(pixfigure(paths, caption_lightbox = "bla"))
  expect_error(pixfigure(paths, caption_lightbox = c(FALSE, FALSE)))
})

test_that("Caption_lightbox with captions", {
  expect_no_error(pixfigure(paths, caption = captions, caption_lightbox = captions))
  obj <- pixfigure(paths, caption = captions, caption_lightbox = captions)
  expect_equal(length(obj$x$caption_lightbox), length(paths))
  expect_error(pixfigure(paths, caption = captions, caption_lightbox = captions[-1]))
})

test_that("Caption_lightbox without captions", {
  expect_no_error(pixfigure(paths, caption_lightbox = captions))
  obj <- pixfigure(paths, caption_lightbox = captions)
  expect_equal(length(obj$x$caption_lightbox), length(paths))
  expect_error(pixfigure(paths, caption_lightbox = captions[-1]))
})

test_that("Dimensions", {
  expect_no_error(pixfigure(paths[1], h = "200px"))
  expect_no_error(pixfigure(paths[1], h = "100vh"))
  expect_no_error(pixfigure(paths[1], h = NA))
  expect_no_error(pixfigure(paths[1], h = NULL))
})

test_that("Fit and position", {
  expect_no_error(pixfigure(paths[1], fit = "fill"))
  expect_no_error(pixfigure(paths[1], position = "right"))
})

test_that("Parameters can be given in the order of earlier versions", {
  obj <- pixfigure(
    "a.jpg", "A", TRUE, TRUE, "50px", "60px", "fill", "top", list(), "50%", "30px", "id"
  )
  expect_equal(obj$width, "50%")
  expect_equal(obj$height, "30px")
  expect_equal(obj$elementId, "id")
})
