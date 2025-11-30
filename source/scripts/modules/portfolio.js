import { mob } from './utils';

const portfolio = document.querySelector('.portfolio');
const portfolioMegalist = portfolio.querySelector('.portfolio__megalist');
const portfolioItems = portfolio.querySelectorAll('.portfolio__item');
const portfolioLists = portfolio.querySelectorAll('.portfolio__list');

let firstLoad = false;

const transferItems = () => {
  if (!portfolio) {
    return;
  }

  if (mob.matches) {
    if (firstLoad) {
      portfolioLists.forEach((list) => {
        const dataId = list.getAttribute('data-slider');
        const fragment = document.createDocumentFragment();
        portfolioItems.forEach((item) => {
          if (item.getAttribute('data-slider') === dataId) {
            fragment.appendChild(item);
          }
        });
        list.appendChild(fragment);
      });
    }
  } else {
    const fragment = document.createDocumentFragment();
    portfolioItems.forEach((item) => {
      fragment.appendChild(item);
    });
    portfolioMegalist.appendChild(fragment);
  }

  if (!firstLoad) {
    firstLoad = true;
  }
};

export { transferItems };
