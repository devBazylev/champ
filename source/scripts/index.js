import { mob } from './modules/utils';
import { initHeader } from './modules/header';
import { transferItems } from './modules/portfolio';
import { handleScroll } from './modules/animation';
import { initSliders } from './modules/sliders';

transferItems();

window.addEventListener('DOMContentLoaded', () => {
  initHeader();
  handleScroll();
  initSliders();

  window.addEventListener('scroll', handleScroll, { passive: true });
  mob.addEventListener('change', () => {
    transferItems();
  });
});
