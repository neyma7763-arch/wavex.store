// 1. НАСТРОЙКИ TELEGRAM (Замените на свои данные!)
const BOT_TOKEN = '9284770318:AAFNqdkWDoRFFEt2YyXGBKuDwyw46Bs_HzI';
const CHAT_IDS = ['1562862176', '5585104661'];


// 2. КАТАЛОГ ТОВАРОВ (Меняйте и добавляйте свои)
const products = [
    {
        id: 1,
        name: 'Джинси в стилі AMIRI Pink Logo',
        price: 1699,
        image: 'nof.jpg',
        category: 'jeans'
    },
    {
        id: 2,
        name: 'Джинси AMIRI Black',
        price: 1699,
        image: 'fog.jpg',
        category: 'jeans'
    },
    {
        id: 3,
        name: 'Джинси в стилі AMIRI Red Logo',
        price: 1699,
        image: 'fop.jpg',
        category: 'jeans'
    },
    {
        id: 4,
        name: 'Джинси AMIRI',
        price: 1699,
        image: 'fob.jpg',
        category: 'jeans'
    },
     {
        id: 5,
        name: 'Ремінь Hermes',
        price: 699,
        image: 'qw.jpg',
        category: 'belts'
    },
    {
        id: 6,
        name: 'Ремінь Amiri',
        price: 699,
        image: 'er.jpg',
        category: 'belts'
    },
    {
        id: 7,
        name: 'Ремінь Versace',
        price: 699,
        image: 'ty.jpg',
        category: 'belts'
    },
    {
        id: 8,
        name: 'Ремінь Valentino',
        price: 699,
        image: 'ui.jpg',
        category: 'belts'
    },
    {
        id: 9,
        name: 'Кофта Hellstar',
        price: 1349,
        image: 'op.jpg',
        category: 'hoodies'
    },
    {
        id: 10,
        name: 'Кофта Stone Island and Supreme',
        price: 1699,
        image: 'as.jpg',
        category: 'hoodies'
    },
    {
        id: 11,
        name: 'Кофта Peace in War',
        price: 1699,
        image: 'df.jpg',
        category: 'hoodies'
    },
    {
        id: 12,
        name: 'Кофта Philipp Plein Lil Boo',
        price: 1699,
        image: 'gh.jpg',
        category: 'hoodies'
    }
];


// Загружаем корзину из памяти браузера или создаем пустую
let cart = JSON.parse(localStorage.getItem('myShopCart')) || [];

// Элементы страницы
const productsGrid = document.getElementById('products-grid');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const totalPriceEl = document.getElementById('total-price');
const orderForm = document.getElementById('order-form');

let currentCategory = 'all';

function filterProducts(category, btnElement) {
  currentCategory = category;

  document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');

  renderProducts();
}

function renderProducts() {
  const filtered = currentCategory === 'all'
    ? products
    : products.filter(item => item.category === currentCategory);

  if (filtered.length === 0) {
    productsGrid.innerHTML = '<p style="color: white; font-size: 18px; font-weight: bold;">У цій категорії поки немає товарів.</p>';
    return;
  }

  productsGrid.innerHTML = filtered.map(product => `
    <div class="product-card">
      <div>
        <img src="${product.image}" alt="${product.name}">
        <h3 class="product-title">${product.name}</h3>
        <p class="product-price">${product.price} грн</p>
      </div>
      <button class="add-btn" onclick="addToCart(${product.id})">В кошик</button>
    </div>
  `).join('');
}

// Добавление товара в корзину
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    cart.push(product);
    saveAndUpdateCart();
}

// Удаление товара из корзины по индексу
function removeFromCart(index) {
    cart.splice(index, 1);
    saveAndUpdateCart();
}

// Сохранение в localStorage и обновление интерфейса
function saveAndUpdateCart() {
    localStorage.setItem('myShopCart', JSON.stringify(cart));
    cartCount.textContent = cart.length;
    renderCartItems();
}

// Отрисовка списка внутри корзины
function renderCartItems() {
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Кошик пустий</p>';
        totalPriceEl.textContent = '0';
        return;
    }

    let total = 0;
    cartItemsContainer.innerHTML = cart.map((item, index) => {
        total += item.price;
        return `
            <div class="cart-item">
                <span>${item.name} — <b>${item.price} грн</b></span>
                <button class="remove-btn" onclick="removeFromCart(${index})">Очистити</button>
            </div>
        `;
    }).join('');

    totalPriceEl.textContent = total;
}

// Открытие и закрытие корзины
cartBtn.addEventListener('click', () => cartModal.classList.remove('hidden'));
closeCartBtn.addEventListener('click', () => cartModal.classList.add('hidden'));

// Отправка заказа в Telegram
orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
        alert('Додайте товар до кошику!');
        return;
    }

    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const delivery = document.getElementById('customer-delivery').value;
    const total = totalPriceEl.textContent;

    // Формируем текст сообщения
    let message = `📦 <b>Новый заказ!</b>\n\n`;
    message += `👤 <b>Клиент:</b> ${name}\n`;
    message += `📞 <b>Телефон:</b> ${phone}\n`;
    message += `🚚 <b>Доставка:</b> ${delivery}\n\n`;
    message += `🛒 <b>Товары:</b>\n`;
    
    cart.forEach((item, i) => {
        message += `${i + 1}. ${item.name} — ${item.price} грн\n`;
    });
    
    message += `\n💰 <b>Итого: ${total} грн</b>`;

    // Отправляем запрос в Telegram API
   const url = 'https://api.telegram.org/bot'+ BOT_TOKEN +'/sendMessage';

   try {
    for (const id of CHAT_IDS) {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: id,
          text: message,
          parse_mode: 'HTML'
        })
      });
    }

    alert('Замовлення успішно відправлено! Ми невдовзі з вами зв’яжемося.');
    cart = [];
    saveAndUpdateCart();
    orderForm.reset();
    cartModal.classList.add('hidden');
  } catch (error) {
    alert('Помилка мережі при відправленні замовлення.');
    console.error(error);
  }

});
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    
    // Плавний рух вгору-вниз у межах від 0% до 100% без розривів
    const posY = 50 + Math.cos(scrollY * 0.005) * 40;
    
    // Хвилясте погойдування вліво-вправо при прокручуванні
    const waveX = 50 + Math.sin(scrollY * 0.007) * 40;
    
    document.body.style.backgroundPosition = `${waveX}% ${posY}%`;
});


// Запуск при загрузке страницы
renderProducts();
saveAndUpdateCart();
