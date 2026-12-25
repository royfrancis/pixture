# pixture

[![ci_linux](https://github.com/royfrancis/pixture/actions/workflows/linux.yml/badge.svg)](https://github.com/royfrancis/pixture/actions/workflows/linux.yml) [![ci_windows](https://github.com/royfrancis/pixture/actions/workflows/windows.yml/badge.svg)](https://github.com/royfrancis/pixture/actions/workflows/windows.yml) [![ci_pixi](https://github.com/royfrancis/pixture/actions/workflows/pixi.yml/badge.svg)](https://prefix.dev/channels/@royfrancis/pixture/packages/r-pixture) [![docs](https://github.com/royfrancis/pixture/actions/workflows/docs.yml/badge.svg)](https://github.com/royfrancis/pixture/actions/workflows/docs.yml) [![codecov](https://codecov.io/gh/royfrancis/pixture/branch/main/graph/badge.svg?token=4DOQ8HNQFK)](https://app.codecov.io/gh/royfrancis/pixture/) [![r-universe status](https://royfrancis.r-universe.dev/pixture/badges/checks)](https://royfrancis.r-universe.dev/pixture)

`pixture` is an R package to create HTML image galleries. The galleries can be standalone, included in an Rmarkdown/Quarto document or incorporated into a Shiny app.

## Features

<p>
  <img class="concept-light" src="man/figures/concept.webp" alt="The ten layouts of pixture, captions and the lightbox" width="2000" height="624" loading="lazy">
  <img class="concept-dark" src="man/figures/concept-dark.webp" alt="The ten layouts of pixture, captions and the lightbox" width="2000" height="624" loading="lazy">
</p>

- Ten layouts: grid, fixed, mosaic, masonry, justified, elastic, scroll, rhombus, hexagon and carousel
- Captions over or below the images, with support for HTML
- Full-size images in a lightbox, with their own captions
- Links to other pages
- Local and online images
- Works in Quarto and R Markdown documents and Shiny apps

## Installation

Ensure you have R installed on your system. [R](https://www.r-project.org/) is open-source and freely available to download for Windows, Mac and Linux.

There are several ways to install **pixture**: from GitHub, from [r-universe](https://royfrancis.r-universe.dev/pixture), with [pixi](https://pixi.sh), or with [conda](https://docs.conda.io). Choose your preferred method.


- Install from [r-universe](https://royfrancis.r-universe.dev/pixture):

  ```r
  install.packages('pixture', repos = c("https://royfrancis.r-universe.dev", "https://cloud.r-project.org"))
  ```

- Install from **GitHub**:

  ```r
  # install.packages("remotes")
  remotes::install_github('royfrancis/pixture')
  ```

- Install with [pixi](https://pixi.sh) from the [prefix.dev channel](https://prefix.dev/channels/@royfrancis/pixture/packages/r-pixture):

  ```sh
  pixi init
  pixi workspace channel add --prepend https://prefix.dev/royfrancis/pixture
  pixi add r-pixture
  ```

  Skip `pixi init` if the folder already has a pixi workspace.

- Install with [conda](https://docs.conda.io) from the [prefix.dev channel](https://prefix.dev/channels/@royfrancis/pixture/packages/r-pixture):

  ```sh
  conda install -c https://prefix.dev/royfrancis/pixture -c conda-forge r-pixture
  ```

The package `shiny` is only needed to use pixture in Shiny apps and to run the demo apps. It is not installed with pixture.

## Usage

```r
library(pixture)

paths <- c(
  "https://images.pexels.com/photos/572897/pexels-photo-572897.jpeg",
  "https://images.pexels.com/photos/7604425/pexels-photo-7604425.jpeg",
  "https://images.pexels.com/photos/4666748/pexels-photo-4666748.jpeg",
  "https://images.pexels.com/photos/4932184/pexels-photo-4932184.jpeg"
)

# gallery with captions
pixgallery(
  paths,
  caption = c("Night", "Forest", "Shark", "Coconut <b>trees</b>"),
  caption_valign = "bottom"
)

# other layouts
pixgallery(paths, layout = "carousel")

# single image
pixfigure(paths[1], caption = "Night")
```

For more usage and demonstrations, refer to the articles linked in the menu.

## Related

[quarto-pixture](https://github.com/royfrancis/quarto-pixture) is a Quarto extension with the same layouts, for documents without R.

## Acknowledgements

- [glider.js](https://nickpiscitelli.github.io/Glider.js/) by Nick Piscitelli for carousel functionality
- [glightbox](https://github.com/biati-digital/glightbox) by [Biati Digital](https://www.biati.com.mx/) for lightbox functionality
- Rhombus and Hexagon gallery layout by [Temani Afif](https://css-tricks.com/hexagons-and-beyond-flexible-responsive-grid-patterns-sans-media-queries/)
- Images from [Pexels](https://www.pexels.com/)

## Contact

If you have any comments, suggestions, corrections or enhancements, kindly submit an issue on the [Github issues page](https://github.com/royfrancis/pixture/issues).
