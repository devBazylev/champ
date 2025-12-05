class Slider {
  constructor(sliderSelector, options = {}) {
    if (!sliderSelector) {
      throw new Error('Селектор слайдера обязателен для инициализации');
    }

    // Ищем элемент слайдера по селектору
    this.slider = document.querySelector(sliderSelector);
    if (!this.slider) {
      throw new Error(`Элемент слайдера с селектором "${sliderSelector}" не найден`);
    }

    // Инициализируем опции
    this.screenWidth = options.screenWidth || null;
    this.options = options; // Сохраняем опции для использования в reinit
    this.destroyed = false;
    this.resizeHandler = null;
    this.boundHandlers = {};

    // Проверяем разрешение экрана ПЕРЕД поиском элементов,
    // чтобы не искать их, если слайдер не должен работать на текущем разрешении
    if (!this.checkScreenWidth()) {
      this.destroyed = true;
      // Создаем обработчик ресайза, чтобы слайдер мог активироваться при изменении размера
      this.createResizeHandler();
      return;
    }

    // Wrapper и слайды ищем внутри слайдера
    this.wrapper = this.slider.querySelector('.slider__wrapper');

    if (!this.wrapper) {
      throw new Error('Обязательный элемент .slider__wrapper не найден');
    }

    this.slides = this.wrapper.querySelectorAll('.slider__slide');

    if (this.slides.length === 0) {
      throw new Error('Элементы .slider__slide не найдены');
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

    // Необязательные параметры: pagination, btnPrev, btnNext
    // Сначала ищем внутри слайдера, если не найдено - ищем по всему документу
    this.pagination = this.findElement(options.pagination);
    this.btnPrev = this.findElement(options.btnPrev);
    this.btnNext = this.findElement(options.btnNext);

    // Создаем обработчик ресайза ДО проверки разрешения,
    // чтобы он мог переинициализировать слайдер при изменении размера
    this.createResizeHandler();

    this.init();
  }

  // Метод для поиска элемента: сначала внутри слайдера, затем по всему документу
  findElement(optionValue) {
    // Если значение не передано, возвращаем null
    if (!optionValue) {
      return null;
    }

    // Если передан элемент напрямую, возвращаем его
    if (optionValue instanceof Element) {
      return optionValue;
    }

    // Если передан селектор (строка), ищем по нему
    if (typeof optionValue === 'string') {
      // Сначала ищем внутри слайдера
      const elementInSlider = this.slider.querySelector(optionValue);
      if (elementInSlider) {
        return elementInSlider;
      }

      // Если не найдено внутри слайдера, ищем по всему документу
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
    // Устанавливаем начальные стили для wrapper
    this.wrapper.style.display = 'flex';
    this.wrapper.style.transition = 'transform 0.3s ease-out';
    this.wrapper.style.cursor = 'grab';

    // Устанавливаем стили для slides
    this.slides.forEach((slide) => {
      slide.style.flexShrink = '0';
    });

    // Вычисляем размеры после установки стилей
    this.calculateDimensions();
  }

  calculateDimensions() {
    // Получаем реальную ширину первого слайда
    if (this.slides.length > 0) {
      this.slideWidth = this.slides[0].offsetWidth;
    } else {
      this.slideWidth = this.slider.offsetWidth;
    }

    // Получаем gap из computed стилей (columnGap для горизонтального gap)
    const computedStyle = window.getComputedStyle(this.wrapper);
    // Используем columnGap напрямую, так как это горизонтальный gap для flex-direction: row
    // computed стили возвращают значение в пикселях
    const gapValue = computedStyle.columnGap || computedStyle.gap || '0px';

    // Парсим значение gap
    // computed стили обычно возвращают значение в px, но на всякий случай обрабатываем другие единицы
    if (gapValue.includes('px')) {
      this.gap = parseFloat(gapValue);
    } else if (gapValue.includes('rem')) {
      const remValue = parseFloat(gapValue);
      const rootFontSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize);
      this.gap = remValue * rootFontSize;
    } else if (gapValue.includes('em')) {
      const emValue = parseFloat(gapValue);
      const parentFontSize = parseFloat(computedStyle.fontSize);
      this.gap = emValue * parentFontSize;
    } else if (gapValue.includes('vw')) {
      const vwValue = parseFloat(gapValue);
      this.gap = (vwValue / 100) * window.innerWidth;
    } else {
      this.gap = parseFloat(gapValue) || 0;
    }
  }

  initPagination() {
    if (!this.pagination) {
      return;
    }

    // Создаем элементы пагинации, если их еще нет
    const paginationItems = this.pagination.querySelectorAll('[data-slide-index]');
    if (paginationItems.length === 0) {
      // Создаем элементы пагинации
      for (let i = 0; i < this.slides.length; i++) {
        const item = document.createElement('button');
        item.type = 'button';
        item.setAttribute('data-slide-index', i);
        item.setAttribute('aria-label', `Переключить слайд ${i + 1}`);
        item.classList.add('bullet');
        if (i === 0) {
          item.classList.add('bullet--active');
        }
        this.pagination.appendChild(item);
      }
    }

    // Добавляем обработчики кликов на элементы пагинации
    // Удаляем старый обработчик, если он был
    if (this.boundHandlers && this.boundHandlers.handlePaginationClick) {
      this.pagination.removeEventListener('click', this.boundHandlers.handlePaginationClick);
    }

    this.boundHandlers.handlePaginationClick = (e) => {
      const slideIndex = e.target.getAttribute('data-slide-index');
      if (slideIndex !== null) {
        this.goToSlide(parseInt(slideIndex, 10));
      }
    };
    this.pagination.addEventListener('click', this.boundHandlers.handlePaginationClick);
  }

  initButtons() {
    if (!this.boundHandlers) {
      this.boundHandlers = {};
    }

    if (this.btnPrev) {
      // Удаляем старый обработчик, если он был
      if (this.boundHandlers.handlePrevClick) {
        this.btnPrev.removeEventListener('click', this.boundHandlers.handlePrevClick);
      }

      this.boundHandlers.handlePrevClick = () => {
        this.prev();
      };
      this.btnPrev.addEventListener('click', this.boundHandlers.handlePrevClick);
    }

    if (this.btnNext) {
      // Удаляем старый обработчик, если он был
      if (this.boundHandlers.handleNextClick) {
        this.btnNext.removeEventListener('click', this.boundHandlers.handleNextClick);
      }

      this.boundHandlers.handleNextClick = () => {
        this.next();
      };
      this.btnNext.addEventListener('click', this.boundHandlers.handleNextClick);
    }
  }

  updatePagination() {
    if (!this.pagination) {
      return;
    }

    const items = this.pagination.querySelectorAll('[data-slide-index]');
    items.forEach((item, index) => {
      if (index === this.currentIndex) {
        item.classList.add('bullet--active');
      } else {
        item.classList.remove('bullet--active');
      }
    });
  }

  updateButtons() {
    if (this.btnPrev) {
      this.btnPrev.disabled = this.currentIndex === 0;
    }

    if (this.btnNext) {
      // Вычисляем, достиг ли wrapper правого края
      this.calculateDimensions();
      const wrapperWidth = (this.slideWidth * this.slides.length) + (this.gap * (this.slides.length - 1));
      const sliderWidth = this.slider.offsetWidth;
      let minTranslate = -(wrapperWidth - sliderWidth);
      if (minTranslate > 0) {
        minTranslate = 0;
      }

      // Блокируем правую кнопку, если wrapper достиг правого края
      this.btnNext.disabled = this.translateX <= minTranslate;
    }
  }

  checkScreenWidth() {
    if (!this.screenWidth) {
      return true; // Если не указано, работает на всех разрешениях
    }

    const currentWidth = window.innerWidth;

    // Если screenWidth - число, проверяем точное совпадение
    if (typeof this.screenWidth === 'number') {
      return currentWidth === this.screenWidth;
    }

    // Если screenWidth - объект с min/max
    if (typeof this.screenWidth === 'object') {
      const { min, max } = this.screenWidth;
      if (min !== undefined && currentWidth < min) {
        return false;
      }
      if (max !== undefined && currentWidth > max) {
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

    // Удаляем старые обработчики, если они были (для повторной инициализации)
    if (this.boundHandlers) {
      if (this.boundHandlers.handleStart) {
        this.wrapper.removeEventListener('mousedown', this.boundHandlers.handleStart);
        this.wrapper.removeEventListener('touchstart', this.boundHandlers.handleStart);
      }
      if (this.boundHandlers.handleMove) {
        this.wrapper.removeEventListener('mousemove', this.boundHandlers.handleMove);
        this.wrapper.removeEventListener('touchmove', this.boundHandlers.handleMove);
      }
      if (this.boundHandlers.handleEnd) {
        this.wrapper.removeEventListener('mouseup', this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener('mouseleave', this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener('touchend', this.boundHandlers.handleEnd);
      }
      if (this.boundHandlers.handleContextMenu) {
        this.wrapper.removeEventListener('contextmenu', this.boundHandlers.handleContextMenu);
      }
    }

    // Сохраняем привязанные обработчики для последующего удаления
    this.boundHandlers.handleStart = this.handleStart.bind(this);
    this.boundHandlers.handleMove = this.handleMove.bind(this);
    this.boundHandlers.handleEnd = this.handleEnd.bind(this);
    this.boundHandlers.handleContextMenu = (e) => {
      if (this.isDragging) {
        e.preventDefault();
      }
    };

    // События мыши
    this.wrapper.addEventListener('mousedown', this.boundHandlers.handleStart);
    this.wrapper.addEventListener('mousemove', this.boundHandlers.handleMove);
    this.wrapper.addEventListener('mouseup', this.boundHandlers.handleEnd);
    this.wrapper.addEventListener('mouseleave', this.boundHandlers.handleEnd);

    // События касаний
    this.wrapper.addEventListener('touchstart', this.boundHandlers.handleStart, { passive: true });
    this.wrapper.addEventListener('touchmove', this.boundHandlers.handleMove, { passive: true });
    this.wrapper.addEventListener('touchend', this.boundHandlers.handleEnd);

    // Предотвращаем контекстное меню при перетаскивании
    this.wrapper.addEventListener('contextmenu', this.boundHandlers.handleContextMenu);
  }

  // Создаем обработчик изменения размера окна (создаем только один раз)
  createResizeHandler() {
    if (!this.resizeHandler) {
      let resizeTimeout;
      this.resizeHandler = () => {
        // Debounce для оптимизации
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          const screenMatches = this.checkScreenWidth();

          // Если слайдер разрушен, но разрешение снова совпало - переинициализируем
          if (this.destroyed && screenMatches) {
            this.reinit();
            return;
          }

          // Если слайдер активен, но разрешение не совпадает - разрушаем
          if (!this.destroyed && !screenMatches) {
            this.destroy();
            return;
          }

          // Если слайдер активен и разрешение совпадает - обновляем размеры
          if (!this.destroyed && screenMatches) {
            this.calculateDimensions();
            this.updateSliderPosition();
          }
        }, 100);
      };

      window.addEventListener('resize', this.resizeHandler);
    }
  }

  handleStart(e) {
    if (this.destroyed || this.slides.length <= 1) {
      return;
    }

    this.isDragging = true;
    this.startX = this.getPositionX(e);
    this.wrapper.style.cursor = 'grabbing';
    this.wrapper.style.transition = 'none';

    // Отменяем анимацию если она была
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
    this.wrapper.style.cursor = 'grab';
    this.wrapper.style.transition = 'transform 0.3s ease-out';

    const movedBy = this.currentX - this.startX;

    // Определяем, нужно ли переключить слайд
    if (Math.abs(movedBy) > 30) {
      if (movedBy > 0 && this.currentIndex > 0) {
        // Свайп вправо - предыдущий слайд
        this.currentIndex--;
      } else if (movedBy < 0 && this.currentIndex < this.slides.length - 1) {
        // Свайп влево - следующий слайд
        this.currentIndex++;
      }
    }

    this.updateSliderPosition();
  }

  getPositionX(e) {
    return e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
  }

  setSliderPosition() {
    // Пересчитываем размеры на случай изменения размера окна
    this.calculateDimensions();

    // Ограничиваем перемещение границами
    const maxTranslate = 0;

    // Вычисляем общую ширину wrapper (все слайды + gap между ними)
    const wrapperWidth = (this.slideWidth * this.slides.length) + (this.gap * (this.slides.length - 1));
    // Получаем ширину слайдера (контейнера)
    const sliderWidth = this.slider.offsetWidth;

    // Минимальный translate должен быть таким, чтобы правая граница wrapper
    // не пересекала правую границу слайдера
    // Если wrapper уже слайдера, то minTranslate = 0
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

    // Обновляем кнопки во время перетаскивания
    this.updateButtons();
  }

  updateSliderPosition() {
    // Пересчитываем размеры на случай изменения размера окна
    this.calculateDimensions();

    this.currentIndex = Math.max(0, Math.min(this.currentIndex, this.slides.length - 1));
    const slideStep = this.slideWidth + this.gap;

    // Вычисляем общую ширину wrapper (все слайды + gap между ними)
    const wrapperWidth = (this.slideWidth * this.slides.length) + (this.gap * (this.slides.length - 1));
    // Получаем ширину слайдера (контейнера)
    const sliderWidth = this.slider.offsetWidth;

    // Вычисляем минимальный translate
    let minTranslate = -(wrapperWidth - sliderWidth);
    if (minTranslate > 0) {
      minTranslate = 0;
    }

    // Вычисляем позицию для текущего слайда
    this.translateX = -this.currentIndex * slideStep;

    // Если это последний слайд, убеждаемся, что он показывается полностью
    // и правая граница wrapper не выходит за правую границу слайдера
    if (this.currentIndex === this.slides.length - 1) {
      this.translateX = Math.max(this.translateX, minTranslate);
    }

    // Ограничиваем перемещение границами
    const maxTranslate = 0;
    if (this.translateX > maxTranslate) {
      this.translateX = maxTranslate;
    } else if (this.translateX < minTranslate) {
      this.translateX = minTranslate;
    }

    this.prevTranslate = this.translateX;
    this.wrapper.style.transform = `translateX(${this.translateX}px)`;

    // Обновляем пагинацию и кнопки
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

    // НЕ удаляем обработчик изменения размера окна - он нужен для проверки повторной инициализации

    // Удаляем обработчики событий мыши и касаний
    if (this.boundHandlers) {
      if (this.boundHandlers.handleStart) {
        this.wrapper.removeEventListener('mousedown', this.boundHandlers.handleStart);
        this.wrapper.removeEventListener('touchstart', this.boundHandlers.handleStart);
      }
      if (this.boundHandlers.handleMove) {
        this.wrapper.removeEventListener('mousemove', this.boundHandlers.handleMove);
        this.wrapper.removeEventListener('touchmove', this.boundHandlers.handleMove);
      }
      if (this.boundHandlers.handleEnd) {
        this.wrapper.removeEventListener('mouseup', this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener('mouseleave', this.boundHandlers.handleEnd);
        this.wrapper.removeEventListener('touchend', this.boundHandlers.handleEnd);
      }
      if (this.boundHandlers.handleContextMenu) {
        this.wrapper.removeEventListener('contextmenu', this.boundHandlers.handleContextMenu);
      }
    }

    // Удаляем обработчики пагинации и кнопок
    if (this.pagination && this.boundHandlers && this.boundHandlers.handlePaginationClick) {
      this.pagination.removeEventListener('click', this.boundHandlers.handlePaginationClick);
      // НЕ удаляем элементы пагинации - они могут быть нужны при повторной инициализации
    }

    if (this.btnPrev && this.boundHandlers && this.boundHandlers.handlePrevClick) {
      this.btnPrev.removeEventListener('click', this.boundHandlers.handlePrevClick);
    }

    if (this.btnNext && this.boundHandlers && this.boundHandlers.handleNextClick) {
      this.btnNext.removeEventListener('click', this.boundHandlers.handleNextClick);
    }

    // Сбрасываем стили wrapper
    this.wrapper.style.transform = '';
    this.wrapper.style.cursor = '';
    this.wrapper.style.transition = '';
    this.wrapper.style.display = '';

    // Восстанавливаем исходные стили слайдов
    this.slides.forEach((slide) => {
      slide.style.flexShrink = '';
    });

    // Отменяем анимацию если она была
    if (this.animationID) {
      cancelAnimationFrame(this.animationID);
    }
  }

  // Метод для повторной инициализации слайдера
  reinit() {
    if (!this.destroyed) {
      return;
    }

    // Проверяем, что разрешение совпадает
    if (!this.checkScreenWidth()) {
      return;
    }

    // Если wrapper и slides не были инициализированы (слайдер был уничтожен при создании),
    // инициализируем их сейчас
    if (!this.wrapper) {
      this.wrapper = this.slider.querySelector('.slider__wrapper');
      if (!this.wrapper) {
        throw new Error('Обязательный элемент .slider__wrapper не найден');
      }
    }

    if (!this.slides || this.slides.length === 0) {
      this.slides = this.wrapper.querySelectorAll('.slider__slide');
      if (this.slides.length === 0) {
        throw new Error('Элементы .slider__slide не найдены');
      }
    }

    // Инициализируем свойства, если они еще не были инициализированы
    if (this.slideWidth === 0 && this.gap === 0) {
      this.slideWidth = 0;
      this.gap = 0;
    }

    // Инициализируем опциональные параметры, если они еще не были инициализированы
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

    // Восстанавливаем стили
    this.setupSlider();

    // Восстанавливаем обработчики
    this.bindEvents();

    // Восстанавливаем пагинацию (если элементы были удалены, они создадутся заново)
    this.initPagination();

    // Восстанавливаем кнопки
    this.initButtons();

    // Обновляем позицию
    this.updateSliderPosition();
  }
}

export { Slider };
