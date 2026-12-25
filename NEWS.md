# pixture 0.3.0

- 25-Dec-2026
- Pixgallery
  - Added new layout 'carousel' with the new parameter `carousel`
  - Added new parameters `fit` and `position`, which set how images fill their frame in all layouts except 'masonry'. They come before `lightbox`, so calls that pass `lightbox` or later parameters by position must be changed
  - Captions in layout 'scroll' with `caption_valign = "bottom"` are now at the bottom of the image
  - Layout 'grid' uses `h` as the minimum height of one row when captions are shown on the images. Before, the rows were as high as the images
  - Layout 'mosaic' uses `h` as the height of one row when captions are shown on or below the images. Rows get higher to fit long captions
  - Galleries and captions are adjusted to RevealJS slides
  - Layouts 'rhombus', 'hexagon' and 'carousel' adapt when the size of their container changes and work in hidden tabs
  - Layouts 'rhombus' and 'hexagon' support all CSS units for size, gap and border radius
  - Images without a caption no longer have an empty caption box
  - Captions below images use a semi-transparent background that also works on dark pages
- Deprecated `pixcarousel()`, `pixcarouselOutput()` and `renderPixcarousel()`. They still work, but give a warning. Use `pixgallery(layout = "carousel")`, `pixgalleryOutput()` and `renderPixgallery()` instead
  - `pixcarousel()` now returns a widget of class `pixgallery`
  - CSS classes changed from `pixcarousel-*` to `pixgallery-carousel-*`
  - `caption_valign = "below"` hides the caption on the image instead of giving an error
  - Images with a gap no longer overflow on pages without Bootstrap
- Captions
  - HTML in captions is documented and works in all layouts that show captions, and in the lightbox. Links in captions can be clicked
  - Captions can be text, `htmltools::HTML()` or `htmltools` tags
  - Text from users must be escaped, for example using `htmltools::htmlEscape()`
- Parameters `link` and `caption_lightbox` can be set for each image, using a list to mix TRUE, FALSE and text
- Each gallery has its own lightbox. Images of other galleries on the page are no longer included
- Images have alternative text, taken from the caption
- Paths, links and captions with quotes or `$` no longer break the gallery
- Names of vectors given to parameters no longer break the gallery
- Clearer errors for incorrect parameters. Missing paths now give an error, and so does `slidesToShow = 0`, which stopped the browser
- Sizes can be numbers, which are used as pixels. For example, `h = 50` is the same as `h = "50px"`
- Galleries no longer conflict with the Quarto extension quarto-pixture on the same page
- `pixfigure()` uses the HTML element `figure`. Images and figures no longer have an `id`
- The package shiny is no longer installed with pixture. It is only needed for Shiny apps and `launchApp()`
- `launchApp()` lists the available apps if the name is incorrect
- Removed the demo app pixcarousel. The app pixgallery has the layout carousel, and new controls for `fit` and `position`
- The package includes the vignettes pixfigure and pixgallery. All other pages are articles on the website
- Moved the carousel vignette into the pixgallery vignette
- Captions in the lightbox are readable on dark pages
- The keys of RevealJS slides are turned off while the lightbox is open
- Added a help page for the package, `?pixture`
- `citation("pixture")` shows the installed version
- Added a guide for AI agents, `skills/pixture/SKILL.md`
- Added a recipe and a workflow to build a conda package, `r-pixture`
- The website has new colors and fonts, and a dark mode
- Added a playground to the website to try out the options of `pixgallery()`
- Added RevealJS slides to the website, which show the layouts and options
- Added showcase 'hexgallery' to documentation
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
