// ══════════════════════════════════════════════════════════════════
// THEME & LANGUAGE SYSTEM
// ══════════════════════════════════════════════════════════════════

let currentLanguage = localStorage.getItem('language') || 'uk';
let currentTheme = localStorage.getItem('theme') || 'light';

// Initialize theme and language
function initializeThemeAndLanguage() {
  // Apply theme
  if (currentTheme === 'dark') {
    document.documentElement.classList.add('dark-theme');
  }
  
  // Apply language
  updateLanguage(currentLanguage);
  
  // Update button states
  updateSwitcherStates();
}

// Language switcher
const langSwitcher = document.getElementById('lang-switcher');
langSwitcher?.addEventListener('click', () => {
  currentLanguage = currentLanguage === 'uk' ? 'en' : 'uk';
  localStorage.setItem('language', currentLanguage);
  updateLanguage(currentLanguage);
  langSwitcher.textContent = currentLanguage === 'uk' ? 'EN' : 'UA';
});

// Theme switcher
const themeToggle = document.getElementById('theme-toggle');
themeToggle?.addEventListener('click', () => {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  localStorage.setItem('theme', currentTheme);
  
  if (currentTheme === 'dark') {
    document.documentElement.classList.add('dark-theme');
  } else {
    document.documentElement.classList.remove('dark-theme');
  }
  
  updateSwitcherStates();
});

// Update switcher button states
function updateSwitcherStates() {
  if (themeToggle) {
    themeToggle.classList.toggle('dark', currentTheme === 'dark');
  }
  if (langSwitcher) {
    langSwitcher.textContent = currentLanguage === 'uk' ? 'EN' : 'UA';
  }
}

// Translate all elements
function updateLanguage(lang) {
  // BUG 1 FIX (рядки 59-78): замінено хибну логіку пропуску h1/em.
  // Тепер кожен елемент з data-uk/data-en оновлюється напряму,
  // але лише якщо він не містить власних дочірніх перекладних елементів
  // (щоб не перетирати розмітку з вкладеними span/em).
  document.querySelectorAll('[data-uk][data-en]').forEach(element => {
    // Якщо цей елемент сам є контейнером для інших [data-uk][data-en] — пропускаємо,
    // бо дочірні елементи оновляться самі
    if (element.querySelector('[data-uk][data-en]')) return;

    const text = lang === 'uk' ? element.getAttribute('data-uk') : element.getAttribute('data-en');
    element.textContent = text;
  });

  // BUG 2 FIX: переклад статичних підписів у модальному вікні
  const isUk = lang === 'uk';
  const modalColorLabel = document.querySelector('.color-selector h3');
  if (modalColorLabel) {
    modalColorLabel.textContent = isUk ? 'Вибір кольору:' : 'Choose color:';
  }
  const modalLabels = document.querySelectorAll('.product-info .info-label');
  const labelTexts = isUk
    ? ['Категорія:', 'Рік випуску:', 'Доступні розміри:']
    : ['Category:', 'Release year:', 'Available sizes:'];
  modalLabels.forEach((el, i) => { if (labelTexts[i]) el.textContent = labelTexts[i]; });

  const modalBuyBtn = document.querySelector('.modal-buy-btn');
  if (modalBuyBtn) {
    modalBuyBtn.textContent = isUk ? 'Додати в кошик' : 'Add to cart';
  }

  // Translate card buttons dynamically
  document.querySelectorAll('.card-btn').forEach(btn => {
    btn.textContent = isUk ? 'Додати до кошика' : 'Add to cart';
  });

  // Update page language attribute
  document.documentElement.lang = isUk ? 'uk' : 'en';
}

// Initialize on page load
initializeThemeAndLanguage();

// ── STICKER PLACEMENT ENGINE ──

