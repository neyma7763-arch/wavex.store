// 1. НАСТРОЙКИ TELEGRAM (Замените на свои данные!)
const BOT_TOKEN = '9284770318:AAGShQ5XDdqvoOe1bfE0gWktF5rIw0pzO_Q';
const CHAT_ID = 'const CHAT_IDS = ['1562862176', '987654321'';

// 2. КАТАЛОГ ТОВАРОВ (Меняйте и добавляйте свои)
const products = [
    {
        id: 1,
        name: 'Джинсы в стиле AMIRI Pink Logo',
        price: 1699,
        image: 'nof.jpg'},
    {
        id: 2,
        name: 'Джинси AMIRI Black',
        price: 1699,
        image: 'fog.jpg'},
    {
        id: 3,
        name: 'Джинсы в стиле AMIRI Red Logo',
        price: 1699,
        image: 'fop.jpg'  },
    {
        id: 4,
        name: 'Джинси AMIRI',
        price: 1699,
        image: 'fob.jpg'    }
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

// Отрисовка товаров на странице
function renderProducts() {
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div>
                <img src="${product.image}" alt="${product.name}">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">${product.price} грн</p>
            </div>
            <button class="add-btn" onclick="addToCart(${product.id})">В корзину</button>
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
        cartItemsContainer.innerHTML = '<p>Корзина пока пуста</p>';
        totalPriceEl.textContent = '0';
        return;
    }

    let total = 0;
    cartItemsContainer.innerHTML = cart.map((item, index) => {
        total += item.price;
        return `
            <div class="cart-item">
                <span>${item.name} — <b>${item.price} грн</b></span>
                <button class="remove-btn" onclick="removeFromCart(${index})">Удалить</button>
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
        alert('Добавьте хотя бы один товар в корзину!');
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
    const url = `https://telegram.org{BOT_TOKEN}/sendMessage`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });

        if (response.ok) {
            alert('Заказ успешно отправлен! Мы скоро свяжемся с вами.');
            cart = [];
            saveAndUpdateCart();
            orderForm.reset();
            cartModal.classList.add('hidden');
        } else {
            alert('Ошибка отправки. Проверьте BOT_TOKEN и CHAT_ID.');
        }
    } catch (error) {
        alert('Ошибка сети при отправке заказа.');
        console.error(error);
    }
});

// Запуск при загрузке страницы
renderProducts();
saveAndUpdateCart();
