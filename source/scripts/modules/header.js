import { desk } from './utils';

const initHeader = () => {
  const savedTheme = localStorage.getItem('theme');
  const pageBody = document.querySelector('.page__body');
  const header = pageBody.querySelector('.header');
  const headerBtn = header.querySelector('.header__btn');
  const headerTheme = header.querySelector('.header__theme');
  const headerWrap = header.querySelector('.header__wrap');
  const headerLinks = headerWrap.querySelectorAll('.header__link');

  if (savedTheme === 'dark') {
    pageBody.classList.add('page__body--dark');
  }

  const onTheme = () => {
    const isDark = pageBody.classList.toggle('page__body--dark');

    if (isDark) {
      localStorage.setItem('theme', 'dark');
    } else {
      localStorage.setItem('theme', 'light');
    }
  };

  const onBtn = () => {
    headerWrap.classList.toggle('header__wrap--active');
    pageBody.classList.toggle('page__body--no-scroll');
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

  headerTheme.addEventListener('click', onTheme);
};

export { initHeader };