const logos = [
  { src: 'adidas.png',      name: 'Adidas' },
  { src: 'jordan.png',      name: 'Air Jordan' },
  { src: 'Asics.png',       name: 'Asics' },
  { src: 'converse.png',    name: 'Converse' },
  { src: 'New_Balance.png', name: 'New Balance' },
  { src: 'nike1.png',       name: 'Nike' },
  { src: 'puma.png',        name: 'Puma' },
  { src: 'Reebok.png',      name: 'Reebok' },
];

// ── RESPONSIVE STICKER SIZING ──
function getStickerDimensions() {
  const vw = window.innerWidth;
  
  if (vw <= 480) {
    return { width: 70, height: 70, padding: 30, edgeMargin: 25, total: 8 };
  } else if (vw <= 768) {
    return { width: 90, height: 90, padding: 35, edgeMargin: 30, total: 12 };
  } else if (vw <= 1024) {
    return { width: 100, height: 100, padding: 40, edgeMargin: 35, total: 16 };
  } else if (vw <= 1440) {
    return { width: 115, height: 115, padding: 45, edgeMargin: 40, total: 20 };
  } else {
    return { width: 140, height: 140, padding: 50, edgeMargin: 50, total: 25 };
  }
}

let STICKER_W = 120;
let STICKER_H = 120;
let PADDING = 50;
let EDGE_MARGIN = 50;
let TOTAL = 20;

const bg = document.getElementById('sticker-bg');
const placed = []; // [{x, y, w, h}]

// Update sticker dimensions on window resize
function updateStickerDimensions() {
  const dims = getStickerDimensions();
  STICKER_W = dims.width;
  STICKER_H = dims.height;
  PADDING = dims.padding;
  EDGE_MARGIN = dims.edgeMargin;
  TOTAL = dims.total;
}

function overlaps(nx, ny, nw, nh) {
  for (const r of placed) {
    const gap = PADDING;
    if (
      nx < r.x + r.w + gap &&
      nx + nw + gap > r.x &&
      ny < r.y + r.h + gap &&
      ny + nh + gap > r.y
    ) return true;
  }
  return false;
}

function tryPlace() {
  const vw = window.innerWidth;
  const vh = Math.max(window.innerHeight, document.body.scrollHeight);
  
  // Обчислюємо допустиму область з врахуванням відступу від країв
  const minX = EDGE_MARGIN;
  const maxX = vw - STICKER_W - EDGE_MARGIN;
  const minY = EDGE_MARGIN;
  const maxY = vh - STICKER_H - EDGE_MARGIN;
  
  // Перевіряємо, чи є достатньо місця
  if (minX >= maxX || minY >= maxY) return null;
  
  for (let attempt = 0; attempt < 300; attempt++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);
    if (!overlaps(x, y, STICKER_W, STICKER_H)) {
      return { x, y };
    }
  }
  return null;
}

function buildStickers() {
  bg.innerHTML = '';
  placed.length = 0;

  const vh = Math.max(window.innerHeight, document.body.scrollHeight);
  bg.style.height = vh + 'px';

  for (let i = 0; i < TOTAL; i++) {
    const pos = tryPlace();
    if (!pos) continue;

    placed.push({ x: pos.x, y: pos.y, w: STICKER_W, h: STICKER_H });

    const logo = logos[i % logos.length];
    const angle = (Math.random() - 0.5) * 24; // -12° to +12°
    const scale = 0.85 + Math.random() * 0.3;  // slight size variation

    const el = document.createElement('div');
    el.className = 'sticker';
    el.style.cssText = `
      left: ${pos.x}px;
      top: ${pos.y}px;
      width: ${STICKER_W}px;
      height: ${STICKER_H}px;
      transform: rotate(${angle}deg) scale(${scale});
      transform-origin: center center;
      animation: stickerIn ${0.3 + Math.random() * 0.4}s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.04}s both;
    `;

    const img = document.createElement('img');
    img.src = logo.src;
    img.alt = logo.name;
    img.loading = 'lazy';

    el.appendChild(img);
    bg.appendChild(el);

    // subtle float animation
    const floatDur = 3 + Math.random() * 2;
    const floatDel = Math.random() * 2;
    el.style.animation += `, stickerFloat ${floatDur}s ease-in-out ${floatDel}s infinite`;
  }
}

