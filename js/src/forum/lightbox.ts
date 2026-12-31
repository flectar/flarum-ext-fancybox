import type { FancyboxOptions } from '@fancyapps/ui/dist/fancybox/fancybox';
import type { CarouselInstance, CarouselOptions } from '@fancyapps/ui/dist/carousel/carousel';
import type { ThumbsOptions } from '@fancyapps/ui/dist/carousel/carousel.thumbs';
import setting from './setting';

type Fancyapps = typeof import('./fancyapps');

let library: Promise<Fancyapps> | null = null;

function load(): Promise<Fancyapps> {
  // Forget a failed load (e.g. a network blip) so the next click can try again.
  return (library ??= import('./fancyapps').catch((error) => {
    library = null;
    throw error;
  }));
}

/** Fancyapps doesn't read the page's direction itself. */
function isRtl(): boolean {
  return document.documentElement.dir === 'rtl';
}

/** The file name in a URL. Fancyapps would otherwise name a download after the whole URL. */
function fileName(url = ''): string | undefined {
  return url.split(/[?#]/)[0].split('/').pop() || undefined;
}

function lightboxOptions(startIndex: number): Partial<FancyboxOptions> {
  return {
    startIndex,
    Hash: false,
    dragToClose: true,
    on: {
      initSlides: (_fancybox, slides) => slides.forEach((slide) => (slide.downloadFilename ??= fileName(slide.src))),
    },
    Carousel: {
      infinite: false,
      rtl: isRtl(),
      ...(!setting('lightbox_thumbnails') && { Thumbs: false }),
      Toolbar: {
        display: {
          left: ['counter'],
          middle: ['zoomIn', 'zoomOut', 'toggle1to1', 'rotateCCW', 'rotateCW', 'flipX', 'flipY'],
          right: [...(setting('download') ? ['download'] : []), 'autoplay', 'close'],
        },
      },
    },
  };
}

/** Load the library and open the lightbox, or just the image at `url` if the library can't be loaded. */
export function openLightbox(open: (fancybox: Fancyapps['Fancybox'], options: Partial<FancyboxOptions>) => void, startIndex: number, url: string) {
  load().then(
    ({ Fancybox }) => open(Fancybox, lightboxOptions(startIndex)),
    () => window.open(url, '_blank', 'noopener')
  );
}

/** Whether a click is an ordinary one, not one for the browser to handle, e.g. by opening a new tab. */
export function isPlainClick(e: MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/**
 * Open the lightbox when a trigger is clicked, paging through every trigger in
 * the same group (the same post). One delegated listener covers every post,
 * so nothing has to be bound or unbound as posts come and go.
 */
export function listenForClicks() {
  document.addEventListener('click', (e: MouseEvent) => {
    // A drag in a carousel cancels its own click.
    if (e.defaultPrevented || !isPlainClick(e)) return;

    // Only post content: a theme or another extension may use `data-fancybox` for its own lightbox.
    const trigger = (e.target as Element | null)?.closest<HTMLAnchorElement>('.Post-body a[data-fancybox]');
    if (!trigger) return;

    e.preventDefault();

    const group = Array.from(document.querySelectorAll<HTMLElement>(`.Post-body a[data-fancybox="${CSS.escape(trigger.dataset.fancybox!)}"]`));

    openLightbox((fancybox, options) => fancybox.fromNodes(group, options), group.indexOf(trigger), trigger.href);
  });
}

/** Make a URL safe for the thumbnail template: it goes in an HTML attribute, and from there in a quoted CSS `url()`. */
function templateUrl(url: string): string {
  return url.replace(/['"<>\\]/g, (char) => `%${char.charCodeAt(0).toString(16)}`).replace(/&/g, '&amp;');
}

function thumbnailOptions(gallery: HTMLElement): Partial<ThumbsOptions> {
  return {
    type: 'classic',
    // It would otherwise go after the gallery, but Mithril counts the nodes at the top level of a post.
    parentEl: gallery,
    // A background rather than an <img>, which would end up in quotes of the post, next to the image itself.
    thumbTpl: `<button type="button" aria-label="{{page}} / ${gallery.dataset.pages}" data-lazy-bg="{{src}}"></button>`,
  };
}

const carousels = new Map<HTMLElement, CarouselInstance>();

/** Start any carousels that have appeared on the page, and stop any that have gone. */
export function refreshCarousels() {
  carousels.forEach((carousel, el) => {
    if (!el.isConnected) {
      carousel.destroy();
      carousels.delete(el);
    }
  });

  const pending = Array.from(document.querySelectorAll<HTMLElement>('.fancybox-gallery')).filter((el) => !carousels.has(el));
  if (!pending.length) return;

  const thumbnails = setting('thumbnails');

  if (setting('counter')) pending.forEach((el) => el.classList.add('fancybox-gallery--counter'));

  // Before the library has loaded, so that the space for them is there from the start.
  if (thumbnails) pending.forEach((el) => el.classList.add('fancybox-gallery--thumbnails'));

  load().then(({ Carousel, Arrows, Thumbs }) => {
    pending.forEach((el) => {
      // The chunk may arrive after the post has gone, or after another call started this one.
      if (!el.isConnected || carousels.has(el)) return;

      const options: Partial<CarouselOptions> = {
        infinite: false,
        rtl: isRtl(),
        // The counter shows this attribute.
        on: { change: (_carousel, page) => (el.dataset.page = String(page + 1)) },
      };

      if (thumbnails) {
        options.Thumbs = thumbnailOptions(el);

        el.querySelectorAll<HTMLElement>('.f-carousel__slide').forEach((slide) => {
          slide.dataset.thumbSrc = templateUrl(slide.querySelector('img')!.src);
        });
      }

      carousels.set(el, Carousel(el, options, thumbnails ? { Arrows, Thumbs } : { Arrows }).init());
      el.classList.add('is-ready');
    });
  });
}
