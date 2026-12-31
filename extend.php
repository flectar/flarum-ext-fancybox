<?php

/*
 * This file is part of flectar/flarum-fancybox.
 *
 * Copyright (c) 2025 Flectar.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace Flectar\Fancybox;

use Flarum\Extend;

return [
    (new Extend\Frontend('forum'))
        ->js(__DIR__.'/js/dist/forum.js')
        ->jsDirectory(__DIR__.'/js/dist/forum')
        ->css(__DIR__.'/less/forum.less'),

    (new Extend\Frontend('admin'))
        ->js(__DIR__.'/js/dist/admin.js'),

    new Extend\Locales(__DIR__.'/locale'),

    (new Extend\Settings())
        ->default('flectar-fancybox.carousels', true)
        ->default('flectar-fancybox.counter', true)
        ->default('flectar-fancybox.thumbnails', false)
        ->default('flectar-fancybox.lightbox_thumbnails', true)
        ->default('flectar-fancybox.download', false)
        ->default('flectar-fancybox.skip_gifs', false)
        ->serializeToForum('flectar-fancybox.carousels', 'flectar-fancybox.carousels', 'boolval')
        ->serializeToForum('flectar-fancybox.counter', 'flectar-fancybox.counter', 'boolval')
        ->serializeToForum('flectar-fancybox.thumbnails', 'flectar-fancybox.thumbnails', 'boolval')
        ->serializeToForum('flectar-fancybox.lightbox_thumbnails', 'flectar-fancybox.lightbox_thumbnails', 'boolval')
        ->serializeToForum('flectar-fancybox.download', 'flectar-fancybox.download', 'boolval')
        ->serializeToForum('flectar-fancybox.skip_gifs', 'flectar-fancybox.skip_gifs', 'boolval'),
];