// Add keyframes dynamically
const style = document.createElement('style');
style.textContent = `
  @keyframes stickerIn {
    from { opacity: 0; transform: rotate(var(--r, 0deg)) scale(0.4); }
    to   { opacity: 1; }
  }
  @keyframes stickerFloat {
    0%, 100% { translate: 0 0; }
    50%       { translate: 0 -5px; }
  }
`;
document.head.appendChild(style);

// Initialize sticker dimensions
updateStickerDimensions();

// Build after small delay so DOM is ready
setTimeout(buildStickers, 50);

// Rebuild stickers on window resize with debouncing
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    updateStickerDimensions();
    buildStickers();
  }, 500);
});

// Subtle parallax on mouse move
document.addEventListener('mousemove', (e) => {
  const mx = (e.clientX / window.innerWidth  - 0.5) * 6;
  const my = (e.clientY / window.innerHeight - 0.5) * 6;
  bg.style.transform = `translate(${mx}px, ${my}px)`;
});

// ── HERO TEXT CHARACTER ANIMATION ──
function animateHeroText() {
  const h1 = document.querySelector('.hero h1');
  if (!h1) return;

  const originalHTML = h1.innerHTML;
  h1.innerHTML = '';

  // Split content into characters while preserving tags
  const chars = [];
  let charIndex = 0;
  let tempDiv = document.createElement('div');
  tempDiv.innerHTML = originalHTML;

  function extractChars(node, parentTag = '') {
    if (node.nodeType === 3) { // text node
      const text = node.textContent;
      for (let char of text) {
        chars.push({ char, tag: parentTag });
        charIndex++;
      }
    } else {
      let tag = '';
      if (node.tagName === 'EM') tag = 'em';
      node.childNodes.forEach(child => extractChars(child, tag));
    }
  }

  tempDiv.childNodes.forEach(node => extractChars(node));

  // Build HTML with spans for each character
  let html = '';
  let currentTag = '';
  chars.forEach((item, index) => {
    const needsClose = currentTag && item.tag !== currentTag;
    const needsOpen = item.tag && item.tag !== currentTag;

    if (needsClose) html += `</${currentTag}>`;
    if (needsOpen) {
      html += `<${item.tag}>`;
      currentTag = item.tag;
    }

    if (item.char === '\n' || item.char === '\r') {
      html += '<br>';
    } else if (item.char === ' ') {
      html += '&nbsp;';
    } else {
      html += `<span class="char-animate" style="opacity: 0; animation: charFadeIn 0.6s ease-out ${index * 0.03}s forwards;">${item.char}</span>`;
    }
  });

  if (currentTag) html += `</${currentTag}>`;
  h1.innerHTML = html;
}

// Add keyframe for character animation
const heroStyle = document.createElement('style');
heroStyle.textContent = `
  @keyframes charFadeIn {
    0% {
      opacity: 0;
      transform: translateY(8px) scale(0.8);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`;
document.head.appendChild(heroStyle);

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', animateHeroText);

// ── PRODUCT MODAL SYSTEM ──
const modal = document.getElementById('product-modal');
const modalClose = document.querySelector('.modal-close');
const prevSlideBtn = document.getElementById('prev-slide');
const nextSlideBtn = document.getElementById('next-slide');
const cards = document.querySelectorAll('.card[data-product]');

let currentProduct = null;
let currentSlideIndex = 0;

// Відкриття модалу при кліку на карту
cards.forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.classList.contains('card-btn')) return; // Не відкривати на клік кнопки

    const productData = JSON.parse(card.getAttribute('data-product'));
    openProductModal(productData);
  });
});

