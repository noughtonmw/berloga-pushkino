(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const menuButton = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  const closeMenu = () => { menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Открыть меню'); mobileNav.hidden = true; document.body.classList.remove('menu-open'); };
  menuButton.addEventListener('click', () => {
    const opening = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(opening));
    menuButton.setAttribute('aria-label', opening ? 'Закрыть меню' : 'Открыть меню');
    mobileNav.hidden = !opening;
    document.body.classList.toggle('menu-open', opening);
  });
  $$('a', mobileNav).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  const food = [
    { name: 'Сырные палочки', text: 'Хрустящая корочка.\nТягучий сыр внутри.', meta: '180 г · 320 ₽' },
    { name: 'Куриные крылья', text: 'Горячие, румяные.\nСамое время подкрепиться.', meta: '250 г · 390 ₽' },
    { name: 'Картофель фри', text: 'В центр стола,\nрядом с любимым соусом.', meta: '150 г · 220 ₽' },
    { name: 'Гренки с чесноком', text: 'Для длинных разговоров\nи любителей похрустеть.', meta: '150 г · 240 ₽' }
  ];
  let foodIndex = 0;
  const carousel = $('.food-carousel');
  const plates = $$('.food-plate');
  function showFood(index) {
    foodIndex = (index + food.length) % food.length;
    plates.forEach((plate, i) => {
      const position = (i - foodIndex + food.length) % food.length;
      plate.className = 'food-plate ' + ['is-active', 'is-next', 'is-away', 'is-prev'][position];
      plate.setAttribute('aria-hidden', String(position !== 0));
    });
    $('#food-name').textContent = food[foodIndex].name;
    $('#food-description').textContent = food[foodIndex].text.replace('\n', ' ');
    $('#food-meta').textContent = food[foodIndex].meta;
    $('#food-index').textContent = String(foodIndex + 1).padStart(2, '0');
    $('.index-line i').style.transform = 'scaleX(' + ((foodIndex + 1) / food.length) + ')';
    if (!reduceMotion) $('.food-info').animate([{ opacity: .3, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  $('.previous', carousel).addEventListener('click', () => showFood(foodIndex - 1));
  $('.next', carousel).addEventListener('click', () => showFood(foodIndex + 1));
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); showFood(foodIndex + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  showFood(0);
  let touchStart = null;
  $('.food-stage').addEventListener('pointerdown', e => { if (e.isPrimary) touchStart = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  window.addEventListener('pointerup', e => {
    if (!touchStart || e.pointerId !== touchStart.id) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) showFood(foodIndex + (dx < 0 ? 1 : -1));
    touchStart = null;
  });
  window.addEventListener('pointercancel', () => { touchStart = null; });

  const plans = {
    friends: { image: 'assets/interior-8.webp', alt: 'Уютный уголок с диванами для компании', caption: 'Свой стол. Свои люди.' },
    match: { image: 'assets/interior-10.webp', alt: 'Телевизор для спортивных трансляций рядом с диванной зоной', caption: 'За наших. Вместе.' },
    games: { image: 'assets/interior-9.webp', alt: 'Настольный футбол в Берлоге', caption: 'Вечер с азартом.' },
    karaoke: { image: 'assets/interior-8.webp', alt: 'Стол для компании в Берлоге', caption: 'Ваш выход.' }
  };
  $$('[data-plan]').forEach(button => button.addEventListener('click', () => {
    $$('[data-plan]').forEach(b => {
      const selected = b === button;
      b.setAttribute('aria-expanded', String(selected));
      b.closest('.evening-option').classList.toggle('is-open', selected);
      document.getElementById(b.getAttribute('aria-controls')).hidden = !selected;
    });
    const plan = plans[button.dataset.plan];
    const image = $('#evening-image');
    image.src = plan.image;
    image.alt = plan.alt;
    $('#evening-caption').textContent = plan.caption;
    if (!reduceMotion) image.animate([{ opacity: .4, transform: 'scale(1.025)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
  }));

  const drinks = {
    light: { title: 'Лёгкое начало вечера', text: 'Золотистый цвет, мягкий солодовый вкус и знакомая хмелевая горчинка.', alt: 'Бокал светлого напитка' },
    wheat: { title: 'Мягкое и округлое', text: 'Пшеничный характер, мягкая пена и деликатный аромат. Для тех, кто любит вкус помягче.', alt: 'Бокал пшеничного напитка' },
    dark: { title: 'Вкус с характером', text: 'Глубокий цвет, обжаренный солод и насыщенное послевкусие. Хорошо подходит к неспешному разговору.', alt: 'Бокал тёмного напитка' }
  };
  const drinkTabs = $$('.drink-tabs [role=tab]');
  const drinkImages = $$('.drink-glass');
  const drinkStage = $('.drink-visual');
  let drinkIndex = 0;
  // Every image keeps its own DOM layer. Returning to a drink never changes src
  // or waits for a new decode; the same CSS transition handles every direction.
  function prepareDrinks() {
    drinkImages.forEach(image => {
      image.loading = 'eager';
      if (typeof image.decode === 'function') image.decode().catch(() => {});
    });
  }
  if ('IntersectionObserver' in window) {
    const drinkLoader = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { prepareDrinks(); drinkLoader.disconnect(); }
    }, { rootMargin: '700px 0px' });
    drinkLoader.observe($('.drinks'));
  } else prepareDrinks();
  function selectDrink(button, focus = false) {
    drinkIndex = drinkTabs.indexOf(button);
    drinkTabs.forEach(b => { const selected = b === button; b.setAttribute('aria-selected', String(selected)); b.tabIndex = selected ? 0 : -1; });
    const key = button.dataset.drink;
    const drink = drinks[key];
    drinkImages.forEach((image, index) => {
      const position = (index - drinkIndex + drinkImages.length) % drinkImages.length;
      image.className = 'drink-glass ' + ['is-active', 'is-next', 'is-prev'][position];
      image.setAttribute('aria-hidden', String(position !== 0));
    });
    $('.drinks').dataset.activeDrink = key;
    $('#drink-panel').setAttribute('aria-labelledby', button.id);
    $('#drink-panel h3').textContent = drink.title;
    $('#drink-panel p').textContent = drink.text;
    if (focus) button.focus();
  }
  drinkTabs.forEach((button, i) => {
    button.addEventListener('click', () => selectDrink(button));
    button.addEventListener('keydown', e => {
      let next;
      if (e.key === 'ArrowRight') next = (i + 1) % drinkTabs.length;
      if (e.key === 'ArrowLeft') next = (i - 1 + drinkTabs.length) % drinkTabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = drinkTabs.length - 1;
      if (next !== undefined) { e.preventDefault(); selectDrink(drinkTabs[next], true); }
    });
  });
  const moveDrink = direction => selectDrink(drinkTabs[(drinkIndex + direction + drinkTabs.length) % drinkTabs.length]);
  $('.drink-previous').addEventListener('click', () => moveDrink(-1));
  $('.drink-next').addEventListener('click', () => moveDrink(1));
  drinkStage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); moveDrink(e.key === 'ArrowRight' ? 1 : -1); }
    if (e.key === 'Home') { e.preventDefault(); selectDrink(drinkTabs[0]); }
    if (e.key === 'End') { e.preventDefault(); selectDrink(drinkTabs[drinkTabs.length - 1]); }
  });
  let drinkPointer = null;
  drinkStage.addEventListener('pointerdown', e => {
    if (e.isPrimary) drinkPointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  window.addEventListener('pointerup', e => {
    if (!drinkPointer || drinkPointer.id !== e.pointerId) return;
    const dx = e.clientX - drinkPointer.x, dy = e.clientY - drinkPointer.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) moveDrink(dx < 0 ? 1 : -1);
    drinkPointer = null;
  });
  window.addEventListener('pointercancel', () => { drinkPointer = null; });
  selectDrink(drinkTabs[0]);

  if ('IntersectionObserver' in window) {
    const call = $('.mobile-call');
    let heroVisible = true, contactsVisible = false;
    const callObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.target.classList.contains('hero')) heroVisible = entry.isIntersecting; else contactsVisible = entry.isIntersecting; });
      call.classList.toggle('is-hidden', heroVisible || contactsVisible);
    }, { threshold: .12 });
    call.classList.add('is-hidden');
    callObserver.observe($('.hero')); callObserver.observe($('.contacts'));

    if (!reduceMotion) {
      const reveals = $$('.section-heading, .atmosphere-intro, .evening-photo, .evening-options, .drink-copy, .private-zone-copy, .private-zone-photo, .gallery-grid figure, .offer-copy, .hosts-photo, .hosts-copy, .contact-top, .contact-bottom');
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('reveal-visible'); observer.unobserve(entry.target); } });
      }, { threshold: .1, rootMargin: '0px 0px -25px 0px' });
      reveals.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal-pending'); requestAnimationFrame(() => el.classList.add('reveal-ready')); observer.observe(el); } });
    }
  }

  if (!reduceMotion && window.matchMedia('(min-width: 761px)').matches) {
    let ticking = false;
    let offerInView = false;
    const offer = $('.offer');
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { offerInView = entries[0].isIntersecting; }).observe(offer);
    window.addEventListener('scroll', () => {
      if (ticking || !offerInView) return;
      ticking = true;
      requestAnimationFrame(() => {
        const bounds = offer.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
        offer.style.setProperty('--plate-shift', (progress * 28 - 14) + 'px');
        ticking = false;
      });
    }, { passive: true });
  }
})();
