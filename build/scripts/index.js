// source/scripts/modules/utils.js
var mob = window.matchMedia("(max-width: 767px)");
var desk = window.matchMedia("(min-width: 1024px)");

// source/scripts/modules/header.js
var initHeader = () => {
  const savedTheme = localStorage.getItem("theme");
  const pageBody = document.querySelector(".page__body");
  const header = pageBody.querySelector(".header");
  const headerBtn = header.querySelector(".header__btn");
  const headerTheme = header.querySelector(".header__theme");
  const headerWrap = header.querySelector(".header__wrap");
  const headerLinks = headerWrap.querySelectorAll(".header__link");
  if (savedTheme === "dark") {
    pageBody.classList.add("page__body--dark");
  }
  const onTheme = () => {
    const isDark = pageBody.classList.toggle("page__body--dark");
    if (isDark) {
      localStorage.setItem("theme", "dark");
    } else {
      localStorage.setItem("theme", "light");
    }
  };
  const onBtn = () => {
    headerWrap.classList.toggle("header__wrap--active");
    pageBody.classList.toggle("page__body--no-scroll");
  };
  const animateLinks = () => {
    headerLinks.forEach((link, i) => {
      link.classList.add("header__link--animate");
      setTimeout(() => {
        link.classList.remove("header__link--animate");
      }, (headerLinks.length - i) * 100 + 100);
    });
  };
  if (desk.matches) {
    animateLinks();
    desk.addEventListener("change", () => {
      headerBtn.addEventListener("click", onBtn);
    }, { once: true });
  } else {
    headerBtn.addEventListener("click", onBtn);
  }
  headerTheme.addEventListener("click", onTheme);
};

