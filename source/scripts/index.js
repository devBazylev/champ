import { mob } from './modules/utils';
import { initHeader } from './modules/header';
import { transferItems } from './modules/gallery';

transferItems();

window.addEventListener('DOMContentLoaded', () => {
  initHeader();

  mob.addEventListener('change', () => {
    transferItems();
  });
});
