import { initHeader } from './modules/header';
import { initImages } from './modules/images';

window.addEventListener('DOMContentLoaded', () => {
  initImages();
  initHeader();
});