// source/scripts/modules/portfolio.js
var portfolio = document.querySelector(".portfolio");
var portfolioMegalist = portfolio.querySelector(".portfolio__megalist");
var portfolioItems = portfolio.querySelectorAll(".portfolio__item");
var portfolioLists = portfolio.querySelectorAll(".portfolio__list");
var firstLoad = false;
var transferItems = () => {
  if (!portfolio) {
    return;
  }
  if (mob.matches) {
    if (firstLoad) {
      portfolioLists.forEach((list) => {
        const dataId = list.getAttribute("data-slider");
        const fragment = document.createDocumentFragment();
        portfolioItems.forEach((item) => {
          if (item.getAttribute("data-slider") === dataId) {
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

// source/scripts/modules/animation.js
var hero = document.querySelector(".hero");
var heroVideo = hero.querySelector(".hero__video");
var banner = document.querySelector(".banner");
var bannerWrap = banner.querySelector("[data-banner-wrap]");
var bannerGist = banner.querySelector("[data-banner-gist]");
var bannerLink = banner.querySelector("[data-banner-link]");
var bannerImages = banner.querySelectorAll("[data-banner-image]");
var footerTitle = document.querySelector(".footer__title");
var footerWords = footerTitle.querySelectorAll(".footer__word");
var BANNER_DELAY = 200;
var FOOTER_DELAY = 200;
var showWrap = () => {
  if (bannerWrap) {
    setTimeout(() => {
      bannerWrap.classList.remove("banner__wrap--animate");
    }, BANNER_DELAY);
  }
};
var showGist = () => {
  if (bannerGist) {
    setTimeout(() => {
      bannerGist.classList.remove("banner__gist--animate");
    }, BANNER_DELAY * 2);
  }
};
var showLink = () => {
  if (bannerLink) {
    setTimeout(() => {
      bannerLink.classList.remove("banner__link--animate");
    }, BANNER_DELAY * 3);
  }
};
var showImages = () => {
  if (bannerImages) {
    bannerImages.forEach((item, i) => {
      setTimeout(() => {
        item.classList.remove("banner__pic--animate");
      }, i * BANNER_DELAY + BANNER_DELAY);
    });
  }
};
var showFooter = () => {
  if (footerWords) {
    footerWords.forEach((word, i) => {
      setTimeout(() => {
        word.classList.remove("footer__word--animate");
      }, i * FOOTER_DELAY + FOOTER_DELAY);
    });
  }
};
var hideFooter = () => {
  if (footerWords) {
    footerWords.forEach((word, i) => {
      setTimeout(() => {
        word.classList.add("footer__word--animate");
      }, i * FOOTER_DELAY + FOOTER_DELAY);
    });
  }
};
var firstShow = false;
var ticking = false;
var initialVideoWidthVw = null;
var handleScroll = () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const bannerRect = banner.getBoundingClientRect();
      const footerRect = footerTitle.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const vh10 = windowHeight * 0.1;
      const vh50 = windowHeight * 0.5;
      const vh95 = windowHeight * 0.95;
      const scrolled10vh = (window.scrollY || window.pageYOffset) / vh10;
      const widthIncrease = scrolled10vh * 20;
      if (initialVideoWidthVw === null) {
        const computedStyle = window.getComputedStyle(heroVideo);
        const initialWidthPx = parseFloat(computedStyle.width);
        initialVideoWidthVw = initialWidthPx / window.innerWidth * 100;
      }
      const newWidthVw = initialVideoWidthVw + widthIncrease;
      heroVideo.style.width = `${newWidthVw}vw`;
      if (footerRect.top <= vh95) {
        showFooter();
      } else {
        hideFooter();
      }
      if (bannerRect.top <= vh50) {
        if (!firstShow) {
          showWrap();
          showGist();
          showLink();
          showImages();
          firstShow = true;
        }
      }
      ticking = false;
    });
    ticking = true;
  }
};

// source/scripts/modules/slider.js
var Slider = class {
  constructor(sliderSelector, options = {}) {
    if (!sliderSelector) {
      throw new Error("\u0421\u0435\u043B\u0435\u043A\u0442\u043E\u0440 \u0441\u043B\u0430\u0439\u0434\u0435\u0440\u0430 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u0435\u043D \u0434\u043B\u044F \u0438\u043D\u0438\u0446\u0438\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u0438");
    }
    this.slider = document.querySelector(sliderSelector);
    if (!this.slider) {
      throw new Error(`\u042D\u043B\u0435\u043C\u0435\u043D\u0442 \u0441\u043B\u0430\u0439\u0434\u0435\u0440\u0430 \u0441 \u0441\u0435\u043B\u0435\u043A\u0442\u043E\u0440\u043E\u043C "${sliderSelector}" \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D`);
    }
    this.screenWidth = options.screenWidth || null;
    this.options = options;
    this.destroyed = false;
    this.resizeHandler = null;
    this.boundHandlers = {};
    if (!this.checkScreenWidth()) {
      this.destroyed = true;
      this.createResizeHandler();
      return;
    }
    this.wrapper = this.slider.querySelector(".slider__wrapper");
    if (!this.wrapper) {
      throw new Error("\u041E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u044D\u043B\u0435\u043C\u0435\u043D\u0442 .slider__wrapper \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D");
    }
    this.slides = this.wrapper.querySelectorAll(".slider__slide");
    if (this.slides.length === 0) {
      throw new Error("\u042D\u043B\u0435\u043C\u0435\u043D\u0442\u044B .slider__slide \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B");
    }
    this.currentIndex = 0;
    this.isDragging = false;
    this.startX = 0;
    this.currentX = 0;
    this.translateX = 0;
    this.prevTranslate = 0;
    this.animationID = 0;
    this.slideWidth = 0;
    this.gap = 0;
    this.pagination = this.findElement(options.pagination);
    this.btnPrev = this.findElement(options.btnPrev);
    this.btnNext = this.findElement(options.btnNext);
    this.createResizeHandler();
    this.init();
  }
  // Метод для поиска элемента: сначала внутри слайдера, затем по всему документу
  findElement(optionValue) {
    if (!optionValue) {
      return null;
    }
    if (optionValue instanceof Element) {
      return optionValue;
    }
    if (typeof optionValue === "string") {
      const elementInSlider = this.slider.querySelector(optionValue);
      if (elementInSlider) {
        return elementInSlider;
      }
      return document.querySelector(optionValue);
    }
    return null;
  }
  init() {
    this.setupSlider();
    this.bindEvents();
    this.initPagination();
    this.initButtons();
    this.updateSliderPosition();
  }
  setupSlider() {
    this.wrapper.style.display = "flex";
    this.wrapper.style.transition = "transform 0.3s ease-out";
    this.wrapper.style.cursor = "grab";
    this.slides.forEach((slide) => {
      slide.style.flexShrink = "0";
    });
    this.calculateDimensions();
  }
  calculateDimensions() {
    if (this.slides.length > 0) {
      this.slideWidth = this.slides[0].offsetWidth;
    } else {
      this.slideWidth = this.slider.offsetWidth;
    }
    const computedStyle = window.getComputedStyle(this.wrapper);
    const gapValue = computedStyle.columnGap || computedStyle.gap || "0px";
    if (gapValue.includes("px")) {
      this.gap = parseFloat(gapValue);
    } else if (gapValue.includes("rem")) {
      const remValue = parseFloat(gapValue);
      const rootFontSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize);
      this.gap = remValue * rootFontSize;
    } else if (gapValue.includes("em")) {
      const emValue = parseFloat(gapValue);
      const parentFontSize = parseFloat(computedStyle.fontSize);
      this.gap = emValue * parentFontSize;
    } else if (gapValue.includes("vw")) {
      const vwValue = parseFloat(gapValue);
      this.gap = vwValue / 100 * window.innerWidth;
    } else {
      this.gap = parseFloat(gapValue) || 0;
    }
  }
  initPagination() {
    if (!this.pagination) {
      return;
    }
    const paginationItems = this.pagination.querySelectorAll("[data-slide-index]");
    if (paginationItems.length === 0) {
      for (let i = 0; i < this.slides.length; i++) {
        const item = document.createElement("button");
        item.type = "button";
        item.setAttribute("data-slide-index", i);
        item.setAttribute("aria-label", `\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0441\u043B\u0430\u0439\u0434 ${i + 1}`);
        item.classList.add("bullet");
        if (i === 0) {
          item.classList.add("bullet--active");
        }
        this.pagination.appendChild(item);
      }
    }
    if (this.boundHandlers && this.boundHandlers.handlePaginationClick) {
      this.pagination.removeEventListener("click", this.boundHandlers.handlePaginationClick);
    }
    this.boundHandlers.handlePaginationClick = (e) => {
      const slideIndex = e.target.getAttribute("data-slide-index");
      if (slideIndex !== null) {
        this.goToSlide(parseInt(slideIndex, 10));
      }
    };
    this.pagination.addEventListener("click", this.boundHandlers.handlePaginationClick);
  }
  initButtons() {
    if (!this.boundHandlers) {
      this.boundHandlers = {};
    }
    if (this.btnPrev) {
      if (this.boundHandlers.handlePrevClick) {
        this.btnPrev.removeEventListener("click", this.boundHandlers.handlePrevClick);
      }
      this.boundHandlers.handlePrevClick = () => {
        this.prev();
      };
      this.btnPrev.addEventListener("click", this.boundHandlers.handlePrevClick);
    }
    if (this.btnNext) {
      if (this.boundHandlers.handleNextClick) {
        this.btnNext.removeEventListener("click", this.boundHandlers.handleNextClick);
      }
      this.boundHandlers.handleNextClick = () => {
        this.next();
      };
      this.btnNext.addEventListener("click", this.boundHandlers.handleNextClick);
    }
  }
  updatePagination() {
    if (!this.pagination) {
      return;
    }
    const items = this.pagination.querySelectorAll("[data-slide-index]");
    items.forEach((item, index) => {
      if (index === this.currentIndex) {
        item.classList.add("bullet--active");
      } else {
        item.classList.remove("bullet--active");
      }
    });
  }
  updateButtons() {
    if (this.btnPrev) {
      this.btnPrev.disabled = this.currentIndex === 0;
    }
    if (this.btnNext) {
      this.calculateDimensions();
      const wrapperWidth = this.slideWidth * this.slides.length + this.gap * (this.slides.length - 1);
      const sliderWidth = this.slider.offsetWidth;
      let minTranslate = -(wrapperWidth - sliderWidth);
      if (minTranslate > 0) {
        minTranslate = 0;
      }
      this.btnNext.disabled = this.translateX <= minTranslate;
    }
  }
  checkScreenWidth() {
    if (!this.screenWidth) {
      return true;
    }
    const currentWidth = window.innerWidth;
    if (typeof this.screenWidth === "number") {
      return currentWidth === this.screenWidth;
    }
    if (typeof this.screenWidth === "object") {
      const { min, max } = this.screenWidth;
      if (min !== void 0 && currentWidth < min) {
        return false;
      }
      if (max !== void 0 && currentWidth > max) {
        return false;
      }
      return true;
    }
    return true;
  }
  bindEvents() {
    if (this.destroyed) {
      return;
    }
    if (this.boundHandlers) {
      if (this.boundHandlers.handleStart) {
        this.wrapper.removeEventListener("mousedown", this.boundHandlers.handleStart);
        this.wrapper.removeEventListener("touchstart", this.boundHandlers.handleStart);
      }
      if (this.boundHandlers.handleMove) {
        this.wrapper.removeEventListener("mousemove", this.boundHandlers.handleMove);
        this.wrapper.removeEventListener("touchmove", this.boundHandlers.handleMove);
      }
      if (this.boundHandlers.handleEnd) {
        this.wrapper.removeEventListener("mouseup", this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener("mouseleave", this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener("touchend", this.boundHandlers.handleEnd);
      }
      if (this.boundHandlers.handleContextMenu) {
        this.wrapper.removeEventListener("contextmenu", this.boundHandlers.handleContextMenu);
      }
    }
    this.boundHandlers.handleStart = this.handleStart.bind(this);
    this.boundHandlers.handleMove = this.handleMove.bind(this);
    this.boundHandlers.handleEnd = this.handleEnd.bind(this);
    this.boundHandlers.handleContextMenu = (e) => {
      if (this.isDragging) {
        e.preventDefault();
      }
    };
    this.wrapper.addEventListener("mousedown", this.boundHandlers.handleStart);
    this.wrapper.addEventListener("mousemove", this.boundHandlers.handleMove);
    this.wrapper.addEventListener("mouseup", this.boundHandlers.handleEnd);
    this.wrapper.addEventListener("mouseleave", this.boundHandlers.handleEnd);
    this.wrapper.addEventListener("touchstart", this.boundHandlers.handleStart, { passive: true });
    this.wrapper.addEventListener("touchmove", this.boundHandlers.handleMove, { passive: true });
    this.wrapper.addEventListener("touchend", this.boundHandlers.handleEnd);
    this.wrapper.addEventListener("contextmenu", this.boundHandlers.handleContextMenu);
  }
  // Создаем обработчик изменения размера окна (создаем только один раз)
  createResizeHandler() {
    if (!this.resizeHandler) {
      let resizeTimeout;
      this.resizeHandler = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          const screenMatches = this.checkScreenWidth();
          if (this.destroyed && screenMatches) {
            this.reinit();
            return;
          }
          if (!this.destroyed && !screenMatches) {
            this.destroy();
            return;
          }
          if (!this.destroyed && screenMatches) {
            this.calculateDimensions();
            this.updateSliderPosition();
          }
        }, 100);
      };
      window.addEventListener("resize", this.resizeHandler);
    }
  }
  handleStart(e) {
    if (this.destroyed || this.slides.length <= 1) {
      return;
    }
    this.isDragging = true;
    this.startX = this.getPositionX(e);
    this.wrapper.style.cursor = "grabbing";
    this.wrapper.style.transition = "none";
    if (this.animationID) {
      cancelAnimationFrame(this.animationID);
    }
  }
  handleMove(e) {
    if (this.destroyed || !this.isDragging) {
      return;
    }
    this.currentX = this.getPositionX(e);
    this.translateX = this.prevTranslate + this.currentX - this.startX;
    this.setSliderPosition();
  }
  handleEnd() {
    if (this.destroyed || !this.isDragging) {
      return;
    }
    this.isDragging = false;
    this.wrapper.style.cursor = "grab";
    this.wrapper.style.transition = "transform 0.3s ease-out";
    const movedBy = this.currentX - this.startX;
    if (Math.abs(movedBy) > 30) {
      if (movedBy > 0 && this.currentIndex > 0) {
        this.currentIndex--;
      } else if (movedBy < 0 && this.currentIndex < this.slides.length - 1) {
        this.currentIndex++;
      }
    }
    this.updateSliderPosition();
  }
  getPositionX(e) {
    return e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
  }
  setSliderPosition() {
    this.calculateDimensions();
    const maxTranslate = 0;
    const wrapperWidth = this.slideWidth * this.slides.length + this.gap * (this.slides.length - 1);
    const sliderWidth = this.slider.offsetWidth;
    let minTranslate = -(wrapperWidth - sliderWidth);
    if (minTranslate > 0) {
      minTranslate = 0;
    }
    if (this.translateX > maxTranslate) {
      this.translateX = maxTranslate;
    } else if (this.translateX < minTranslate) {
      this.translateX = minTranslate;
    }
    this.wrapper.style.transform = `translateX(${this.translateX}px)`;
    this.updateButtons();
  }
  updateSliderPosition() {
    this.calculateDimensions();
    this.currentIndex = Math.max(0, Math.min(this.currentIndex, this.slides.length - 1));
    const slideStep = this.slideWidth + this.gap;
    const wrapperWidth = this.slideWidth * this.slides.length + this.gap * (this.slides.length - 1);
    const sliderWidth = this.slider.offsetWidth;
    let minTranslate = -(wrapperWidth - sliderWidth);
    if (minTranslate > 0) {
      minTranslate = 0;
    }
    this.translateX = -this.currentIndex * slideStep;
    if (this.currentIndex === this.slides.length - 1) {
      this.translateX = Math.max(this.translateX, minTranslate);
    }
    const maxTranslate = 0;
    if (this.translateX > maxTranslate) {
      this.translateX = maxTranslate;
    } else if (this.translateX < minTranslate) {
      this.translateX = minTranslate;
    }
    this.prevTranslate = this.translateX;
    this.wrapper.style.transform = `translateX(${this.translateX}px)`;
    this.updatePagination();
    this.updateButtons();
  }
  // Метод для программного переключения слайдов
  goToSlide(index) {
    if (index >= 0 && index < this.slides.length) {
      this.currentIndex = index;
      this.updateSliderPosition();
    }
  }
  // Метод для перехода к следующему слайду
  next() {
    if (this.currentIndex < this.slides.length - 1) {
      this.currentIndex++;
      this.updateSliderPosition();
    }
  }
  // Метод для перехода к предыдущему слайду
  prev() {
    if (this.destroyed || this.currentIndex <= 0) {
      return;
    }
    this.currentIndex--;
    this.updateSliderPosition();
  }
  // Метод для разрушения слайдера
  destroy() {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    if (this.boundHandlers) {
      if (this.boundHandlers.handleStart) {
        this.wrapper.removeEventListener("mousedown", this.boundHandlers.handleStart);
        this.wrapper.removeEventListener("touchstart", this.boundHandlers.handleStart);
      }
      if (this.boundHandlers.handleMove) {
        this.wrapper.removeEventListener("mousemove", this.boundHandlers.handleMove);
        this.wrapper.removeEventListener("touchmove", this.boundHandlers.handleMove);
      }
      if (this.boundHandlers.handleEnd) {
        this.wrapper.removeEventListener("mouseup", this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener("mouseleave", this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener("touchend", this.boundHandlers.handleEnd);
      }
      if (this.boundHandlers.handleContextMenu) {
        this.wrapper.removeEventListener("contextmenu", this.boundHandlers.handleContextMenu);
      }
    }
    if (this.pagination && this.boundHandlers && this.boundHandlers.handlePaginationClick) {
      this.pagination.removeEventListener("click", this.boundHandlers.handlePaginationClick);
    }
    if (this.btnPrev && this.boundHandlers && this.boundHandlers.handlePrevClick) {
      this.btnPrev.removeEventListener("click", this.boundHandlers.handlePrevClick);
    }
    if (this.btnNext && this.boundHandlers && this.boundHandlers.handleNextClick) {
      this.btnNext.removeEventListener("click", this.boundHandlers.handleNextClick);
    }
    this.wrapper.style.transform = "";
    this.wrapper.style.cursor = "";
    this.wrapper.style.transition = "";
    this.wrapper.style.display = "";
    this.slides.forEach((slide) => {
      slide.style.flexShrink = "";
    });
    if (this.animationID) {
      cancelAnimationFrame(this.animationID);
    }
  }
  // Метод для повторной инициализации слайдера
  reinit() {
    if (!this.destroyed) {
      return;
    }
    if (!this.checkScreenWidth()) {
      return;
    }
    if (!this.wrapper) {
      this.wrapper = this.slider.querySelector(".slider__wrapper");
      if (!this.wrapper) {
        throw new Error("\u041E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u044D\u043B\u0435\u043C\u0435\u043D\u0442 .slider__wrapper \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D");
      }
    }
    if (!this.slides || this.slides.length === 0) {
      this.slides = this.wrapper.querySelectorAll(".slider__slide");
      if (this.slides.length === 0) {
        throw new Error("\u042D\u043B\u0435\u043C\u0435\u043D\u0442\u044B .slider__slide \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B");
      }
    }
    if (this.slideWidth === 0 && this.gap === 0) {
      this.slideWidth = 0;
      this.gap = 0;
    }
    if (!this.pagination && !this.btnPrev && !this.btnNext && this.options) {
      this.pagination = this.findElement(this.options.pagination);
      this.btnPrev = this.findElement(this.options.btnPrev);
      this.btnNext = this.findElement(this.options.btnNext);
    }
    this.destroyed = false;
    this.currentIndex = 0;
    this.isDragging = false;
    this.translateX = 0;
    this.prevTranslate = 0;
    this.setupSlider();
    this.bindEvents();
    this.initPagination();
    this.initButtons();
    this.updateSliderPosition();
  }
};

// source/scripts/modules/sliders.js
var initSliders = () => {
  new Slider(".portfolio__slider--company", {
    screenWidth: { max: 767 }
  });
  new Slider(".portfolio__slider--developers", {
    screenWidth: { max: 767 }
  });
  new Slider(".portfolio__slider--b2c", {
    screenWidth: { max: 767 }
  });
  new Slider(".projects__slider", {
    btnPrev: ".projects__btn--prev",
    btnNext: ".projects__btn--next"
  });
  new Slider(".banner__slider", {
    pagination: ".banner__pag",
    screenWidth: { min: 768 }
  });
  new Slider(".awards__slider", {
    screenWidth: { max: 767 }
  });
};

// source/scripts/index.js
transferItems();
window.addEventListener("DOMContentLoaded", () => {
  initHeader();
  handleScroll();
  initSliders();
  window.addEventListener("scroll", handleScroll, { passive: true });
  mob.addEventListener("change", () => {
    transferItems();
  });
});
//# sourceMappingURL=index.js.map
