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

  const screen = $('.scene-screen');
  const captions = { match: 'За наших!', music: 'Любимая играет', evening: 'Свои в сборе' };
  $$('.remote button').forEach(button => button.addEventListener('click', () => {
    $$('.remote button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    screen.dataset.channel = button.dataset.channel;
    $('.screen-caption').textContent = captions[button.dataset.channel];
    screen.setAttribute('aria-label', captions[button.dataset.channel]);
    if (!reduceMotion) screen.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }));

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
  function selectDrink(button, focus = false) {
    drinkTabs.forEach(b => { const selected = b === button; b.setAttribute('aria-selected', String(selected)); b.tabIndex = selected ? 0 : -1; });
    const key = button.dataset.drink;
    const drink = drinks[key];
    $('#drink-image').dataset.drink = key;
    $('#drink-image').alt = drink.alt;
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
      const reveals = $$('.section-heading, .atmosphere-intro, .evening-photo, .evening-options, .drink-copy, .gallery-grid figure, .offer-copy, .hosts-photo, .hosts-copy, .contact-top, .contact-bottom');
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('reveal-visible'); observer.unobserve(entry.target); } });
      }, { threshold: .1, rootMargin: '0px 0px -25px 0px' });
      reveals.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal-pending'); requestAnimationFrame(() => el.classList.add('reveal-ready')); observer.observe(el); } });
    }
  }

  if (!reduceMotion && window.matchMedia('(min-width: 761px)').matches) {
    let ticking = false;
    let heroInView = true;
    const hero = $('.hero');
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { heroInView = entries[0].isIntersecting; }).observe(hero);
    window.addEventListener('scroll', () => {
      if (ticking || !heroInView) return;
      ticking = true;
      requestAnimationFrame(() => {
        const progress = Math.min(window.scrollY / hero.offsetHeight, 1);
        $('.beer-float').style.setProperty('--beer-y', (progress * 65) + 'px');
        $('.beer-float').style.setProperty('--beer-r', (-8 + progress * 13) + 'deg');
        ticking = false;
      });
    }, { passive: true });
  }
})();
