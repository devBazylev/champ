const banner = document.querySelector('.banner');
const bannerWrap = banner.querySelector('[data-banner-wrap]');
const bannerGist = banner.querySelector('[data-banner-gist]');
const bannerLink = banner.querySelector('[data-banner-link]');
const bannerImages = banner.querySelectorAll('[data-banner-image]');
const footerTitle = document.querySelector('.footer__title');
const footerWords = footerTitle.querySelectorAll('.footer__word');

const BANNER_DELAY = 200;
const FOOTER_DELAY = 200;

const showWrap = () => {
  if (bannerWrap) {
    setTimeout(() => {
      bannerWrap.classList.remove('banner__wrap--animate');
    }, BANNER_DELAY);
  }
};
const showGist = () => {
  if (bannerGist) {
    setTimeout(() => {
      bannerGist.classList.remove('banner__gist--animate');
    }, BANNER_DELAY * 2);
  }
};

const showLink = () => {
  if (bannerLink) {
    setTimeout(() => {
      bannerLink.classList.remove('banner__link--animate');
    }, BANNER_DELAY * 3);
  }
};

const showImages = () => {
  if (bannerImages) {
    bannerImages.forEach((item, i) => {
      setTimeout(() => {
        item.classList.remove('banner__pic--animate');
      }, i * BANNER_DELAY + BANNER_DELAY);
    });
  }
};

const showFooter = () => {
  if (footerWords) {
    footerWords.forEach((word, i) => {
      setTimeout(() => {
        word.classList.remove('footer__word--animate');
      }, i * FOOTER_DELAY + FOOTER_DELAY);
    });
  }
};

const hideFooter = () => {
  if (footerWords) {
    footerWords.forEach((word, i) => {
      setTimeout(() => {
        word.classList.add('footer__word--animate');
      }, i * FOOTER_DELAY + FOOTER_DELAY);
    });
  }
};

let firstShow = false;
let ticking = false;

const handleScroll = () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const bannerRect = banner.getBoundingClientRect();
      const footerRect = footerTitle.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const screen50 = windowHeight * 0.5;
      const screen95 = windowHeight * 0.95;

      if (footerRect.top <= screen95) {
        showFooter();
      } else {
        hideFooter();
      }

      if (bannerRect.top <= screen50) {
        if (!firstShow) {
          showWrap();
          showGist();
          showLink();
          showImages();
          firstShow = true;
        }
      }

      ticking = false;
    });

    ticking = true;
  }
};

export { handleScroll };
