import { images } from '../admin-panel.js';

const initImages = () => {
  // Обработка <img> элементов
  document.querySelectorAll('img[data-image]').forEach((img) => {
    const path = images[img.getAttribute('data-image')];
    if (path) {
      img.src = typeof path === 'object' ? path['1x'] || Object.values(path)[0] : path;
    }
  });

  // Обработка background-image
  document.querySelectorAll('[data-bg-image]').forEach((el) => {
    const path = images[el.getAttribute('data-bg-image')];
    if (path) {
      const url = typeof path === 'object' ? path['1x'] || Object.values(path)[0] : path;
      el.style.backgroundImage = `url("${url}")`;
    }
  });

  // Обработка mask-image (для иконок)
  document.querySelectorAll('[data-mask-image]').forEach((el) => {
    const path = images[el.getAttribute('data-mask-image')];
    if (path) {
      const url = typeof path === 'object' ? path['1x'] || Object.values(path)[0] : path;
      el.style.maskImage = `url("${url}")`;
      el.style.webkitMaskImage = `url("${url}")`;
    }
  });
};

export { initImages };

