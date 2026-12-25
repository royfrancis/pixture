#' Interactive shiny app
#' @description
#' Launches interactive shiny demo app. The package shiny must be installed.
#' @param app A character string denoting the app. Options are "pixfigure", "pixgallery", "pixgallery-simple".
#' @param ... Parameters are passed to \code{runApp()}.
#' @return This function does not return anything
#' @examples
#' \dontrun{
#' library(pixture)
#' launchApp()
#' }
#' @export
#'
launchApp <- function(app = "pixgallery", ...) {
  apps <- list.files(system.file(package = "pixture"), pattern = "^app-")
  check_choice(app, "app", sub("^app-", "", apps))
  if (!is_installed("shiny")) {
    stop(
      "The package 'shiny' is needed to run the demo apps. ",
      "Install it using install.packages(\"shiny\").",
      call. = FALSE
    )
  }
  app_dir <- system.file(paste0("app-", app), package = "pixture")
  shiny::runApp(app_dir, ...)
}
