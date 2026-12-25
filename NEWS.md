# pixture 0.3.0

- 25-Dec-2026
- Pixgallery
  - Added new layout 'carousel' with the new parameter `carousel`
  - Added new parameters `fit` and `position`, which set how images fill their frame in all layouts except 'masonry'. They come before `lightbox`, so calls that pass `lightbox` or later parameters by position must be changed
  - Layout 'grid' uses `h` as the minimum height of one row when captions are shown on the images. Before, the rows were as high as the images
  - Layout 'mosaic' uses `h` as the height of one row when captions are shown on or below the images. Rows get higher to fit long captions
  - Captions in layout 'scroll' with `caption_valign = "bottom"` are now at the bottom of the image
  - Layouts 'rhombus', 'hexagon' and 'carousel' adapt when the size of their container changes and work in hidden tabs
  - Layouts 'rhombus' and 'hexagon' show all images in narrow containers, such as on phones. Shapes are not wider than the gallery
  - Percentages in `h` are relative to the width of the gallery in all layouts. Before, images filled only a part of their space, or the value was ignored. Use `h = "auto"` for the natural height of the images
  - Percentages in `w` are no longer applied twice in layout 'scroll', and work in layout 'masonry'
  - Percentages in `gap` are relative to the width of the gallery in all layouts
  - Two values in `gap`, such as `"10px 20px"`, set the space between rows and between columns in all layouts except 'rhombus' and 'hexagon', which use the first value
  - The space between images in layouts 'rhombus' and 'hexagon' is `gap`. Before, it was twice as large. Use a value twice as large for the same look
  - Layouts 'elastic', 'rhombus' and 'hexagon' use the default size with `h = "auto"`
  - Layouts 'grid', 'fixed', 'mosaic' and 'masonry' use the default size with `w = "auto"`. Before, each image was as wide as the gallery
  - Captions in layout 'scroll' stay on their images with `h = "auto"`
  - Captions in layout 'justified' stay on their images with `h = "auto"`, and images are not wider than the gallery
  - Images in layouts 'grid' and 'mosaic' are not wider than the gallery, and layout 'mosaic' has no narrow second column in narrow containers
  - Layouts 'rhombus' and 'hexagon' support all CSS units for size, gap and border radius. Percentages are relative to the width of the gallery
  - Large values of `border_radius` no longer distort the shapes in layouts 'rhombus' and 'hexagon'
  - `border_radius` with several values, such as `"10px 20px"`, works for images with captions below. Layouts 'rhombus' and 'hexagon' use the first value
  - Captions on images no longer extend outside rounded corners, such as with `border_radius = "50%"`
  - Short captions at the top or bottom are no longer cut off in layouts 'rhombus' and 'hexagon', and there is less empty space below the images
  - A long caption in layout 'fixed' no longer moves the other captions in the row off their images
  - Layout 'scroll' can be dragged using the mouse
  - Images in layouts 'scroll', 'rhombus', 'hexagon' and 'carousel' have a visible outline when they are selected using the keyboard
  - No extra space below images on pages without Bootstrap
- Pixcarousel
  - Deprecated `pixcarousel()`, `pixcarouselOutput()` and `renderPixcarousel()`. They still work, but give a warning. Use `pixgallery(layout = "carousel")`, `pixgalleryOutput()` and `renderPixgallery()` instead
  - `pixcarousel()` now returns a widget of class `pixgallery`
  - CSS classes changed from `pixcarousel-*` to `pixgallery-carousel-*`
  - `caption_valign = "below"` hides the caption on the image instead of giving an error
  - Images with a gap no longer overflow on pages without Bootstrap
  - The space between images is `gap`. Before, it was twice as large. Use a value twice as large for the same look
  - Captions can contain elements with the class `dots`
  - The buttons and dots have an outline when they are selected using the keyboard
  - Styles of the buttons and dots no longer change other Glider.js carousels on the page
  - The carousel can be swiped on touch screens and scrolled sideways using a touchpad
  - The last images can be reached when the images are narrower than 150 pixels
  - The dots follow the number of images shown when `slidesToShow = "auto"`, and `slidesToScroll = "auto"` does too when `responsive` is used
  - `dots` and `arrows` cannot be changed using `responsive` either
  - The default `width` and `height` of `pixcarousel()` are "100%", as in `pixgallery()`. Before, carousels in documents had the size of plots
  - The arrow buttons no longer submit a form around the carousel
  - The default height of `pixcarouselOutput()` is "auto", so that the buttons have enough space
  - The same image is shown after the window changes size
  - Dragging using the mouse no longer opens the lightbox
  - Images stay in line if one of them has a long caption
- Captions
  - HTML in captions is documented and works in all layouts that show captions, and in the lightbox. Links in captions can be clicked
  - Captions can be text, `htmltools::HTML()` or `htmltools` tags. Use `htmltools::tagList()` or a list for a caption with several parts
  - Text from users must be escaped, for example using `htmltools::htmlEscape()`
  - Images without a caption no longer have an empty caption box
  - Captions below images use a semi-transparent background that also works on dark pages
- Lightbox
  - Each gallery has its own lightbox. Images of other galleries on the page are no longer included
  - Captions in the lightbox are readable on dark pages
- Pixfigure
  - No extra space below images on pages without Bootstrap
  - Percentages in `h` are relative to the width of the widget. Before, they had no effect
  - A missing `w` uses the default "100%"
  - `pixfigure()` uses the HTML element `figure`. Images and figures no longer have an `id`
