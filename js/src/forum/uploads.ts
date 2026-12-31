import { override } from 'flarum/common/extend';
import type Component from 'flarum/common/Component';
import { isPlainClick, openLightbox } from './lightbox';

/** The parts of fof/upload's file list used here. */
interface UserFileList extends Component<{ downloadOnClick?: boolean }> {
  onFileClick(file: { url(): string }): void;
}

/**
 * Open images in the lightbox on fof/upload's page of a user's uploads, which
 * otherwise opens the file itself. You can page through every image listed.
 */
export default function extendUploadsPage() {
  // A path rather than an import, so nothing happens unless fof/upload is enabled.
  override<UserFileList, 'onFileClick'>('ext:fof/upload/common/components/UserFileList', 'onFileClick', function (original, file) {
    // The composer's file manager shows the same list, but there a click selects the file.
    if (!this.attrs.downloadOnClick) return original(file);

    // fof/upload doesn't pass the event on.
    const event = window.event;
    if (event instanceof MouseEvent && !isPlainClick(event)) return original(file);

    const images = Array.from(this.element.querySelectorAll<HTMLImageElement>('img.fof-file-image-preview'));
    const index = images.findIndex((img) => img.getAttribute('src') === file.url());

    // Not an image.
    if (index === -1) return original(file);

    const slides = images.map((img) => ({ src: img.src, type: 'image', alt: img.alt, thumbSrc: img.src, thumbEl: img, triggerEl: img }));

    openLightbox((fancybox, options) => fancybox.show(slides, options), index, file.url());
  });
}
