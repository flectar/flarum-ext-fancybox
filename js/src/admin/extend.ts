import app from 'flarum/admin/app';
import Extend from 'flarum/common/extenders';

const toggle = (name: string) => () => ({
  setting: `flectar-fancybox.${name}`,
  type: 'boolean' as const,
  label: app.translator.trans(`flectar-fancybox.admin.settings.${name}_label`, {}, true),
  help: app.translator.trans(`flectar-fancybox.admin.settings.${name}_help`, {}, true),
});

export default [
  new Extend.Admin()
    .setting(toggle('carousels'))
    .setting(toggle('counter'))
    .setting(toggle('thumbnails'))
    .setting(toggle('lightbox_thumbnails'))
    .setting(toggle('download'))
    .setting(toggle('skip_gifs')),
];
