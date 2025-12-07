class Slider {
  // Приватные свойства
  #destroyed = false;
  #isDragging = false;
  #startX = 0;
  #currentX = 0;
  #translateX = 0;
  #prevTranslate = 0;
  #animationID = 0;
  #slideWidth = 0;
  #gap = 0;
  #resizeHandler = null;
  #boundHandlers = {};

  // Защищенные свойства
  _slider = null;
  _wrapper = null;
  _slides = null;
  _pagination = null;
  _btnPrev = null;
  _btnNext = null;
  _currentIndex = 0;
  _screenWidth = null;
  _options = {};

  constructor(sliderSelector, options = {}) {
    if (!sliderSelector) {
      throw new Error('Селектор слайдера обязателен для инициализации');
    }

    // Ищем элемент слайдера по селектору
    this._slider = document.querySelector(sliderSelector);
    if (!this._slider) {
      throw new Error(`Элемент слайдера с селектором "${sliderSelector}" не найден`);
    }

    // Инициализируем опции
    this._screenWidth = options.screenWidth || null;
    this._options = options; // Сохраняем опции для использования в reinit

    // Проверяем разрешение экрана ПЕРЕД поиском элементов,
    // чтобы не искать их, если слайдер не должен работать на текущем разрешении
    if (!this.checkScreenWidth()) {
      this.#destroyed = true;
      // Создаем обработчик ресайза, чтобы слайдер мог активироваться при изменении размера
      this.createResizeHandler();
      return;
    }

    // Wrapper и слайды ищем внутри слайдера
    this._wrapper = this._slider.querySelector('.slider__wrapper');

    if (!this._wrapper) {
      throw new Error('Обязательный элемент .slider__wrapper не найден');
    }

    this._slides = this._wrapper.querySelectorAll('.slider__slide');

    if (this._slides.length === 0) {
      throw new Error('Элементы .slider__slide не найдены');
    }

    // Необязательные параметры: pagination, btnPrev, btnNext
    // Сначала ищем внутри слайдера, если не найдено - ищем по всему документу
    this._pagination = this.findElement(options.pagination);
    this._btnPrev = this.findElement(options.btnPrev);
    this._btnNext = this.findElement(options.btnNext);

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
      const elementInSlider = this._slider.querySelector(optionValue);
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
    this._wrapper.style.display = 'flex';
    this._wrapper.style.transition = 'transform 0.3s ease-out';
    this._wrapper.style.cursor = 'grab';

    // Устанавливаем стили для slides
    this._slides.forEach((slide) => {
      slide.style.flexShrink = '0';
    });

    // Вычисляем размеры после установки стилей
    this.calculateDimensions();
  }

  calculateDimensions() {
    // Получаем реальную ширину первого слайда
    if (this._slides.length > 0) {
      this.#slideWidth = this._slides[0].offsetWidth;
    } else {
      this.#slideWidth = this._slider.offsetWidth;
    }

    // Получаем gap из computed стилей (columnGap для горизонтального gap)
    const computedStyle = window.getComputedStyle(this._wrapper);
    // Используем columnGap напрямую, так как это горизонтальный gap для flex-direction: row
    // computed стили возвращают значение в пикселях
    const gapValue = computedStyle.columnGap || computedStyle.gap || '0px';

    // Парсим значение gap
    // computed стили обычно возвращают значение в px, но на всякий случай обрабатываем другие единицы
    if (gapValue.includes('px')) {
      this.#gap = parseFloat(gapValue);
    } else if (gapValue.includes('rem')) {
      const remValue = parseFloat(gapValue);
      const rootFontSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize);
      this.#gap = remValue * rootFontSize;
    } else if (gapValue.includes('em')) {
      const emValue = parseFloat(gapValue);
      const parentFontSize = parseFloat(computedStyle.fontSize);
      this.#gap = emValue * parentFontSize;
    } else if (gapValue.includes('vw')) {
      const vwValue = parseFloat(gapValue);
      this.#gap = (vwValue / 100) * window.innerWidth;
    } else {
      this.#gap = parseFloat(gapValue) || 0;
    }
  }

  initPagination() {
    if (!this._pagination) {
      return;
    }

    // Создаем элементы пагинации, если их еще нет
    const paginationItems = this._pagination.querySelectorAll('[data-slide-index]');
    if (paginationItems.length === 0) {
      // Создаем элементы пагинации
      for (let i = 0; i < this._slides.length; i++) {
        const item = document.createElement('button');
        item.type = 'button';
        item.setAttribute('data-slide-index', i);
        item.setAttribute('aria-label', `Переключить слайд ${i + 1}`);
        item.classList.add('bullet');
        if (i === 0) {
          item.classList.add('bullet--active');
        }
        this._pagination.appendChild(item);
      }
    }

    // Добавляем обработчики кликов на элементы пагинации
    // Удаляем старый обработчик, если он был
    if (this.#boundHandlers && this.#boundHandlers.handlePaginationClick) {
      this._pagination.removeEventListener('click', this.#boundHandlers.handlePaginationClick);
    }

    this.#boundHandlers.handlePaginationClick = (e) => {
      const slideIndex = e.target.getAttribute('data-slide-index');
      if (slideIndex !== null) {
        this.goToSlide(parseInt(slideIndex, 10));
      }
    };
    this._pagination.addEventListener('click', this.#boundHandlers.handlePaginationClick);
  }

  initButtons() {
    if (!this.#boundHandlers) {
      this.#boundHandlers = {};
    }

    if (this._btnPrev) {
      // Удаляем старый обработчик, если он был
      if (this.#boundHandlers.handlePrevClick) {
        this._btnPrev.removeEventListener('click', this.#boundHandlers.handlePrevClick);
      }

      this.#boundHandlers.handlePrevClick = () => {
        this.prev();
      };
      this._btnPrev.addEventListener('click', this.#boundHandlers.handlePrevClick);
    }

    if (this._btnNext) {
      // Удаляем старый обработчик, если он был
      if (this.#boundHandlers.handleNextClick) {
        this._btnNext.removeEventListener('click', this.#boundHandlers.handleNextClick);
      }

      this.#boundHandlers.handleNextClick = () => {
        this.next();
      };
      this._btnNext.addEventListener('click', this.#boundHandlers.handleNextClick);
    }
  }

  updatePagination() {
    if (!this._pagination) {
      return;
    }

    const items = this._pagination.querySelectorAll('[data-slide-index]');
    items.forEach((item, index) => {
      if (index === this._currentIndex) {
        item.classList.add('bullet--active');
      } else {
        item.classList.remove('bullet--active');
      }
    });
  }

  updateButtons() {
    if (this._btnPrev) {
      this._btnPrev.disabled = this._currentIndex === 0;
    }

    if (this._btnNext) {
      // Вычисляем, достиг ли wrapper правого края
      this.calculateDimensions();
      const wrapperWidth = (this.#slideWidth * this._slides.length) + (this.#gap * (this._slides.length - 1));
      const sliderWidth = this._slider.offsetWidth;
      let minTranslate = -(wrapperWidth - sliderWidth);
      if (minTranslate > 0) {
        minTranslate = 0;
      }

      // Блокируем правую кнопку, если wrapper достиг правого края
      this._btnNext.disabled = this.#translateX <= minTranslate;
    }
  }

  checkScreenWidth() {
    if (!this._screenWidth) {
      return true; // Если не указано, работает на всех разрешениях
    }

    const currentWidth = window.innerWidth;

    // Если screenWidth - число, проверяем точное совпадение
    if (typeof this._screenWidth === 'number') {
      return currentWidth === this._screenWidth;
    }

    // Если screenWidth - объект с min/max
    if (typeof this._screenWidth === 'object') {
      const { min, max } = this._screenWidth;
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
    if (this.#destroyed) {
      return;
    }

    // Удаляем старые обработчики, если они были (для повторной инициализации)
    if (this.#boundHandlers) {
      if (this.#boundHandlers.handleStart) {
        this._wrapper.removeEventListener('mousedown', this.#boundHandlers.handleStart);
        this._wrapper.removeEventListener('touchstart', this.#boundHandlers.handleStart);
      }
      if (this.#boundHandlers.handleMove) {
        this._wrapper.removeEventListener('mousemove', this.#boundHandlers.handleMove);
        this._wrapper.removeEventListener('touchmove', this.#boundHandlers.handleMove);
      }
      if (this.#boundHandlers.handleEnd) {
        this._wrapper.removeEventListener('mouseup', this.#boundHandlers.handleEnd);
        this._wrapper.removeEventListener('mouseleave', this.#boundHandlers.handleEnd);
        this._wrapper.removeEventListener('touchend', this.#boundHandlers.handleEnd);
      }
      if (this.#boundHandlers.handleContextMenu) {
        this._wrapper.removeEventListener('contextmenu', this.#boundHandlers.handleContextMenu);
      }
    }

    // Сохраняем привязанные обработчики для последующего удаления
    this.#boundHandlers.handleStart = this.handleStart.bind(this);
    this.#boundHandlers.handleMove = this.handleMove.bind(this);
    this.#boundHandlers.handleEnd = this.handleEnd.bind(this);
    this.#boundHandlers.handleContextMenu = (e) => {
      if (this.#isDragging) {
        e.preventDefault();
      }
    };

    // События мыши
    this._wrapper.addEventListener('mousedown', this.#boundHandlers.handleStart);
    this._wrapper.addEventListener('mousemove', this.#boundHandlers.handleMove);
    this._wrapper.addEventListener('mouseup', this.#boundHandlers.handleEnd);
    this._wrapper.addEventListener('mouseleave', this.#boundHandlers.handleEnd);

    // События касаний
    this._wrapper.addEventListener('touchstart', this.#boundHandlers.handleStart, { passive: true });
    this._wrapper.addEventListener('touchmove', this.#boundHandlers.handleMove, { passive: true });
    this._wrapper.addEventListener('touchend', this.#boundHandlers.handleEnd);

    // Предотвращаем контекстное меню при перетаскивании
    this._wrapper.addEventListener('contextmenu', this.#boundHandlers.handleContextMenu);
  }

  // Создаем обработчик изменения размера окна (создаем только один раз)
  createResizeHandler() {
    if (!this.#resizeHandler) {
      let resizeTimeout;
      this.#resizeHandler = () => {
        // Debounce для оптимизации
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          const screenMatches = this.checkScreenWidth();

          // Если слайдер разрушен, но разрешение снова совпало - переинициализируем
          if (this.#destroyed && screenMatches) {
            this.reinit();
            return;
          }

          // Если слайдер активен, но разрешение не совпадает - разрушаем
          if (!this.#destroyed && !screenMatches) {
            this.destroy();
            return;
          }

          // Если слайдер активен и разрешение совпадает - обновляем размеры
          if (!this.#destroyed && screenMatches) {
            this.calculateDimensions();
            this.updateSliderPosition();
          }
        }, 100);
      };

      window.addEventListener('resize', this.#resizeHandler);
    }
  }

  handleStart(e) {
    if (this.#destroyed || this._slides.length <= 1) {
      return;
    }

    this.#isDragging = true;
    this.#startX = this.getPositionX(e);
    this._wrapper.style.cursor = 'grabbing';
    this._wrapper.style.transition = 'none';

    // Отменяем анимацию если она была
    if (this.#animationID) {
      cancelAnimationFrame(this.#animationID);
    }
  }

  handleMove(e) {
    if (this.#destroyed || !this.#isDragging) {
      return;
    }

    this.#currentX = this.getPositionX(e);
    this.#translateX = this.#prevTranslate + this.#currentX - this.#startX;

    this.setSliderPosition();
  }

  handleEnd() {
    if (this.#destroyed || !this.#isDragging) {
      return;
    }

    this.#isDragging = false;
    this._wrapper.style.cursor = 'grab';
    this._wrapper.style.transition = 'transform 0.3s ease-out';

    const movedBy = this.#currentX - this.#startX;

    // Определяем, нужно ли переключить слайд
    if (Math.abs(movedBy) > 30) {
      if (movedBy > 0 && this._currentIndex > 0) {
        // Свайп вправо - предыдущий слайд
        this._currentIndex--;
      } else if (movedBy < 0 && this._currentIndex < this._slides.length - 1) {
        // Свайп влево - следующий слайд
        this._currentIndex++;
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
    const wrapperWidth = (this.#slideWidth * this._slides.length) + (this.#gap * (this._slides.length - 1));
    // Получаем ширину слайдера (контейнера)
    const sliderWidth = this._slider.offsetWidth;

    // Минимальный translate должен быть таким, чтобы правая граница wrapper
    // не пересекала правую границу слайдера
    // Если wrapper уже слайдера, то minTranslate = 0
    let minTranslate = -(wrapperWidth - sliderWidth);
    if (minTranslate > 0) {
      minTranslate = 0;
    }

    if (this.#translateX > maxTranslate) {
      this.#translateX = maxTranslate;
    } else if (this.#translateX < minTranslate) {
      this.#translateX = minTranslate;
    }

    this._wrapper.style.transform = `translateX(${this.#translateX}px)`;

    // Обновляем кнопки во время перетаскивания
    this.updateButtons();
  }

  updateSliderPosition() {
    // Пересчитываем размеры на случай изменения размера окна
    this.calculateDimensions();

    this._currentIndex = Math.max(0, Math.min(this._currentIndex, this._slides.length - 1));
    const slideStep = this.#slideWidth + this.#gap;

    // Вычисляем общую ширину wrapper (все слайды + gap между ними)
    const wrapperWidth = (this.#slideWidth * this._slides.length) + (this.#gap * (this._slides.length - 1));
    // Получаем ширину слайдера (контейнера)
    const sliderWidth = this._slider.offsetWidth;

    // Вычисляем минимальный translate
    let minTranslate = -(wrapperWidth - sliderWidth);
    if (minTranslate > 0) {
      minTranslate = 0;
    }

    // Вычисляем позицию для текущего слайда
    this.#translateX = -this._currentIndex * slideStep;

    // Если это последний слайд, убеждаемся, что он показывается полностью
    // и правая граница wrapper не выходит за правую границу слайдера
    if (this._currentIndex === this._slides.length - 1) {
      this.#translateX = Math.max(this.#translateX, minTranslate);
    }

    // Ограничиваем перемещение границами
    const maxTranslate = 0;
    if (this.#translateX > maxTranslate) {
      this.#translateX = maxTranslate;
    } else if (this.#translateX < minTranslate) {
      this.#translateX = minTranslate;
    }

    this.#prevTranslate = this.#translateX;
    this._wrapper.style.transform = `translateX(${this.#translateX}px)`;

    // Обновляем пагинацию и кнопки
    this.updatePagination();
    this.updateButtons();
  }

  // Метод для программного переключения слайдов
  goToSlide(index) {
    if (index >= 0 && index < this._slides.length) {
      this._currentIndex = index;
      this.updateSliderPosition();
    }
  }

  // Метод для перехода к следующему слайду
  next() {
    if (this._currentIndex < this._slides.length - 1) {
      this._currentIndex++;
      this.updateSliderPosition();
    }
  }

  // Метод для перехода к предыдущему слайду
  prev() {
    if (this.#destroyed || this._currentIndex <= 0) {
      return;
    }
    this._currentIndex--;
    this.updateSliderPosition();
  }

  // Метод для разрушения слайдера
  destroy() {
    if (this.#destroyed) {
      return;
    }

    this.#destroyed = true;

    // НЕ удаляем обработчик изменения размера окна - он нужен для проверки повторной инициализации

    // Удаляем обработчики событий мыши и касаний
    if (this.#boundHandlers) {
      if (this.#boundHandlers.handleStart) {
        this._wrapper.removeEventListener('mousedown', this.#boundHandlers.handleStart);
        this._wrapper.removeEventListener('touchstart', this.#boundHandlers.handleStart);
      }
      if (this.#boundHandlers.handleMove) {
        this._wrapper.removeEventListener('mousemove', this.#boundHandlers.handleMove);
        this._wrapper.removeEventListener('touchmove', this.#boundHandlers.handleMove);
      }
      if (this.#boundHandlers.handleEnd) {
        this._wrapper.removeEventListener('mouseup', this.#boundHandlers.handleEnd);
        this._wrapper.removeEventListener('mouseleave', this.#boundHandlers.handleEnd);
        this._wrapper.removeEventListener('touchend', this.#boundHandlers.handleEnd);
      }
      if (this.#boundHandlers.handleContextMenu) {
        this._wrapper.removeEventListener('contextmenu', this.#boundHandlers.handleContextMenu);
      }
    }

    // Удаляем обработчики пагинации и кнопок
    if (this._pagination && this.#boundHandlers && this.#boundHandlers.handlePaginationClick) {
      this._pagination.removeEventListener('click', this.#boundHandlers.handlePaginationClick);
      // НЕ удаляем элементы пагинации - они могут быть нужны при повторной инициализации
    }

    if (this._btnPrev && this.#boundHandlers && this.#boundHandlers.handlePrevClick) {
      this._btnPrev.removeEventListener('click', this.#boundHandlers.handlePrevClick);
    }

    if (this._btnNext && this.#boundHandlers && this.#boundHandlers.handleNextClick) {
      this._btnNext.removeEventListener('click', this.#boundHandlers.handleNextClick);
    }

    // Сбрасываем стили wrapper
    this._wrapper.style.transform = '';
    this._wrapper.style.cursor = '';
    this._wrapper.style.transition = '';
    this._wrapper.style.display = '';

    // Восстанавливаем исходные стили слайдов
    this._slides.forEach((slide) => {
      slide.style.flexShrink = '';
    });

    // Отменяем анимацию если она была
    if (this.#animationID) {
      cancelAnimationFrame(this.#animationID);
    }
  }

  // Метод для повторной инициализации слайдера
  reinit() {
    if (!this.#destroyed) {
      return;
    }

    // Проверяем, что разрешение совпадает
    if (!this.checkScreenWidth()) {
      return;
    }

    // Если wrapper и slides не были инициализированы (слайдер был уничтожен при создании),
    // инициализируем их сейчас
    if (!this._wrapper) {
      this._wrapper = this._slider.querySelector('.slider__wrapper');
      if (!this._wrapper) {
        throw new Error('Обязательный элемент .slider__wrapper не найден');
      }
    }

    if (!this._slides || this._slides.length === 0) {
      this._slides = this._wrapper.querySelectorAll('.slider__slide');
      if (this._slides.length === 0) {
        throw new Error('Элементы .slider__slide не найдены');
      }
    }

    // Инициализируем свойства, если они еще не были инициализированы
    if (this.#slideWidth === 0 && this.#gap === 0) {
      this.#slideWidth = 0;
      this.#gap = 0;
    }

    // Инициализируем опциональные параметры, если они еще не были инициализированы
    if (!this._pagination && !this._btnPrev && !this._btnNext && this._options) {
      this._pagination = this.findElement(this._options.pagination);
      this._btnPrev = this.findElement(this._options.btnPrev);
      this._btnNext = this.findElement(this._options.btnNext);
    }

    this.#destroyed = false;
    this._currentIndex = 0;
    this.#isDragging = false;
    this.#translateX = 0;
    this.#prevTranslate = 0;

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
