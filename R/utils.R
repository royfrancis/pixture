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

# HTML tags are one text, also if they have several parts. A tagList with several
# images can have one element per image
wrap_tags <- function(x, path) {
  is_single <- inherits(x, "shiny.tag") ||
    (inherits(x, "shiny.tag.list") && length(path) == 1 && length(x) != 1)
  if (is_single) list(x) else x
}

# One text per element. HTML tags are converted to text
as_text <- function(x) {
  if (is.list(x)) {
    x <- vapply(
      x,
      function(i) {
        if (is_missing(i)) {
          return(NA_character_)
        }
        # a plain list has the parts of one text
        if (is.list(i) && !is.object(i)) {
          i <- as_text(i)
          i <- i[!is.na(i)]
        }
        paste(as.character(i), collapse = "")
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
  if (!is.character(path) || length(path) == 0 || anyNA(path) || any(trimws(path) == "")) {
    stop(
      "Parameter 'path' must be a character vector without missing or empty values.",
      call. = FALSE
    )
  }
  unname(path)
}

# 'path_names' are used if there are no captions
check_caption <- function(caption, path, path_names) {
  if (is.null(caption)) {
    caption <- path_names
  }
  if (is.null(caption)) {
    return(list())
  }
  caption <- as_text(wrap_tags(caption, path))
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
# missing and empty values of single images
check_per_image <- function(x, name, path, missing) {
  if (is.factor(x)) {
    x <- as.character(x)
  }
  x <- wrap_tags(x, path)
  valid <- is.logical(x) || is.character(x) || is.list(x)
  # missing values are only clear if there is one per image
  is_unclear <- is.atomic(x) && all(is.na(x)) && length(x) != length(path)
  if (!valid || is_unclear) {
    stop(
      "Parameter '",
      name,
      "' must be a logical or a character vector.",
      call. = FALSE
    )
  }
  if (is.logical(x) && length(x) == 1 && !is.na(x)) {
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
  if (is.character(x)) {
    # c() changes TRUE and FALSE to text if they are mixed with text
    is_flag <- x %in% c("TRUE", "FALSE")
    x <- as.list(x)
    x[is_flag] <- as.list(as.logical(x[is_flag]))
  }
  lapply(unname(as.list(x)), function(value) {
    if (is_missing(value) || identical(value, "")) {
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

# Numbers are sizes in pixels, also if they are text. 'is_size' is FALSE for values
# that cannot be numbers. 'max_values' is the largest number of values separated by spaces
check_css <- function(
  x,
  name,
  default = NULL,
  is_size = TRUE,
  negative = FALSE,
  max_values = Inf
) {
  if (is_missing(x) || (is.character(x) && length(x) == 1 && trimws(x) == "")) {
    return(default)
  }
  is_value <- is.character(x) || (is_size && is.numeric(x) && all(is.finite(x)))
  if (!is_value || length(x) != 1) {
    stop("Parameter '", name, "' must be a single CSS value.", call. = FALSE)
  }
  if (is_size) {
    check_size(x, name, negative, max_values)
  }
  if (is.numeric(x)) {
    return(paste0(x, "px"))
  }
  x <- unname(x)
  # numbers in functions such as calc() can be factors, so they are not changed
  if (!is_size || grepl("(", x, fixed = TRUE)) {
    return(x)
  }
  number <- "[+-]?(?:[0-9]+[.]?[0-9]*|[.][0-9]+)(?:[eE][+-]?[0-9]+)?"
  gsub(paste0("(?<![^\\s/])(", number, ")(?![^\\s/])"), "\\1px", trimws(x), perl = TRUE)
}

# Browsers ignore sizes that are not valid without a message
check_size <- function(x, name, negative, max_values) {
  # functions such as calc() count as one value and can contain negative numbers
  text <- gsub("\\((?:[^()]|(?R))*\\)", "", trimws(x), perl = TRUE)
  units <- paste0(
    "%|px|r?em|r?ex|r?ch|r?ic|r?cap|r?lh|[sld]?v(?:w|h|i|b|min|max)|",
    "cq(?:w|h|i|b|min|max)|cm|mm|q|in|pt|pc"
  )
  if (grepl(paste0("(?i)[0-9.]\\s+(?:", units, ")(?![^\\s/])"), text, perl = TRUE)) {
    stop("Parameter '", name, "' has a space between a number and its unit.", call. = FALSE)
  }
  if (length(strsplit(text, "\\s+")[[1]]) > max_values) {
    stop(
      "Parameter '",
      name,
      "' must have ",
      if (max_values == 1) "one value." else paste("at most", max_values, "values."),
      call. = FALSE
    )
  }
  if (!negative && grepl("(?<![^\\s/])-[0-9.]", text, perl = TRUE)) {
    stop("Parameter '", name, "' cannot be negative.", call. = FALSE)
  }
}

# TRUE for a list where all elements have a name
is_named_list <- function(x) {
  is.list(x) && (length(x) == 0 || (!is.null(names(x)) && !any(names(x) %in% c("", NA))))
}

check_options <- function(x, name, defaults = list()) {
  if (is.null(x)) {
    x <- list()
  }
  if (!is_named_list(x)) {
    stop("Parameter '", name, "' must be a named list.", call. = FALSE)
  }
  modifyList(defaults, x)
}

# Hidden tags with the paths, placed before the widget. Pandoc embeds the files of
# tags and Quarto copies them, but neither can read the values of the widget.
# R Markdown embeds only 'img' in some formats. Some versions of Pandoc change 'img'
# with SVG files to 'svg', which cannot be used, so 'source' is used for these
#' @importFrom htmltools tags
#' @importFrom htmlwidgets prependContent
#' @noRd
add_sources <- function(widget, path, embed) {
  sources <- lapply(path, function(src) {
    if (grepl("^data:", src, ignore.case = TRUE)) {
      # already embedded, so it is not repeated
      tags$source()
    } else if (!embed) {
      tags$source(src = src, `data-external` = "1")
    } else if (grepl("[.]svg", src, ignore.case = TRUE)) {
      tags$source(src = src)
    } else {
      tags$img(src = src, alt = "", loading = "lazy")
    }
  })
  prependContent(
    widget,
    tags$div(
      class = "pixture-sources",
      style = "display:none !important;",
      sources
    )
  )
}

# Shiny only sends the values of a widget and warns about tags placed before it
remove_sources <- function(widget) {
  # promises is always installed with shiny
  if (is_installed("promises") && promises::is.promising(widget)) {
    return(promises::then(widget, remove_sources))
  }
  # NULL shows nothing
  if (is.null(widget)) {
    return(NULL)
  }
  if (!inherits(widget, "htmlwidget")) {
    stop(
      "The expression must return a widget, such as from pixgallery() or pixfigure(), ",
      "not an object of class '",
      class(widget)[1],
      "'.",
      call. = FALSE
    )
  }
  is_source <- vapply(
    widget$prepend,
    function(tag) {
      inherits(tag, "shiny.tag") && identical(tag$attribs$class, "pixture-sources")
    },
    logical(1)
  )
  if (any(is_source)) {
    widget$prepend <- if (!all(is_source)) widget$prepend[!is_source]
  }
  widget
}

# 'expr' is a quoted expression or a quosure
render_widget <- function(expr, output, env) {
  # a quosure has its own environment and cannot be part of a call
  if (inherits(expr, "quosure")) {
    func <- shiny::exprToFunction(expr, env, quoted = TRUE)
    expr <- body(func)
    env <- environment(func)
  }
  env <- new.env(parent = env)
  env$.pixture_remove_sources <- remove_sources
  # inside a function, so that the expression can use return(). The expression is
  # part of the call, since shiny::bindCache() uses it to tell outputs apart
  expr <- as.call(list(call("function", NULL, expr)))
  expr <- call(".pixture_remove_sources", expr)
  shinyRenderWidget(expr, output, env, quoted = TRUE)
}

# The carousel cannot be drawn with less than one slide or slides without a width
check_carousel <- function(x) {
  x <- check_options(
    x,
    "carousel",
    list(draggable = TRUE, scrollLock = TRUE)
  )
  # infinite values would stop the browser
  is_number <- function(value) {
    is.numeric(value) && length(value) == 1 && is.finite(value)
  }
  check_slides <- function(options) {
    show <- options[["slidesToShow"]]
    if (!is.null(show) && !identical(show, "auto")) {
      if (!is_number(show) || show < 1) {
        stop(
          "Option 'slidesToShow' of 'carousel' must be \"auto\" or a number of at least 1.",
          call. = FALSE
        )
      }
    }
    scroll <- options[["slidesToScroll"]]
    if (!is.null(scroll) && !identical(scroll, "auto")) {
      if (!is_number(scroll) || scroll <= 0) {
        stop(
          "Option 'slidesToScroll' of 'carousel' must be \"auto\" or a number larger than 0.",
          call. = FALSE
        )
      }
    }
    for (name in c(
      "draggable",
      "scrollLock",
      "exactWidth",
      "resizeLock",
      "rewind",
      "skipTrack",
      "scrollPropagate",
      "eventPropagate"
    )) {
      value <- options[[name]]
      if (!is.null(value) && !isTRUE(value) && !isFALSE(value)) {
        stop("Option '", name, "' of 'carousel' must be TRUE or FALSE.", call. = FALSE)
      }
    }
    for (name in c("duration", "scrollLockDelay", "dragVelocity")) {
      value <- options[[name]]
      if (!is.null(value) && (!is_number(value) || value < 0)) {
        stop(
          "Option '",
          name,
          "' of 'carousel' must be a number of at least 0.",
          call. = FALSE
        )
      }
    }
    item <- options[["itemWidth"]]
    if (identical(show, "auto") || isTRUE(options[["exactWidth"]])) {
      if (!is_number(item) || item <= 0) {
        stop(
          "Option 'itemWidth' of 'carousel' must be a number larger than 0 ",
          "if 'slidesToShow' is \"auto\" or 'exactWidth' is TRUE.",
          call. = FALSE
        )
      }
    }
  }
  check_slides(x)

  responsive <- x[["responsive"]]
  is_breakpoint <- function(i) {
    is.list(i) && is_number(i[["breakpoint"]]) && is_named_list(i[["settings"]])
  }
  if (!is.null(responsive)) {
    if (!is.list(responsive) || !all(vapply(responsive, is_breakpoint, logical(1)))) {
      stop(
        "Option 'responsive' of 'carousel' must be a list of breakpoints, such as ",
        "list(list(breakpoint = 700, settings = list(slidesToShow = 2))).",
        call. = FALSE
      )
    }
    x$responsive <- unname(responsive)
    # settings are added to the other options
    for (breakpoint in responsive) {
      check_slides(modifyList(x, breakpoint[["settings"]]))
    }
  }
  x
}
