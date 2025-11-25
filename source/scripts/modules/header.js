import { desk } from './utils';

const initHeader = () => {
  const header = document.querySelector('.header');
  const headerBtn = header.querySelector('.header__btn');
  const headerNav = header.querySelector('.header__nav');
  const headerLinks = headerNav.querySelectorAll('.header__link');

  const onBtn = () => {
    headerNav.classList.toggle('header__nav--active');
  };

  const animateLinks = () => {
    headerLinks.forEach((link, i) => {
      link.classList.add('header__link--animate');
      setTimeout(() => {
        link.classList.remove('header__link--animate');
      }, (headerLinks.length - i) * 100 + 100);
    });
  };

  if (desk.matches) {
    animateLinks();
    desk.addEventListener('change', () => {
      headerBtn.addEventListener('click', onBtn);
    }, { once: true });
  } else {
    headerBtn.addEventListener('click', onBtn);
  }
};

export { initHeader };
