const STORAGE_CART_KEY = 'drive_moto_cart_v1';
const STORAGE_FAV_KEY = 'drive_moto_fav_v1';

let toastTimer = null;

// форматирование цены с пробелами
function formatPrice(val) {
  return Number(val || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// экранирование строк перед вставкой в html
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// работа с localstorage
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // если хранилище недоступно, просто пропускаем
  }
}

// всплывающее уведомление снизу
function showToast(message) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('toast--visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('toast--visible');
  }, 2600);
}

// собираем данные товара из карточки
function extractProductFromCard(el) {
  const card = el.closest('.product-card');
  if (card) {
    const id = card.dataset.id || card.querySelector('.product-card__title')?.textContent.trim() || 'item';
    const title = card.querySelector('.product-card__title')?.textContent.trim() || 'Товар DRIVE MOTO';
    const img = card.querySelector('.product-card__image-link img')?.getAttribute('src') || 'images/product/hidro-1.png';
    const priceAttr = Number(card.dataset.price);
    const priceText = card.querySelector('.product-card__price')?.textContent.replace(/\D/g, '');
    const price = Number.isFinite(priceAttr) && priceAttr > 0 ? priceAttr : Number(priceText || 0);
    return { id, title, price, img };
  }

  return {
    id: el.dataset.id || el.dataset.title || 'item',
    title: el.dataset.title || 'Товар DRIVE MOTO',
    price: Number(el.dataset.price || 0),
    img: el.dataset.img || 'images/product/hidro-large.png',
  };
}

// запуск всех модулей после загрузки страницы
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initFooterAccordion();
  initHeroSlider();
  initSearchTabs();
  initProductTabs();
  initStoreState();
  initShowMoreButtons();
  initSubscribeForm();
  initContactsForm();
  initCatalogFilters();
  initProductPage();
  initNotifyModal();
});

// открытие и закрытие бургер меню
function initMobileMenu() {
  const burgerBtn = document.querySelector('.header__burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const closeMenuBtn = document.querySelector('.mobile-menu__close');
  const mobileOverlay = document.querySelector('.mobile-overlay');

  if (!mobileMenu) return;

  const toggleMenu = (isOpen) => {
    mobileMenu.classList.toggle('mobile-menu--open', isOpen);
    mobileOverlay?.classList.toggle('mobile-overlay--visible', isOpen);
    document.body.classList.toggle('is-menu-open', isOpen);
  };

  burgerBtn?.addEventListener('click', () => toggleMenu(true));
  closeMenuBtn?.addEventListener('click', () => toggleMenu(false));
  mobileOverlay?.addEventListener('click', () => toggleMenu(false));

  mobileMenu.querySelectorAll('a, button[data-open-cart], button[data-open-favorites]').forEach((el) => {
    el.addEventListener('click', () => toggleMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('mobile-menu--open')) {
      toggleMenu(false);
    }
  });
}

// аккордеон в футере на мобилке
function initFooterAccordion() {
  document.querySelectorAll('.footer__col-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.innerWidth > 640) return;
      btn.closest('.footer__col')?.classList.toggle('footer__col--open');
    });
  });
}

// слайдер на главной (кнопки, точки, автопрокрутка)
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slider__slide');
  const dots = document.querySelectorAll('.hero-slider__dot');
  const prevArrow = document.querySelector('.hero-slider__arrow--prev');
  const nextArrow = document.querySelector('.hero-slider__arrow--next');
  const sliderEl = document.querySelector('.hero-slider');
  const slideCount = slides.length || dots.length;

  if (slideCount === 0) return;

  let currentSlide = 0;
  let slideInterval = null;
  let touchStartX = 0;

  const showSlide = (index) => {
    const normalized = ((index % slideCount) + slideCount) % slideCount;
    slides.forEach((slide, i) => {
      slide.classList.toggle('hero-slider__slide--active', i === normalized);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('hero-slider__dot--active', i === normalized);
    });
    currentSlide = normalized;
  };

  const restartAutoplay = () => {
    clearInterval(slideInterval);
    if (slideCount > 1 && !new URLSearchParams(location.search).has('pp')) {
      slideInterval = setInterval(() => showSlide(currentSlide + 1), 6000);
    }
  };

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      showSlide(index);
      restartAutoplay();
    });
  });

  prevArrow?.addEventListener('click', () => {
    showSlide(currentSlide - 1);
    restartAutoplay();
  });

  nextArrow?.addEventListener('click', () => {
    showSlide(currentSlide + 1);
    restartAutoplay();
  });

  sliderEl?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  sliderEl?.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 45) {
      showSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
      restartAutoplay();
    }
  }, { passive: true });

  restartAutoplay();
}

