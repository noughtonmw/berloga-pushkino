(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const header = $('.header');
  const menuButton = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  const closeMenu = () => { menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Открыть меню'); mobileNav.hidden = true; document.body.classList.remove('menu-open'); header.classList.remove('menu-expanded', 'is-hidden'); };
  menuButton.addEventListener('click', () => {
    const opening = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(opening));
    menuButton.setAttribute('aria-label', opening ? 'Закрыть меню' : 'Открыть меню');
    mobileNav.hidden = !opening;
    document.body.classList.toggle('menu-open', opening);
    header.classList.toggle('menu-expanded', opening);
    header.classList.remove('is-hidden');
  });
  $$('a', mobileNav).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  const food = [
    { name: 'Сырные палочки', text: 'Под хрустящей корочкой тянется горячий сыр.', meta: '180 г · 320 ₽' },
    { name: 'Куриные крылья', text: 'Румяные горячие крылья подойдут, когда хочется подкрепиться.', meta: '250 г · 390 ₽' },
    { name: 'Картофель фри', text: 'Поставьте картофель в центр стола и поделитесь с друзьями.', meta: '150 г · 220 ₽' },
    { name: 'Гренки с чесноком', text: 'Хрустящие чесночные гренки удобно разделить на компанию.', meta: '150 г · 240 ₽' }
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
    friends: { image: 'assets/interior-8.webp', alt: 'Уютный уголок с диванами для компании', caption: 'За этим столом удобно собраться с друзьями' },
    match: { image: 'assets/interior-10.webp', alt: 'Телевизор для спортивных трансляций рядом с диванной зоной', caption: 'Трансляция на телевизоре в диванной зоне' },
    games: { image: 'assets/interior-9.webp', alt: 'Настольный футбол в Берлоге', caption: 'Настольный футбол для дружеских соревнований' },
    karaoke: { image: 'assets/interior-8.webp', alt: 'Стол для компании в Берлоге', caption: 'По выходным можно собраться на караоке' }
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
    light: { title: 'Светлое с мягкой горчинкой', text: 'Золотистый цвет, мягкий солодовый вкус и знакомая хмелевая горчинка.', alt: 'Бокал светлого напитка' },
    wheat: { title: 'Пшеничное с мягким вкусом', text: 'Пшеничный характер, плотная пена и деликатный аромат подойдут тем, кто любит мягкий вкус.', alt: 'Бокал пшеничного напитка' },
    dark: { title: 'Тёмное с обжаренным солодом', text: 'Глубокий цвет, вкус обжаренного солода и насыщенное послевкусие отличают тёмные сорта.', alt: 'Бокал тёмного напитка' }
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

  // Reveal only content that is outside the viewport. No-JS content stays visible.
  if (!reduceMotion) {
    $('.hero-copy').classList.add('is-introduced');
    $('.hero-plaques').classList.add('is-introduced');
    if ('IntersectionObserver' in window) {
      const reveals = $$('.section-heading h2, .section-heading > p, .atmosphere-intro h2, .atmosphere-intro > p, .food-info, .evening-photo, .evening-options, .drink-copy h2, .drink-copy > p, .drink-tabs, .drink-description, .drink-controls, .private-zone-copy h2, .private-zone-copy > p, .private-zone-copy > .button, .private-zone-photo, .gallery-grid figure, .offer-copy h2, .offer-copy > p, .offer-copy > .button, .hosts-photo, .hosts-copy h2, .hosts-copy > p, .hosts-copy blockquote, .hosts-copy > .button, .contact-top h2, .contact-phone, .contact-address, .contact-invite, .social-block');
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: .12, rootMargin: '0px' });
      reveals.forEach((element, index) => {
        if (element.getBoundingClientRect().top >= innerHeight) {
          element.style.setProperty('--reveal-delay', (index % 3 * 70) + 'ms');
          element.classList.add('reveal-pending', 'reveal-ready');
          revealObserver.observe(element);
        }
      });
      const inkObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-written');
            inkObserver.unobserve(entry.target);
          }
        });
      }, { threshold: .12, rootMargin: '0px' });
      $$('h1 em, h2 em').forEach(element => {
        element.style.setProperty('--ink-steps', String(Math.max(12, [...element.textContent.trim()].length)));
        element.classList.add('ink-ready');
        inkObserver.observe(element);
      });
    }
  }

  const hero = $('.hero');
  const offer = $('.offer');
  let heroInView = true, offerInView = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === hero) heroInView = entry.isIntersecting;
        if (entry.target === offer) offerInView = entry.isIntersecting;
      });
    }).observe(hero);
    new IntersectionObserver(entries => { offerInView = entries[0].isIntersecting; }).observe(offer);
  }
  let previousScroll = Math.max(0, window.scrollY);
  let scrollTicking = false;
  const mobileViewport = window.matchMedia('(max-width: 760px)');
  const updateScroll = () => {
    const currentScroll = Math.max(0, window.scrollY);
    const delta = currentScroll - previousScroll;
    header.classList.toggle('is-scrolled', currentScroll > 40);
    const menuOpen = menuButton.getAttribute('aria-expanded') === 'true';
    const headerFocused = header.contains(document.activeElement);
    if (currentScroll < 90 || menuOpen || headerFocused || delta < -2) header.classList.remove('is-hidden');
    else if (delta > 2) header.classList.add('is-hidden');
    if (!reduceMotion) {
      if (heroInView) {
        const progress = Math.max(0, Math.min(1, currentScroll / hero.offsetHeight));
        hero.style.setProperty('--glass-tilt', (progress * (mobileViewport.matches ? 2 : 4.5)) + 'deg');
        hero.style.setProperty('--flight-rise', (-progress * (mobileViewport.matches ? 45 : 95)) + 'px');
        hero.style.setProperty('--flight-opacity', String(.65 - progress * .15));
      }
      if (offerInView) {
        const bounds = offer.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
        offer.style.setProperty('--plate-shift', (progress * 28 - 14) + 'px');
      }
    }
    previousScroll = currentScroll;
    scrollTicking = false;
  };
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();
})();
