/* ==========================================================================
   vibe.portfolio — интерактивность: меню, модальные окна, калькулятор заказа
   Чистый JavaScript без библиотек. Все расчёты выполняются в браузере.
   ========================================================================== */

(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Шапка: мобильное меню и фон при прокрутке
     ------------------------------------------------------------------------ */

  const header = $('#header');
  const menuToggle = $('#menu-toggle');
  const nav = $('#primary-nav');

  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      setMenu(false);
    }
  });

  document.addEventListener('click', (event) => {
    if (
      nav.classList.contains('is-open') &&
      event.target instanceof Element &&
      !event.target.closest('#primary-nav') &&
      !event.target.closest('#menu-toggle')
    ) {
      setMenu(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820 && nav.classList.contains('is-open')) {
      setMenu(false);
    }
  });

  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ------------------------------------------------------------------------
     Проекты и модальное окно с разбором
     ------------------------------------------------------------------------ */

  const projects = {
    coffee: {
      kicker: '01 · Лендинг для кофейни',
      title: 'Лендинг «Пар»',
      summary: 'Одностраничник для небольшой кофейни: атмосфера, меню и заявка на самовывоз, которую удобно оставить с телефона.',
      tags: ['HTML/CSS/JS'],
      facts: [
        { label: 'Срок концепта', value: '4 дня' },
        { label: 'Акцент', value: 'Адаптив и атмосфера' },
        { label: 'Результат', value: 'Лендинг с формой заявки' }
      ],
      task: 'У кофейни не было сайта: гость не мог заранее посмотреть меню и оставить заказ. Нужна была простая страница, которую легко открыть с телефона и без долгой загрузки.',
      steps: [
        'Собрал структуру: первый экран, меню, история кофейни и форма заявки.',
        'Сверстал адаптивную сетку без фреймворков и добавил лёгкие анимации появления.',
        'Подключил валидацию формы и понятное состояние после отправки заявки.'
      ],
      ai: 'ИИ помог с черновой структурой секций, вариантами текстов и быстрым рефакторингом CSS. Логику формы, адаптив и финальную вёрстку проверял вручную.',
      stack: 'HTML5 · CSS3 · JavaScript · без внешних библиотек',
      calcType: 'landing'
    },
    cleaner: {
      kicker: '02 · Веб-утилита',
      title: 'Утилита «Прайс-клинер»',
      summary: 'Инструмент для наведения порядка в товарных прайсах: приводит цены и названия к единому виду, ищет дубли и собирает итоговую таблицу.',
      tags: ['Python', 'HTML/CSS/JS'],
      facts: [
        { label: 'Срок концепта', value: '6 дней' },
        { label: 'Акцент', value: 'Чистые данные без дублей' },
        { label: 'Результат', value: 'Таблица CSV/XLSX и отчёт' }
      ],
      task: 'Поставщики присылали таблицы с разной структурой: лишние пробелы, цены текстом, повторы. Сводить всё вручную было долго и легко ошибиться в цифрах.',
      steps: [
        'Написал парсер, который приводит колонки, названия и цены к единому виду.',
        'Добавил поиск дублей по артикулу и отчёт о найденных расхождениях.',
        'Собрал простой веб-интерфейс: загрузить файл — посмотреть сводку — скачать чистый результат.'
      ],
      ai: 'ИИ помог разобрать нестандартные форматы таблиц и подсказать граничные случаи. Тестовые наборы данных и проверку логики делал самостоятельно.',
      stack: 'Python · HTML/CSS/JS · openpyxl',
      calcType: 'utility'
    },
    bot: {
      kicker: '03 · Telegram-бот с ИИ',
      title: 'Бот «Конспект»',
      summary: 'Бот-помощник, который читает присланный текст или файл и возвращает короткую выжимку по пунктам — прямо в переписке.',
      tags: ['Python', 'AI', 'Telegram API'],
      facts: [
        { label: 'Срок концепта', value: '5 дней' },
        { label: 'Акцент', value: 'Тезисы до 5 пунктов' },
        { label: 'Результат', value: 'Рабочий сценарий в Telegram' }
      ],
      task: 'Нужно быстро вытаскивать главное из длинных заметок и статей прямо в Telegram — без переключения между сервисами и копирования текста туда-сюда.',
      steps: [
        'Собрал сценарий: команды /start и /help, приём текста или файла, выдача тезисов.',
        'Подключил LLM через API и продумал системный промпт, чтобы ответы были короткими и по делу.',
        'Добавил ограничение длины запроса и понятные сообщения об ошибках.'
      ],
      ai: 'ИИ — ядро продукта: он выделяет тезисы. Промпт, сценарий диалога и обработку исключений проектировал вручную.',
      stack: 'Python · aiogram · LLM API',
      calcType: 'bot'
    }
  };

  const modal = $('#project-modal');
  const modalScroll = $('#modal-scroll');
  const modalCover = $('#modal-cover');
  const modalKicker = $('#modal-kicker');
  const modalTitle = $('#modal-title');
  const modalSummary = $('#modal-summary');
  const modalTags = $('#modal-tags');
  const modalFacts = $('#modal-facts');
  const modalTask = $('#modal-task');
  const modalSteps = $('#modal-steps');
  const modalAi = $('#modal-ai');
  const modalStack = $('#modal-stack');
  const modalCalc = $('#modal-calc');
  const modalClose = $('#modal-close');

  let lastFocusedElement = null;
  let activeCalcType = 'landing';
  let pendingCalcType = null;

  function createIconUse(iconId) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#${iconId}`);
    svg.append(use);
    return svg;
  }

  function fillProjectModal(project) {
    modalKicker.textContent = project.kicker;
    modalTitle.textContent = project.title;
    modalSummary.textContent = project.summary;
    modalTask.textContent = project.task;
    modalAi.textContent = project.ai;
    modalStack.textContent = project.stack;

    modalTags.replaceChildren();
    project.tags.forEach((tag) => {
      const item = document.createElement('li');
      item.textContent = tag;
      modalTags.append(item);
    });

    modalFacts.replaceChildren();
    project.facts.forEach((fact) => {
      const block = document.createElement('div');
      const label = document.createElement('span');
      const value = document.createElement('strong');
      block.className = 'fact';
      label.textContent = fact.label;
      value.textContent = fact.value;
      block.append(label, value);
      modalFacts.append(block);
    });

    modalSteps.replaceChildren();
    project.steps.forEach((step) => {
      const item = document.createElement('li');
      item.textContent = step;
      modalSteps.append(item);
    });
  }

  function openProject(key, trigger) {
    const project = projects[key];
    if (!project) return;

    setMenu(false);
    lastFocusedElement = trigger || document.activeElement;
    pendingCalcType = null;
    activeCalcType = project.calcType;

    fillProjectModal(project);

    modalCover.replaceChildren();
    const sourceCover = document.querySelector(`[data-cover="${key}"]`);
    if (sourceCover) {
      const coverClone = sourceCover.cloneNode(true);
      coverClone.classList.add('project-card__cover--modal');
      coverClone.removeAttribute('data-cover');
      coverClone.setAttribute('aria-hidden', 'true');
      modalCover.append(coverClone);
    }

    modalScroll.scrollTop = 0;

    if (typeof modal.showModal === 'function') {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }

    document.documentElement.classList.add('modal-open');
  }

  function goToCalculatorWithType(targetType) {
    const typeRadio = calcForm.querySelector(`input[name="project-type"][value="${targetType}"]`);
    if (typeRadio) {
      typeRadio.checked = true;
      resetCopyState();
      updateEstimate(false);
    }

    // Переход из модального окна делаем мгновенным: так он срабатывает
    // предсказуемо и не зависит от плавной прокрутки и фокуса dialog.
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    calculatorSection.scrollIntoView({ block: 'start' });
    root.style.scrollBehavior = previousScrollBehavior;

    if (typeRadio) {
      typeRadio.focus({ preventScroll: true });
    }
  }

  let closeTimer = null;

  function closeModal() {
    if (!modal.open) return;

    document.documentElement.classList.remove('modal-open');
    if (typeof modal.close === 'function') {
      modal.close();
    } else {
      modal.removeAttribute('open');
    }

    // Не полагаемся на событие close: в некоторых встроенных браузерах
    // dialog.close() не доставляет его. Сами завершаем закрытие после того,
    // как браузер уберёт окно из верхнего слоя.
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (pendingCalcType) {
        const targetType = pendingCalcType;
        pendingCalcType = null;
        lastFocusedElement = null;
        goToCalculatorWithType(targetType);
        return;
      }

      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus({ preventScroll: true });
      }
      lastFocusedElement = null;
    }, 50);
  }

  $$('[data-project]').forEach((button) => {
    button.addEventListener('click', () => openProject(button.dataset.project, button));
  });

  modalClose.addEventListener('click', () => {
    pendingCalcType = null;
    closeModal();
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      pendingCalcType = null;
      closeModal();
    }
  });

  // Закрытие по Escape ведём через свою функцию, чтобы вернуть фокус
  // и не зависеть от нативного события cancel.
  modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    pendingCalcType = null;
    closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.open) {
      event.preventDefault();
      pendingCalcType = null;
      closeModal();
    }
  });

  modalCalc.addEventListener('click', () => {
    pendingCalcType = activeCalcType;
    closeModal();
  });

  /* ------------------------------------------------------------------------
     Калькулятор заказа
     ------------------------------------------------------------------------ */

  const calcForm = $('#calc-form');
  const calculatorSection = $('#calculator');
  const priceEl = $('#estimate-price');
  const totalEl = $('#estimate-total');
  const daysEl = $('#estimate-days');
  const chipsEl = $('#estimate-chips');
  const breakdownEl = $('#estimate-breakdown');
  const includedEl = $('#estimate-included');
  const estimateLive = $('#estimate-live');
  const copyButton = $('#copy-estimate');
  const copyLabel = $('#copy-label');

  const typeConfig = {
    landing: {
      label: 'Лендинг',
      price: 2500,
      days: 4,
      includes: [
        'Адаптив под телефон и планшет',
        'Базовая анимация и hover-эффекты',
        'Форма заявки или кнопка в Telegram',
        'Помощь с запуском на хостинге'
      ]
    },
    utility: {
      label: 'Веб-утилита',
      price: 3500,
      days: 6,
      includes: [
        'Понятный веб-интерфейс',
        'Основная логика обработки',
        'Экспорт результата в файл',
        'Короткая инструкция по запуску'
      ]
    },
    bot: {
      label: 'Telegram-бот',
      price: 3000,
      days: 5,
      includes: [
        'Сценарий диалога и команды',
        'Меню и кнопки в Telegram',
        'Обработка ошибок и лимитов',
        'Помощь с первым запуском'
      ]
    }
  };

  const urgencyConfig = {
    standard: { label: 'Обычная', multiplier: 1, speed: 1 },
    fast: { label: 'Поскорее', multiplier: 1.15, speed: 0.75 },
    urgent: { label: 'Срочно', multiplier: 1.35, speed: 0.5 }
  };

  const numberFormat = new Intl.NumberFormat('ru-RU');
  let currentEstimate = null;
  let copyResetTimer = null;

  function formatMoney(value) {
    return `${numberFormat.format(value)} ₽`;
  }

  function formatMoneyPlain(value) {
    return `${numberFormat.format(value).replace(/\u00A0/g, ' ')} ₽`;
  }

  function formatMultiplier(value) {
    return numberFormat.format(value);
  }

  function pluralize(count, one, few, many) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function pluralDays(count) {
    return pluralize(count, 'день', 'дня', 'дней');
  }

  function pluralOptions(count) {
    return pluralize(count, 'опция', 'опции', 'опций');
  }

  function getSelectedExtras() {
    return $$('input[name="extra"]:checked', calcForm).map((input) => {
      const labelEl = input.closest('.extra')?.querySelector('.extra__text strong');
      return {
        label: labelEl ? labelEl.textContent.trim() : 'Опция',
        price: Number(input.dataset.price) || 0,
        days: Number(input.dataset.days) || 0
      };
    });
  }

  function computeEstimate() {
    const typeInput = calcForm.querySelector('input[name="project-type"]:checked');
    const urgencyInput = calcForm.querySelector('input[name="urgency"]:checked');
    const base = typeConfig[typeInput ? typeInput.value : 'landing'] || typeConfig.landing;
    const urgency = urgencyConfig[urgencyInput ? urgencyInput.value : 'standard'] || urgencyConfig.standard;
    const extras = getSelectedExtras();

    const extrasPrice = extras.reduce((sum, extra) => sum + extra.price, 0);
    const extrasDays = extras.reduce((sum, extra) => sum + extra.days, 0);
    const subtotal = base.price + extrasPrice;
    const total = Math.round((subtotal * urgency.multiplier) / 100) * 100;
    const days = Math.max(1, Math.ceil((base.days + extrasDays) * urgency.speed));
    const urgencyExtra = total - subtotal;

    return { base, urgency, extras, subtotal, total, days, urgencyExtra };
  }

  function appendBreakdownRow(label, value) {
    const item = document.createElement('li');
    const name = document.createElement('span');
    const amount = document.createElement('b');
    name.textContent = label;
    amount.textContent = value;
    item.append(name, amount);
    breakdownEl.append(item);
  }

  function renderEstimate(estimate) {
    priceEl.textContent = formatMoney(estimate.total);
    totalEl.textContent = formatMoney(estimate.total);
    daysEl.textContent = `${estimate.days} ${pluralDays(estimate.days)}`;

    // Чипы с параметрами заказа
    chipsEl.replaceChildren();
    const chips = [
      { text: estimate.base.label, className: 'chip chip--accent' },
      {
        text: estimate.urgency.label,
        className: estimate.urgency.multiplier > 1 ? 'chip chip--blue' : 'chip'
      }
    ];
    if (estimate.extras.length > 0) {
      chips.push({
        text: `${estimate.extras.length} ${pluralOptions(estimate.extras.length)}`,
        className: 'chip'
      });
    }
    chips.forEach((chip) => {
      const item = document.createElement('li');
      item.className = chip.className;
      item.textContent = chip.text;
      chipsEl.append(item);
    });

    // Разбивка стоимости
    breakdownEl.replaceChildren();
    appendBreakdownRow(estimate.base.label, formatMoney(estimate.base.price));
    estimate.extras.forEach((extra) => {
      appendBreakdownRow(extra.label, `+${formatMoney(extra.price)}`);
    });
    if (estimate.urgency.multiplier > 1) {
      appendBreakdownRow(
        `Срочность «${estimate.urgency.label}» ×${formatMultiplier(estimate.urgency.multiplier)}`,
        `+${formatMoney(estimate.urgencyExtra)}`
      );
    }

    // Что уже входит в базовую стоимость
    includedEl.replaceChildren();
    estimate.base.includes.forEach((text) => {
      const item = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = text;
      item.append(createIconUse('icon-check'), label);
      includedEl.append(item);
    });
  }

  function updateEstimate(announce = false) {
    currentEstimate = computeEstimate();
    renderEstimate(currentEstimate);
    if (announce) {
      estimateLive.textContent = `Примерная стоимость: ${formatMoneyPlain(currentEstimate.total)}. Срок: ${currentEstimate.days} ${pluralDays(currentEstimate.days)}.`;
    }
  }

  function buildEstimateText(estimate) {
    const optionsText = estimate.extras.length > 0
      ? estimate.extras.map((extra) => extra.label).join(', ')
      : 'без дополнительных опций';

    return [
      'Смета · vibe.portfolio',
      `Проект: ${estimate.base.label}`,
      `Срочность: ${estimate.urgency.label}`,
      `Опции: ${optionsText}`,
      `Срок: ~${estimate.days} ${pluralDays(estimate.days)}`,
      `Стоимость: ~${formatMoneyPlain(estimate.total)}`,
      '',
      'Что входит:',
      ...estimate.base.includes.map((item) => `— ${item}`),
      '',
      'Расчёт ориентировочный и не является офертой.'
    ].join('\n');
  }

  function resetCopyState() {
    window.clearTimeout(copyResetTimer);
    copyButton.classList.remove('is-copied');
    copyLabel.textContent = 'Скопировать смету';
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.focus();
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    textarea.remove();
    return copied;
  }

  async function copyEstimate() {
    if (!currentEstimate) updateEstimate(false);
    const text = buildEstimateText(currentEstimate);
    let copied = false;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }

    if (!copied) copied = fallbackCopy(text);

    resetCopyState();

    if (copied) {
      copyLabel.textContent = 'Смета скопирована';
      copyButton.classList.add('is-copied');
      estimateLive.textContent = 'Смета скопирована в буфер обмена.';
    } else {
      copyLabel.textContent = 'Не удалось скопировать';
      estimateLive.textContent = 'Не удалось скопировать смету. Попробуйте ещё раз.';
    }

    copyResetTimer = window.setTimeout(resetCopyState, 2400);
  }

  calcForm.addEventListener('change', () => {
    resetCopyState();
    updateEstimate(true);
  });

  calcForm.addEventListener('reset', () => {
    window.setTimeout(() => {
      resetCopyState();
      updateEstimate(true);
    }, 0);
  });

  copyButton.addEventListener('click', copyEstimate);

  updateEstimate(false);
})();