function openProductModal(product) {
  currentProduct = product;
  currentSlideIndex = 0;

  // Заповнення інформації
  document.getElementById('modal-brand').textContent = product.brand;
  document.getElementById('modal-name').textContent = product.name;
  document.getElementById('modal-price').textContent = product.price;
  document.getElementById('modal-gender').textContent = product.gender;
  document.getElementById('modal-year').textContent = product.year;
  document.getElementById('modal-sizes').textContent = product.sizes.join(', ');

  // Генерування кольорових опцій
  renderColorOptions(product.colors);

  // Встановлення зображення для першого кольору
  if (product.colorImages && product.colors.length > 0) {
    const firstColor = product.colors[0];
    document.getElementById('modal-image').src = product.colorImages[firstColor];
    document.getElementById('slide-counter').textContent = '1/1';
  } else {
    updateSliderImage();
  }

  // Відкриття модалу
  modal.showModal();
}

function updateSliderImage() {
  const image = currentProduct.images[currentSlideIndex] || currentProduct.images[0];
  document.getElementById('modal-image').src = image;
  document.getElementById('slide-counter').textContent = 
    `${currentSlideIndex + 1}/${currentProduct.images.length}`;
}

function renderColorOptions(colors) {
  const container = document.getElementById('color-options');
  container.innerHTML = '';

  colors.forEach((color, index) => {
    const button = document.createElement('button');
    button.className = 'color-option';
    if (index === 0) button.classList.add('active');
    button.style.backgroundColor = color;
    button.style.border = '0.1px solid #888';
    button.addEventListener('click', () => selectColor(index, color));
    container.appendChild(button);
  });

  // Встановлення preview
  updateColorPreview(colors[0]);
}

function selectColor(index, color) {
  // Оновлення активного кольору
  document.querySelectorAll('.color-option').forEach((btn, i) => {
    btn.classList.toggle('active', i === index);
  });

  updateColorPreview(color);

  // Змінювання зображення при виборі кольору
  if (currentProduct.colorImages && currentProduct.colorImages[color]) {
    document.getElementById('modal-image').src = currentProduct.colorImages[color];
    currentSlideIndex = 0;
    document.getElementById('slide-counter').textContent = '1/1';
  }
}

function updateColorPreview(color) {
  const preview = document.getElementById('color-preview');
  preview.style.background = `linear-gradient(135deg, ${color}, ${adjustColor(color, -20)})`;
}

// Допоміжна функція для коригування кольору
function adjustColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

// Навігація слайдера
prevSlideBtn.addEventListener('click', () => {
  currentSlideIndex = (currentSlideIndex - 1 + currentProduct.images.length) % currentProduct.images.length;
  updateSliderImage();
});

nextSlideBtn.addEventListener('click', () => {
  currentSlideIndex = (currentSlideIndex + 1) % currentProduct.images.length;
  updateSliderImage();
});

// Закриття модалу
modalClose.addEventListener('click', () => {
  modal.close();
});

// Закриття при кліку на backdrop
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.close();
  }
});

// Навігація клавіатури
document.addEventListener('keydown', (e) => {
  if (!modal.open) return;
  if (e.key === 'ArrowLeft') prevSlideBtn.click();
  if (e.key === 'ArrowRight') nextSlideBtn.click();
  if (e.key === 'Escape') modal.close();
});

// ── CART SYSTEM ──
const cartBtn = document.getElementById('cart-btn');
const cartPanel = document.getElementById('cart-panel');
const cartOverlay = document.getElementById('cart-overlay');
const cartClose = document.getElementById('cart-close');
const cartItemsContainer = document.getElementById('cart-items');
const cartCountBadge = document.getElementById('cart-count');
const cartSumDisplay = document.getElementById('cart-sum');
const cartCheckoutBtn = document.querySelector('.cart-checkout-btn');

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Открыт кошик
cartBtn.addEventListener('click', () => {
  cartPanel.classList.add('active');
  cartOverlay.classList.add('active');
  renderCart();
});