// переключение табов поиска
function initSearchTabs() {
  const searchTabs = document.querySelectorAll('.search-block__tab');
  const searchInput = document.querySelector('.search-block__input');
  const placeholders = {
    'Поиск по номеру': 'Введите номер',
    'Поиск по марке': 'Введите марку',
    'Поиск по названию товара': 'Введите название товара',
  };

  searchTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      searchTabs.forEach((t) => t.classList.remove('search-block__tab--active'));
      tab.classList.add('search-block__tab--active');

      const tabText = tab.textContent.trim();
      if (searchInput && placeholders[tabText]) {
        searchInput.placeholder = placeholders[tabText];
      }
    });
  });
}

// переключение табов и каруселей товаров
function initProductTabs() {
  document.querySelectorAll('.popular-products').forEach((section) => {
    const tabs = section.querySelectorAll('.popular-products__tab');
    const grid = section.querySelector('.popular-products__grid');
    const prevBtn = section.querySelector('.carousel-arrow--prev');
    const nextBtn = section.querySelector('.carousel-arrow--next');

    const rotateGrid = (direction) => {
      if (!grid) return;
      const cards = Array.from(grid.querySelectorAll('.product-card:not(.product-card--hidden)'));
      if (cards.length < 2) return;
      if (direction > 0) {
        grid.appendChild(cards[0]);
      } else {
        grid.insertBefore(cards[cards.length - 1], cards[0]);
      }
    };

    tabs.forEach((tab, tabIndex) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('popular-products__tab--active'));
        tab.classList.add('popular-products__tab--active');

        if (grid) {
          const cards = Array.from(grid.querySelectorAll('.product-card:not(.product-card--hidden)'));
          if (cards.length > 1) {
            const shift = tabIndex % cards.length;
            const rotated = cards.slice(shift).concat(cards.slice(0, shift));
            rotated.forEach((card) => grid.appendChild(card));
          }
        }
      });
    });

    prevBtn?.addEventListener('click', () => rotateGrid(-1));
    nextBtn?.addEventListener('click', () => rotateGrid(1));
  });
}

