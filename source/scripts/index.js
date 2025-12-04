import { mob } from './modules/utils';
import { initHeader } from './modules/header';
import { transferItems } from './modules/portfolio';
import { handleScroll } from './modules/animation';

transferItems();

window.addEventListener('DOMContentLoaded', () => {
  initHeader();
  handleScroll();

  window.addEventListener('scroll', handleScroll, { passive: true });
  mob.addEventListener('change', () => {
    transferItems();
  });
});
