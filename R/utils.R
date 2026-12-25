# Checks of the arguments shared by the functions. Each returns the value in the
# form used by the widgets.

# For packages that are only suggested
is_installed <- function(package) {
  requireNamespace(package, quietly = TRUE)
}

# TRUE if a value is missing, so that the default applies
is_missing <- function(x) {
  is.null(x) || (is.atomic(x) && length(x) == 1 && is.na(x))
}

# One text per element. HTML tags are converted to text
as_text <- function(x) {
  if (inherits(x, "shiny.tag")) {
    x <- list(x)
  }
  if (is.list(x)) {
    x <- vapply(
      x,
      function(i) {
        if (is_missing(i)) NA_character_ else paste(as.character(i), collapse = "")
      },
      character(1)
    )
  }
  unname(as.character(x))
}

check_path <- function(path) {
  if (is.factor(path)) {
    path <- as.character(path)
  }
  if (!is.character(path) || length(path) == 0 || anyNA(path)) {
    stop(
      "Parameter 'path' must be a character vector without missing values.",
      call. = FALSE
    )
  }
  unname(path)
}

# Names of 'path' are used if there are no captions
check_caption <- function(caption, path) {
  if (is.null(caption)) {
    caption <- names(path)
  }
  if (is.null(caption)) {
    return(list())
  }
  caption <- as_text(caption)
  if (length(caption) != length(path)) {
    stop(
      "Length of 'caption' (",
      length(caption),
      ") is not equal to the length of 'path' (",
      length(path),
      "). If 'caption' is used, it must be the same length as 'path'.",
      call. = FALSE
    )
  }
  as.list(caption)
}

# Either a single logical or one logical or text per image. 'missing' replaces
# missing values of single images
check_per_image <- function(x, name, path, missing) {
  if (is.factor(x)) {
    x <- as.character(x)
  }
  if (inherits(x, "shiny.tag")) {
    x <- list(x)
  }
  valid <- is.logical(x) || is.character(x) || is.list(x)
  if (!valid || (is.atomic(x) && all(is.na(x)))) {
    stop(
      "Parameter '",
      name,
      "' must be a logical or a character vector.",
      call. = FALSE
    )
  }
  if (is.logical(x) && length(x) == 1) {
    return(list(unname(x)))
  }
  if (length(x) != length(path)) {
    stop(
      "Length of '",
      name,
      "' (",
      length(x),
      ") is not equal to the length of 'path' (",
      length(path),
      "). Use a single TRUE or FALSE, or one value per image.",
      call. = FALSE
    )
  }
  lapply(unname(as.list(x)), function(value) {
    if (is_missing(value)) {
      missing
    } else if (is.logical(value) && length(value) == 1) {
      value
    } else {
      as_text(list(value))
    }
  })
}

check_choice <- function(x, name, choices) {
  if (!is.character(x) || length(x) != 1 || !x %in% choices) {
    stop(
      "Parameter '",
      name,
      "' must be one of '",
      paste(choices, collapse = "', '"),
      "'.",
      call. = FALSE
    )
  }
  unname(x)
}

check_flag <- function(x, name) {
  if (!is.logical(x) || length(x) != 1 || is.na(x)) {
    stop("Parameter '", name, "' must be TRUE or FALSE.", call. = FALSE)
  }
  unname(x)
}

# A number is a size in pixels
check_css <- function(x, name, default = NULL) {
  if (is_missing(x) || identical(x, "")) {
    return(default)
  }
  if (!(is.character(x) || is.numeric(x)) || length(x) != 1) {
    stop("Parameter '", name, "' must be a single CSS value.", call. = FALSE)
  }
  if (is.numeric(x)) paste0(x, "px") else unname(x)
}

check_options <- function(x, name, defaults = list()) {
  if (is.null(x)) {
    x <- list()
  }
  if (!is.list(x) || (length(x) > 0 && is.null(names(x)))) {
    stop("Parameter '", name, "' must be a named list.", call. = FALSE)
  }
  modifyList(defaults, x)
}

# The carousel cannot be drawn with less than one slide
check_carousel <- function(x) {
  x <- check_options(
    x,
    "carousel",
    list(draggable = TRUE, scrollLock = TRUE)
  )
  check_slides <- function(options) {
    show <- options[["slidesToShow"]]
    if (!is.null(show) && !identical(show, "auto")) {
      if (!is.numeric(show) || length(show) != 1 || !isTRUE(show >= 1)) {
        stop(
          "Option 'slidesToShow' of 'carousel' must be \"auto\" or a number of at least 1.",
          call. = FALSE
        )
      }
    }
    scroll <- options[["slidesToScroll"]]
    if (!is.null(scroll) && !identical(scroll, "auto")) {
      if (!is.numeric(scroll) || length(scroll) != 1 || !isTRUE(scroll > 0)) {
        stop(
          "Option 'slidesToScroll' of 'carousel' must be \"auto\" or a number larger than 0.",
          call. = FALSE
        )
      }
    }
  }
  check_slides(x)
  for (breakpoint in x[["responsive"]]) {
    if (is.list(breakpoint)) check_slides(breakpoint[["settings"]])
  }
  x
}
