import { jest } from '@jest/globals';

interface Slide {
  src: string;
  downloadFilename?: string;
}

interface Options {
  startIndex: number;
  on: { initSlides(fancybox: unknown, slides: Slide[]): void };
  Carousel: { Thumbs?: false; Toolbar: { display: { right: string[] } } };
}

const show = jest.fn<(slides: Slide[], options: Options) => void>();

// The library itself needs a real browser.
jest.unstable_mockModule('../../../src/forum/fancyapps', () => ({ Fancybox: { show } }));

const { default: extendUploadsPage } = await import('../../../src/forum/uploads');
const { default: app } = await import('flarum/forum/app');

let settings: Record<string, boolean>;

app.forum = { attribute: (name: string) => settings[name] } as typeof app.forum;

const IMAGES = ['http://a/1.png', 'http://a/2.png', 'http://a/3.png'];
const PDF = 'http://a/doc.pdf';

const original = jest.fn<(url: string) => void>();

/** Show a stand-in for fof/upload's list, which like the real one calls `onFileClick` with the file but not the event. */
function mountList(attrs: { downloadOnClick?: boolean }) {
  class AbstractFileList {
    attrs = attrs;
    element = document.createElement('div');

    onFileClick(file: { url(): string }) {
      original(file.url());
    }
  }

  class UserFileList extends AbstractFileList {}

  extendUploadsPage();
  flarum.reg.add('fof-upload', 'common/components/UserFileList', UserFileList);

  const list = new UserFileList();

  [IMAGES[0], PDF, IMAGES[1], IMAGES[2]].forEach((url) => {
    const button = document.createElement('button');
    button.dataset.url = url;
    button.innerHTML = url === PDF ? '<i class="fas fa-file-pdf"></i>' : `<img class="fof-file-image-preview" src="${url}" alt="">`;
    button.addEventListener('click', () => list.onFileClick({ url: () => url }));
    list.element.append(button);
  });

  document.body.replaceChildren(list.element);
}

async function click(url: string, init: MouseEventInit = {}) {
  document.querySelector(`[data-url="${url}"]`)!.dispatchEvent(new MouseEvent('click', { bubbles: true, ...init }));

  // Let the lazily loaded library arrive.
  await new Promise((resolve) => setTimeout(resolve));
}

beforeEach(() => {
  show.mockClear();
  original.mockClear();
  settings = { 'flectar-fancybox.lightbox_thumbnails': true };
});

describe("fof/upload's uploads page", () => {
  it('opens the clicked image in the lightbox, along with the other images listed', async () => {
    mountList({ downloadOnClick: true });
    await click(IMAGES[1]);

    expect(original).not.toHaveBeenCalled();
    expect(show).toHaveBeenCalledTimes(1);

    const [slides, options] = show.mock.calls[0];
    expect(slides.map((slide) => slide.src)).toEqual(IMAGES);
    expect(options.startIndex).toBe(1);
  });

  it('has thumbnails but no download button by default', async () => {
    mountList({ downloadOnClick: true });
    await click(IMAGES[0]);

    const { Carousel } = show.mock.calls[0][1];
    expect(Carousel.Thumbs).toBeUndefined();
    expect(Carousel.Toolbar.display.right).toEqual(['autoplay', 'close']);
  });

  it('can turn the thumbnails off and the download button on', async () => {
    settings = { 'flectar-fancybox.lightbox_thumbnails': false, 'flectar-fancybox.download': true };
    mountList({ downloadOnClick: true });
    await click(IMAGES[0]);

    const { Carousel } = show.mock.calls[0][1];
    expect(Carousel.Thumbs).toBe(false);
    expect(Carousel.Toolbar.display.right).toEqual(['download', 'autoplay', 'close']);
  });

  it('names downloads after the file rather than its whole URL', async () => {
    mountList({ downloadOnClick: true });
    await click(IMAGES[0]);

    const slides: Slide[] = [{ src: 'http://a/b/photo.png?v=1' }, { src: 'http://a/' }];
    show.mock.calls[0][1].on.initSlides(null, slides);
    expect(slides.map((slide) => slide.downloadFilename)).toEqual(['photo.png', undefined]);
  });

  it('leaves files that are not images to fof/upload', async () => {
    mountList({ downloadOnClick: true });
    await click(PDF);

    expect(original).toHaveBeenCalledWith(PDF);
    expect(show).not.toHaveBeenCalled();
  });

  it.each(['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])('leaves a click with %s to fof/upload', async (key) => {
    mountList({ downloadOnClick: true });
    await click(IMAGES[0], { [key]: true });

    expect(original).toHaveBeenCalledWith(IMAGES[0]);
    expect(show).not.toHaveBeenCalled();
  });

  it("still selects the file in the composer's file manager", async () => {
    mountList({});
    await click(IMAGES[0]);

    expect(original).toHaveBeenCalledWith(IMAGES[0]);
    expect(show).not.toHaveBeenCalled();
  });
});
