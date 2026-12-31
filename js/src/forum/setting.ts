import app from 'flarum/forum/app';

type Setting = 'carousels' | 'counter' | 'thumbnails' | 'lightbox_thumbnails' | 'download' | 'skip_gifs';

/** Whether a switch on the extension's settings page is on. */
export default function setting(name: Setting): boolean {
  return !!app.forum.attribute(`flectar-fancybox.${name}`);
}