- Images and parameters
  - Parameters `link` and `caption_lightbox` can be set for each image, using a list to mix TRUE, FALSE and text. TRUE and FALSE also work in a vector with text, such as `c(TRUE, "https://www.r-project.org")`. Empty text or `NA` in `link` means no link
  - Sizes can be numbers, which are used as pixels. For example, `h = 50` and `h = "50"` are the same as `h = "50px"`, and `gap = "10 20"` is the same as `gap = "10px 20px"`
  - Images have alternative text, taken from the caption
  - Paths, links and captions with quotes or `$` no longer break the gallery
  - Names of vectors given to parameters no longer break the gallery
  - Clearer errors for incorrect parameters. Missing and empty paths now give an error, and so do carousel options that cannot be drawn, such as `slidesToShow = 0` or `Inf`, which stopped the browser. Options in `carousel` that turn something on or off must be TRUE or FALSE, and times must be numbers. All options in `lightbox` and `carousel` must have a name
  - Sizes that browsers would ignore give an error, such as `h = -5`, `h = "10px 20px"` or `w = "50 %"`
- Documents and slides
  - Images are embedded in self-contained documents, that is with `self_contained: true` in R Markdown, `embed-resources: true` in Quarto or `htmlwidgets::saveWidget()`. This includes images from the internet, so documents can get larger and need internet access when they are created. Use the new parameter `embed = FALSE` in `pixgallery()`, `pixfigure()` and `pixcarousel()` to turn it off
  - Quarto websites include local images of galleries and figures without listing them in `resources`
  - Galleries and captions are adjusted to RevealJS slides
  - The keys of RevealJS slides are turned off while the lightbox is open
  - Galleries no longer conflict with the Quarto extension quarto-pixture on the same page
- Shiny
  - The default height of `pixgalleryOutput()` is "auto", as in `pixfigureOutput()`, so that the gallery does not cover the content below it
  - The package shiny is no longer installed with pixture. It is only needed for Shiny apps and `launchApp()`
  - `launchApp()` lists the available apps if the name is incorrect
  - Clearer error if the expression of a render function does not return a widget
  - Removed the demo app pixcarousel. The app pixgallery has the layout carousel, and new controls for `fit` and `position`
- Package
  - The package htmltools is now a dependency. It was already installed with htmlwidgets
  - `citation("pixture")` shows the installed version
  - Added a help page for the package, `?pixture`
  - The package includes the vignettes pixfigure and pixgallery. All other pages are articles on the website
  - Added a guide for AI agents, `skills/pixture/SKILL.md`
  - Added a recipe and a workflow to build a conda package, `r-pixture`
- Website and vignettes
  - The website has new colors and fonts, and a dark mode
  - Added a playground to the website to try out the options of `pixgallery()`
  - Added RevealJS slides and an R Markdown page to the website, which show the layouts and options
  - Added showcase 'hexgallery' to documentation
  - Moved the carousel vignette into the pixgallery vignette
  - Updated vignettes and shiny apps, and added tests of the JavaScript

# pixture 0.2.1

- 09-Nov-2025
- Pixcarousel
  - Added new parameters `fit` and `position`
  - Moved carousel buttons to bottom, dots hidden for narrow screens
  - Corrected caption overlay when using `gap` parameter
- Added 'caption_lightbox' parameter to set custom captions in lightbox
- Improved shuffle option to work with captions, links and lightbox captions
- Weakened hover effect on images
- Added more variability to mosaic layout
- Added showcase 'furniture' to documentation
- Updated vignettes, shiny apps and tests

# pixture 0.2.0

- 04-Nov-2025
- Replaced simplelightbox with glightbox
- Added new function `pixcarousel()` to create image carousels
- Added new layouts 'scroll' and 'hexagon' to pixgallery
- Added new parameter `lightbox` to customize the lightbox
- Improved 'rhombus' layout with size, gap, border radius and captions
- Added shiny app demo for pixcarousel
- Updated vignettes
- Removed deprecated arguments 'type' and 'dim' from `pixgallery()`

# pixture 0.1.0

- 03-Aug-2024
- R dependency changed from 3.6 to 4.0
- Pixgallery
  - Split parameter 'dim' into 'h' and 'w'
  - Added parameters 'caption_valign', 'caption_halign', 'link', 'border_radius'
  - Parameter 'type' changed to 'layout'
  - Added more layouts: fixed, mosaic, masonry, justified, elastic, rhombus
- Pixfigure
  - Added parameter 'link'
- Updated shiny demo apps
- Updated logo
- Updated vignettes to quarto
- Updated tests
- Add showcase: ferns, cities to documentation
- Combined shiny apps into single launcher `launchApp()`. Removed `runPixfigure()` and `runPixgallery()`
- Fixed caption overflow in masonry
- Justified layout without caption is now full width
- Grid layout height can be adjusted

# pixture 0.0.2.3000

- 14-Jan-2023
- Added shuffle option (Thanks to @Enchufa2)

# pixture 0.0.2.2001

- 06-Jul-2022
- Minor updates to function help and vignettes

# pixture 0.0.2.2000

- 17-Jan-2022
- Logo updated
- pixfigure() takes multiple images
- Theme and color updates

# pixture 0.0.2.1000

- 16-Jan-2022
- R dependency changed from 3.5 to 3.6
- Logo updated

# pixture 0.0.2.0000

- 16-Jan-2022
- Renamed pixture() function to pixgallery()
- Defined gallery as separate function and widget
- Gallery using flexbox or grid using img tag
- Added pixfigure() for single images

# pixture 0.0.1.0000

- 07-Jan-2022
- Dropped freewall, lightbox and jquery
- Gallery using flex-grid
- Lightbox using simplelightbox
- Gallery with single image fixed

# pixture 0.0.0.9000

* 25-Oct-2021
* the first version of the package
