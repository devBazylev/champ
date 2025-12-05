import { Slider } from './slider';

const initSliders = () => {
  new Slider('.portfolio__slider--company', {
    screenWidth: { max: 767 },
  });

  new Slider('.portfolio__slider--developers', {
    screenWidth: { max: 767 },
  });

  new Slider('.portfolio__slider--b2c', {
    screenWidth: { max: 767 },
  });

  new Slider('.projects__slider', {
    btnPrev: '.projects__btn--prev',
    btnNext: '.projects__btn--next',
  });

  new Slider('.banner__slider', {
    pagination: '.banner__pag',
    screenWidth: { min: 768 },
  });

  new Slider('.awards__slider', {
    screenWidth: { max: 767 },
  });
};

export { initSliders };
