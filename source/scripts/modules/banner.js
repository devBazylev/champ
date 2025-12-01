const banner = document.querySelector('.banner');
const bannerWrap = banner.querySelector('[data-banner-wrap]');
const bannerLink = banner.querySelector('[data-banner-link]');
const bannerImages = banner.querySelectorAll('[data-banner-image]');

const DELAY = 200;

const animateWrap = () => {
  if (bannerWrap) {
    setTimeout(() => {
      bannerWrap.classList.remove('banner__wrap--animate');
    }, DELAY);
  }
};

const animateLink = () => {
  if (bannerLink) {
    setTimeout(() => {
      bannerLink.classList.remove('banner__link--animate');
    }, DELAY * 2);
  }
};

const animateImages = () => {
  if (bannerImages) {
    bannerImages.forEach((item, i) => {
      setTimeout(() => {
        item.classList.remove('banner__pic--animate');
      }, i * DELAY + DELAY);
    });
  }
};

const handleScroll = () => {
  const bannerRect = banner.getBoundingClientRect();
  const windowHeight = window.innerHeight || document.documentElement.clientHeight;
  const halfScreen = windowHeight / 2;

  if (bannerRect.top <= halfScreen) {
    animateWrap();
    animateLink();
    animateImages();
    window.removeEventListener('scroll', handleScroll);
  }
};

export { handleScroll };