// создание и управление модалками
function ensureModal(id, title) {
  let modal = document.getElementById(id);
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = id;
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `
    <div class="modal__overlay" data-close-modal></div>
    <div class="modal__dialog">
      <button class="modal__close" type="button" data-close-modal aria-label="Закрыть">&times;</button>
      <h2 class="modal__title">${escapeHtml(title)}</h2>
      <div class="modal__body"></div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => closeModal(modal));
  });
  return modal;
}

function openModal(modal) {
  if (!modal) return;
  modal.classList.add('modal--open');
  document.body.classList.add('is-modal-open');
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('modal--open');
  if (!document.querySelector('.modal--open')) {
    document.body.classList.remove('is-modal-open');
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal--open').forEach((m) => closeModal(m));
  }
});

// корзина и избранное в localstorage
function initStoreState() {
  let cart = readStorage(STORAGE_CART_KEY, []);
  let favs = readStorage(STORAGE_FAV_KEY, []);

  const cartBadge = document.querySelector('.header__cart-badge');
  const favBadge = document.querySelector('[data-favorites-badge]');
  let bumpTimeout = null;

  const updateBadges = (bump = false) => {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartBadge) {
      cartBadge.textContent = String(totalQty);
      if (bump) {
        cartBadge.classList.add('is-bumped');
        clearTimeout(bumpTimeout);
        bumpTimeout = setTimeout(() => cartBadge.classList.remove('is-bumped'), 200);
      }
    }
    if (favBadge) {
      favBadge.textContent = String(favs.length);
      favBadge.classList.toggle('header__action-badge--visible', favs.length > 0);
    }
  };

  const syncFavoriteButtons = () => {
    document.querySelectorAll('.btn-favorite').forEach((btn) => {
      const product = extractProductFromCard(btn);
      const isFav = favs.some((item) => item.id === product.id);
      btn.classList.toggle('btn-favorite--active', isFav);
    });
  };

  const addToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    writeStorage(STORAGE_CART_KEY, cart);
    updateBadges(true);
    showToast(`Добавлено в корзину: ${product.title}`);
  };

  const renderCartModal = () => {
    const modal = ensureModal('cart-modal', 'Корзина');
    const body = modal.querySelector('.modal__body');

    if (cart.length === 0) {
      body.innerHTML = '<p class="modal__empty">Ваша корзина пока пуста. Перейдите в каталог, чтобы выбрать технику или аксессуары.</p>';
      openModal(modal);
      return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    body.innerHTML = `
      <div class="modal__items">
        ${cart.map((item) => `
          <div class="modal__item" data-item-id="${escapeHtml(item.id)}">
            <img class="modal__item-img" src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}">
            <div class="modal__item-info">
              <div class="modal__item-title">${escapeHtml(item.title)}</div>
              <div class="modal__item-price">${formatPrice(item.price)} ₽</div>
            </div>
            <div class="modal__qty">
              <button class="modal__qty-btn" type="button" data-qty-delta="-1" aria-label="Уменьшить">&minus;</button>
              <span>${item.qty}</span>
              <button class="modal__qty-btn" type="button" data-qty-delta="1" aria-label="Увеличить">+</button>
            </div>
            <button class="modal__remove" type="button" data-remove-cart aria-label="Удалить">&times;</button>
          </div>
        `).join('')}
      </div>
      <div class="modal__footer">
        <span class="modal__total">Итого: ${formatPrice(total)} ₽</span>
        <button class="btn btn--primary" type="button" data-checkout-start>Оформить заказ</button>
      </div>
    `;

    body.querySelectorAll('[data-qty-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.closest('.modal__item').dataset.itemId;
        const delta = Number(btn.dataset.qtyDelta);
        const item = cart.find((x) => x.id === id);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
          cart = cart.filter((x) => x.id !== id);
        }
        writeStorage(STORAGE_CART_KEY, cart);
        updateBadges();
        renderCartModal();
      });
    });

    body.querySelectorAll('[data-remove-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.closest('.modal__item').dataset.itemId;
        cart = cart.filter((x) => x.id !== id);
        writeStorage(STORAGE_CART_KEY, cart);
        updateBadges();
        renderCartModal();
      });
    });

    body.querySelector('[data-checkout-start]')?.addEventListener('click', () => {
      body.innerHTML = `
        <form class="modal__form" data-checkout-form>
          <p class="modal__empty" style="padding:0 0 6px;text-align:left;">Сумма заказа: <strong>${formatPrice(total)} ₽</strong>. Оставьте контакты — менеджер свяжется с вами для подтверждения.</p>
          <input class="modal__input" type="text" placeholder="Ваше имя" required>
          <input class="modal__input" type="tel" placeholder="Телефон (+7 ...)" required>
          <input class="modal__input" type="email" placeholder="E-mail" required>
          <button class="btn btn--primary modal__submit" type="submit">Подтвердить заказ</button>
        </form>
      `;
      body.querySelector('[data-checkout-form]')?.addEventListener('submit', (e) => {
        e.preventDefault();
        cart = [];
        writeStorage(STORAGE_CART_KEY, cart);
        updateBadges();
        closeModal(modal);
        showToast('Заказ успешно оформлен! Мы скоро свяжемся с вами.');
      });
    });

    openModal(modal);
  };

  const renderFavoritesModal = () => {
    const modal = ensureModal('favorites-modal', 'Избранное');
    const body = modal.querySelector('.modal__body');

    if (favs.length === 0) {
      body.innerHTML = '<p class="modal__empty">В избранном пока нет товаров. Нажмите на сердечко на любой карточке.</p>';
      openModal(modal);
      return;
    }

    body.innerHTML = `
      <div class="modal__items">
        ${favs.map((item) => `
          <div class="modal__item" data-item-id="${escapeHtml(item.id)}">
            <img class="modal__item-img" src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}">
            <div class="modal__item-info">
              <div class="modal__item-title">${escapeHtml(item.title)}</div>
              <div class="modal__item-price">${item.price > 0 ? `${formatPrice(item.price)} ₽` : 'Нет в наличии'}</div>
            </div>
            ${item.price > 0 ? '<button class="btn btn--primary" type="button" style="padding:10px 14px;font-size:12px;" data-fav-to-cart>В корзину</button>' : ''}
            <button class="modal__remove" type="button" data-remove-fav aria-label="Удалить">&times;</button>
          </div>
        `).join('')}
      </div>
    `;

    body.querySelectorAll('[data-fav-to-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.closest('.modal__item').dataset.itemId;
        const item = favs.find((x) => x.id === id);
        if (item) addToCart(item);
      });
    });

    body.querySelectorAll('[data-remove-fav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.closest('.modal__item').dataset.itemId;
        favs = favs.filter((x) => x.id !== id);
        writeStorage(STORAGE_FAV_KEY, favs);
        updateBadges();
        syncFavoriteButtons();
        renderFavoritesModal();
      });
    });

    openModal(modal);
  };

  document.addEventListener('click', (e) => {
    const cartBtn = e.target.closest('.btn--cart, [data-add-to-cart]');
    if (cartBtn) {
      e.preventDefault();
      addToCart(extractProductFromCard(cartBtn));
      return;
    }

    const favBtn = e.target.closest('.btn-favorite');
    if (favBtn) {
      e.preventDefault();
      const product = extractProductFromCard(favBtn);
      const exists = favs.some((item) => item.id === product.id);
      if (exists) {
        favs = favs.filter((item) => item.id !== product.id);
        showToast('Удалено из избранного');
      } else {
        favs.push(product);
        showToast(`В избранном: ${product.title}`);
      }
      writeStorage(STORAGE_FAV_KEY, favs);
      updateBadges();
      syncFavoriteButtons();
      return;
    }

    if (e.target.closest('[data-open-cart]')) {
      e.preventDefault();
      renderCartModal();
      return;
    }

    if (e.target.closest('[data-open-favorites]')) {
      e.preventDefault();
      renderFavoritesModal();
    }
  });

  updateBadges();
  syncFavoriteButtons();
}

// кнопка показать еще
function initShowMoreButtons() {
  document.querySelectorAll('.btn--more').forEach((btn) => {
    btn.addEventListener('click', () => {
      const container = btn.closest('.popular-products') || btn.closest('.catalog-main') || document;
      const grid = container.querySelector('.catalog-grid');
      if (btn.classList.contains('catalog-more-mobile') && grid) {
        grid.classList.add('is-expanded');
        btn.style.display = 'none';
        return;
      }
      if (btn.classList.contains('popular-products__more-mobile') || (window.innerWidth <= 640 && container.classList.contains('popular-products'))) {
        container.classList.add('is-expanded');
        container.querySelectorAll('.popular-products__grid .product-card').forEach((c) => {
          c.style.display = '';
        });
      }
      const hiddenCards = Array.from(container.querySelectorAll('.product-card--hidden'));
      if (hiddenCards.length === 0) {
        if (window.innerWidth <= 640 && container.classList.contains('popular-products')) {
          btn.style.display = 'none';
        }
        return;
      }

      hiddenCards.slice(0, 4).forEach((card) => {
        card.classList.remove('product-card--hidden');
      });

      if (container.querySelectorAll('.product-card--hidden').length === 0 && window.innerWidth > 640) {
        btn.style.display = 'none';
      }
    });
  });

  document.querySelectorAll('.mobile-carousel-dots').forEach((dotsWrap) => {
    const section = dotsWrap.closest('.popular-products');
    if (!section) return;
    const dots = Array.from(dotsWrap.querySelectorAll('.mobile-carousel-dot'));
    const cards = Array.from(section.querySelectorAll('.popular-products__grid .product-card'));
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        dots.forEach((d) => d.classList.remove('mobile-carousel-dot--active'));
        dot.classList.add('mobile-carousel-dot--active');
        section.classList.remove('is-expanded');
        cards.forEach((card, cIdx) => {
          card.style.display = cIdx === idx ? 'flex' : 'none';
        });
      });
    });
  });
}

// подписка на рассылку в футере
function initSubscribeForm() {
  document.querySelectorAll('.subscribe-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('.subscribe-form__input');
      const email = input ? input.value.trim() : '';

      if (!email || !email.includes('@') || !email.includes('.')) {
        alert('Пожалуйста, введите корректный e-mail (например, name@example.ru).');
        return;
      }

      alert(`Спасибо! Почта ${email} добавлена в рассылку.`);
      form.reset();
    });
  });
}

// форма обратной связи на контактах
function initContactsForm() {
  document.querySelectorAll('.contacts-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.reset();
      showToast('Сообщение отправлено! Менеджер свяжется с вами в ближайшее время.');
    });
  });
}

// модалка сообщить о поступлении
function initNotifyModal() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-notify-product]');
    if (!btn) return;
    e.preventDefault();
    const productName = btn.dataset.notifyProduct || 'выбранный товар';
    const modal = ensureModal('notify-modal', 'Сообщить о поступлении');
    const body = modal.querySelector('.modal__body');
    body.innerHTML = `
      <form class="modal__form" data-notify-form>
        <p class="modal__empty" style="padding:0 0 6px;text-align:left;">Оставьте e-mail, и мы сообщим, когда <strong>${escapeHtml(productName)}</strong> появится в наличии.</p>
        <input class="modal__input" type="email" placeholder="Введите ваш e-mail" required>
        <button class="btn btn--primary modal__submit" type="submit">Подписаться на уведомление</button>
      </form>
    `;
    body.querySelector('[data-notify-form]')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      closeModal(modal);
      showToast('Готово! Сообщим, как только товар поступит на склад.');
    });
    openModal(modal);
  });
}

// фильтры, ползунок цены, сортировка и вид каталога
function initCatalogFilters() {
  const categoryTitles = {
    quad: 'Квадроциклы',
    boats: 'Катера',
    jetski: 'Гидроциклы',
    inflatable: 'Лодки',
    allterrain: 'Вездеходы',
    snowmobile: 'Снегоходы',
    engines: 'Двигатели',
    parts: 'Запчасти',
  };

  const applyCategoryFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const hashMatch = window.location.hash.match(/cat=([a-z]+)/i);
    const activeCat = params.get('cat') || (hashMatch ? hashMatch[1] : null);

    if (activeCat && categoryTitles[activeCat]) {
      const catName = categoryTitles[activeCat];
      const titleEl = document.querySelector('.page-title');
      const crumbEl = document.querySelector('.breadcrumbs__current');
      if (titleEl && document.querySelector('.catalog-grid')) {
        titleEl.textContent = catName;
        document.title = `${catName} - Каталог | DRIVE MOTO`;
      }
      if (crumbEl && document.querySelector('.catalog-grid')) {
        crumbEl.textContent = catName;
      }
      document.querySelectorAll('.menu-categories__item').forEach((item) => {
        const link = item.querySelector('.menu-categories__link');
        const isMatch = link && link.getAttribute('href')?.includes(`cat=${activeCat}`);
        item.classList.toggle('menu-categories__item--active', Boolean(isMatch));
      });
    }
  };

  applyCategoryFromUrl();
  window.addEventListener('hashchange', applyCategoryFromUrl);

  const filterToggle = document.querySelector('.catalog-filter-toggle');
  const filterAside = document.querySelector('.catalog-aside');
  filterToggle?.addEventListener('click', () => {
    const isOpen = filterAside?.classList.toggle('catalog-aside--open');
    filterToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
    const label = filterToggle.querySelector('span');
    if (label) label.textContent = isOpen ? 'Скрыть фильтры' : 'Фильтры';
  });

  document.querySelectorAll('.catalog-aside__tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const tabsWrap = tab.closest('.catalog-aside__tabs');
      tabsWrap?.querySelectorAll('.catalog-aside__tab').forEach((t) => {
        t.classList.remove('catalog-aside__tab--active');
      });
      tab.classList.add('catalog-aside__tab--active');
    });
  });

  document.querySelectorAll('.filter-group__header').forEach((header) => {
    header.addEventListener('click', () => {
      header.closest('.filter-group')?.classList.toggle('filter-group--collapsed');
    });
  });

  document.querySelectorAll('.filter-group__more').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast('Показаны все доступные значения фильтра');
    });
  });

  document.querySelector('.filter-actions__extra')?.addEventListener('click', () => {
    showToast('Все дополнительные параметры уже доступны в списке выше');
  });

  document.querySelectorAll('.catalog-view__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.catalog-view');
      wrap?.querySelectorAll('.catalog-view__btn').forEach((b) => {
        b.classList.remove('catalog-view__btn--active');
      });
      btn.classList.add('catalog-view__btn--active');

      const grid = document.querySelector('.catalog-grid');
      grid?.classList.toggle('catalog-grid--list', btn.dataset.view === 'list');
    });
  });

  document.querySelectorAll('.pagination__link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.pagination__item').forEach((li) => {
        li.classList.remove('pagination__item--active');
      });
      link.closest('.pagination__item')?.classList.add('pagination__item--active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  const grid = document.querySelector('.catalog-grid');
  const sortSelect = document.querySelector('.catalog-sort');
  const filterForm = document.querySelector('.catalog-filter');
  const emptyMsg = document.querySelector('.catalog-empty');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.product-card'));
  const params = new URLSearchParams(window.location.search);
  const urlQuery = (params.get('query') || '').trim().toLowerCase();
  const modelSearchInput = filterForm?.querySelector('.filter-group__search');
  if (urlQuery && modelSearchInput) {
    modelSearchInput.value = params.get('query').trim();
  }

  let selectedPromoTag = '';
  let activeTopTag = '';
  let priceFilterActive = false;

  const rangeMinInput = filterForm?.querySelector('.filter-range__input--min');
  const rangeMaxInput = filterForm?.querySelector('.filter-range__input--max');
  const rangeFill = filterForm?.querySelector('.filter-range__fill');
  const rangeMinLabel = filterForm?.querySelector('.filter-range__min-val');
  const rangeMaxLabel = filterForm?.querySelector('.filter-range__max-val');

  const updatePriceSliderUI = () => {
    if (!rangeMinInput || !rangeMaxInput) return;
    const minLimit = Number(rangeMinInput.min) || 0;
    const maxLimit = Number(rangeMaxInput.max) || 2000000;
    let minVal = Number(rangeMinInput.value);
    let maxVal = Number(rangeMaxInput.value);
    if (minVal > maxVal) [minVal, maxVal] = [maxVal, minVal];

    const leftPct = ((minVal - minLimit) / (maxLimit - minLimit)) * 100;
    const rightPct = 100 - ((maxVal - minLimit) / (maxLimit - minLimit)) * 100;
    if (rangeFill) {
      rangeFill.style.left = `${leftPct}%`;
      rangeFill.style.right = `${rightPct}%`;
    }
    if (rangeMinLabel) rangeMinLabel.textContent = formatPrice(minVal);
    if (rangeMaxLabel) rangeMaxLabel.textContent = formatPrice(maxVal);
  };

  updatePriceSliderUI();

  const applySort = () => {
    const mode = sortSelect ? sortSelect.value : 'popular';
    const sorted = [...cards].sort((a, b) => {
      if (mode === 'price-asc') return Number(a.dataset.price) - Number(b.dataset.price);
      if (mode === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
      return Number(a.dataset.popular) - Number(b.dataset.popular);
    });
    sorted.forEach((card) => grid.appendChild(card));
  };

  const applyFilters = () => {
    const query = modelSearchInput ? modelSearchInput.value.trim().toLowerCase() : '';
    const stockSel = Array.from(filterForm?.querySelectorAll('input[name="stock"]:checked') || []).map((el) => el.value);
    const brandSel = Array.from(filterForm?.querySelectorAll('input[name="brand"]:checked') || []).map((el) => el.value);
    const modelSel = Array.from(filterForm?.querySelectorAll('input[name="model"]:checked') || []).map((el) => el.value.toLowerCase());
    const countrySel = Array.from(filterForm?.querySelectorAll('input[name="country"]:checked') || []).map((el) => el.value);
    const newness = filterForm?.querySelector('input[name="newness"]:checked')?.value || 'all';
    const powerSelect = filterForm?.querySelector('select[aria-label="Мощность, л.с."]');
    const engineSelect = filterForm?.querySelector('select[aria-label="Мощность двигателя, л.с."]');
    const powerVal = powerSelect?.value || engineSelect?.value || '';

    let visibleCount = 0;
    cards.forEach((card) => {
      let ok = true;
      const title = card.querySelector('.product-card__title')?.textContent.toLowerCase() || '';
      const price = Number(card.dataset.price);

      if (stockSel.length === 1) {
        const wantIn = stockSel[0] === 'in';
        if ((card.dataset.inStock === 'true') !== wantIn) ok = false;
      }

      if (ok && newness !== 'all' && card.dataset.promo !== newness) ok = false;
      if (ok && powerVal && card.dataset.power !== powerVal) ok = false;
      if (ok && selectedPromoTag && card.dataset.promo !== selectedPromoTag) ok = false;

      if (ok && activeTopTag === 'BRP' && card.dataset.brand !== 'BRP') ok = false;
      if (ok && activeTopTag === 'from500k' && price < 500000) ok = false;
      if (ok && activeTopTag === 'sale' && card.dataset.promo !== 'sale') ok = false;

      if (ok && brandSel.length > 0 && !brandSel.includes(card.dataset.brand)) ok = false;
      if (ok && countrySel.length > 0 && !countrySel.includes(card.dataset.country)) ok = false;
      if (ok && modelSel.length > 0 && !modelSel.some((m) => title.includes(m))) ok = false;
      if (ok && query && !title.includes(query)) ok = false;

      if (ok && priceFilterActive && rangeMinInput && rangeMaxInput) {
        const lo = Math.min(Number(rangeMinInput.value), Number(rangeMaxInput.value));
        const hi = Math.max(Number(rangeMinInput.value), Number(rangeMaxInput.value));
        if (price < lo || price > hi) ok = false;
      }

      card.style.display = ok ? '' : 'none';
      if (ok) visibleCount++;
    });

    if (emptyMsg) emptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
  };

  sortSelect?.addEventListener('change', applySort);

  filterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    applyFilters();
    if (window.innerWidth <= 960 && filterAside) {
      filterAside.classList.remove('catalog-aside--open');
      filterToggle?.setAttribute('aria-expanded', 'false');
      const label = filterToggle?.querySelector('span');
      if (label) label.textContent = 'Фильтры';
    }
    showToast('Фильтры применены');
  });

  filterForm?.addEventListener('change', applyFilters);
  modelSearchInput?.addEventListener('input', applyFilters);

  document.querySelectorAll('.filter-promo-tag').forEach((tag) => {
    tag.addEventListener('click', () => {
      const mapped = tag.dataset.promo || '';
      selectedPromoTag = selectedPromoTag === mapped ? '' : mapped;
      document.querySelectorAll('.filter-promo-tag').forEach((t) => {
        t.classList.toggle('filter-promo-tag--selected', t === tag && Boolean(selectedPromoTag));
      });
      applyFilters();
    });
  });

  document.querySelectorAll('.catalog-tags__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.tag || 'all';
      activeTopTag = key === 'all' || activeTopTag === key ? '' : key;
      document.querySelectorAll('.catalog-tags__btn').forEach((b) => {
        b.classList.toggle('catalog-tags__btn--active', b === btn && Boolean(activeTopTag));
      });
      applyFilters();
    });
  });

  [rangeMinInput, rangeMaxInput].forEach((input) => {
    input?.addEventListener('input', () => {
      if (input === rangeMinInput && Number(rangeMinInput.value) > Number(rangeMaxInput.value)) {
        rangeMinInput.value = rangeMaxInput.value;
      }
      if (input === rangeMaxInput && Number(rangeMaxInput.value) < Number(rangeMinInput.value)) {
        rangeMaxInput.value = rangeMinInput.value;
      }
      priceFilterActive = true;
      updatePriceSliderUI();
      applyFilters();
    });
  });

  document.querySelector('.filter-actions__reset')?.addEventListener('click', () => {
    selectedPromoTag = '';
    activeTopTag = '';
    priceFilterActive = false;
    document.querySelectorAll('.filter-promo-tag').forEach((t) => t.classList.remove('filter-promo-tag--selected'));
    document.querySelectorAll('.catalog-tags__btn').forEach((b) => b.classList.remove('catalog-tags__btn--active'));
    setTimeout(() => {
      if (sortSelect) sortSelect.value = 'popular';
      if (modelSearchInput) modelSearchInput.value = '';
      updatePriceSliderUI();
      applySort();
      applyFilters();
      showToast('Фильтры сброшены');
    }, 0);
  });

  if (urlQuery) applyFilters();
}

// логика страницы товара: табы, наличие, поиск магазина
function initProductPage() {
  document.querySelectorAll('.product-detail__spec-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.product-detail__spec-tab').forEach((t) => {
        t.classList.remove('product-detail__spec-tab--active');
      });
      tab.classList.add('product-detail__spec-tab--active');

      if (tab.dataset.specTab === 'pickup') {
        const pickupTabBtn = document.querySelector('.product-tabs__nav-btn[data-tab="pickup"]');
        pickupTabBtn?.click();
        document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  document.querySelectorAll('.product-tabs__nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.product-tabs__nav-btn').forEach((b) => {
        b.classList.remove('product-tabs__nav-btn--active');
      });
      btn.classList.add('product-tabs__nav-btn--active');

      document.querySelectorAll('.product-tabs__panel').forEach((panel) => {
        panel.classList.toggle('product-tabs__panel--active', panel.dataset.panel === target);
      });
    });
  });

  const compareBtn = document.querySelector('.product-detail__compare');
  compareBtn?.addEventListener('click', () => {
    const active = compareBtn.classList.toggle('product-detail__compare--active');
    showToast(active ? 'Товар добавлен к сравнению' : 'Товар убран из сравнения');
  });

  document.querySelector('[data-open-cheaper]')?.addEventListener('click', () => {
    const modal = ensureModal('cheaper-modal', 'Нашли дешевле? Снизим цену!');
    const body = modal.querySelector('.modal__body');
    body.innerHTML = `
      <form class="modal__form" data-cheaper-form>
        <p class="modal__empty" style="padding:0 0 6px;text-align:left;">Пришлите ссылку на товар в другом магазине, и мы предложим лучшую цену.</p>
        <input class="modal__input" type="url" placeholder="Ссылка на товар конкурента (https://...)" required>
        <input class="modal__input" type="tel" placeholder="Ваш телефон" required>
        <button class="btn btn--primary modal__submit" type="submit">Отправить заявку</button>
      </form>
    `;
    body.querySelector('[data-cheaper-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal(modal);
      showToast('Заявка принята! Менеджер проверит цену и перезвонит.');
    });
    openModal(modal);
  });

  const pickupSearch = document.querySelector('.pickup-filter__input');
  const todayCheckbox = document.querySelector('[data-pickup-filter="today"]');
  const weekCheckbox = document.querySelector('[data-pickup-filter="week"]');
  const pickupRows = Array.from(document.querySelectorAll('.pickup-table tbody tr'));

  const filterPickupRows = () => {
    const q = pickupSearch ? pickupSearch.value.trim().toLowerCase() : '';
    const onlyToday = Boolean(todayCheckbox?.checked);
    const showWeek = Boolean(weekCheckbox?.checked);

    pickupRows.forEach((row) => {
      const addr = row.querySelector('td')?.textContent.toLowerCase() || '';
      const isToday = row.dataset.today === 'true';
      let visible = true;
      if (q && !addr.includes(q)) visible = false;
      if (visible && onlyToday && !isToday) visible = false;
      if (visible && !onlyToday && !showWeek) visible = true;
      row.classList.toggle('pickup-table__row--hidden', !visible);
    });
  };

  pickupSearch?.addEventListener('input', filterPickupRows);
  todayCheckbox?.addEventListener('change', filterPickupRows);
  weekCheckbox?.addEventListener('change', filterPickupRows);

  const pickupMoreBtn = document.querySelector('.pickup-table-more');
  const pickupTable = document.querySelector('.pickup-table');
  pickupMoreBtn?.addEventListener('click', () => {
    const expanded = pickupTable?.classList.toggle('is-expanded');
    pickupMoreBtn.classList.toggle('is-open', Boolean(expanded));
    pickupMoreBtn.textContent = expanded ? 'Скрыть магазины' : 'Показать все магазины';
  });
}
