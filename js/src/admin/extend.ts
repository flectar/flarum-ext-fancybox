import app from 'flarum/admin/app';
import Extend from 'flarum/common/extenders';

export default [
  new Extend.Admin().setting(() => ({
    setting: 'flectar-fancybox.thumbnails',
    type: 'boolean',
    label: app.translator.trans('flectar-fancybox.admin.settings.thumbnails_label', {}, true),
    help: app.translator.trans('flectar-fancybox.admin.settings.thumbnails_help', {}, true),
  })),
];
