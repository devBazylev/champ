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
        galleryItems.forEach((item) => {
          if (item.getAttribute('data-slider') === dataID) {
            list.appendChild(item);
          }
        });
      });
    }
  } else {
    galleryItems.forEach((item) => {
      galleryMegalist.appendChild(item);
    });
  }

  if (!firstLoad) {
    firstLoad = true;
  }
};

export { transferItems };