// Закрити кошик
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function closeCart() {
  cartPanel.classList.remove('active');
  cartOverlay.classList.remove('active');
}

// Додавання товару до кошика
function addToCart(product) {
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      brand: product.brand,
      name: product.name,
      price: parseInt(product.price.replace(/\D/g, '')), // конвертуємо в число
      quantity: 1
    });
  }
  
  saveCart();
  updateCartUI();
  showCartNotification();
}

// Збереження кошика в localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Оновлення інтерфейсу кошика
function updateCartUI() {
  cartCountBadge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  renderCart();
}

// Рендеринг товарів у кошику
function renderCart() {
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="cart-empty">Кошик пуст</p>';
    cartSumDisplay.textContent = '0 ₴';
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <div class="cart-item-brand">${item.brand}</div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${item.price.toLocaleString('uk-UA')} ₴</div>
      </div>
      <div class="cart-item-controls">
        <button class="cart-qty-btn" data-id="${item.id}" data-action="decrease">−</button>
        <span class="cart-qty">${item.quantity}</span>
        <button class="cart-qty-btn" data-id="${item.id}" data-action="increase">+</button>
        <button class="cart-remove-btn" data-id="${item.id}"><img src="delete.png" alt="Delete" style="width: 20px; height: 20px;"></button>
      </div>
      <div class="cart-item-total">${(item.price * item.quantity).toLocaleString('uk-UA')} ₴</div>
    </div>
  `).join('');

  // Обчислення загальної суми
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartSumDisplay.textContent = total.toLocaleString('uk-UA') + ' ₴';

  // Додавання слухачів подій до кнопок
  document.querySelectorAll('.cart-qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const itemId = parseInt(e.target.dataset.id);
      const action = e.target.dataset.action;
      updateCartQuantity(itemId, action);
    });
  });

  document.querySelectorAll('.cart-remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const button = e.target.closest('.cart-remove-btn');
      const itemId = parseInt(button.dataset.id);
      removeFromCart(itemId);
    });
  });
}

// Оновлення кількості товару
function updateCartQuantity(itemId, action) {
  const item = cart.find(i => i.id === itemId);
  if (!item) return;

  if (action === 'increase') {
    item.quantity += 1;
  } else if (action === 'decrease') {
    item.quantity -= 1;
    if (item.quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
  }

  saveCart();
  updateCartUI();
}

// Видалення товару з кошика
function removeFromCart(itemId) {
  cart = cart.filter(item => item.id !== itemId);
  saveCart();
  updateCartUI();
}

// Показування повідомлення про додавання
function showCartNotification() {
  const notification = document.createElement('div');
  notification.className = 'cart-notification';
  notification.textContent = '✓ Додано до кошика';
  document.body.appendChild(notification);

  setTimeout(() => notification.classList.add('show'), 10);
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 2000);
}

// Додавання товару при кліку на кнопку у модалі
document.querySelector('.modal-buy-btn').addEventListener('click', () => {
  if (currentProduct) {
    addToCart(currentProduct);
    modal.close();
  }
});

// Додавання товару при кліку на кнопку у карті (крім модалю)
cards.forEach(card => {
  const btn = card.querySelector('.card-btn');
  btn.addEventListener('click', (e) => {
    const productData = JSON.parse(card.getAttribute('data-product'));
    addToCart(productData);
  });
});

// Оформити замовлення
cartCheckoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Кошик пуст!');
    return;
  }
  
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  alert(`Замовлення на суму ${total.toLocaleString('uk-UA')} ₴\nДякуємо за покупку!`);
  
  // Очищення кошика
  cart = [];
  saveCart();
  updateCartUI();
  closeCart();
});

// Ініціалізація кошика при загрузці сторінки
document.addEventListener('DOMContentLoaded', updateCartUI);