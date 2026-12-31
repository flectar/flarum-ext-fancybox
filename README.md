# Fancybox for Flarum

[![Latest Stable Version](https://poser.pugx.org/flectar/flarum-fancybox/v)](https://packagist.org/packages/flectar/flarum-fancybox) [![Total Downloads](https://poser.pugx.org/flectar/flarum-fancybox/downloads)](https://packagist.org/packages/flectar/flarum-fancybox) [![License](https://poser.pugx.org/flectar/flarum-fancybox/license)](https://packagist.org/packages/flectar/flarum-fancybox)

![A carousel in a post, with arrows, a counter and thumbnails, opening in the lightbox](https://raw.githubusercontent.com/flectar/flarum-ext-fancybox/2.x/.github/images/demo.webp)

Opens images in posts in a touch-friendly, zoomable [Fancybox](https://fancyapps.com/fancybox/) lightbox, and shows consecutive images as a swipeable carousel.

## Features

- Every image in a post opens in the lightbox, and you can page through all of the post's images from there.
- Two or more images on consecutive lines become a carousel with arrows and an image counter, including inside quotes, lists and tables.
- Carousels can show a row of thumbnails below the image.
- The lightbox has thumbnails, zoom, actual size, rotate, flip, a slideshow and an optional download button.
- [fof/upload](https://github.com/FriendsOfFlarum/upload) image previews keep their thumbnail in the post and open the original file in the lightbox. Images on a user's uploads page open in it too.
- Carousels and the lightbox follow the page's direction on right-to-left forums.
- Fancyapps UI is only downloaded when it's needed: when a carousel appears or an image is clicked.
- Nothing changes on the server: posts are prepared in the browser, so existing posts work without re-rendering.

![The lightbox, with its toolbar and thumbnails](https://raw.githubusercontent.com/flectar/flarum-ext-fancybox/2.x/.github/images/lightbox.webp)

## Compatibility

| Extension version | Flarum | PHP | Branch |
| --- | --- | --- | --- |
| 3.x | 2.x | 8.3+ | `2.x` |
| 2.x | 1.8.x | Flarum 1.8 requirements | `1.x` |

## Installation

Run in your Flarum root directory:

```sh
composer require flectar/flarum-fancybox:"^3.0"
php flarum cache:clear
```

Then enable **Fancybox** in the admin dashboard. It works without any setup.

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| Show consecutive images as a carousel | On | When off, images in posts stay one below the other. They still open in the lightbox. |
| Show an image counter on carousels | On | Shows e.g. "1 / 5" in the corner. |
| Show thumbnails below carousels | Off | Adds a row of previews to click or swipe through. |
| Show thumbnails in the lightbox | On | Adds a row of previews at the bottom of the lightbox. |
| Show a download button in the lightbox | Off | Images hosted on other sites open in a new tab instead. |
| Leave GIFs out | Off | GIFs in posts play where they are, outside the lightbox and carousels. |

![The extension's settings page](https://raw.githubusercontent.com/flectar/flarum-ext-fancybox/2.x/.github/images/settings.webp)

## Usage

Click or tap an image in a post to open it. Ctrl/Cmd-click opens the image in a new tab instead.

To make a carousel, put two or more images on consecutive lines, each on its own line:

```md
![](https://example.com/one.jpg)
![](https://example.com/two.jpg)
```

To keep images separate, leave a blank line between them. To show them side by side, put them on the same line, like a row of badges:

```md
![](https://img.shields.io/badge/build-passing-brightgreen) ![](https://img.shields.io/badge/license-MIT-blue)
```

Some images are left alone on purpose:

- Images inside a link keep the author's link.
- Emoji stay inline with the text, including [Flamoji](https://github.com/PrimateCoder/flarum-flamoji) custom emoji.
- Images inside an inline spoiler only reveal the spoiler.

Themes and other extensions can keep an image out of the lightbox by giving it, or an element around it, a `data-fancybox-ignore` attribute.

## Updating

```sh
composer update flectar/flarum-fancybox
php flarum cache:clear
```

## Troubleshooting

If images don't open after installing or updating, clear the cache with `php flarum cache:clear` and reload the page.

If carousels don't appear and you use [CLS Fix](https://github.com/ekumanov/flarum-ext-cls-fix), update it to 1.1.0 or later and turn on its **Unwrapped images** setting. By default it wraps each image in a placeholder, which keeps them from being grouped.

Linked images that were posted while 3.0.0-beta.1 was installed show the raw `[img]` code inside the link. Edit and save the post to fix it.

## Development

Use PHP 8.3+ with Composer, and Node.js with npm. Install Composer dependencies first; TypeScript uses Flarum's type declarations from `vendor/`.

```sh
composer install
composer analyse:phpstan
cd js
npm ci
npm run format-check
npm run check-typings
npm test
npm run build
```

`npm run build` also copies Fancyapps UI's CSS into `less/`. The bundles in `js/dist` are distributed with the extension; CI checks formatting, types, tests and PHPStan, and pushes to `2.x` refresh the committed bundles and CSS.

## License

This extension's own code is released under the [MIT License](LICENSE).

It bundles [Fancyapps UI](https://github.com/fancyapps/ui) v6 (in `js/dist/` and `less/`), which is **not** MIT licensed. Fancyapps UI is distributed under the [Fancyapps UI license](https://fancyapps.com/license), which requires a paid license for production use. Check its terms, and buy a license from [fancyapps.com/pricing](https://fancyapps.com/pricing) where they apply to your forum, before you install this extension.

## Links

- [Discuss](https://discuss.flarum.org/d/29102)
- [Source and issues](https://github.com/flectar/flarum-ext-fancybox)
- [Packagist](https://packagist.org/packages/flectar/flarum-fancybox)
- [Fancybox documentation](https://fancyapps.com/fancybox/)
- [Flectar](https://flectar.com/)
