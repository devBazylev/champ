import { mob } from './utils';

const gallery = document.querySelector('.gallery');
const galleryMegalist = gallery.querySelector('.gallery__megalist');
const galleryItems = gallery.querySelectorAll('.gallery__item');
const galleryLists = gallery.querySelectorAll('.gallery__list');

let firstLoad = false;

const transferItems = () => {
  if (!gallery) {
    return;
  }

  if (mob.matches) {
    if (firstLoad) {
      galleryLists.forEach((list) => {
        const dataID = list.getAttribute('data-slider');
        const fragment = document.createDocumentFragment();
        galleryItems.forEach((item) => {
          if (item.getAttribute('data-slider') === dataID) {
            fragment.appendChild(item);
          }
        });
        list.appendChild(fragment);
      });
    }
  } else {
    const fragment = document.createDocumentFragment();
    galleryItems.forEach((item) => {
      fragment.appendChild(item);
    });
    galleryMegalist.appendChild(fragment);
  }

  if (!firstLoad) {
    firstLoad = true;
  }
};

export { transferItems };
