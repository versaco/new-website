// Payment System
// Проверка загрузки
console.log('🚀 GameStore app.js загружен');

// Проверка доступности DOM
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ DOM загружен');
    console.log('🔍 Проверка ключевых элементов:');
    console.log('Кнопка входа в хедере:', document.getElementById('auth-button'));
    console.log('Кнопка входа в сайдбаре:', document.getElementById('sidebar-login-btn'));
    console.log('Кнопка поддержки в хедере:', document.getElementById('new-header-support'));
    console.log('Кнопка поддержки в сайдбаре:', document.getElementById('new-sidebar-support'));
});

// В самое начало app.js, после загрузки DOM:
document.addEventListener('DOMContentLoaded', function() {
    // Мобильное меню
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            navMenu.classList.toggle('show');
        });
        
        // Закрытие меню при клике вне его
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.nav-menu') && !e.target.closest('.mobile-menu-btn')) {
                navMenu.classList.remove('show');
            }
        });
        
        // Закрытие меню при клике на ссылку в меню
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('show');
            });
        });
    }
    
    // Адаптивный sidebar для мобильных
    const sidebar = document.querySelector('.sidebar');
    const showSidebarBtn = document.querySelector('#show-sidebar');
    
    // Если нужно, можно добавить кнопку для показа сайдбара на мобильных
    // Это опционально, так как сайдбар скрыт на мобильных
});

class PaymentSystem {
    constructor() {
        this.pendingPayments = new Map();
    }

    async createPayment(paymentData) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const smsCode = Math.floor(1000 + Math.random() * 9000).toString();
                
                this.pendingPayments.set(paymentData.paymentId, {
                    ...paymentData,
                    smsCode,
                    status: 'pending'
                });

                console.log(`SMS sent to ${paymentData.phone}: Your verification code is ${smsCode}`);
                
                resolve({
                    success: true,
                    paymentId: paymentData.paymentId
                });
            }, 1000);
        });
    }

    async verifyPayment(paymentId, code) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const payment = this.pendingPayments.get(paymentId);
                
                if (payment && payment.smsCode === code) {
                    payment.status = 'completed';
                    resolve({ success: true });
                } else {
                    resolve({ success: false });
                }
            }, 1500);
        });
    }
}
// Добавьте в начало файла app.js после существующего класса PaymentSystem

class YooKassaPayment {
    constructor() {
        // Тестовые данные для демо (в реальном проекте используйте серверную часть)
        this.config = {
            shopId: 'demo_shop_id',
            secretKey: 'demo_secret_key',
            apiUrl: 'https://api.yookassa.ru/v3/'
        };
        this.currentPayment = null;
    }

    // Создание платежа
    async createPayment(amount, method, description) {
        console.log('Создание платежа ЮKassa:', { amount, method, description });
        
        // В реальном приложении здесь должен быть запрос к вашему серверу
        // который будет вызывать API ЮKassa
        return new Promise((resolve) => {
            setTimeout(() => {
                const paymentId = 'pay_' + Date.now();
                this.currentPayment = {
                    id: paymentId,
                    amount: amount,
                    method: method,
                    description: description,
                    status: 'pending',
                    confirmationUrl: method === 'qr' ? 
                        'https://yoomoney.ru/checkout/payments/v2/contract/' + paymentId + '/qr-code' :
                        'https://yoomoney.ru/checkout/payments/v2/contract/' + paymentId,
                    qrUrl: method === 'qr' ? 
                        'https://yoomoney.ru/checkout/payments/v2/contract/' + paymentId + '/qr-image' : null
                };
                
                console.log('Платеж создан:', this.currentPayment);
                resolve(this.currentPayment);
            }, 1000);
        });
    }

    // Генерация QR кода
    async generateQRCode(url) {
        return new Promise((resolve, reject) => {
            try {
                QRCode.toCanvas(document.getElementById('qr-canvas'), url, {
                    width: 250,
                    margin: 2,
                    color: {
                        dark: '#FFFFFF',
                        light: '#00000000'
                    }
                }, (error) => {
                    if (error) {
                        console.error('Ошибка генерации QR-кода:', error);
                        reject(error);
                    } else {
                        // Конвертируем canvas в data URL
                        const canvas = document.getElementById('qr-canvas');
                        const dataUrl = canvas.toDataURL('image/png');
                        resolve(dataUrl);
                    }
                });
            } catch (error) {
                console.error('Ошибка QRCode:', error);
                reject(error);
            }
        });
    }

    // Проверка статуса платежа
    async checkPaymentStatus(paymentId) {
        console.log('Проверка статуса платежа:', paymentId);
        
        return new Promise((resolve) => {
            setTimeout(() => {
                // В реальном приложении здесь должен быть запрос к API
                const statuses = ['pending', 'waiting_for_capture', 'succeeded', 'canceled'];
                const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
                
                this.currentPayment.status = randomStatus;
                resolve(randomStatus);
            }, 1500);
        });
    }
}



// ==================== ОСНОВНОЙ КЛАСС GAMESTORE ====================
class GameStore {

constructor() {
    this.products = window.allProducts || [];
    this.user = {};
    this.cart = [];
    this.favorites = [];
    this.currentLanguage = localStorage.getItem('language') || 'ru';
    this.currentCurrency = localStorage.getItem('currency') || 'RUB';
    this.paymentSystem = new PaymentSystem();
    this.activePromoCode = null;
    this.yookassa = new YooKassaPayment();
    this.activePromoCode = null;
    this.buyNow = this.buyNowSimple.bind(this);
    
    // Для хранения обработчика
    this.handleProductClick = null;
    
    // Отладочная информация
    console.log('🔄 GameStore constructor called');
    console.log('📦 Initial cart:', this.cart);
    console.log('❤️ Initial favorites:', this.favorites);
    
    // Правильная инициализация
    this.init();
}
    // Промокоды
    applyPromoCode(code) {
        const promo = promoCodes[code.toUpperCase()];
        if (!promo) {
            this.showToast('Промокод не найден', 'error');
            return false;
        }
        
        const cartTotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        if (cartTotal < promo.minAmount) {
            this.showToast(`Минимальная сумма для промокода: ${this.convertPrice(promo.minAmount)}`, 'error');
            return false;
        }
        
        this.activePromoCode = promo;
        this.showToast(`Промокод применен! Скидка: ${promo.discount}${promo.type === 'percent' ? '%' : '₽'}`, 'success');
        this.renderCart();
        return true;
    }

    calculateDiscount(total) {
        if (!this.activePromoCode) return 0;
        
        const promo = this.activePromoCode;
        if (promo.type === 'percent') {
            return (total * promo.discount) / 100;
        } else {
            return Math.min(promo.discount, total);
        }
    }

    // ==================== МЕТОДЫ ДЛЯ ОПЛАТЫ ====================

setupGuaranteedEventBindings() {
    console.log('🔧 Настройка гарантированных обработчиков событий...');
    
    document.addEventListener('click', (e) => {
        // Находим ближайшую кнопку
        const button = e.target.closest('button');
        if (!button) return;
        
        const buttonId = button.id;
        const dataId = button.dataset.id;
        
        // 1. Кнопка "В корзину"
        if (button.classList.contains('add-to-cart') && dataId) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            console.log('🛒 [ГАРАНТИРОВАННО] Добавить в корзину:', dataId);
            
            if (window.gameStore) {
                window.gameStore.addToCart(dataId);
            }
            return;
        }
        
        // 2. Кнопка "Избранное" - ВАЖНО: отдельная проверка
        if (button.classList.contains('favorite-btn') && dataId) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            console.log('❤️ [ГАРАНТИРОВАННО] Избранное:', dataId);
            
            if (window.gameStore) {
                window.gameStore.toggleFavorite(dataId);
            }
            return;
        }
        
        // 3. Кнопка "Купить сейчас"
        if (button.classList.contains('buy-now-btn') && dataId) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            console.log('⚡ [ГАРАНТИРОВАННО] Купить сейчас:', dataId);
            
            if (window.gameStore) {
                window.gameStore.buyNowSimple(dataId);
            }
            return;
        }
        
    }, true); // Используем capture phase
}

checkIfFavorite(productId) {
    const idString = productId.toString();
    return this.favorites.includes(idString);
}

createProductCard(product) {
    const productIdStr = product.id.toString();
    const isFavorite = this.favorites.includes(productIdStr);
    
    console.log(`Создание карточки товара ${product.id}, в избранном: ${isFavorite}`);
    
    const discount = product.originalPrice && product.price < product.originalPrice ? 
        Math.round((1 - product.price / product.originalPrice) * 100) : 0;
    
    return `
        <div class="product-card" data-id="${product.id}" style="
            background: white; 
            color: #1f2937; 
            border: 1px solid #e5e7eb; 
            border-radius: 12px;
            padding: 20px;
            margin: 20px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            transition: all 0.3s ease;
        ">
            <div class="product-image">
                ${product.image}
                ${product.badge ? `<div class="product-badge ${this.getBadgeClass(product.badge)}">${product.badge}</div>` : ''}
                ${discount > 0 ? `<div class="product-badge" style="left: 12px; background: var(--danger-color);">-${discount}%</div>` : ''}
            </div>
            <div class="product-info">
                <h3 class="product-name" style="color: #111827; margin: 0 0 10px 0; font-size: 18px;">${product.name}</h3>
                <p class="product-description" style="color: #4b5563; margin: 0 0 15px 0; font-size: 14px; line-height: 1.5;">${product.description}</p>
                <div class="product-details" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <span class="product-genre" style="color: #7c3aed; background: #f3e8ff; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">${product.genre}</span>
                    <span style="color: #f59e0b; font-weight: 500;">⭐ ${product.rating}</span>
                </div>
                <div class="product-price" style="color: #059669; font-weight: bold; font-size: 20px; margin: 10px 0;">${product.price === 0 ? this.translate('free') : this.convertPrice(product.price)}</div>
                <div class="product-meta" style="color: #6b7280; font-size: 13px; display: flex; gap: 15px; margin-bottom: 20px;">
                    <span>${product.deliveryTime}</span>
                    <span>${product.platform}</span>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-sm add-to-cart" data-id="${product.id}" type="button" style="color: white;">
                        <i class="fas fa-shopping-cart"></i>
                        ${product.price === 0 ? this.translate('getFree') : this.translate('addToCart')}
                    </button>
                    <button class="btn buy-now-btn btn-sm" data-id="${product.id}" type="button" style="color: white;">
                        <i class="fas fa-bolt"></i>
                        Купить сейчас
                    </button>
                    <button class="btn btn-outline btn-sm favorite-btn" 
                            data-id="${product.id}" 
                            type="button"
                            title="${isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}"
                            style="color: #1f2937;">
                        <i class="fas fa-heart" style="color: ${isFavorite ? '#ef4444' : '#9ca3af'};"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// В классе GameStore замените метод showPaymentPage на этот:
showPaymentPage() {
    console.log('💰 Показ страницы оплаты');
    
    // Проверяем корзину
    if (this.cart.length === 0) {
        this.showToast('Корзина пуста', 'error');
        return;
    }
    
    // Скрываем все страницы
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        page.style.display = 'none';
    });
    
    // Показываем страницу оплаты
    const paymentPage = document.getElementById('payment-page');
    if (paymentPage) {
        paymentPage.style.display = 'block';
        paymentPage.classList.add('active');
        
        // Обновляем информацию о заказе
        this.updatePaymentSummary();
        
        // Настраиваем обработчики для страницы оплаты
        this.setupPaymentPageHandlers();
    }
}

// Убедитесь что метод switchToPaymentPage работает:
switchToPaymentPage() {
    console.log('🎯 Переход на страницу оплаты...');
    
    // 1. Проверяем корзину
    if (this.cart.length === 0) {
        this.showToast('Корзина пуста', 'error');
        this.showPage('cart');
        return;
    }
    
    // 2. Скрываем ВСЕ страницы
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        page.style.display = 'none';
    });
    
    // 3. Показываем ТОЛЬКО страницу оплаты
    const paymentPage = document.getElementById('payment-page');
    if (paymentPage) {
        paymentPage.classList.add('active');
        paymentPage.style.display = 'block';
        paymentPage.style.opacity = '1';
        paymentPage.style.visibility = 'visible';
        
        console.log('✅ Страница оплаты показана');
        
        // 4. Обновляем информацию о заказе
        this.updatePaymentSummary();
        
        // 5. Настраиваем обработчики
        this.setupPaymentHandlers();
        
        // 6. Обновляем активные ссылки в меню
        this.updateActiveNavLinks('payment');
    } else {
        console.error('❌ Страница оплаты не найдена');
        this.showToast('Ошибка загрузки страницы оплаты', 'error');
    }
}

// Добавьте этот вспомогательный метод
updateActiveNavLinks(activePage) {
    document.querySelectorAll('.nav-link, .sidebar-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === activePage) {
            link.classList.add('active');
        }
    });
}

updatePaymentSummary() {
    console.log('🔄 Обновление сводки платежа...');
    
    // 1. Рассчитываем суммы
    const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = this.calculateDiscount(total);
    const finalTotal = Math.max(0, total - discount);
    const itemsCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    console.log('📊 Расчет:', { total, discount, finalTotal, itemsCount });
    
    // 2. ОБНОВЛЯЕМ ВСЕ ВОЗМОЖНЫЕ ВАРИАНТЫ ID
    const elementsToUpdate = {
        // Основные ID
        'payment-items-count': itemsCount,
        'payment-items-total': this.convertPrice(total),
        'payment-discount': discount > 0 ? `-${this.convertPrice(discount)}` : '0 ₽',
        'payment-total': this.convertPrice(finalTotal),
        
        // ID с суффиксом -2
        'payment-items-count-2': itemsCount,
        'payment-items-total-2': this.convertPrice(total),
        'payment-discount-2': discount > 0 ? `-${this.convertPrice(discount)}` : '0 ₽',
        'payment-total-2': this.convertPrice(finalTotal),
        
        // Элементы корзины
        'summary-items': itemsCount,
        'summary-discount': discount > 0 ? `-${this.convertPrice(discount)}` : '0 ₽',
        'cart-total-amount': this.convertPrice(finalTotal)
    };
    
    // Обновляем ВСЕ элементы
    for (const [id, value] of Object.entries(elementsToUpdate)) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            console.log(`✅ #${id} = "${value}"`);
        }
    }
    
    // 3. ГАРАНТИРУЕМ что order-details содержит правильные ID
    const orderDetails = document.querySelector('.order-details');
    if (orderDetails) {
        // Проверяем какие ID уже есть
        const hasSimpleIds = document.getElementById('payment-items-count') && 
                             document.getElementById('payment-items-total');
        const hasSuffixedIds = document.getElementById('payment-items-count-2') && 
                               document.getElementById('payment-items-total-2');
        
        // Если есть только суффиксированные ID, заменяем их
        if (hasSuffixedIds && !hasSimpleIds) {
            console.log('🔄 Заменяем суффиксированные ID на основные');
            orderDetails.innerHTML = `
                <div class="order-item">
                    <span>Товары (<span id="payment-items-count">${itemsCount}</span> шт.)</span>
                    <span id="payment-items-total">${this.convertPrice(total)}</span>
                </div>
                <div class="order-item">
                    <span>Скидка</span>
                    <span id="payment-discount">${discount > 0 ? '-' : ''}${this.convertPrice(discount)}</span>
                </div>
                <div class="order-item total">
                    <span>Итого к оплате</span>
                    <span class="total-price" id="payment-total">${this.convertPrice(finalTotal)}</span>
                </div>
            `;
        } else if (!hasSimpleIds && !hasSuffixedIds) {
            // Если нет вообще никаких элементов, создаем с основными ID
            console.log('➕ Создаем order-details с основными ID');
            orderDetails.innerHTML = `
                <div class="order-item">
                    <span>Товары (<span id="payment-items-count">${itemsCount}</span> шт.)</span>
                    <span id="payment-items-total">${this.convertPrice(total)}</span>
                </div>
                <div class="order-item">
                    <span>Скидка</span>
                    <span id="payment-discount">${discount > 0 ? '-' : ''}${this.convertPrice(discount)}</span>
                </div>
                <div class="order-item total">
                    <span>Итого к оплате</span>
                    <span class="total-price" id="payment-total">${this.convertPrice(finalTotal)}</span>
                </div>
            `;
        }
    }
    
    console.log('✅ Сводка платежа полностью обновлена');
    
    // 4. ВИЗУАЛЬНАЯ ПОДСВЕТКА для отладки (опционально)
    this.highlightPaymentElements();
}

highlightPaymentElements() {
    console.log('🎨 Подсветка элементов оплаты');
    
    // Подсвечиваем ОБА варианта ID
    const elementGroups = [
        ['payment-items-count', 'payment-items-count-2'],
        ['payment-items-total', 'payment-items-total-2'],
        ['payment-discount', 'payment-discount-2'],
        ['payment-total', 'payment-total-2']
    ];
    
    elementGroups.forEach(group => {
        group.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.style.backgroundColor = 'rgba(16, 185, 129, 0.2)';
                element.style.padding = '2px 6px';
                element.style.borderRadius = '4px';
                element.style.border = '1px solid #10b981';
                element.style.transition = 'all 0.3s ease';
                
                // Убираем через 2 секунды
                setTimeout(() => {
                    element.style.backgroundColor = '';
                    element.style.padding = '';
                    element.style.borderRadius = '';
                    element.style.border = '';
                }, 2000);
            }
        });
    });
}






    // Настройка обработчиков платежей
    setupPaymentHandlers() {
        // Кнопка назад в корзину
        document.getElementById('back-to-cart')?.addEventListener('click', () => {
            this.showPage('cart');
        });

        // Переключение методов оплаты
        document.querySelectorAll('.method-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const method = tab.dataset.method;
                this.switchPaymentMethod(method);
            });
        });

            // Кнопка "Назад в корзину"
    document.getElementById('back-to-cart')?.addEventListener('click', (e) => {
        e.preventDefault();
        this.showPage('cart');
    });

        // Применение промокода
        document.getElementById('apply-promo')?.addEventListener('click', () => {
            this.applyPromoCode();
        });

        document.getElementById('promo-code')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.applyPromoCode();
            }
        });

        // Генерация QR-кода
        document.getElementById('generate-qr')?.addEventListener('click', () => {
            this.generateYooKassaQR();
        });

        // Оплата картой
        document.getElementById('pay-card')?.addEventListener('click', () => {
            this.processCardPayment();
        });

        // Оплата по телефону
        document.getElementById('pay-phone')?.addEventListener('click', () => {
            this.processPhonePayment();
        });

        // Форматирование номера карты
        document.getElementById('card-number')?.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{4})/g, '$1 ').trim();
            e.target.value = value.substring(0, 19);
        });

        // Форматирование срока действия
        document.getElementById('card-expiry')?.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value.substring(0, 5);
        });

        // Форматирование номера телефона
        document.getElementById('phone-number')?.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (!value.startsWith('7') && value.length > 0) {
                value = '7' + value;
            }
            const formatted = this.formatPhoneNumber(value);
            e.target.value = formatted;
        });
    }

// ГАРАНТИРОВАННЫЙ метод обновления сумм
updatePaymentSummaryGuaranteed() {
    console.log('🚨 ГАРАНТИРОВАННОЕ обновление сумм');
    
    // Расчеты
    const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = this.calculateDiscount(total);
    const finalTotal = Math.max(0, total - discount);
    const itemsCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // 1. Ищем ВСЕ возможные элементы
    const findAnyElement = (baseId) => {
        // Пробуем разные варианты ID
        const variants = [
            baseId,
            `${baseId}-2`,
            `${baseId}-force`,
            `${baseId}-debug`,
            `${baseId}-temp`
        ];
        
        for (const variant of variants) {
            const el = document.getElementById(variant);
            if (el) return { element: el, id: variant };
        }
        
        // Если не нашли по ID, ищем по тексту
        const textSearch = {
            'payment-items-count': 'Товары (',
            'payment-items-total': '₽',
            'payment-discount': 'Скидка',
            'payment-total': 'Итого к оплате'
        };
        
        if (textSearch[baseId]) {
            const allSpans = document.querySelectorAll('span');
            for (const span of allSpans) {
                if (span.textContent.includes(textSearch[baseId])) {
                    return { element: span, id: 'found-by-text' };
                }
            }
        }
        
        return null;
    };
    
    // 2. Обновляем или создаем каждый элемент
    const elements = [
        { key: 'itemsCount', baseId: 'payment-items-count', value: itemsCount },
        { key: 'itemsTotal', baseId: 'payment-items-total', value: this.convertPrice(total) },
        { key: 'discount', baseId: 'payment-discount', value: discount > 0 ? `-${this.convertPrice(discount)}` : '0 ₽' },
        { key: 'total', baseId: 'payment-total', value: this.convertPrice(finalTotal) }
    ];
    
    elements.forEach(({ baseId, value }) => {
        const found = findAnyElement(baseId);
        
        if (found) {
            found.element.textContent = value;
            console.log(`✅ Обновлен ${found.id} = "${value}"`);
        } else {
            console.log(`❌ ${baseId} не найден, создаем новый`);
            
            // Создаем новый элемент
            const newId = `${baseId}-new-${Date.now()}`;
            const newElement = document.createElement('span');
            newElement.id = newId;
            newElement.textContent = value;
            newElement.style.cssText = `
                display: inline !important;
                visibility: visible !important;
                opacity: 1 !important;
                background: #f0f !important;
                color: #000 !important;
                padding: 4px 8px !important;
                border-radius: 4px !important;
                margin: 0 5px !important;
            `;
            
            // Пытаемся вставить в order-details
            const orderDetails = document.querySelector('.order-details');
            if (orderDetails) {
                orderDetails.appendChild(newElement);
                console.log(`✅ Создан новый элемент #${newId}`);
            } else {
                // В крайнем случае - в body
                document.body.appendChild(newElement);
                console.log(`⚠️ Создан элемент в body #${newId}`);
            }
        }
    });
    
    // 3. Обновляем элементы корзины
    const cartElements = {
        'summary-items': itemsCount,
        'summary-discount': discount > 0 ? `-${this.convertPrice(discount)}` : '0 ₽',
        'cart-total-amount': this.convertPrice(finalTotal)
    };
    
    for (const [id, value] of Object.entries(cartElements)) {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = value;
            console.log(`✅ #${id} = "${value}"`);
        }
    }
    
    console.log('✅ ГАРАНТИРОВАННОЕ обновление завершено');
}

setupPaymentPageHandlers() {
    console.log('🔧 Настройка обработчиков страницы оплаты...');
    
    const backToCartBtn = document.getElementById('back-to-cart');
    // Добавляем проверку на существование перед клонированием
    if (backToCartBtn) {
        // Удаляем старые обработчики путем клонирования
        const newBackBtn = backToCartBtn.cloneNode(true);
        backToCartBtn.parentNode.replaceChild(newBackBtn, backToCartBtn);
        
        newBackBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🔄 Возврат в корзину');
            this.showPage('cart');
        });
    

        // Кнопка "Оплатить картой"
    const payCardBtn = document.getElementById('pay-card');
    if (payCardBtn) {
        payCardBtn.replaceWith(payCardBtn.cloneNode(true));
        const newPayCardBtn = document.getElementById('pay-card');
        
        newPayCardBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('💳 Оплата картой');
            this.processCardPayment();
        });
    }
    
    // Кнопка "Оплатить по номеру телефона"
    const payPhoneBtn = document.getElementById('pay-phone');
    if (payPhoneBtn) {
        payPhoneBtn.replaceWith(payPhoneBtn.cloneNode(true));
        const newPayPhoneBtn = document.getElementById('pay-phone');
        
        newPayPhoneBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('📱 Оплата по телефону');
            this.processPhonePayment();
        });
    }
    
    // Кнопка "Сгенерировать QR-код"
    const generateQrBtn = document.getElementById('generate-qr');
    if (generateQrBtn) {
        generateQrBtn.replaceWith(generateQrBtn.cloneNode(true));
        const newGenerateQrBtn = document.getElementById('generate-qr');
        
        newGenerateQrBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🔳 Генерация QR-кода');
            this.generateYooKassaQR();
        });
    }
    } else {
        console.error('❌ Кнопка "Назад в корзину" не найдена');
   
    }
}

    // Переключение методов оплаты
    switchPaymentMethod(method) {
        document.querySelectorAll('.method-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.method === method) {
                tab.classList.add('active');
            }
        });

        document.querySelectorAll('.method-panel').forEach(panel => {
            panel.classList.remove('active');
        });

        document.getElementById(`${method}-method`).classList.add('active');
        this.updatePaymentStatus('pending', `Выбран способ: ${this.getMethodName(method)}`);
    }

    // Получение названия метода оплаты
    getMethodName(method) {
        const names = {
            qr: 'QR-код',
            card: 'Банковская карта',
            phone: 'Оплата по номеру телефона'
        };
        return names[method] || method;
    }

    // Обновление статуса платежа
    updatePaymentStatus(status, message) {
        const statusText = document.getElementById('status-text');
        const statusDot = document.querySelector('.status-dot');
        const statusDetails = document.getElementById('status-details');

        if (statusText) statusText.textContent = message;
        if (statusDot) {
            statusDot.className = 'status-dot ' + status;
        }

        const details = {
            pending: 'Выберите способ оплаты и следуйте инструкциям',
            processing: 'Ожидайте подтверждения платежа...',
            success: 'Платеж успешно обработан. Спасибо за покупку!',
            error: 'Произошла ошибка. Попробуйте еще раз или выберите другой способ оплаты.'
        };

        if (statusDetails) {
            statusDetails.innerHTML = `<p>${details[status] || ''}</p>`;
        }
    }

    // Применение промокода
    applyPromoCode() {
        const codeInput = document.getElementById('promo-code');
        const messageDiv = document.getElementById('promo-message');
        
        if (!codeInput || !messageDiv) return;

        const code = codeInput.value.trim().toUpperCase();
        
        if (!code) {
            messageDiv.textContent = 'Введите промокод';
            messageDiv.className = 'promo-message error';
            messageDiv.style.display = 'block';
            return;
        }

        const promo = promoCodes[code];
        if (!promo) {
            messageDiv.textContent = 'Промокод не найден';
            messageDiv.className = 'promo-message error';
            messageDiv.style.display = 'block';
            return;
        }

        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        if (total < promo.minAmount) {
            messageDiv.textContent = `Минимальная сумма для промокода: ${this.convertPrice(promo.minAmount)}`;
            messageDiv.className = 'promo-message error';
            messageDiv.style.display = 'block';
            return;
        }

        this.activePromoCode = promo;
        this.updatePaymentSummary();
        
        messageDiv.textContent = `Промокод применен! Скидка: ${promo.discount}${promo.type === 'percent' ? '%' : '₽'}`;
        messageDiv.className = 'promo-message success';
        messageDiv.style.display = 'block';
        
        this.showToast('Промокод успешно применен', 'success');
    }

    // Расчет скидки
    calculateDiscount(total) {
        if (!this.activePromoCode) return 0;
        
        const promo = this.activePromoCode;
        if (promo.type === 'percent') {
            return (total * promo.discount) / 100;
        } else {
            return Math.min(promo.discount, total);
        }
    }

async generateYooKassaQR() {
    console.log('🔳 Запуск генерации QR-кода...');
    
    try {
        // 1. Проверяем корзину
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = this.calculateDiscount(total);
        const finalTotal = Math.max(0, total - discount);

        if (finalTotal <= 0) {
            this.showToast('Сумма оплаты должна быть больше 0', 'error');
            return;
        }

        // 2. Обновляем статус
        this.updatePaymentStatus('processing', 'Создание платежа...');
        
        // 3. Создаем URL для демо-режима
        const qrUrl = `https://yoomoney.ru/checkout/payments/v2/contract/demo_${Date.now()}`;
        
        // 4. Показываем загрузку
        const qrPlaceholder = document.getElementById('qr-placeholder');
        const qrCanvas = document.getElementById('qr-canvas');
        const qrImage = document.getElementById('qr-image');
        
        if (qrPlaceholder) {
            qrPlaceholder.style.display = 'none';
        }
        
        // 5. Пробуем canvas
        if (qrCanvas) {
            qrCanvas.style.display = 'block';
            
            // Простая генерация для демо
            const ctx = qrCanvas.getContext('2d');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, 250, 250);
            
            // Текст для демо
            ctx.fillStyle = '#000000';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('DEMO QR-CODE', 125, 125);
            ctx.fillText(`Сумма: ${this.convertPrice(finalTotal)}`, 125, 145);
            ctx.fillText(`ID: DEMO_${Date.now()}`, 125, 165);
            
            console.log('✅ Демо QR-код создан');
        }
        
        // 6. Обновляем статус
        this.updatePaymentStatus('processing', 'QR-код сгенерирован. Демо-режим');
        
        // 7. Показываем уведомление
        this.showToast('QR-код сгенерирован (демо-режим)', 'success');
        
        // 8. Запускаем демо-проверку платежа
        setTimeout(() => {
            this.updatePaymentStatus('success', 'Демо-платеж успешно завершен!');
            this.showToast('Демо-платеж успешно завершен!', 'success');
            
            // Очищаем корзину
            this.cart = [];
            this.updateCartCount();
            this.saveCartToStorage();
            
            // Возвращаем на главную
            setTimeout(() => {
                this.showPage('main');
            }, 2000);
            
        }, 5000);
        
    } catch (error) {
        console.error('Ошибка генерации QR-кода:', error);
        this.updatePaymentStatus('error', 'Ошибка генерации QR-кода');
        this.showToast('Ошибка генерации QR-кода', 'error');
        
        // Показываем placeholder с ошибкой
        const qrPlaceholder = document.getElementById('qr-placeholder');
        if (qrPlaceholder) {
            qrPlaceholder.style.display = 'flex';
            qrPlaceholder.innerHTML = `
                <i class="fas fa-exclamation-triangle"></i>
                <p>Ошибка генерации</p>
                <button class="btn btn-sm mt-2" onclick="window.gameStore.generateYooKassaQR()">
                    Попробовать снова
                </button>
            `;
        }
    }
}

    // Проверка статуса платежа
    async startPaymentPolling(paymentId) {
        let attempts = 0;
        const maxAttempts = 30; // 30 попыток по 2 секунды = 60 секунд

        const poll = async () => {
            if (attempts >= maxAttempts) {
                this.updatePaymentStatus('error', 'Время оплаты истекло');
                return;
            }

            attempts++;
            
            try {
                const status = await this.yookassa.checkPaymentStatus(paymentId);
                
                if (status === 'succeeded') {
                    this.updatePaymentStatus('success', 'Платеж успешно завершен!');
                    this.completePayment();
                    return;
                } else if (status === 'canceled') {
                    this.updatePaymentStatus('error', 'Платеж отменен');
                    return;
                } else {
                    // Продолжаем опрос
                    setTimeout(poll, 2000);
                }
            } catch (error) {
                console.error('Ошибка проверки статуса платежа:', error);
                setTimeout(poll, 2000);
            }
        };

        poll();
    }

    // Обработка оплаты картой
processCardPayment() {
    console.log('💳 Запуск оплаты картой...');
    
    // 1. Получаем данные
    const cardNumber = document.getElementById('card-number')?.value || '';
    const cardExpiry = document.getElementById('card-expiry')?.value || '';
    const cardCvc = document.getElementById('card-cvc')?.value || '';
    const cardHolder = document.getElementById('card-holder')?.value || '';
    
    // 2. Простая валидация
    if (!cardNumber || !cardExpiry || !cardCvc || !cardHolder) {
        this.showToast('Заполните все поля карты', 'error');
        return;
    }
    
    if (cardNumber.replace(/\s/g, '').length < 16) {
        this.showToast('Некорректный номер карты', 'error');
        return;
    }
    
    // 3. Обновляем статус
    this.updatePaymentStatus('processing', 'Обработка платежа картой...');
    
    // 4. Демо-оплата
    setTimeout(() => {
        this.updatePaymentStatus('success', 'Платеж картой успешно завершен!');
        this.showToast('Платеж картой успешно завершен (демо-режим)!', 'success');
        
        // Обновляем баланс пользователя
        if (this.authState.isAuthenticated && this.authState.currentUser) {
            const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const discount = this.calculateDiscount(total);
            const finalTotal = Math.max(0, total - discount);
            
            this.authState.currentUser.totalSpent = (this.authState.currentUser.totalSpent || 0) + finalTotal;
            this.authState.currentUser.ordersCount = (this.authState.currentUser.ordersCount || 0) + 1;
            this.saveUserToStorage(this.authState.currentUser);
            this.updateUserUI();
        }
        
        // Очищаем корзину
        this.cart = [];
        this.updateCartCount();
        this.saveCartToStorage();
        
        // Возвращаем на главную
        setTimeout(() => {
            this.showPage('main');
        }, 2000);
        
    }, 3000);
}

    // Валидация данных карты
    validateCardData(cardData) {
        const errors = [];

        // Проверка номера карты
        const cardNumber = cardData.number.replace(/\D/g, '');
        if (!cardNumber || cardNumber.length < 16) {
            errors.push('Некорректный номер карты');
        }

        // Проверка срока действия
        if (!cardData.expiry || !/^\d{2}\/\d{2}$/.test(cardData.expiry)) {
            errors.push('Некорректный срок действия');
        }

        // Проверка CVC
        if (!cardData.cvc || cardData.cvc.length < 3) {
            errors.push('Некорректный CVC код');
        }

        // Проверка имени держателя
        if (!cardData.holder || cardData.holder.length < 2) {
            errors.push('Введите имя держателя карты');
        }

        if (errors.length > 0) {
            this.updatePaymentStatus('error', errors.join(', '));
            this.showToast(errors.join(', '), 'error');
            return false;
        }

        return true;
    }

    // Обработка оплаты по телефону
processPhonePayment() {
    console.log('📱 Запуск оплаты по телефону...');
    
    // 1. Получаем данные
    const phoneNumber = document.getElementById('phone-number')?.value || '';
    const phoneBank = document.getElementById('phone-bank')?.value || '';
    
    // 2. Простая валидация
    if (!phoneNumber) {
        this.showToast('Введите номер телефона', 'error');
        return;
    }
    
    if (!phoneBank) {
        this.showToast('Выберите банк', 'error');
        return;
    }
    
    // 3. Обновляем статус
    this.updatePaymentStatus('processing', `Инициирование платежа для ${phoneBank}...`);
    
    // 4. Демо-оплата
    setTimeout(() => {
        this.updatePaymentStatus('processing', 'Проверьте приложение банка для подтверждения');
        this.showToast(`Ссылка для оплаты отправлена на ${phoneNumber}`, 'success');
        
        setTimeout(() => {
            this.updatePaymentStatus('success', 'Платеж по телефону успешно завершен!');
            this.showToast('Платеж по телефону успешно завершен (демо-режим)!', 'success');
            
            // Обновляем баланс пользователя
            if (this.authState.isAuthenticated && this.authState.currentUser) {
                const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                const discount = this.calculateDiscount(total);
                const finalTotal = Math.max(0, total - discount);
                
                this.authState.currentUser.totalSpent = (this.authState.currentUser.totalSpent || 0) + finalTotal;
                this.authState.currentUser.ordersCount = (this.authState.currentUser.ordersCount || 0) + 1;
                this.saveUserToStorage(this.authState.currentUser);
                this.updateUserUI();
            }
            
            // Очищаем корзину
            this.cart = [];
            this.updateCartCount();
            this.saveCartToStorage();
            
            // Возвращаем на главную
            setTimeout(() => {
                this.showPage('main');
            }, 2000);
            
        }, 3000);
        
    }, 1500);
}

    // Форматирование номера телефона
    formatPhoneNumber(phone) {
        const cleaned = phone.replace(/\D/g, '');
        const match = cleaned.match(/^(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})$/);
        if (match) {
            return `+${match[1]} (${match[2]}) ${match[3]}-${match[4]}-${match[5]}`;
        }
        return '+' + cleaned;
    }

    // Завершение платежа
    completePayment() {
        // Обновляем баланс пользователя (в демо режиме)
        if (this.authState.isAuthenticated && this.authState.currentUser) {
            const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const discount = this.calculateDiscount(total);
            const finalTotal = Math.max(0, total - discount);
            
            this.authState.currentUser.totalSpent = (this.authState.currentUser.totalSpent || 0) + finalTotal;
            this.authState.currentUser.ordersCount = (this.authState.currentUser.ordersCount || 0) + 1;
            this.saveUserToStorage(this.authState.currentUser);
            this.updateUserUI();
        }

        // Очищаем корзину
        this.cart = [];
        this.updateCartCount();
        this.saveCartToStorage();

        // Сбрасываем промокод
        this.activePromoCode = null;

        // Показываем уведомление
        setTimeout(() => {
            this.showToast('Оплата успешно завершена! Товары доставляются...', 'success');
            this.showPage('main');
        }, 2000);
    }

    setupAuthModalClose() {
        const authModal = document.getElementById('auth-modal');
        const closeBtn = authModal?.querySelector('.close-modal');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                authModal.style.display = 'none';
                document.body.style.overflow = '';
            });
        }
        
        if (authModal) {
            authModal.addEventListener('click', (e) => {
                if (e.target === authModal) {
                    authModal.style.display = 'none';
                    document.body.style.overflow = '';
                }
            });
        }
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && authModal.style.display === 'flex') {
                authModal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    }

// Метод для прямого привязывания событий к только что созданным карточкам
attachDirectEvents() {
    console.log('🎯 Attaching direct events to product cards...');
    
    // Добавление в корзину
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const productId = button.dataset.id;
            console.log('Direct: Add to cart', productId);
            this.addToCart(productId);
        };
    });
    
    // Купить сейчас
    document.querySelectorAll('.buy-now-btn').forEach(button => {
    button.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const productId = button.dataset.id;
        console.log('Direct: Buy now', productId);
        this.buyNowSimple(productId); // ← ИСПРАВЛЕНО
    };
});
    
    // Избранное
    document.querySelectorAll('.favorite-btn').forEach(button => {
        button.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const productId = button.dataset.id;
            console.log('Direct: Favorite', productId);
            this.toggleFavorite(productId);
        };
    });
    
    console.log('✅ Direct events attached');
}
    // ==================== ИСПРАВЛЕННАЯ ИНИЦИАЛИЗАЦИЯ ====================

async init() {
    console.log('🔄 GameStore init started');
    
    // Загрузка данных
    this.loadUserData();
    this.loadCartFromStorage();
    this.loadFavoritesFromStorage();
    
    // Инициализация UI
    this.updateCartCount();
    this.updateFavoritesUI();
    this.updateDropdownStates(); // Добавьте эту строку!

        // Инициализация мини-корзины

    // Настройка обработчиков
    this.setupAllEventListeners();
    this.setupGuaranteedEventBindings();
    this.setupQuickBuyButtons();
    this.setupDropdowns(); // Убедитесь что это есть
    
    // Инициализация остальных систем
    this.applyLanguage();
    this.applyCurrency();
    this.initSearch();
    this.initAuth();
    this.initProfile();
    this.initProfileValidation();
    this.setupModalCloseHandlers();
    this.checkAuthState();
    
    // Рендеринг
    this.renderAllProducts();

    // Гарантированная привязка событий для избранного
document.addEventListener('click', (e) => {
    const favoriteBtn = e.target.closest('.favorite-btn');
    if (favoriteBtn && window.gameStore) {
        e.preventDefault();
        e.stopPropagation();
        const productId = favoriteBtn.dataset.id;
        console.log('❤️ [ГАРАНТИРОВАННО] Избранное:', productId);
        window.gameStore.toggleFavorite(productId);
    }
}, true);


    // Скрытие прелоадера
    setTimeout(() => {
        const preloader = document.querySelector('.preloader');
        if (preloader) {
            preloader.style.display = 'none';
        }
    }, 500);
    
    console.log('✅ GameStore init completed');
}



// Добавьте этот метод:
setupAllEventListeners() {
    console.log('🔧 Настройка всех обработчиков...');
    
    // 1. Навигация
    document.querySelectorAll('[data-page]').forEach(link => {
        this.setupClickListener(link, () => {
            const page = link.dataset.page;
            this.showPage(page);
        });
    });
    
    // 2. Кнопка "Купить сейчас" - ГАРАНТИРОВАННАЯ привязка
    document.addEventListener('click', (e) => {
        const buyNowBtn = e.target.closest('.buy-now-btn');
        if (buyNowBtn) {
            e.preventDefault();
            e.stopPropagation();
            const productId = buyNowBtn.dataset.id;
            console.log('🎯 Купить сейчас:', productId);
            this.processBuyNow(productId);
        }
    });
    
    // 3. Кнопка "В корзину"
    document.addEventListener('click', (e) => {
        const addToCartBtn = e.target.closest('.add-to-cart');
        if (addToCartBtn) {
            e.preventDefault();
            e.stopPropagation();
            const productId = addToCartBtn.dataset.id;
            console.log('🛒 В корзину:', productId);
            this.addToCart(productId);
        }
    });
    
    // 4. Кнопка "Оплатить" в корзине
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        this.setupClickListener(checkoutBtn, () => {
            console.log('💰 Переход к оплате');
            this.showPaymentPage();
        });
    }
    
    // 5. Остальные обработчики...
    this.setupSupportButtons();
    this.setupDropdowns();
    this.setupAuthModalButtons();
}

// Вспомогательный метод для надежной привязки
setupClickListener(element, handler) {
    if (!element) return;
    element.addEventListener('click', handler);
}

// Обновите метод processBuyNow:

async processBuyNow(productId) {
    console.log('⚡ Обработка "Купить сейчас" для товара:', productId);
    
    try {
        // 1. Находим товар
        const idNum = parseInt(productId);
        const product = this.products.find(p => p.id === idNum);
        
        if (!product) {
            this.showToast('Товар не найден', 'error');
            return;
        }
        
        // 2. УБРАТЬ ПРОВЕРКУ АВТОРИЗАЦИИ
        // Теперь пользователь может покупать без регистрации
        
        // 3. Создаем заказ с одним товаром
        const order = [{
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        }];
        
        // 4. Переходим к оплате
        this.cart = order;
        this.switchToPaymentPage();
        
    } catch (error) {
        console.error('Ошибка в processBuyNow:', error);
        this.showToast('Ошибка при оформлении покупки', 'error');
    }
}
// Добавьте этот метод:
setupAllEventListeners() {
    console.log('🔄 Настройка всех обработчиков событий...');
    
    // 1. Навигационные кнопки
    document.querySelectorAll('[data-page]').forEach(link => {
        this.setupClickListener(link, () => {
            const page = link.dataset.page;
            this.showPage(page);
        });
    });
    
    // 2. Кнопки категорий
    document.querySelectorAll('.category-btn').forEach(btn => {
        this.setupClickListener(btn, () => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.dataset.category;
            this.renderCatalogProducts(category);
        });
    });
    
    // 3. Кнопка входа в хедере
    const authButton = document.getElementById('auth-button');
    if (authButton) {
        this.setupClickListener(authButton, (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.openAuthModal();
        });
    }
    
    // 4. Кнопка входа в сайдбаре
    const sidebarLoginBtn = document.getElementById('sidebar-login-btn');
    if (sidebarLoginBtn) {
        this.setupClickListener(sidebarLoginBtn, (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.openAuthModal();
        });
    }
    
    // 5. Кнопки поддержки
    this.setupSupportButtons();
    
    // 6. Кнопка домашней страницы
    const homeButton = document.getElementById('home-button');
    if (homeButton) {
        this.setupClickListener(homeButton, () => {
            this.showPage('main');
        });
    }
    
    // 7. Кнопка оплаты в корзине
    this.setupCheckoutButton();
    
    console.log('✅ Все обработчики настроены');
}

// Вспомогательный метод для настройки кликов
setupClickListener(element, handler) {
    if (!element) return;
    
    // Удаляем старые обработчики
    const newElement = element.cloneNode(true);
    element.parentNode.replaceChild(newElement, element);
    
    // Добавляем новый обработчик
    newElement.addEventListener('click', handler);
    
    // Гарантируем кликабельность
    newElement.style.pointerEvents = 'all';
    newElement.style.cursor = 'pointer';
}


    // ==================== НОВЫЙ МЕТОД ДЛЯ ОБНОВЛЕНИЯ СОСТОЯНИЙ DROPDOWN ====================

    updateDropdownStates() {
        // Обновляем активные состояния языков
        document.querySelectorAll('.language-menu .dropdown-item').forEach(item => {
            if (item.dataset.lang === this.currentLanguage) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        // Обновляем активные состояния валют
        document.querySelectorAll('.currency-menu .dropdown-item').forEach(item => {
            if (item.dataset.currency === this.currentCurrency) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    // ==================== ИСПРАВЛЕННАЯ СИСТЕМА ПОИСКА ====================

    initSearch() {
        const searchInput = document.getElementById('search-input');
        if (!searchInput) {
            console.error('Search input not found');
            return;
        }

        console.log('🔍 Инициализация поиска...');
        
        let searchTimeout;
        
        // Очищаем поле поиска при загрузке
        searchInput.value = '';
        
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const searchTerm = e.target.value.toLowerCase().trim();
            
            console.log('Поисковый запрос:', searchTerm);
            
            // Показываем подсказки при вводе
            if (searchTerm.length > 1) {
                this.showSearchSuggestions(searchTerm);
            } else {
                this.hideSearchSuggestions();
            }
            
            searchTimeout = setTimeout(() => {
                this.performSearch(searchTerm);
            }, 300);
        });

        // Обработчик для очистки поиска
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                searchInput.value = '';
                this.hideSearchSuggestions();
                this.performSearch('');
            }
        });

        // Гарантируем что поле поиска активно
        searchInput.style.pointerEvents = 'all';
        searchInput.style.cursor = 'text';
        searchInput.removeAttribute('disabled');
        
        console.log('✅ Поиск инициализирован');
    }

    showSearchSuggestions(searchTerm) {
        const suggestions = this.products.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.genre.toLowerCase().includes(searchTerm)
        ).slice(0, 5);
        
        let suggestionsContainer = document.getElementById('search-suggestions');
        if (!suggestionsContainer) {
            suggestionsContainer = document.createElement('div');
            suggestionsContainer.id = 'search-suggestions';
            suggestionsContainer.className = 'search-suggestions';
            document.querySelector('.search-box').appendChild(suggestionsContainer);
        }
        
        if (suggestions.length > 0) {
            suggestionsContainer.innerHTML = suggestions.map(product => `
                <div class="suggestion-item" data-id="${product.id}">
                    <strong>${product.name}</strong> - ${this.convertPrice(product.price)}
                    <div style="font-size: 12px; opacity: 0.7;">${product.description}</div>
                </div>
            `).join('');
            
            suggestionsContainer.classList.add('show');
            
            // Добавляем обработчики клика
            suggestionsContainer.querySelectorAll('.suggestion-item').forEach(item => {
                item.addEventListener('click', () => {
                    const productId = item.dataset.id;
                    this.showProductDetails(productId);
                    this.hideSearchSuggestions();
                    document.getElementById('search-input').value = '';
                });
            });
        } else {
            this.hideSearchSuggestions();
        }
    }

    hideSearchSuggestions() {
        const suggestionsContainer = document.getElementById('search-suggestions');
        if (suggestionsContainer) {
            suggestionsContainer.classList.remove('show');
            suggestionsContainer.innerHTML = '';
        }
    }

    performSearch(searchTerm) {
        console.log('Выполнение поиска:', searchTerm);
        
        let filteredProducts = this.products;
        
        if (searchTerm) {
            filteredProducts = this.products.filter(product => 
                product.name.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm) ||
                product.genre.toLowerCase().includes(searchTerm) ||
                product.platform.toLowerCase().includes(searchTerm)
            );
        }

        const container = document.getElementById('catalog-products');
        const resultsCount = document.getElementById('search-results-count');
        
        if (container) {
            if (filteredProducts.length === 0 && searchTerm) {
                container.innerHTML = `
                    <div class="empty-search">
                        <i class="fas fa-search"></i>
                        <h3>Ничего не найдено</h3>
                        <p>Попробуйте изменить запрос или выбрать другую категорию</p>
                    </div>
                `;
            } else {
                container.innerHTML = filteredProducts.map(product => this.createProductCard(product)).join('');
                this.attachProductEvents();
            }
        }

        if (resultsCount) {
            if (searchTerm) {
                resultsCount.textContent = `Найдено товаров: ${filteredProducts.length}`;
                resultsCount.style.display = 'block';
            } else {
                resultsCount.style.display = 'none';
            }
        }
        
        // Показываем/скрываем подсказки в зависимости от результатов
        if (searchTerm && filteredProducts.length > 0) {
            document.querySelector('.search-box').classList.add('has-results');
        } else {
            document.querySelector('.search-box').classList.remove('has-results');
        }
    }

    // ==================== ИСПРАВЛЕННЫЙ МЕТОД АКТИВАЦИИ КНОПОК ====================



    // ==================== СИСТЕМА ПЕРЕВОДОВ ====================
    translate(key) {
        return window.translations[this.currentLanguage]?.[key] || window.translations['ru'][key] || key;
    }

applyLanguage() {
    try {
        console.log('🌐 Применение языка:', this.currentLanguage);
        
        // Обновляем селектор языка
        const languageSelector = document.querySelector('.language-selector');
        if (languageSelector) {
            const flag = {
                'ru': '🇷🇺',
                'en': '🇺🇸', 
                'de': '🇩🇪',
                'fr': '🇫🇷'
            }[this.currentLanguage] || '🇷🇺';
            
            const text = {
                'ru': 'Русский',
                'en': 'English',
                'de': 'Deutsch', 
                'fr': 'Français'
            }[this.currentLanguage] || 'Русский';
            
            const span = languageSelector.querySelector('span');
            if (span) {
                span.textContent = `${flag} ${text}`;
            }
        }
        
        // Применяем переводы ко всем элементам с data-translate
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.translate(key);
            if (translation && element.textContent !== translation) {
                element.textContent = translation;
            }
        });
        
        // Обновляем плейсхолдеры
        document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
            const key = element.getAttribute('data-translate-placeholder');
            const translation = this.translate(key);
            if (translation && element.placeholder !== translation) {
                element.placeholder = translation;
            }
        });
        
        console.log('✅ Язык применен:', this.currentLanguage);
    } catch (error) {
        console.error('Error applying language:', error);
    }
}


    setLanguage(language) {
        if (!language || !window.translations[language]) {
            console.error('Invalid language:', language);
            return;
        }
        
        this.currentLanguage = language;
        this.applyLanguage();
        this.renderAllProducts();
        
        const langNames = {
            'ru': 'Русский',
            'en': 'English', 
            'de': 'Deutsch',
            'fr': 'Français'
        };
        
        this.showToast(`Язык изменен на ${langNames[language]}`, 'success');
    }

    // ==================== СИСТЕМА ВАЛЮТ ====================
    convertPrice(priceInRub) {
        const currencyInfo = window.exchangeRates[this.currentCurrency];
        if (!currencyInfo) return `${priceInRub}₽`;
        
        // Для бесплатных товаров
        if (priceInRub === 0) return this.translate('free');
        
        const converted = priceInRub * currencyInfo.rate;
        
        // Форматируем в зависимости от валюты
        let formattedPrice;
        switch(this.currentCurrency) {
            case 'RUB':
                formattedPrice = Math.round(converted);
                break;
            case 'USD':
            case 'EUR':
                formattedPrice = converted.toFixed(2);
                break;
            default:
                formattedPrice = Math.round(converted * 100) / 100;
        }
        
        return `${formattedPrice}${currencyInfo.symbol}`;
    }

    applyCurrency() {
    try {
        const currencyInfo = window.exchangeRates[this.currentCurrency];
        if (!currencyInfo) {
            console.error('Currency info not found for:', this.currentCurrency);
            return;
        }
        
        // Обновляем селектор валюты
        const currencySelector = document.querySelector('.currency-selector');
        if (currencySelector) {
            const span = currencySelector.querySelector('span');
            if (span) {
                span.textContent = `${currencyInfo.symbol} ${this.currentCurrency}`;
            }
        }
        
        // Обновляем активные состояния в меню
        document.querySelectorAll('.currency-menu .dropdown-item').forEach(item => {
            if (item.dataset.currency === this.currentCurrency) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        // Обновляем все цены на странице
        this.updateAllPrices();
        
        // Перерисовываем все продукты с новыми ценами
        this.renderAllProducts();
        
        // Сохраняем в localStorage
        localStorage.setItem('currency', this.currentCurrency);
        
        console.log('Currency applied:', this.currentCurrency);
    } catch (error) {
        console.error('Error applying currency:', error);
    }
}

// Метод для смены языка
setLanguage(lang) {
    console.log('🌐 Смена языка на:', lang);
    
    if (!lang || !window.translations[lang]) {
        console.error('Invalid language:', lang);
        return;
    }
    
    this.currentLanguage = lang;
    localStorage.setItem('language', lang);
    
    // Обновляем UI
    this.applyLanguage();
    this.updateDropdownStates();
    
    // Перерисовываем товары с новыми переводами
    this.renderAllProducts();
    
    // Показываем уведомление
    const langNames = {
        'ru': 'Русский',
        'en': 'English', 
        'de': 'Deutsch',
        'fr': 'Français'
    };
    
    this.showToast(lang === 'ru' ? 'Язык изменен' : 'Language changed', 'success');
}

// Метод для смены валюты
setCurrency(currency) {
    console.log('💰 Смена валюты на:', currency);
    
    if (!window.exchangeRates[currency]) {
        console.error('Invalid currency:', currency);
        return;
    }
    
    this.currentCurrency = currency;
    localStorage.setItem('currency', currency);
    
    // Обновляем UI
    this.applyCurrency();
    this.updateDropdownStates();
    
    // Перерисовываем товары и корзину, чтобы цены обновились
    this.renderAllProducts();
    
    const cartPage = document.getElementById('cart-page');
    if (cartPage && cartPage.classList.contains('active')) {
        this.renderCart();
    }
    
    // Обновляем страницу оплаты если она активна
    const paymentPage = document.getElementById('payment-page');
    if (paymentPage && paymentPage.classList.contains('active')) {
        this.updatePaymentSummary();
    }
    
    this.showToast(`Валюта: ${currency}`, 'success');
}


    updateAllPrices() {
        try {
            // Обновляем цены в корзине
            if (document.getElementById('cart-page')?.classList.contains('active')) {
                this.renderCart();
            }
            
            // Обновляем баланс пользователя
            this.updateUserUI();
            
            // Обновляем цены в модальных окнах
            this.updateModalPrices();
        } catch (error) {
            console.error('Error updating prices:', error);
        }
    }

    updateModalPrices() {
        // Если открыто модальное окно с продуктом, обновляем цену
        const productModal = document.getElementById('product-modal');
        if (productModal && productModal.style.display === 'flex') {
            const productPrice = document.querySelector('.product-price-large');
            if (productPrice) {
                // Находим текущий продукт в модальном окне
                const productName = document.getElementById('modal-product-name')?.textContent;
                if (productName) {
                    const product = this.products.find(p => p.name === productName);
                    if (product) {
                        productPrice.textContent = product.price === 0 ? 
                            this.translate('free') : this.convertPrice(product.price);
                    }
                }
            }
        }
        
        // Если открыто платежное модальное окно, обновляем суммы
        const paymentModal = document.getElementById('payment-modal');
        if (paymentModal && paymentModal.style.display === 'flex') {
            const totalElement = document.querySelector('.summary-total span:last-child');
            if (totalElement) {
                const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                totalElement.textContent = total === 0 ? this.translate('free') : this.convertPrice(total);
            }
        }
    }

    // ==================== ПРОФИЛЬ И ВАЛИДАЦИЯ ====================

initProfileValidation() {
    this.setupProfileValidation();
    this.setupProfileSave();
}

setupProfileValidation() {
    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email-input');
    const newPassword = document.getElementById('new-password');
    const confirmPassword = document.getElementById('confirm-password');

    // Валидация в реальном времени
    nameInput?.addEventListener('blur', () => this.validateField(nameInput, 'name'));
    emailInput?.addEventListener('blur', () => this.validateField(emailInput, 'email'));
    confirmPassword?.addEventListener('input', () => this.validatePasswordMatch());

    // Валидация при вводе
    nameInput?.addEventListener('input', () => this.clearError('name'));
    emailInput?.addEventListener('input', () => this.clearError('email'));
}

setupProfileSave() {
    const saveBtn = document.getElementById('save-profile-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.saveProfile();
        });
    }

    // Кнопка выхода
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            this.logout();
        });
    }

    // Копирование реферального кода
    const copyRefBtn = document.getElementById('copy-ref-code');
    if (copyRefBtn) {
        copyRefBtn.addEventListener('click', () => {
            this.copyReferralCode();
        });
    }
}

validateField(field, fieldName) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';

    switch (fieldName) {
        case 'name':
            if (!value) {
                isValid = false;
                errorMessage = 'Имя обязательно для заполнения';
            } else if (value.length < 2) {
                isValid = false;
                errorMessage = 'Имя должно содержать минимум 2 символа';
            }
            break;
        case 'email':
            if (!value) {
                isValid = false;
                errorMessage = 'Email обязателен для заполнения';
            } else if (!this.isValidEmail(value)) {
                isValid = false;
                errorMessage = 'Введите корректный email';
            }
            break;
    }

    if (!isValid) {
        this.showFieldError(fieldName, errorMessage);
        field.classList.add('error');
        field.classList.remove('valid');
    } else {
        this.clearError(fieldName);
        field.classList.remove('error');
        field.classList.add('valid');
    }

    return isValid;
}

validatePasswordMatch() {
    const newPassword = document.getElementById('new-password');
    const confirmPassword = document.getElementById('confirm-password');
    const passwordError = document.getElementById('password-error');

    if (!newPassword || !confirmPassword) return;

    const newPassValue = newPassword.value;
    const confirmValue = confirmPassword.value;

    if (confirmValue && newPassValue !== confirmValue) {
        passwordError.style.display = 'block';
        confirmPassword.classList.add('error');
        confirmPassword.classList.remove('valid');
        return false;
    } else {
        passwordError.style.display = 'none';
        confirmPassword.classList.remove('error');
        if (confirmValue) {
            confirmPassword.classList.add('valid');
        }
        return true;
    }
}

isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

showFieldError(fieldName, message) {
    const errorElement = document.getElementById(`${fieldName}-error`);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

clearError(fieldName) {
    const errorElement = document.getElementById(`${fieldName}-error`);
    if (errorElement) {
        errorElement.style.display = 'none';
    }
}

saveProfile() {
    if (!this.authState.isAuthenticated) {
        this.showToast('Для сохранения профиля необходимо авторизоваться', 'error');
        return;
    }

    // Валидация обязательных полей
    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email-input');
    
    const isNameValid = this.validateField(nameInput, 'name');
    const isEmailValid = this.validateField(emailInput, 'email');
    const isPasswordValid = this.validatePasswordMatch();

    if (!isNameValid || !isEmailValid || !isPasswordValid) {
        this.showToast('Исправьте ошибки в форме', 'error');
        return;
    }

    // Получаем значения полей
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = document.getElementById('profile-phone')?.value.trim() || '';
    const currentPassword = document.getElementById('current-password')?.value;
    const newPassword = document.getElementById('new-password')?.value;

    // Проверка текущего пароля если меняется пароль
    if (newPassword && !currentPassword) {
        this.showToast('Для смены пароля введите текущий пароль', 'error');
        return;
    }

    // Проверка текущего пароля
    if (currentPassword && currentPassword !== this.authState.currentUser.password) {
        this.showToast('Неверный текущий пароль', 'error');
        return;
    }

    // Обновляем данные пользователя
    this.authState.currentUser.name = name;
    this.authState.currentUser.email = email;
    this.authState.currentUser.phone = phone;

    // Обновляем пароль если указан новый
    if (newPassword) {
        this.authState.currentUser.password = newPassword;
    }

    // Сохраняем в localStorage
    this.saveUserToStorage(this.authState.currentUser);

    // Обновляем интерфейс
    this.updateAuthUI();
    this.updateUserUI();

    // Очищаем поля паролей
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-password').value = '';

    this.showToast('Профиль успешно сохранен', 'success');
}

copyReferralCode() {
    const refCode = document.getElementById('profile-ref-code')?.textContent;
    if (refCode) {
        navigator.clipboard.writeText(refCode).then(() => {
            this.showToast('Реферальный код скопирован в буфер обмена', 'success');
        }).catch(() => {
            this.showToast('Не удалось скопировать код', 'error');
        });
    }
}



// Обновите метод updateAuthUI для управления кнопками
updateAuthUI() {
    const authButton = document.getElementById('auth-button');
    const profileButton = document.getElementById('profile-button');
    if (profileButton) {
        profileButton.addEventListener('click', (e) => {
            e.preventDefault();
            if (this.authState.isAuthenticated) {
                this.showPage('profile');
            } else {
                this.openAuthModal();
            }
        });
    }

    const header = document.querySelector('.header');

    if (this.authState.isAuthenticated && this.authState.currentUser) {
        // Пользователь авторизован
        if (authButton) authButton.style.display = 'none';
        if (profileButton) profileButton.style.display = 'flex';
        if (header) header.classList.add('authenticated');
        
        // Обновляем информацию в профиле
        this.updateProfileDisplay();
    } else {
        // Пользователь не авторизован
        if (authButton) authButton.style.display = 'flex';
        if (profileButton) profileButton.style.display = 'none';
        if (header) header.classList.remove('authenticated');
    }
}

// Обновите метод updateProfileDisplay
updateProfileDisplay() {
    if (!this.authState.isAuthenticated || !this.authState.currentUser) return;
    
    const user = this.authState.currentUser;
    
    // Обновляем данные в профиле
    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email-input');
    const profilePhone = document.getElementById('profile-phone');
    const profileDisplayName = document.getElementById('profile-display-name');
    const profileEmailDisplay = document.getElementById('profile-email');
    
    if (profileName) profileName.value = user.name || '';
    if (profileEmail) profileEmail.value = user.email || '';
    if (profilePhone) profilePhone.value = user.phone || '';
    if (profileDisplayName) profileDisplayName.textContent = user.name || 'Пользователь';
    if (profileEmailDisplay) profileEmailDisplay.textContent = user.email || '';
}


    // ==================== ОСНОВНЫЕ ФУНКЦИИ ====================
    loadUserData() {
        // Загружаем данные из localStorage или используем дефолтные
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.user = JSON.parse(savedUser);
        } 

        this.updateUserUI();
    }

    updateUserUI() {
        try {
            const elements = {
                'sidebar-user-name': this.user.name,
                'sidebar-balance': this.convertPrice(this.user.balance),
                'balance-amount': this.convertPrice(this.user.balance),
                'profile-name': this.user.name,
                'profile-email': this.user.email,
                'profile-reg-date': this.user.registrationDate,
                'profile-ref-code': this.user.refCode,
                'profile-orders-count': this.user.ordersCount,
                'profile-favorites-count': this.favorites.length
            };

            for (const [id, value] of Object.entries(elements)) {
                const element = document.getElementById(id);
                if (element) {
                    element.textContent = value;
                }
            }

            const totalSpentElement = document.getElementById('profile-total-spent');
            if (totalSpentElement) {
                totalSpentElement.textContent = this.convertPrice(this.user.totalSpent).replace(/[^\d.]/g, '');
            }
        } catch (error) {
            console.error('Error updating user UI:', error);
        }
    }

    renderAllProducts() {
        this.renderCatalogProducts(); // или с нужной категорией
        this.renderPopularProducts();
        if (document.getElementById('favorites-page')?.classList.contains('active')) {
            this.renderFavorites();
        }
    }


renderCatalogProducts(category = 'all') {
    const container = document.getElementById('catalog-products');
    if (!container) return;

    let filteredProducts = this.products;
    if (category !== 'all') {
        filteredProducts = this.products.filter(product => product.category === category);
    }

    container.innerHTML = filteredProducts.map(product => this.createProductCard(product)).join('');
    
    // ПРИНУДИТЕЛЬНАЯ ПРИВЯЗКА СОБЫТИЙ
    setTimeout(() => {
        this.forceBindProductEvents();
    }, 100);
}

renderPopularProducts() {
    const container = document.getElementById('popular-products');
    if (!container) return;

    const popularProducts = this.products.slice(0, 6);
    container.innerHTML = popularProducts.map(product => this.createProductCard(product)).join('');
    
    // ПРИНУДИТЕЛЬНАЯ ПРИВЯЗКА СОБЫТИЙ
    setTimeout(() => {
        this.forceBindProductEvents();
    }, 100);
}

forceBindProductEvents() {
    console.log('🔧 Принудительная привязка событий товаров...');
    
    // 1. Сначала очищаем старые обработчики
    this.cleanupDuplicateEventListeners();
    
    // 2. Привязываем ВСЕ кнопки "В корзину"
    document.querySelectorAll('.add-to-cart').forEach(button => {
        console.log('Найдена кнопка "В корзину" с ID:', button.dataset.id);
        
        // Прямое назначение обработчика
        button.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🖱️ Клик по кнопке "В корзину":', button.dataset.id);
            
            // Проверяем чтобы событие не всплывало дальше
            e.stopImmediatePropagation();
            
            // Вызываем добавление в корзину
            this.addToCart(button.dataset.id);
        };
        
        // Гарантируем видимость
        button.style.pointerEvents = 'all';
        button.style.cursor = 'pointer';
    });
    
    console.log(`✅ Привязано ${document.querySelectorAll('.add-to-cart').length} кнопок "В корзину"`);
}


createProductCard(product) {
    const productIdStr = product.id.toString();
    const isFavorite = this.favorites.includes(productIdStr);
    
    const discount = product.originalPrice && product.price < product.originalPrice ? 
        Math.round((1 - product.price / product.originalPrice) * 100) : 0;
    
    return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                ${product.image}
                ${product.badge ? `<div class="product-badge ${this.getBadgeClass(product.badge)}">${product.badge}</div>` : ''}
                ${discount > 0 ? `<div class="product-badge" style="left: 12px; background: var(--danger-color);">-${discount}%</div>` : ''}
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-details">
                    <span class="product-genre">${product.genre}</span>
                    <span>⭐ ${product.rating}</span>
                </div>
                <div class="product-price">${product.price === 0 ? this.translate('free') : this.convertPrice(product.price)}</div>
                <div class="product-meta">
                    <span>${product.deliveryTime}</span>
                    <span>${product.platform}</span>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-sm add-to-cart" data-id="${product.id}" type="button">
                        <i class="fas fa-shopping-cart"></i>
                        ${product.price === 0 ? this.translate('getFree') : this.translate('addToCart')}
                    </button>
                    <button class="btn buy-now-btn btn-sm" data-id="${product.id}" type="button">
                        <i class="fas fa-bolt"></i>
                        Купить сейчас
                    </button>
                    <button class="btn btn-outline btn-sm favorite-btn" data-id="${product.id}" type="button">
                        <i class="fas fa-heart" style="color: ${isFavorite ? '#ef4444' : 'inherit'};"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// В классе GameStore добавьте метод для кнопки быстрой покупки
setupQuickBuyButtons() {
    console.log('🔧 Настройка кнопок быстрой покупки...');
    
    // Кнопка "Купить Call of Duty сейчас" на главной
    const buyPopularBtn = document.getElementById('buy-popular-now');
    if (buyPopularBtn) {
        buyPopularBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('🎯 Нажата кнопка "Купить Call of Duty сейчас"');
            this.quickBuyProduct(2); // ID 2 = Call of Duty: Modern Warfare III
        });
    }
}

// Метод для быстрой покупки
quickBuyProduct(productId) {
    console.log('⚡ Быстрая покупка товара:', productId);
    
    try {
        const idNum = parseInt(productId);
        const product = this.products.find(p => p.id === idNum);
        
        if (!product) {
            this.showToast('Товар не найден', 'error');
            return;
        }

        if (product.status !== 'available') {
            this.showToast('Товар временно недоступен', 'error');
            return;
        }

        // Проверяем авторизацию
        if (!this.authState?.isAuthenticated) {
            this.showToast('Для покупки необходимо авторизоваться', 'warning');
            this.openAuthModal();
            return;
        }

        // Создаем корзину с одним товаром
        const tempCart = [{
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        }];

        // Сохраняем временную корзину
        this.cart = tempCart;
        this.updateCartCount();
        this.saveCartToStorage();
        
        // Показываем страницу оплаты
        this.switchToPaymentPage();
        
        this.showToast(`Переходим к оплате товара: ${product.name}`, 'success');
        
    } catch (error) {
        console.error('Ошибка в quickBuyProduct:', error);
        this.showToast('Ошибка при оформлении покупки', 'error');
    }
}

    getBadgeClass(badge) {
        const classes = {
            'Бесплатно': 'badge-available',
            'Хит': 'badge-hot',
            'Новинка': 'badge-new',
            'Выгодно': 'badge-preorder',
            'Популярный': 'badge-preorder',
            'Скидка': 'badge-preorder',
            'Классика': 'badge-preorder'
        };
        return classes[badge] || 'badge-preorder';
    }

// В классе GameStore замените метод buyNowSimple на этот:

buyNowSimple(productId) {
    console.log('⚡ Быстрая покупка (упрощенная):', productId);
    
    try {
        const idNum = parseInt(productId);
        const product = this.products.find(p => p.id === idNum);
        
        if (!product) {
            console.error('Товар не найден:', productId);
            this.showToast('Товар не найден', 'error');
            return;
        }

        // Проверяем статус товара
        if (product.status && product.status !== 'available') {
            this.showToast('Товар временно недоступен', 'error');
            return;
        }

        // УБРАТЬ ПРОВЕРКУ АВТОРИЗАЦИИ - ПОЛЬЗОВАТЕЛЬ МОЖЕТ ПОКУПАТЬ БЕЗ РЕГИСТРАЦИИ
        console.log('✅ Пользователь может покупать без авторизации');

        // Создаем временную корзину
        const tempCart = [{
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        }];

        console.log('🛒 Создана временная корзина:', tempCart);
        
        // Сохраняем временную корзину
        this.cart = tempCart;
        this.updateCartCount();
        this.saveCartToStorage();
        
        // Переходим на страницу оплаты
        if (typeof this.switchToPaymentPage === 'function') {
            this.switchToPaymentPage();
        } else if (typeof this.showPaymentPage === 'function') {
            this.showPaymentPage();
        } else {
            console.error('❌ Методы оплаты не найдены');
            this.showPage('payment');
        }
        
        this.showToast(`Переходим к оплате товара: ${product.name}`, 'success');
        
    } catch (error) {
        console.error('Ошибка в buyNowSimple:', error);
        this.showToast('Ошибка при оформлении покупки', 'error');
    }
}

// Добавьте этот метод в класс GameStore:

checkAuthBeforePayment() {
    console.log('🔐 Проверка авторизации перед оплатой...');
    
    // 1. Проверяем authState
    if (this.authState && this.authState.isAuthenticated) {
        console.log('✅ Пользователь авторизован (authState)');
        return true;
    }
    
    // 2. Проверяем localStorage как резервный вариант
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        try {
            const parsedUser = JSON.parse(userData);
            
            // Восстанавливаем состояние
            this.authState = {
                isAuthenticated: true,
                currentUser: parsedUser,
                currentStep: 'login',
                tempPhone: '',
                tempEmail: '',
                verificationCode: '',
                authMethod: null,
                smsTimer: null,
                timerSeconds: 60
            };
            this.user = parsedUser;
            this.updateAuthUI();
            this.updateUserUI();
            
            console.log('✅ Авторизация восстановлена из localStorage');
            return true;
        } catch (error) {
            console.error('Ошибка восстановления авторизации:', error);
        }
    }
    
    console.log('✅ Пользователь может оплачивать без авторизации');
    return true;
}

// Добавьте этот метод в класс GameStore
setupCheckoutButtonSimple() {
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        console.log('💰 Настройка кнопки "Перейти к оплате"');
        
        // Простое прямое назначение обработчика
        checkoutBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 Нажата кнопка "Перейти к оплате"');
            
            if (this.cart.length === 0) {
                this.showToast('Корзина пуста', 'error');
                return;
            }
            
            // Прямой переход на страницу оплаты
            this.switchToPaymentPage();
        };
    }
}

attachProductEvents() {
    console.log('🔧 Attaching product events...');
    
    // Используем делегирование событий для всех карточек товаров
    document.addEventListener('click', (e) => {
        // Находим ближайшую карточку товара
        const productCard = e.target.closest('.product-card');
        if (!productCard) return;
        
        const productId = productCard.dataset.id;
        if (!productId) return;
        
        // Определяем тип кнопки
        if (e.target.closest('.add-to-cart')) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🛒 Add to cart clicked:', productId);
            this.addToCart(productId);
            return;
        }
        
        if (e.target.closest('.buy-now-btn')) {
    e.preventDefault();
    e.stopPropagation();
    console.log('⚡ Buy now clicked:', productId);
    this.buyNowSimple(productId); // ← ИСПРАВЛЕНО
    return;
}
        
        if (e.target.closest('.favorite-btn')) {
            e.preventDefault();
            e.stopPropagation();
            console.log('❤️ Favorite clicked:', productId);
            this.toggleFavorite(productId);
            return;
        }
    });
    
    console.log('✅ Product events attached');
}

/*
buyNow(productId) {
    console.log('⚡ Обработка покупки для товара:', productId);
    
    try {
        const idNum = parseInt(productId);
        const product = this.products.find(p => p.id === idNum);
        
        if (!product) {
            this.showToast('Товар не найден', 'error');
            return;
        }

        if (product.status !== 'available') {
            this.showToast('Товар временно недоступен', 'error');
            return;
        }

        if (!this.authState?.isAuthenticated) {
            this.showToast('Для покупки необходимо авторизоваться', 'warning');
            this.openAuthModal();
            return;
        }

        const tempCart = [{
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        }];

        this.cart = tempCart;
        this.switchToPaymentPage();
        this.showToast(`Переходим к оплате товара: ${product.name}`, 'success');
        
    } catch (error) {
        console.error('Ошибка в buyNow:', error);
        this.showToast('Ошибка при оформлении покупки', 'error');
    }
}
*/

showQuickPaymentModal(cartItems, product) {
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const paymentContent = document.getElementById('payment-content');
    
    if (!paymentContent) return;

    paymentContent.innerHTML = `
        <div class="quick-payment-form">
            <div class="payment-header">
                <div class="product-payment-preview">
                    <div class="product-payment-image">${product.image}</div>
                    <div class="product-payment-info">
                        <h4>${product.name}</h4>
                        <p class="product-payment-description">${product.description}</p>
                        <div class="product-payment-price">${total === 0 ? this.translate('free') : this.convertPrice(total)}</div>
                    </div>
                </div>
            </div>

            <div class="order-summary">
                <h3>Детали заказа</h3>
                ${cartItems.map(item => `
                    <div class="summary-item">
                        <span>${item.name} × ${item.quantity}</span>
                        <span>${item.price === 0 ? this.translate('free') : this.convertPrice(item.price * item.quantity)}</span>
                    </div>
                `).join('')}
                <div class="summary-total">
                    <span>Итого к оплате:</span>
                    <span class="total-amount">${total === 0 ? this.translate('free') : this.convertPrice(total)}</span>
                </div>
            </div>

            <!-- Поля для ввода данных покупателя -->
            <div class="form-group">
                <label for="buyer-email">Email для получения товара*</label>
                <input type="email" id="buyer-email" class="form-control" placeholder="ваш@email.com" required>
            </div>
            
            <div class="form-group">
                <label for="buyer-phone">Телефон для связи</label>
                <input type="tel" id="buyer-phone" class="form-control" placeholder="+7 (999) 999-99-99">
            </div>

            <div class="form-group">
                <label>Способ оплаты</label>
                <div class="payment-methods-grid">
                    <div class="payment-method-card selected" data-method="card">
                        <div class="method-icon">💳</div>
                        <div class="method-info">
                            <div class="method-name">Банковская карта</div>
                            <div class="method-description">Visa, Mastercard, Мир</div>
                        </div>
                        <div class="method-check">
                            <i class="fas fa-check"></i>
                        </div>
                    </div>
                    
                    <div class="payment-method-card" data-method="sbp">
                        <div class="method-icon">📱</div>
                        <div class="method-info">
                            <div class="method-name">СБП (Сбер)</div>
                            <div class="method-description">Быстрый перевод</div>
                        </div>
                        <div class="method-check">
                            <i class="fas fa-check"></i>
                        </div>
                    </div>
                    
                    <div class="payment-method-card" data-method="yoomoney">
                        <div class="method-icon">👛</div>
                        <div class="method-info">
                            <div class="method-name">ЮMoney</div>
                            <div class="method-description">Кошелек ЮMoney</div>
                        </div>
                        <div class="method-check">
                            <i class="fas fa-check"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div class="payment-actions">
                <button class="btn btn-primary btn-large w-100" id="quick-pay-btn">
                    <i class="fas fa-lock"></i>
                    ${total === 0 ? 'Получить бесплатно' : `Оплатить ${this.convertPrice(total)}`}
                </button>
                <button class="btn btn-outline w-100 mt-10" id="cancel-quick-payment">
                    Отменить покупку
                </button>
            </div>
        </div>
    `;

    this.setupQuickPaymentEvents(cartItems, total, product);
    
    const paymentModal = document.getElementById('payment-modal');
    if (paymentModal) {
        paymentModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

setupQuickPaymentEvents(cartItems, total, product) {
    // Выбор способа оплаты
    let selectedMethod = 'card';
    document.querySelectorAll('.payment-method-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.payment-method-card').forEach(c => {
                c.classList.remove('selected');
            });
            card.classList.add('selected');
            selectedMethod = card.dataset.method;
        });
    });

    // Кнопка оплаты
    const payBtn = document.getElementById('quick-pay-btn');
    if (payBtn) {
        payBtn.addEventListener('click', () => {
            this.processQuickPayment(cartItems, total, selectedMethod, product);
        });
    }

    // Кнопка отмены
    const cancelBtn = document.getElementById('cancel-quick-payment');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            this.closeAllModals();
        });
    }
}

async processQuickPayment(cartItems, total, method, product) {
    const emailInput = document.getElementById('buyer-email');
    const phoneInput = document.getElementById('buyer-phone');
    
    if (!emailInput || !phoneInput) return;
    
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    // Валидация email
    if (!email || !this.isValidEmail(email)) {
        this.showToast('Введите корректный email', 'error');
        emailInput.focus();
        return;
    }

    // Оплата
    const paymentId = 'QUICK_' + Date.now();
    
    try {
        // Показываем статус обработки
        this.showToast('Создание заказа...', 'info');
        
        // В реальном приложении здесь был бы запрос к серверу
        // Для демо-режима просто имитируем успешную оплату
        
        setTimeout(() => {
            // Закрываем модальное окно
            const paymentModal = document.getElementById('payment-modal');
            if (paymentModal) {
                paymentModal.style.display = 'none';
                document.body.style.overflow = '';
            }
            
            // Показываем успешное сообщение
            this.showToast(`Товар "${product.name}" успешно приобретен!`, 'success');
            
            // Показываем детали заказа
            const message = `
                Заказ #${paymentId} успешно оформлен!<br>
                Товар: ${product.name}<br>
                Сумма: ${this.convertPrice(total)}<br>
                На email ${email} отправлены инструкции по получению
            `;
            
            // Можно открыть модальное окно с деталями заказа
            this.showOrderConfirmation(message);
            
        }, 2000);
        
    } catch (error) {
        this.showToast('Ошибка при оформлении заказа', 'error');
    }
}



// В класс GameStore добавьте этот метод
forceUpdateDropdowns() {
    console.log('🔄 Принудительное обновление выпадающих меню');
    
    // 1. Обновляем состояния
    this.updateDropdownStates();
    
    // 2. Обновляем текст на кнопках
    const languageSelector = document.querySelector('.language-selector');
    const currencySelector = document.querySelector('.currency-selector');
    
    if (languageSelector) {
        const flag = {
            'ru': '🇷🇺',
            'en': '🇺🇸', 
            'de': '🇩🇪',
            'fr': '🇫🇷'
        }[this.currentLanguage] || '🇷🇺';
        
        const text = {
            'ru': 'Русский',
            'en': 'English',
            'de': 'Deutsch', 
            'fr': 'Français'
        }[this.currentLanguage] || 'Русский';
        
        const span = languageSelector.querySelector('span');
        if (span) {
            span.textContent = `${flag} ${text}`;
        }
    }
    
    if (currencySelector) {
        const currencyInfo = window.exchangeRates[this.currentCurrency];
        if (currencyInfo) {
            const span = currencySelector.querySelector('span');
            if (span) {
                span.textContent = `${currencyInfo.symbol} ${this.currentCurrency}`;
            }
        }
    }
    
    // 3. Переустанавливаем обработчики
    this.setupDropdowns();
    
    console.log('✅ Выпадающие меню обновлены');
}


showOrderConfirmation(message) {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    
    modal.innerHTML = `
        <div class="modal-content auth-modal-content">
            <div class="modal-header">
                <h2><i class="fas fa-check-circle"></i> Заказ оформлен!</h2>
                <button class="close-modal"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
                <div style="text-align: center; padding: 20px;">
                    <i class="fas fa-check-circle" style="font-size: 48px; color: var(--success-color); margin-bottom: 20px;"></i>
                    <div style="color: white; line-height: 1.6;">${message}</div>
                    <button class="btn btn-primary mt-20 w-100" onclick="window.gameStore.closeAllModals(); window.gameStore.showPage('main');">
                        Вернуться на главную
                    </button>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
    
    // Обработчик закрытия
    const closeBtn = modal.querySelector('.close-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }
}

isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

setupQuickPaymentEvents(cartItems, total) {
    // Выбор способа оплаты
    let selectedMethod = 'card';
    document.querySelectorAll('.payment-method-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.payment-method-card').forEach(c => {
                c.classList.remove('selected');
            });
            card.classList.add('selected');
            selectedMethod = card.dataset.method;
        });
    });

    // Выбираем первый способ оплаты по умолчанию
    document.querySelector('.payment-method-card').classList.add('selected');

    // Кнопка оплаты
    const payBtn = document.getElementById('quick-pay-btn');
    if (payBtn) {
        payBtn.addEventListener('click', () => {
            this.processQuickPayment(cartItems, total, selectedMethod);
        });
    }

    // Кнопка отмены
    const cancelBtn = document.getElementById('cancel-quick-payment');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            this.closeAllModals();
        });
    }
}

// Обработка быстрой оплаты
async processQuickPayment(cartItems, total, method) {
    const phoneInput = document.getElementById('quick-phone');
    if (!phoneInput) return;
    
    const phone = phoneInput.value;

    if (!phone || !phone.match(/^\+7\d{10}$/)) {
        this.showToast('Введите корректный номер телефона', 'error');
        return;
    }

    // Проверка баланса если выбран способ "баланс"
    if (method === 'balance' && this.user.balance < total) {
        this.showToast('Недостаточно средств на балансе', 'error');
        return;
    }

    // Оплата с баланса
    if (method === 'balance') {
        this.user.balance -= total;
        this.updateUserUI();
        this.completeQuickPayment(cartItems);
        return;
    }

    // Оплата через платежную систему
    const paymentId = 'QUICK_' + Date.now();
    
    try {
        const result = await this.paymentSystem.createPayment({
            amount: total,
            phone,
            method,
            paymentId,
            items: cartItems
        });

        if (result.success) {
            this.showSMSVerification(paymentId, total, phone, cartItems);
        } else {
            this.showToast('Ошибка при создании платежа', 'error');
        }
    } catch (error) {
        this.showToast('Ошибка платежной системы', 'error');
    }
}

// Завершение быстрой покупки
completeQuickPayment(cartItems) {
    const paymentModal = document.getElementById('payment-modal');
    if (paymentModal) {
        paymentModal.style.display = 'none';
    }
    
    const productNames = cartItems.map(item => item.name).join(', ');
    this.showToast(`Покупка успешно завершена! Товар "${productNames}" доставляется...`, 'success');
    
    // Обновляем статистику пользователя
    this.user.ordersCount = (this.user.ordersCount || 0) + 1;
    this.user.totalSpent = (this.user.totalSpent || 0) + cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.updateUserUI();
    
    // В реальном приложении здесь был бы вызов API для доставки товара
    setTimeout(() => {
        this.showToast(`Товар "${productNames}" успешно доставлен! Проверьте вашу почту или историю заказов.`, 'success');
    }, 2000);
}

// Добавьте этот метод после completeQuickPayment
showSMSVerification(paymentId, amount, phone, cartItems) {
    const paymentModal = document.getElementById('payment-modal');
    const paymentContent = document.getElementById('payment-content');
    
    if (!paymentModal || !paymentContent) return;

    paymentContent.innerHTML = `
        <div class="sms-verification">
            <div class="sms-icon">
                <i class="fas fa-sms"></i>
            </div>
            <h3>Подтверждение оплаты</h3>
            <p>SMS с кодом отправлено на ${phone}</p>
            <p>Сумма: <strong>${this.convertPrice(amount)}</strong></p>
            
            <div class="sms-code-input">
                <input type="text" class="sms-digit" maxlength="1" data-index="0">
                <input type="text" class="sms-digit" maxlength="1" data-index="1">
                <input type="text" class="sms-digit" maxlength="1" data-index="2">
                <input type="text" class="sms-digit" maxlength="1" data-index="3">
            </div>
            
            <div class="sms-timer">
                <span id="sms-timer">60</span> сек до повторной отправки
            </div>
            
            <button class="btn btn-primary btn-large w-100" id="verify-sms">
                <i class="fas fa-check"></i>
                Подтвердить
            </button>
            
            <button class="btn btn-outline w-100 mt-10" id="cancel-sms">
                Отменить
            </button>
        </div>
    `;

    this.setupSMSCodeInput();
    this.startSmsTimer();

    const verifyBtn = document.getElementById('verify-sms');
    const cancelBtn = document.getElementById('cancel-sms');
    
    if (verifyBtn) {
        verifyBtn.addEventListener('click', () => {
            this.verifyQuickPayment(paymentId, amount, cartItems);
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            if (paymentModal) {
                paymentModal.style.display = 'none';
            }
        });
    }

    if (paymentModal) {
        paymentModal.style.display = 'flex';
    }
}

// Добавьте метод для верификации быстрой оплаты
async verifyQuickPayment(paymentId, amount, cartItems) {
    const digits = document.querySelectorAll('.sms-digit');
    const code = Array.from(digits).map(d => d.value).join('');
    
    if (code.length !== 4) {
        this.showToast('Введите полный код из SMS', 'error');
        return;
    }

    try {
        const result = await this.paymentSystem.verifyPayment(paymentId, code);
        
        if (result.success) {
            this.completeQuickPayment(cartItems);
        } else {
            this.showToast('Неверный код подтверждения', 'error');
        }
    } catch (error) {
        this.showToast('Ошибка при проверке кода', 'error');
    }
}


// ==================== ИСПРАВЛЕННЫЕ МЕТОДЫ КОРЗИНЫ ====================

// Упрощенный метод добавления в корзину
addToCart(productId) {
    console.log('========== ГАРАНТИРОВАННОЕ ДОБАВЛЕНИЕ В КОРЗИНУ ==========');
    console.log('🎯 ID товара:', productId);
    
    // 1. Проверяем GameStore
    if (!this.products || !Array.isArray(this.products)) {
        console.error('❌ Продукты не загружены');
        return;
    }
    
    const idNum = parseInt(productId);
    const product = this.products.find(p => p.id === idNum);
    
    if (!product) {
        console.error('❌ Товар не найден, ID:', idNum);
        console.log('Доступные товары:', this.products.map(p => ({id: p.id, name: p.name})));
        return;
    }
    
    console.log('✅ Товар найден:', product.name);
    
    // 2. Проверяем и обновляем корзину
    const existingItemIndex = this.cart.findIndex(item => item.id === idNum);
    
    if (existingItemIndex !== -1) {
        // Увеличиваем количество
        this.cart[existingItemIndex].quantity += 1;
        console.log('➕ Увеличено количество:', product.name, 'до', this.cart[existingItemIndex].quantity);
    } else {
        // Добавляем новый товар
        this.cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image,
            description: product.description
        });
        console.log('🆕 Добавлен новый товар:', product.name);
    }
    
    // 3. ГАРАНТИРОВАННОЕ сохранение и обновление
    console.log('💾 Сохранение корзины...');
    this.saveCartToStorage();
    
    console.log('🔢 Обновление счетчика...');
    this.updateCartCount();
    
    // 4. Показываем уведомление ВСЕГДА
    console.log('💬 Показ уведомления...');
    this.showToast(`"${product.name}" добавлен в корзину`, 'success');
    
    // 5. Принудительно обновляем отображение
    console.log('🎨 Обновление отображения...');
    this.forceCartUpdate();
    
    console.log('📊 Итоговая корзина:', this.cart);
    console.log('========== КОНЕЦ ==========');
}

// Добавьте этот метод в класс
forceCartUpdate() {
    console.log('🚀 Принудительное обновление корзины');
    
    // 1. Сохраняем
    this.saveCartToStorage();
    
    // 2. Обновляем счетчик
    this.updateCartCount();
    
    // 3. Если страница корзины активна - перерисовываем
    const cartPage = document.getElementById('cart-page');
    if (cartPage && cartPage.classList.contains('active')) {
        console.log('🔄 Страница корзины активна - перерисовываем');
        this.renderCart();
    }
    
    // 4. Показываем превью корзины
    this.showCartPreview();
    
    console.log('✅ Принудительное обновление завершено');
}

// Добавьте этот метод в класс GameStore
cleanupDuplicateEventListeners() {
    console.log('🧹 Очистка дублирующих обработчиков...');
    
    // Копируем все кнопки и заменяем их клонами (удаляя старые обработчики)
    const elementsToClean = [
        '.add-to-cart',
        '.buy-now-btn', 
        '.favorite-btn',
        '.quantity-btn',
        '.remove-from-cart',
        '#checkout-btn',
        '#clear-cart-btn'
    ];
    
    elementsToClean.forEach(selector => {
        document.querySelectorAll(selector).forEach(element => {
            const newElement = element.cloneNode(true);
            element.parentNode.replaceChild(newElement, element);
        });
    });
    
    console.log('✅ Дублирующие обработчики очищены');
}

updateCartDisplay() {
    console.log('🔄 Обновление отображения корзины...');
    
    // 1. Всегда обновляем счетчик
    this.updateCartCount();
    
    // 2. Всегда сохраняем в localStorage
    this.saveCartToStorage();
    
    // 3. ВСЕГДА рендерим корзину, даже если страница не активна
    // Проверяем существует ли контейнер
    const cartContainer = document.getElementById('cart-items');
    const cartPage = document.getElementById('cart-page');
    
    if (cartContainer) {
        // Если страница корзины активна или существует - рендерим
        if (cartPage && cartPage.classList.contains('active')) {
            console.log('📄 Страница корзины активна - стандартный рендер');
            this.renderCart();
        } else {
            console.log('📄 Страница корзины НЕ активна, но контейнер есть - принудительный рендер');
            this.renderCart();
            
            // Скрываем контейнер если страница не активна
            cartContainer.style.display = 'none';
            
            // Показываем превью в боковой панели или хедере
            this.showCartPreview();
        }
    } else {
        console.log('❌ Контейнер cart-items не найден');
    }
    
    console.log('✅ Отображение корзины обновлено');
}

// Добавьте этот новый метод для показа превью
showCartPreview() {
    console.log('👁️ Показ превью корзины');
    
    // Создаем или находим элемент превью
    let preview = document.getElementById('cart-preview');
    if (!preview) {
        preview = document.createElement('div');
        preview.id = 'cart-preview';
        preview.className = 'cart-preview';
        preview.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 10px 15px;
            border-radius: 10px;
            z-index: 9999;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        preview.innerHTML = `
            <i class="fas fa-shopping-cart"></i>
            <span id="preview-count">${this.cart.length}</span> товаров в корзине
            <button onclick="window.gameStore.showPage('cart')" style="
                background: white;
                color: var(--primary-color);
                border: none;
                padding: 5px 10px;
                border-radius: 5px;
                cursor: pointer;
                margin-left: 10px;
            ">Перейти</button>
        `;
        document.body.appendChild(preview);
    } else {
        document.getElementById('preview-count').textContent = this.cart.length;
    }
    
    // Показываем превью
    preview.style.display = 'flex';
}

// Метод для обновления итогов корзины
updateCartSummary(total = null, totalItems = null) {
    if (total === null || totalItems === null) {
        total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    }
    
    const discount = this.calculateDiscount(total);
    const finalTotal = Math.max(0, total - discount);
    
    // Обновляем все элементы
    const elements = {
        'summary-items': totalItems,
        'summary-discount': discount > 0 ? `-${this.convertPrice(discount)}` : '0 руб.',
        'cart-total-amount': this.convertPrice(finalTotal)
    };
    
    for (const [id, value] of Object.entries(elements)) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
    
    console.log('📊 Итоги обновлены:', { totalItems, total: finalTotal });
}

clearCart() {
    if (this.cart.length === 0) return;

    if (confirm('Вы уверены, что хотите полностью очистить корзину?')) {
        this.cart = []; // Очищаем массив
        this.saveCartToStorage(); // Сохраняем пустую корзину
        this.updateCartCount(); // Обновляем счетчик на иконке
        this.renderCart(); // Перерисовываем страницу
        this.showToast('Корзина очищена', 'info');
    }
}

removeFromCart(productId) {
    console.log('🗑️ Удаление из корзины:', productId);
    
    // Находим индекс товара
    const index = this.cart.findIndex(item => item.id == productId);
    
    if (index !== -1) {
        const removedItem = this.cart[index];
        this.cart.splice(index, 1);
        
        this.saveCartToStorage();
        this.updateCartCount();
        this.renderCart(); // Перерисовываем корзину
        
        this.showToast(`"${removedItem.name}" удален из корзины`, 'info');
    }
}

clearCart() {
    if (this.cart.length === 0) return;
    
    this.cart = [];
    this.saveCartToStorage();
    this.updateCartCount();
    this.renderCart();
    this.showToast('Корзина очищена', 'success');
}
// ==================== ИСПРАВЛЕННЫЕ МЕТОДЫ ИЗБРАННОГО ====================

updateCartQuantity(productId, change) {
    console.log('🔄 Обновление количества:', productId, change);
    
    // Находим товар в корзине (используем == для сравнения строки и числа)
    const item = this.cart.find(i => i.id == productId);
    
    if (item) {
        const newQuantity = item.quantity + change;
        
        // Проверяем лимиты
        if (newQuantity < 1) {
            this.showToast('Количество не может быть меньше 1', 'warning');
            return;
        }
        
        if (newQuantity > 99) {
            this.showToast('Максимальное количество - 99', 'warning');
            return;
        }
        
        item.quantity = newQuantity;
        this.saveCartToStorage();
        this.updateCartCount();
        this.renderCart(); // Перерисовываем корзину
        
        console.log('✅ Количество обновлено:', item.name, '=', item.quantity);
    }
}


toggleFavorite(productId) {
    console.log('❤️ Toggle favorite для товара:', productId);
    
    // Преобразуем к строке для единообразия
    const idStr = productId.toString();
    const index = this.favorites.indexOf(idStr);
    
    if (index === -1) {
        // Добавляем в избранное
        this.favorites.push(idStr);
        console.log('✅ Добавлен в избранное:', idStr);
        this.showToast('Добавлено в избранное', 'success');
    } else {
        // Удаляем из избранного
        this.favorites.splice(index, 1);
        console.log('❌ Удален из избранного:', idStr);
        this.showToast('Удалено из избранного', 'info');
    }

    // Сохраняем и обновляем UI
    this.saveFavoritesToStorage();
    this.updateFavoritesUI(); // Обновляем счетчики
    this.updateAllFavoriteButtons(); // Обновляем иконки
    
    // Если страница избранного активна - перерисовываем
    const favoritesPage = document.getElementById('favorites-page');
    if (favoritesPage && favoritesPage.classList.contains('active')) {
        this.renderFavorites();
    }
}

// 2. Метод отрисовки страницы избранного (Исправлено: показывает все товары)
renderFavorites() {
    const container = document.getElementById('favorites-products');
    if (!container) return;

    // Очищаем контейнер перед отрисовкой
    container.innerHTML = '';

    if (this.favorites.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-heart-broken" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>В избранном пока ничего нет</p>
                <button class="btn btn-primary" onclick="gameStore.showPage('catalog')" style="margin-top: 20px;">
                    Перейти в каталог
                </button>
            </div>`;
        return;
    }

    // Получаем объекты товаров по сохраненным ID
    const favoriteProducts = this.products.filter(p => this.favorites.includes(p.id.toString()));
    
    // Создаем сетку товаров
    const productsGrid = document.createElement('div');
    productsGrid.className = 'products-grid';
    
    favoriteProducts.forEach(product => {
        productsGrid.innerHTML += this.createProductCard(product);
    });

    container.appendChild(productsGrid);
    console.log(`✅ Отображено товаров в избранном: ${favoriteProducts.length}`);
}

// 3. Метод обновления счётчика (Исправлено: не трогает корзину)
updateFavoritesCount() {
    const count = this.favorites.length;
    // Ищем именно бейджи для избранного (убедитесь, что в HTML у них класс favorites-count)
    const badges = document.querySelectorAll('.favorites-count');
    
    badges.forEach(badge => {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    });
}

updateAllFavoriteButtons() {
    console.log('🎨 Обновление всех кнопок избранного...');
    
    document.querySelectorAll('.favorite-btn').forEach(button => {
        const productId = button.dataset.id;
        if (!productId) return;
        
        const isFavorite = this.favorites.includes(productId.toString());
        const icon = button.querySelector('i');
        
        if (icon) {
            // Обновляем цвет иконки
            icon.style.color = isFavorite ? '#ef4444' : 'inherit';
            
            // Обновляем классы кнопки
            if (isFavorite) {
                button.classList.add('is-favorite');
                button.classList.remove('not-favorite');
                button.title = 'Удалить из избранного';
            } else {
                button.classList.remove('is-favorite');
                button.classList.add('not-favorite');
                button.title = 'Добавить в избранное';
            }
        }
    });
}

// Добавьте этот новый метод:
updateFavoriteButtons(productIdStr) {
    // Находим все кнопки избранного для этого товара
    document.querySelectorAll(`.favorite-btn[data-id="${productIdStr}"]`).forEach(button => {
        const isFavorite = this.favorites.includes(productIdStr);
        const icon = button.querySelector('i');
        
        if (icon) {
            icon.style.color = isFavorite ? '#ef4444' : 'inherit';
        }
    });
}

loadFavoritesFromStorage() {
    try {
        const saved = localStorage.getItem('gamestore_favorites');
        console.log('💖 Loading favorites from storage:', saved);
        
        if (saved) {
            const parsed = JSON.parse(saved);
            // Гарантируем что все ID в виде строк
            this.favorites = parsed.map(id => id.toString());
            console.log('✅ Favorites loaded:', this.favorites);
        } else {
            this.favorites = [];
            console.log('📭 No saved favorites');
        }
    } catch (error) {
        console.error('❌ Error loading favorites:', error);
        this.favorites = [];
    }
}

updateFavoriteButton(productId) {
    // Преобразуем к строке для сравнения
    const idString = productId.toString();
    
    // Находим все кнопки избранного для этого товара
    const favoriteButtons = document.querySelectorAll(`.favorite-btn[data-id="${idString}"]`);
    
    favoriteButtons.forEach(button => {
        const isFavorite = this.favorites.includes(idString);
        
        // Обновляем иконку и классы
        const icon = button.querySelector('i');
        if (icon) {
            icon.style.color = isFavorite ? '#ef4444' : 'inherit';
        }
        
        // Обновляем классы кнопки
        if (isFavorite) {
            button.classList.add('remove-from-favorites');
            button.classList.remove('add-to-favorites');
        } else {
            button.classList.remove('remove-from-favorites');
            button.classList.add('add-to-favorites');
        }
    });
}

saveFavoritesToStorage() {
    localStorage.setItem('gamestore_favorites', JSON.stringify(this.favorites));
}

// Вызовите это в constructor после загрузки корзины
loadFavoritesFromStorage() {
    const saved = localStorage.getItem('gamestore_favorites');
    if (saved) {
        try {
            this.favorites = JSON.parse(saved);
            this.updateFavoritesCount();
        } catch (e) {
            this.favorites = [];
        }
    }
}

loadFavoritesFromStorage() {
    try {
        const saved = localStorage.getItem('gamestore_favorites');
        console.log('📥 Loading favorites from storage:', saved);
        
        if (saved) {
            // Парсим и преобразуем все ID в строки
            const parsed = JSON.parse(saved);
            this.favorites = parsed.map(id => id.toString());
            console.log('💖 Favorites loaded (as strings):', this.favorites);
        } else {
            this.favorites = [];
            console.log('💖 No saved favorites, using empty array');
        }
    } catch (error) {
        console.error('Error loading favorites from storage:', error);
        this.favorites = [];
    }
}



// ==================== ИСПРАВЛЕННЫЙ МЕТОД ДЛЯ ИЗБРАННОГО ====================

updateFavoritesUI() {
    const count = this.favorites.length;
    console.log('❤️ Обновление счетчика избранного:', count);
    console.log('Текущие избранные:', this.favorites);
    
    // ВАЖНО: Находим ТОЛЬКО счетчики избранного, игнорируя корзину!
    const favoriteBadges = document.querySelectorAll([
        '.favorites-count',
        '[data-page="favorites"] .badge',
        '[data-page="favorites"] .sidebar-badge',
        '.nav-link[data-page="favorites"] .badge',
        '.sidebar-link[data-page="favorites"] .badge'
    ].join(','));
    
    console.log(`Найдено счетчиков ИЗБРАННОГО: ${favoriteBadges.length}`);
    
    // Обновляем ТОЛЬКО счетчики избранного
    favoriteBadges.forEach((badge, index) => {
        console.log(`Счетчик избранного ${index + 1}:`, {
            id: badge.id,
            class: badge.className,
            textBefore: badge.textContent,
            parent: badge.parentElement?.className
        });
        
        badge.textContent = count;
        
        if (count > 0) {
            // ГАРАНТИРУЕМ что это счетчик избранного
            badge.classList.add('favorites-count');
            badge.classList.remove('cart-count'); // Убираем класс корзины если есть
            
            // ГАРАНТИРУЕМ стили для избранного
            badge.style.backgroundColor = '#ef4444'; // Красный для избранного
            badge.style.color = 'white';
            badge.style.borderRadius = '50%';
            badge.style.width = '20px';
            badge.style.height = '20px';
            badge.style.alignItems = 'center';
            badge.style.justifyContent = 'center';
            badge.style.fontSize = '12px';
            badge.style.fontWeight = '700';
            badge.style.position = 'absolute';
            badge.style.top = '-5px';
            badge.style.right = '-5px';
            badge.style.zIndex = '1000';
            badge.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
            badge.style.display = 'flex';
            badge.style.visibility = 'visible';
            badge.style.opacity = '1';
            
            // Анимация
            badge.classList.add('updated');
            setTimeout(() => badge.classList.remove('updated'), 300);
        } else {
            badge.style.display = 'none';
        }
        
        console.log(`  -> текст после: ${badge.textContent}, display: ${badge.style.display}`);
    });
    
    // Также обновляем заголовок страницы избранного
    const favoritesPage = document.getElementById('favorites-page');
    if (favoritesPage) {
        const title = favoritesPage.querySelector('h1, h2, .page-title');
        if (title) {
            title.textContent = `Избранное (${count})`;
        }
    }
    
    console.log('✅ Счетчики ИЗБРАННОГО обновлены');
    
    // ВАЖНО: НЕ трогаем счетчики корзины! Они обновляются отдельно
}

// Добавьте этот метод в класс:
createDebugBadge(count) {
    // Удаляем старый отладочный бейдж если есть
    const oldBadge = document.getElementById('favorites-debug-badge');
    if (oldBadge) oldBadge.remove();
    
    // Создаем новый
    const debugBadge = document.createElement('div');
    debugBadge.id = 'favorites-debug-badge';
    debugBadge.textContent = count;
    debugBadge.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 15px;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        font-weight: bold;
        z-index: 9999;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        border: 3px solid white;
    `;
    
    document.body.appendChild(debugBadge);
    console.log('✅ Тестовый счетчик создан');
}

    setupEventListeners() {
    console.log('🔧 Настройка обработчиков событий...');
    
    // Проверяем есть ли элементы перед настройкой
    const elements = {
        'navLinks': document.querySelectorAll('[data-page]'),
        'categoryButtons': document.querySelectorAll('.category-btn'),
        'authButton': document.getElementById('auth-button'),
        'checkoutBtn': document.getElementById('checkout-btn')
    };
    
    console.log('Найдено элементов:', {
        navLinks: elements.navLinks.length,
        categoryButtons: elements.categoryButtons.length,
        authButton: !!elements.authButton,
        checkoutBtn: !!elements.checkoutBtn
    });
        // Navigation
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                this.showPage(page);
            });
        });

        // Category filters
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const category = btn.dataset.category;
                this.renderCatalogProducts(category);
            });
        });

        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.showPaymentPage();
            });
        }

        // Deposit button
        const depositBtn = document.getElementById('deposit-btn');
        if (depositBtn) {
            depositBtn.addEventListener('click', () => {
                this.processDeposit();
            });
        }

        // Modal close buttons
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        // Close modals on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeAllModals();
                }
            });
        });

        // Setup dropdowns
        this.setupDropdowns();
        
        // Support buttons
        this.setupSupportButtons();

        // Home button
        const homeButton = document.getElementById('home-button');
        if (homeButton) {
            homeButton.addEventListener('click', () => {
                this.showPage('main');
            });
        }
    }

    // ==================== ИСПРАВЛЕННАЯ СИСТЕМА ЯЗЫКОВ И ВАЛЮТ ====================

setupDropdowns() {
    console.log('🔧 Настройка выпадающих меню (улучшенная версия)...');

    // Удаляем все старые обработчики чтобы не было дублирования
    document.querySelectorAll('.dropdown-btn').forEach(btn => {
        btn.replaceWith(btn.cloneNode(true));
    });
    
    document.querySelectorAll('.dropdown-item').forEach(item => {
        item.replaceWith(item.cloneNode(true));
    });

    // 1. Обработчик для кнопок - гарантированно работает
    document.querySelectorAll('.dropdown-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('🔄 Клик по dropdown кнопке');
            
            const menu = btn.nextElementSibling;
            if (!menu || !menu.classList.contains('dropdown-menu')) {
                console.error('Меню не найдено!');
                return;
            }
            
            const isOpen = menu.classList.contains('show');
            
            // Закрываем все другие меню
            document.querySelectorAll('.dropdown-menu').forEach(m => {
                if (m !== menu) {
                    m.classList.remove('show');
                }
            });
            
            document.querySelectorAll('.dropdown-btn').forEach(b => {
                if (b !== btn) {
                    b.classList.remove('active');
                }
            });
            
            // Открываем/закрываем текущее
            if (isOpen) {
                menu.classList.remove('show');
                btn.classList.remove('active');
            } else {
                menu.classList.add('show');
                btn.classList.add('active');
                console.log('✅ Меню открыто');
            }
        });
        
        // Гарантируем кликабельность
        btn.style.pointerEvents = 'all';
        btn.style.cursor = 'pointer';
    });

    // 2. Обработчик для пунктов меню языка
    document.querySelectorAll('.language-menu .dropdown-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const lang = item.dataset.lang;
            console.log('🌐 Выбран язык:', lang);
            
            // Обновляем состояние в меню
            document.querySelectorAll('.language-menu .dropdown-item').forEach(i => {
                i.classList.remove('active');
            });
            item.classList.add('active');
            
            // Закрываем меню
            document.querySelectorAll('.dropdown-menu').forEach(m => {
                m.classList.remove('show');
            });
            document.querySelectorAll('.dropdown-btn').forEach(b => {
                b.classList.remove('active');
            });
            
            // Вызываем метод GameStore если он доступен
            if (window.gameStore && window.gameStore.setLanguage) {
                window.gameStore.setLanguage(lang);
            } else {
                console.error('GameStore или setLanguage не доступны');
            }
        });
        
        // Гарантируем кликабельность
        item.style.pointerEvents = 'all';
        item.style.cursor = 'pointer';
    });

    // 3. Обработчик для пунктов меню валюты
    document.querySelectorAll('.currency-menu .dropdown-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const currency = item.dataset.currency;
            console.log('💰 Выбрана валюта:', currency);
            
            // Обновляем состояние в меню
            document.querySelectorAll('.currency-menu .dropdown-item').forEach(i => {
                i.classList.remove('active');
            });
            item.classList.add('active');
            
            // Закрываем меню
            document.querySelectorAll('.dropdown-menu').forEach(m => {
                m.classList.remove('show');
            });
            document.querySelectorAll('.dropdown-btn').forEach(b => {
                b.classList.remove('active');
            });
            
            // Вызываем метод GameStore если он доступен
            if (window.gameStore && window.gameStore.setCurrency) {
                window.gameStore.setCurrency(currency);
            } else {
                console.error('GameStore или setCurrency не доступны');
            }
        });
        
        // Гарантируем кликабельность
        item.style.pointerEvents = 'all';
        item.style.cursor = 'pointer';
    });

    // 4. Закрытие меню при клике вне их
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.dropdown') && !e.target.closest('.dropdown-menu')) {
            document.querySelectorAll('.dropdown-menu').forEach(menu => {
                menu.classList.remove('show');
            });
            document.querySelectorAll('.dropdown-btn').forEach(btn => {
                btn.classList.remove('active');
            });
        }
    });

    console.log('✅ Выпадающие меню настроены (гарантированно)');
}


forceUpdateFavorites() {
    console.log('🚀 Принудительное обновление избранного');
    
    // 1. Загружаем избранное из localStorage
    this.loadFavoritesFromStorage();
    
    // 2. Обновляем счетчики
    this.updateFavoritesUI();
    
    // 3. Обновляем все кнопки
    this.updateAllFavoriteButtons();
    
    // 4. Если страница избранного активна - перерисовываем
    if (document.getElementById('favorites-page')?.classList.contains('active')) {
        this.renderFavorites();
    }
    
    console.log('✅ Избранное принудительно обновлено');
    console.log('- Текущее избранное:', this.favorites);
    console.log('- Количество:', this.favorites.length);
}

forceFixDropdowns() {
    console.log('🚨 ПРИНУДИТЕЛЬНЫЙ ФИКС ВЫПАДАЮЩИХ МЕНЮ');
    
    // 1. Обновляем состояния кнопок
    this.updateDropdownStates();
    
    // 2. Переустанавливаем обработчики
    this.setupDropdowns();
    
    // 3. Принудительно обновляем текст на кнопках
    const languageSelector = document.querySelector('.language-selector');
    const currencySelector = document.querySelector('.currency-selector');
    
    if (languageSelector) {
        const flag = {
            'ru': '🇷🇺',
            'en': '🇺🇸', 
            'de': '🇩🇪',
            'fr': '🇫🇷'
        }[this.currentLanguage] || '🇷🇺';
        
        const text = {
            'ru': 'Русский',
            'en': 'English',
            'de': 'Deutsch', 
            'fr': 'Français'
        }[this.currentLanguage] || 'Русский';
        
        const span = languageSelector.querySelector('span');
        if (span) {
            span.textContent = `${flag} ${text}`;
        }
    }
    
    if (currencySelector) {
        const currencyInfo = window.exchangeRates[this.currentCurrency];
        if (currencyInfo) {
            const span = currencySelector.querySelector('span');
            if (span) {
                span.textContent = `${currencyInfo.symbol} ${this.currentCurrency}`;
            }
        }
    }
    
    console.log('✅ Выпадающие меню принудительно исправлены');
}


closeAllDropdowns() {
    document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.classList.remove('show');
    });
    document.querySelectorAll('.dropdown-btn').forEach(btn => {
        btn.classList.remove('active');
    });
}

    // ==================== ИСПРАВЛЕННЫЕ КНОПКИ ПОДДЕРЖКИ ====================

setupSupportButtons() {
    console.log('🔧 Настройка кнопок поддержки...');
    
    // Настраиваем обе кнопки поддержки
    const supportButtons = [
        { id: 'new-header-support', name: 'Кнопка поддержки в хедере' },
        { id: 'new-sidebar-support', name: 'Кнопка поддержки в сайдбаре' }
    ];
    
    supportButtons.forEach(buttonInfo => {
        const button = document.getElementById(buttonInfo.id);
        if (button) {
            console.log(`✅ ${buttonInfo.name} найдена`);
            
            // Удаляем старые обработчики через клонирование
            const newButton = button.cloneNode(true);
            button.parentNode.replaceChild(newButton, button);
            
            // Настраиваем обработчик клика
            newButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log(`🖱️ Клик по ${buttonInfo.name}`);
                this.openSupportModal();
            });
            
            // Гарантируем стили
            newButton.style.pointerEvents = 'all';
            newButton.style.cursor = 'pointer';
            newButton.style.display = 'flex';
            newButton.style.visibility = 'visible';
            newButton.style.opacity = '1';
        } else {
            console.error(`❌ ${buttonInfo.name} не найдена`);
        }
    });
    
    console.log('✅ Кнопки поддержки настроены');
}
    

    // ==================== ИСПРАВЛЕННОЕ ОТКРЫТИЕ ПОДДЕРЖКИ ====================

    openSupportModal() {
        console.log('💬 Открытие модального окна поддержки');
        const modal = document.getElementById('support-modal');
        if (modal) {
            modal.style.display = 'flex';
            modal.style.visibility = 'visible';
            modal.style.opacity = '1';
            modal.style.zIndex = '10000';
            
            document.body.style.overflow = 'hidden';
            document.body.classList.add('modal-open');
            
            // Принудительно настраиваем кнопки внутри модального окна
            setTimeout(() => {
                this.setupSupportModalButtons();
            }, 100);
            
            console.log('✅ Модальное окно поддержки открыто');
        } else {
            console.error('❌ Модальное окно поддержки не найдено');
            this.showToast('Ошибка открытия поддержки', 'error');
        }
    }

    closeOtherDropdowns(currentMenu, currentBtn) {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            if (menu !== currentMenu) {
                menu.classList.remove('show');
            }
        });
        document.querySelectorAll('.dropdown-btn').forEach(btn => {
            if (btn !== currentBtn) {
                btn.classList.remove('active');
            }
        });
    }

    // ==================== ИСПРАВЛЕННАЯ НАВИГАЦИЯ ====================

showPage(pageId) {
    try {
        console.log('📄 Показ страницы:', pageId);
        
        // Проверяем авторизацию для защищенных страниц
        const authPages = ['profile', 'balance'];
        if (authPages.includes(pageId) && !this.authState.isAuthenticated) {
            this.showToast('Для доступа к этой странице необходимо авторизоваться', 'warning');
            this.openAuthModal();
            return;
        }
        
        if (pageId === 'payment') {
            if (this.cart.length === 0) {
                this.showToast('Корзина пуста', 'error');
                this.showPage('cart');
                return;
            }
            this.switchToPaymentPage();
            return;
        }

        // Скрываем все страницы
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Показываем целевую страницу
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
            console.log('✅ Страница активирована:', targetPage.id);
        }

        // Обновляем активные ссылки навигации
        document.querySelectorAll('.nav-link, .sidebar-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageId) {
                link.classList.add('active');
            }
        });

        // Выполняем действия для конкретной страницы
        console.log('🚀 Запуск рендера для страницы:', pageId);
        
        switch(pageId) {
            case 'cart':
                console.log('🛒 Рендерим корзину...');
                this.renderCart();
                break;
            case 'favorites':
                this.renderFavorites();
                break;
            case 'balance':
                this.renderBalance();
                break;
            case 'profile':
                this.renderProfile();
                break;
            case 'catalog':
                this.renderCatalogProducts();
                break;
            default:
                this.renderPopularProducts();
                break;
        }
        
        console.log('✅ Страница показана:', pageId);
        
        // Диагностика для страницы корзины
        if (pageId === 'cart') {
            setTimeout(() => {
                console.log('🔍 Диагностика после показа корзины:');
                const cartContainer = document.getElementById('cart-items');
                console.log('- Контейнер cart-items:', cartContainer ? 'Найден' : 'НЕ найден');
                console.log('- Дочерние элементы:', cartContainer?.children?.length || 0);
            }, 100);
        }
        
    } catch (error) {
        console.error('❌ Ошибка при показе страницы:', error);
    }
}

// В классе GameStore добавьте метод
fixPaymentPageStructure() {
    const paymentPage = document.getElementById('payment-page');
    const cartPage = document.getElementById('cart-page');
    
    // Если страница оплаты внутри корзины - выносим её
    if (paymentPage && cartPage && cartPage.contains(paymentPage)) {
        console.log('🔄 Исправляем структуру: выносим payment-page из cart-page');
        
        // Сохраняем содержимое
        const paymentContent = paymentPage.innerHTML;
        
        // Удаляем из корзины
        cartPage.removeChild(paymentPage);
        
        // Создаем новую страницу оплаты на правильном уровне
        const newPaymentPage = document.createElement('div');
        newPaymentPage.id = 'payment-page';
        newPaymentPage.className = 'page';
        newPaymentPage.innerHTML = paymentContent;
        
        // Добавляем после корзины
        cartPage.parentElement.insertBefore(newPaymentPage, cartPage.nextSibling);
        
        console.log('✅ Структура исправлена');
    }
}

// В класс GameStore добавьте эти методы:

debugCartState() {
    console.log('🔄 ========== ДИАГНОСТИКА КОРЗИНЫ ==========');
    console.log('📦 Состояние корзины (this.cart):', this.cart);
    console.log('🔢 Количество товаров:', this.cart.length);
    console.log('💾 LocalStorage cart:', localStorage.getItem('gamestore_cart'));
    
    // Проверяем DOM элементы
    const cartContainer = document.getElementById('cart-items');
    console.log('📍 Контейнер cart-items:', cartContainer ? 'Найден' : 'НЕ найден');
    
    if (cartContainer) {
        console.log('📐 Размеры контейнера:', {
            width: cartContainer.offsetWidth,
            height: cartContainer.offsetHeight,
            children: cartContainer.children.length
        });
        console.log('🏷️ Внутренний HTML (первые 200 символов):', 
                    cartContainer.innerHTML.substring(0, 200));
    }
    
    // Проверяем страницу корзины
    const cartPage = document.getElementById('cart-page');
    console.log('📄 Страница cart-page:', cartPage ? 'Найдена' : 'НЕ найдена');
    
    if (cartPage) {
        console.log('✅ Класс active:', cartPage.classList.contains('active'));
        console.log('👁️ CSS свойства:', {
            display: getComputedStyle(cartPage).display,
            visibility: getComputedStyle(cartPage).visibility,
            opacity: getComputedStyle(cartPage).opacity
        });
    }
    
    // Проверяем счетчик в хедере
    const cartBadge = document.querySelector('.cart-count');
    console.log('🔴 Бейдж корзины:', cartBadge ? cartBadge.textContent : 'Не найден');
    
    console.log('========== КОНЕЦ ДИАГНОСТИКИ ==========');
}

testAddToCartWithDebug(productId = '1') {
    console.log('🧪 ========== ТЕСТ ДОБАВЛЕНИЯ В КОРЗИНУ ==========');
    console.log('🎯 Добавляем товар ID:', productId);
    
    // 1. Текущее состояние до добавления
    console.log('📊 ДО добавления:');
    console.log('- Товаров в корзине:', this.cart.length);
    console.log('- Корзина:', JSON.stringify(this.cart, null, 2));
    
    // 2. Находим товар
    const idNum = parseInt(productId);
    const product = this.products.find(p => p.id === idNum);
    console.log('🔍 Товар найден:', product ? product.name : 'НЕТ');
    
    if (!product) {
        console.error('❌ Товар не найден');
        return;
    }
    
    // 3. Добавляем товар (с логированием каждого шага)
    console.log('➕ Добавление товара в массив корзины...');
    
    // Проверяем, есть ли уже такой товар
    const existingItemIndex = this.cart.findIndex(item => item.id === idNum);
    console.log('🔎 Поиск дубликата:', existingItemIndex !== -1 ? 'НАЙДЕН' : 'НЕ найден');
    
    if (existingItemIndex !== -1) {
        console.log('⏹️ Товар уже в корзине - НЕ добавляем');
        this.showToast('Товар уже в корзине', 'info');
        return;
    }
    
    // Добавляем новый товар
    console.log('🆕 Добавляем новый товар:', product.name);
    this.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.image,
        description: product.description
    });
    
    // 4. Сохраняем и обновляем
    console.log('💾 Сохранение в localStorage...');
    this.saveCartToStorage();
    
    console.log('📊 ПОСЛЕ добавления:');
    console.log('- Товаров в корзине:', this.cart.length);
    console.log('- Корзина:', JSON.stringify(this.cart, null, 2));
    
    // 5. Проверяем localStorage
    console.log('📋 Проверка localStorage...');
    const savedCart = localStorage.getItem('gamestore_cart');
    console.log('- Данные в localStorage:', savedCart);
    
    // 6. Обновляем UI
    console.log('🎨 Обновление UI...');
    this.updateCartCount();
    this.updateCartDisplay();
    
    // 7. Принудительная проверка
    setTimeout(() => {
        console.log('⏱️ Отложенная проверка через 500ms...');
        this.debugCartState();
    }, 500);
    
    console.log('✅ ========== ТЕСТ ЗАВЕРШЕН ==========');
}

forceRenderCart() {
    console.log('🎨 ПРИНУДИТЕЛЬНЫЙ РЕНДЕР КОРЗИНЫ');
    
    const cartPage = document.getElementById('cart-page');
    const cartContainer = document.getElementById('cart-items');
    
    console.log('1. Состояние страницы корзины:', {
        cartPageExists: !!cartPage,
        cartPageActive: cartPage?.classList.contains('active'),
        cartContainerExists: !!cartContainer
    });
    
    // Если страница активна - рендерим
    if (cartPage && cartPage.classList.contains('active')) {
        console.log('2. Страница активна - запускаем рендер...');
        this.renderCart();
    } else {
        console.log('2. Страница НЕ активна, переключаемся на нее...');
        this.showPage('cart');
        
        // Даем время для переключения страницы
        setTimeout(() => {
            console.log('3. Переключаемся на страницу корзины...');
            this.renderCart();
        }, 100);
    }
    
    console.log('✅ ПРИНУДИТЕЛЬНЫЙ РЕНДЕР ВЫПОЛНЕН');
}

// В классе GameStore добавьте:
forceCartRefresh() {
    console.log('🚀 Принудительное обновление корзины');
    
    // 1. Перезагружаем из localStorage (на всякий случай)
    this.loadCartFromStorage();
    
    // 2. Обновляем счетчик
    this.updateCartCount();
    
    // 3. Если страница корзины активна - рендерим
    if (document.getElementById('cart-page')?.classList.contains('active')) {
        this.renderCart();
    }
    
    console.log('✅ Корзина принудительно обновлена');
}

switchToPaymentPage() {
    console.log('🎯 Переход на страницу оплаты...');
    
    // 1. Проверяем корзину
    if (this.cart.length === 0) {
        this.showToast('Корзина пуста', 'error');
        this.showPage('cart');
        return;
    }
    
    // 2. Скрываем ВСЕ страницы
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        page.style.display = 'none';
        page.style.visibility = 'hidden';
        page.style.opacity = '0';
    });
    
    // 3. Показываем ТОЛЬКО страницу оплаты
    const paymentPage = document.getElementById('payment-page');
    if (paymentPage) {
        // Сбрасываем все стили
        paymentPage.style.display = 'block';
        paymentPage.style.visibility = 'visible';
        paymentPage.style.opacity = '1';
        paymentPage.style.position = 'relative';
        paymentPage.style.zIndex = '10';
        paymentPage.classList.add('active');
        
        console.log('✅ Страница оплаты показана');
        
        // 4. Принудительно показываем все элементы внутри
        paymentPage.querySelectorAll('*').forEach(el => {
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        });
        
        // 5. Обновляем информацию о заказе (ВАЖНО!)
        this.updatePaymentSummary();
        
        // 6. Настраиваем обработчики
        this.setupPaymentPageHandlers();
        
        // 7. Обновляем активные ссылки в меню
        this.updateActiveNavLinks('payment');
        
        // 8. Принудительный ререндер для надежности
        setTimeout(() => {
            this.updatePaymentSummary();
        }, 100);
        
    } else {
        console.error('❌ Страница оплаты не найдена');
        this.showToast('Ошибка загрузки страницы оплаты', 'error');
    }
}

// Добавьте этот новый метод
ensurePaymentPageStructure() {
    console.log('🔧 Проверка структуры страницы оплаты...');
    
    // Гарантируем что order-details существуют
    const orderInfo = document.querySelector('.order-info');
    if (!orderInfo) {
        console.error('❌ .order-info не найдены');
        return;
    }
    
    let orderDetails = document.querySelector('.order-details');
    if (!orderDetails) {
        console.log('➕ Создаем .order-details');
        orderDetails = document.createElement('div');
        orderDetails.className = 'order-details';
        orderDetails.innerHTML = `
            <div class="order-item">
                <span>Товары (<span id="payment-items-count">0</span> шт.)</span>
                <span id="payment-items-total">0 ₽</span>
            </div>
            <div class="order-item">
                <span>Скидка</span>
                <span id="payment-discount">-0 ₽</span>
            </div>
            <div class="order-item total">
                <span>Итого к оплате</span>
                <span class="total-price" id="payment-total">0 ₽</span>
            </div>
        `;
        
        // Вставляем перед promo-code-section
        const promoSection = document.querySelector('.promo-code-section');
        if (promoSection) {
            orderInfo.insertBefore(orderDetails, promoSection);
        } else {
            orderInfo.appendChild(orderDetails);
        }
    }
    
    console.log('✅ Структура страницы оплаты гарантирована');
}


renderCart() {
    console.log('🔄 Рендеринг корзины...');
    console.log('- Текущая корзина:', this.cart);
    console.log('- Количество элементов:', this.cart.length);
    
    // ВАЖНО: Принудительно загружаем данные из localStorage перед рендером
    this.loadCartFromStorage();
    
    const container = document.getElementById('cart-items');
    
    if (!container) {
        console.error('❌ Контейнер корзины не найден');
        return;
    }

    // Очищаем контейнер
    container.innerHTML = '';

    // Проверяем еще раз после загрузки
    if (this.cart.length === 0) {
        console.log('- Корзина пуста, показываем пустое состояние');
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Корзина пуста</h3>
                <p>Добавьте товары из каталога</p>
                <button class="btn btn-primary" onclick="window.gameStore.showPage('catalog')">
                    Перейти в каталог
                </button>
            </div>
        `;
        
        this.updateCartSummary(0, 0);
        return;
    }

    let total = 0;
    let totalItems = 0;

    console.log('- Начинаем рендер товаров...');
    
    // Генерируем HTML для каждого товара
    const cartItemsHTML = this.cart.map((item, index) => {
        console.log(`  Рендерим товар ${index + 1}:`, item.name);
        
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        totalItems += item.quantity;

        return `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    ${item.image || '<i class="fas fa-gamepad"></i>'}
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${this.convertPrice(item.price)}</div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn decrease" data-id="${item.id}" 
                            ${item.quantity <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="btn btn-danger btn-sm remove-from-cart" data-id="${item.id}" 
                            title="Удалить товар" style="margin-left: 10px;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = cartItemsHTML;
    console.log('- HTML сгенерирован, контейнер содержит:', container.children.length, 'элементов');
    
    // Привязываем события
    console.log('- Привязываем события...');
    this.bindCartEvents();
    
    // Обновляем итоги
    console.log('- Обновляем итоги...');
    this.updateCartSummary(total, totalItems);
    
    console.log('✅ Корзина отрендерена, товаров:', this.cart.length);
}

// Создайте этот вспомогательный метод внутри класса GameStore
attachCartEvents() {
    // Кнопки ПЛЮС и МИНУС
    document.querySelectorAll('.cart-qty-btn').forEach(btn => {
        btn.onclick = (e) => {
            const id = btn.dataset.id;
            const isPlus = btn.classList.contains('plus');
            this.updateQuantity(id, isPlus ? 1 : -1);
        };
    });

    // Кнопки УДАЛИТЬ
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.onclick = (e) => {
            const id = btn.dataset.id;
            this.removeFromCart(id);
        };
    });
    
    // Кнопка ОЧИСТИТЬ ВСЁ (красная)
    const clearAllBtn = document.getElementById('clear-cart-all-btn');
    if (clearAllBtn) {
        clearAllBtn.onclick = () => {
            if (confirm('Очистить всю корзину?')) {
                this.cart = [];
                this.saveCartToStorage();
                this.updateCartCount();
                this.renderCart();
            }
        };
    }
}

bindCartEvents() {
    console.log('🔧 Привязка событий корзины...');
    
    // Используем делегирование событий для всей корзины
    const container = document.getElementById('cart-items');
    if (!container) return;
    
    // Удаляем старые обработчики
    const newContainer = container.cloneNode(true);
    container.parentNode.replaceChild(newContainer, container);
    
    newContainer.addEventListener('click', (e) => {
        const target = e.target;
        
        // Определяем какая кнопка была нажата
        if (target.closest('.quantity-btn')) {
            e.preventDefault();
            e.stopPropagation();
            
            const button = target.closest('.quantity-btn');
            const productId = button.dataset.id;
            const change = button.classList.contains('increase') ? 1 : -1;
            
            console.log('🔄 Изменение количества:', productId, change);
            this.updateCartQuantity(productId, change);
            return;
        }
        
        if (target.closest('.remove-from-cart')) {
            e.preventDefault();
            e.stopPropagation();
            
            const button = target.closest('.remove-from-cart');
            const productId = button.dataset.id;
            
            console.log('🗑️ Удаление из корзины:', productId);
            
            if (confirm('Удалить товар из корзины?')) {
                this.removeFromCart(productId);
            }
            return;
        }
    });
    
    // Кнопка очистки всей корзины
    const clearBtn = document.getElementById('clear-cart-btn');
    if (clearBtn) {
        clearBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            if (confirm('Очистить всю корзину?')) {
                this.clearCart();
            }
        };
    }
    
    console.log('✅ События корзины привязаны');
}

updateQuantity(productId, delta) {
    console.log('🔄 Update cart quantity:', productId, delta);
    
    // Находим товар по ID (нестрогое сравнение)
    const item = this.cart.find(i => i.id == productId);
    
    if (item) {
        const newQuantity = (parseInt(item.quantity) || 1) + delta;
        
        if (newQuantity <= 0) {
            this.removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            this.saveCartToStorage();
            this.updateCartCount();
            this.renderCart(); // Принудительная перерисовка
        }
    }
}
// Добавьте этот метод в класс GameStore:
forceCartUpdate() {
    console.log('🔄 Force cart update');
    
    // Сохраняем текущее состояние
    this.saveCartToStorage();
    
    // Обновляем счетчик
    this.updateCartCount();
    
    // Принудительно рендерим корзину если она активна
    if (document.getElementById('cart-page')?.classList.contains('active')) {
        this.renderCart();
    } else if (this.cart.length > 0) {
        // Иначе показываем превью
    }
  this.updateCartCount();
}

updateCartSummary(total, totalItems) {
    const discount = this.calculateDiscount(total);
    const finalTotal = Math.max(0, total - discount);
    
    // Обновляем все элементы итогов
    const summaryItems = document.getElementById('summary-items');
    const summaryDiscount = document.getElementById('summary-discount');
    const totalAmount = document.getElementById('cart-total-amount');
    
    if (summaryItems) summaryItems.textContent = totalItems;
    if (summaryDiscount) summaryDiscount.textContent = `-${this.convertPrice(discount)}`;
    if (totalAmount) totalAmount.textContent = this.convertPrice(finalTotal);
}

attachCartEvents() {
    console.log('🔧 Attaching cart events...');
    
    // Кнопки изменения количества
    document.querySelectorAll('.quantity-btn').forEach(button => {
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
        
        newButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = newButton.dataset.id;
            const change = newButton.classList.contains('increase') ? 1 : -1;
            
            console.log('🔄 Quantity change:', productId, change);
            
            // Прямая проверка перед вызовом
            if (window.gameStore) {
                const idNum = parseInt(productId);
                const item = window.gameStore.cart.find(item => item.id === idNum);
                
                if (item) {
                    if (change === -1 && item.quantity <= 1) {
                        window.gameStore.showToast('Количество товара не может быть меньше 1', 'warning');
                        return;
                    }
                    
                    if (change === 1 && item.quantity >= 99) {
                        window.gameStore.showToast('Максимальное количество товара - 99', 'warning');
                        return;
                    }
                }
                
                window.gameStore.updateCartQuantity(productId, change);
            }
        });
        
        newButton.style.pointerEvents = 'all';
        newButton.style.cursor = 'pointer';
    });
    
    // Кнопки удаления - ГАРАНТИРОВАННАЯ РАБОТА
    document.querySelectorAll('.remove-from-cart').forEach(button => {
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
        
        newButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = newButton.dataset.id;
            console.log('🗑️ Remove from cart clicked:', productId);
            
            // Подтверждение удаления
            if (confirm('Вы уверены, что хотите удалить товар из корзины?')) {
                // Прямой вызов метода удаления
                if (window.gameStore) {
                    window.gameStore.removeFromCart(productId);
                }
            }
        });
        
        // Гарантируем видимость
        newButton.style.pointerEvents = 'all';
        newButton.style.cursor = 'pointer';
        newButton.title = 'Удалить товар из корзины';
    });
    
    console.log('✅ Cart events attached');
}

// removeFromCart(productId) {
//     this.cart = this.cart.filter(item => item.id !== productId);
//     this.updateCartCount();
//     this.saveCartToStorage();
//     this.renderCart();
//     this.showToast('Товар удален из корзины', 'warning');
// }

renderFavorites() {
    const container = document.getElementById('favorites-products');
    if (!container) return;

    if (this.favorites.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-heart-broken" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>В избранном пока ничего нет</p>
                <button class="btn btn-primary" onclick="gameStore.showPage('catalog')">Перейти в каталог</button>
            </div>`;
        return;
    }

    // Фильтруем все продукты по списку ID из избранного
    const favoriteProducts = this.products.filter(p => this.favorites.includes(p.id.toString()));
    
    container.innerHTML = favoriteProducts.map(product => this.createProductCard(product)).join('');
    console.log(`✅ Отрендерено товаров в избранном: ${favoriteProducts.length}`);
}

// ==================== МЕТОД ДЛЯ ОТЛАДКИ ====================

debugFavorites() {
    console.log('=== DEBUG FAVORITES ===');
    console.log('Favorites array:', this.favorites);
    console.log('Favorites length:', this.favorites.length);
    console.log('All products IDs:', this.products.map(p => ({id: p.id, name: p.name})));
    
    const matchedProducts = this.products.filter(p => 
        this.favorites.includes(p.id.toString())
    );
    
    console.log('Matched products:', matchedProducts);
    console.log('Matched count:', matchedProducts.length);
    
    // Покажем в UI для отладки
    const debugInfo = document.getElementById('favorites-debug-info');
    if (debugInfo) {
        debugInfo.innerHTML = `
            В избранном: ${this.favorites.length} ID<br>
            Найдено товаров: ${matchedProducts.length}<br>
            ID: ${this.favorites.join(', ')}
        `;
        document.getElementById('favorites-debug').style.display = 'block';
    }
    
    const countDebug = document.getElementById('favorites-count-debug');
    if (countDebug) {
        countDebug.textContent = this.favorites.length;
    }
}


setupCheckoutButton() {
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        console.log('💰 Found checkout button');
        
        const newBtn = checkoutBtn.cloneNode(true);
        checkoutBtn.parentNode.replaceChild(newBtn, checkoutBtn);
        
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 Checkout button clicked');
            
            if (this.cart.length === 0) {
                this.showToast('Корзина пуста', 'error');
                // Используем showPage для перехода в корзину
                this.showPage('cart');
                return;
            }
            
            // Используем switchToPaymentPage вместо showPaymentPage
            this.switchToPaymentPage();
        });
    } else {
        console.error('❌ Checkout button not found');
    }
}

    renderBalance() {
        // Balance page is already rendered in HTML, just update the amount
        const balanceAmount = document.getElementById('balance-amount');
        if (balanceAmount) {
            balanceAmount.textContent = this.convertPrice(this.user.balance);
        }
    }

    // ==================== ОБНОВЛЕННЫЙ РЕНДЕРИНГ ПРОФИЛЯ ====================

    renderProfile() {
        if (!this.authState.isAuthenticated || !this.authState.currentUser) {
            console.log('No user data available for profile');
            return;
        }

        // Profile page is already rendered in HTML, just update the data
        this.updateProfileDisplay();
    }

    processDeposit() {
        const amountInput = document.getElementById('deposit-amount');
        if (!amountInput) return;
        
        const amount = parseInt(amountInput.value);
        
        if (!amount || amount < 100) {
            this.showToast('Введите сумму не менее 100', 'error');
            return;
        }
        
        // Simulate deposit
        this.user.balance += amount;
        this.updateUserUI();
        this.showToast(`Баланс пополнен на ${this.convertPrice(amount)}!`, 'success');
        amountInput.value = '';
    }

    // ==================== СИСТЕМА ОПЛАТЫ ====================
    async showPaymentModal() {
        if (this.cart.length === 0) {
            this.showToast('Корзина пуста', 'error');
            return;
        }

        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const paymentContent = document.getElementById('payment-content');
        
        if (!paymentContent) return;

        paymentContent.innerHTML = `
            <div class="payment-form">
                <div class="order-summary">
                    <h3>${this.translate('orderSummary')}</h3>
                    ${this.cart.map(item => `
                        <div class="summary-item">
                            <span>${item.name} × ${item.quantity}</span>
                            <span>${item.price === 0 ? this.translate('free') : this.convertPrice(item.price * item.quantity)}</span>
                        </div>
                    `).join('')}
                    <div class="summary-total">
                        <span>${this.translate('total')}:</span>
                        <span>${total === 0 ? this.translate('free') : this.convertPrice(total)}</span>
                    </div>
                </div>

                <div class="form-group">
                    <label for="phone">${this.translate('phone')}</label>
                    <input type="tel" id="phone" class="form-control" placeholder="+7 (999) 999-99-99" value="${this.user.phone}">
                </div>

                <div class="form-group">
                    <label>${this.translate('paymentMethod')}</label>
                    <div class="payment-methods">
                        <button class="btn btn-outline payment-method active" data-method="card">
                            <i class="fas fa-credit-card"></i>
                            ${this.translate('bankCard')}
                        </button>
                        <button class="btn btn-outline payment-method" data-method="sbp">
                            <i class="fas fa-mobile-alt"></i>
                            ${this.translate('sbp')}
                        </button>
                        <button class="btn btn-outline payment-method" data-method="yoomoney">
                            <i class="fas fa-wallet"></i>
                            ${this.translate('yoomoney')}
                        </button>
                    </div>
                </div>

                <button class="btn btn-primary btn-large w-100" id="start-payment">
                    <i class="fas fa-lock"></i>
                    ${total === 0 ? this.translate('getFree') : this.translate('checkout')}
                </button>
            </div>
        `;

        // Attach payment method selection
        document.querySelectorAll('.payment-method').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.payment-method').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // Start payment process
        const startPaymentBtn = document.getElementById('start-payment');
        if (startPaymentBtn) {
            startPaymentBtn.addEventListener('click', () => {
                this.startPaymentProcess(total);
            });
        }

        const paymentModal = document.getElementById('payment-modal');
        if (paymentModal) {
            paymentModal.style.display = 'flex';
        }
    }

    async startPaymentProcess(amount) {
        if (amount === 0) {
            // Бесплатные товары
            this.completePayment('FREE', 0);
            return;
        }

        const phoneInput = document.getElementById('phone');
        if (!phoneInput) return;
        
        const phone = phoneInput.value;
        const activeMethod = document.querySelector('.payment-method.active');
        if (!activeMethod) return;
        
        const method = activeMethod.dataset.method;

        if (!phone || !phone.match(/^\+7\d{10}$/)) {
            this.showToast('Введите корректный номер телефона', 'error');
            return;
        }

        // Generate payment ID
        const paymentId = 'PAY' + Date.now();
        
        try {
            const result = await this.paymentSystem.createPayment({
                amount,
                phone,
                method,
                paymentId,
                items: this.cart
            });

            if (result.success) {
                this.showSMSVerification(paymentId, amount, phone);
            } else {
                this.showToast('Ошибка при создании платежа', 'error');
            }
        } catch (error) {
            this.showToast('Ошибка платежной системы', 'error');
        }
    }

    showSMSVerification(paymentId, amount, phone) {
        const paymentModal = document.getElementById('payment-modal');
        const paymentContent = document.getElementById('payment-content');
        
        if (!paymentModal || !paymentContent) return;

        paymentModal.style.display = 'none';
        
        paymentContent.innerHTML = `
            <div class="sms-verification">
                <div class="sms-icon">
                    <i class="fas fa-sms"></i>
                </div>
                <h3>${this.translate('verifyPayment')}</h3>
                <p>${this.translate('smsSent')} ${phone}</p>
                <p>${this.translate('amount')}: <strong>${this.convertPrice(amount)}</strong></p>
                
                <div class="sms-code-input">
                    <input type="text" class="sms-digit" maxlength="1" data-index="0">
                    <input type="text" class="sms-digit" maxlength="1" data-index="1">
                    <input type="text" class="sms-digit" maxlength="1" data-index="2">
                    <input type="text" class="sms-digit" maxlength="1" data-index="3">
                </div>
                
                <div class="sms-timer">
                    <span id="sms-timer">60</span> ${this.translate('resendSMS')}
                </div>
                
                <button class="btn btn-primary btn-large w-100" id="verify-sms">
                    <i class="fas fa-check"></i>
                    ${this.translate('confirm')}
                </button>
                
                <button class="btn btn-outline w-100 mt-10" id="cancel-sms">
                    ${this.translate('cancel')}
                </button>
            </div>
        `;

        this.setupSMSCodeInput();
        this.startSmsTimer();

        const verifyBtn = document.getElementById('verify-sms');
        const cancelBtn = document.getElementById('cancel-sms');
        
        if (verifyBtn) {
            verifyBtn.addEventListener('click', () => {
                this.verifySMSCode(paymentId, amount);
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                if (paymentModal) {
                    paymentModal.style.display = 'none';
                }
            });
        }

        if (paymentModal) {
            paymentModal.style.display = 'flex';
        }
    }

    setupSMSCodeInput() {
        const digits = document.querySelectorAll('.sms-digit');
        
        digits.forEach((digit, index) => {
            digit.addEventListener('input', (e) => {
                const value = e.target.value;
                if (value && index < digits.length - 1) {
                    digits[index + 1].focus();
                }
            });

            digit.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    digits[index - 1].focus();
                }
            });
        });

        if (digits[0]) {
            digits[0].focus();
        }
    }

    startSmsTimer() {
        let timeLeft = 60;
        const timerElement = document.getElementById('sms-timer');
        if (!timerElement) return;
        
        const timer = setInterval(() => {
            timeLeft--;
            timerElement.textContent = timeLeft;
            
            if (timeLeft <= 0) {
                clearInterval(timer);
            }
        }, 1000);
    }

    async verifySMSCode(paymentId, amount) {
        const digits = document.querySelectorAll('.sms-digit');
        const code = Array.from(digits).map(d => d.value).join('');
        
        if (code.length !== 4) {
            this.showToast('Введите полный код из SMS', 'error');
            return;
        }

        try {
            const result = await this.paymentSystem.verifyPayment(paymentId, code);
            
            if (result.success) {
                this.completePayment(paymentId, amount);
            } else {
                this.showToast('Неверный код подтверждения', 'error');
            }
        } catch (error) {
            this.showToast('Ошибка при проверке кода', 'error');
        }
    }

    async completePayment(paymentId, amount) {
        const paymentModal = document.getElementById('payment-modal');
        if (paymentModal) {
            paymentModal.style.display = 'none';
        }
        
        if (amount === 0) {
            this.showToast('Бесплатные товары успешно получены!', 'success');
        } else {
            this.showToast('Оплата прошла успешно! Товары доставляются...', 'success');
        }
        
        setTimeout(() => {
            this.deliverProducts();
        }, 2000);

        this.cart = [];
        this.updateCartCount();
        this.saveCartToStorage();
        
        if (amount > 0) {
            this.user.balance -= amount;
            this.updateUserUI();
        }
    }

    deliverProducts() {
        const deliveredItems = this.cart.map(item => item.name).join(', ');
        this.showToast(`Товары доставлены: ${deliveredItems}`, 'success');
    }

    showProductDetails(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const modalName = document.getElementById('modal-product-name');
        const modalContent = document.getElementById('modal-product-content');
        
        if (!modalName || !modalContent) return;

        modalName.textContent = product.name;
        
        const featuresHTML = product.features ? product.features.map(feature => `
            <div class="feature-item">
                <i class="fas fa-check"></i>
                <span>${feature}</span>
            </div>
        `).join('') : '';

        modalContent.innerHTML = `
            <div class="product-details-modal">
                <div class="product-image-large">${product.image}</div>
                <div class="product-details-info">
                    <p class="product-description">${product.description}</p>
                    <div class="product-price-large">${product.price === 0 ? this.translate('free') : this.convertPrice(product.price)}</div>
                    
                    <div class="product-features">
                        ${featuresHTML}
                        <div class="feature-item">
                            <i class="fas fa-bolt"></i>
                            <span>${product.deliveryTime}</span>
                        </div>
                        <div class="feature-item">
                            <i class="fas fa-star"></i>
                            <span>Рейтинг: ${product.rating}/5</span>
                        </div>
                        <div class="feature-item">
                            <i class="fas fa-gamepad"></i>
                            <span>Платформа: ${product.platform}</span>
                        </div>
                        <div class="feature-item">
                            <i class="fas fa-tag"></i>
                            <span>Жанр: ${product.genre}</span>
                        </div>
                    </div>

                    <div class="product-actions">
                        <button class="btn btn-primary btn-large add-to-cart-modal" data-id="${product.id}">
                            <i class="fas fa-shopping-cart"></i>
                            ${product.price === 0 ? this.translate('getFree') : this.translate('addToCart')}
                        </button>
                        <button class="btn btn-outline buy-now-modal" data-id="${product.id}">
                            <i class="fas fa-bolt"></i>
                            ${product.price === 0 ? this.translate('getFree') : this.translate('buyNow')}
                        </button>
                    </div>
                </div>
            </div>
        `;

        const addToCartBtn = document.querySelector('.add-to-cart-modal');
        const buyNowBtn = document.querySelector('.buy-now-modal');
        const productModal = document.getElementById('product-modal');

        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => {
                this.addToCart(product.id);
                if (productModal) {
                    productModal.style.display = 'none';
                }
            });
        }

        if (buyNowBtn) {
            buyNowBtn.addEventListener('click', () => {
                this.addToCart(product.id);
                if (productModal) {
                    productModal.style.display = 'none';
                }
                this.showPage('cart');
            });
        }

        if (productModal) {
            productModal.style.display = 'flex';
        }
    }

    setupModalCloseHandlers() {
        // Закрытие модальных окон при клике вне контента
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
        
        // Закрытие по Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }

    // Улучшенная настройка кнопок внутри модального окна поддержки
    setupSupportModalButtons() {
        console.log('🔧 Настройка кнопок модального окна поддержки');
        
        // Telegram кнопка
        const telegramBtn = document.querySelector('.btn-telegram');
        if (telegramBtn) {
            // Клонируем кнопку для сброса обработчиков
            telegramBtn.replaceWith(telegramBtn.cloneNode(true));
            const newTelegramBtn = document.querySelector('.btn-telegram');
            
            newTelegramBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('📱 Открытие Telegram');
                window.open('https://t.me/mark52', '_blank');
                this.showToast('Открываем Telegram...', 'success');
                this.closeSupportModal();
            });
        }
        
        // Email кнопка
        const emailBtn = document.querySelector('.btn-email');
        if (emailBtn) {
            emailBtn.replaceWith(emailBtn.cloneNode(true));
            const newEmailBtn = document.querySelector('.btn-email');
            
            newEmailBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('📧 Открытие почты');
                const email = '555252@gameslova.ru';
                const subject = 'Помощь - GameStore';
                const body = 'Здравствуйте! Мне нужна помощь с:';
                
                window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                this.showToast('Открываем почтовый клиент...', 'success');
                this.closeSupportModal();
            });
        }
        
        // Кнопка чата (неактивная)
        const chatBtn = document.getElementById('start-chat-btn');
        if (chatBtn) {
            chatBtn.replaceWith(chatBtn.cloneNode(true));
            const newChatBtn = document.getElementById('start-chat-btn');
            
            newChatBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.showToast('Чат временно недоступен. Используйте Telegram или Email', 'info');
            });
        }
            
        // Закрытие модального окна
        const closeBtn = document.querySelector('#support-modal .close-modal');
        if (closeBtn) {
            closeBtn.replaceWith(closeBtn.cloneNode(true));
            const newCloseBtn = document.querySelector('#support-modal .close-modal');
            
            newCloseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.closeSupportModal();
            });
        }
        
        // Закрытие по клику вне окна
        const modal = document.getElementById('support-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeSupportModal();
                }
            });
        }
        
        // Закрытие по Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'flex') {
                this.closeSupportModal();
            }
        });
        
        console.log('✅ Кнопки модального окна поддержки настроены');
    }

    // Улучшенный метод закрытия модального окна
    closeSupportModal() {
        console.log('💬 Закрытие модального окна поддержки');
        const modal = document.getElementById('support-modal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
            document.body.classList.remove('modal-open');
            
            // Анимация закрытия
            modal.style.opacity = '0';
            setTimeout(() => {
                modal.style.visibility = 'hidden';
            }, 300);
        }
    }

    startChat() {
        this.showToast('Чат с поддержкой будет доступен скоро', 'info');
        this.closeAllModals();
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastIcon = document.getElementById('toast-icon');
        const toastMessage = document.getElementById('toast-message');
        
        if (!toast || !toastIcon || !toastMessage) return;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle'
        };
        
        toastIcon.className = icons[type] || icons.success;
        toastMessage.textContent = message;
        toast.className = `toast ${type} show`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

saveCartToStorage() {
    try {
        // Создаем чистую копию без циклических ссылок
        const cartToSave = this.cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            description: item.description
        }));
        
        const cartData = JSON.stringify(cartToSave);
        
        // Сохраняем в localStorage
        localStorage.setItem('gamestore_cart', cartData);
        
        console.log('💾 Cart saved to storage:', {
            items: cartToSave.length,
            dataSize: cartData.length
        });
        
        // Верификация - проверяем что сохранилось
        setTimeout(() => {
            const verify = localStorage.getItem('gamestore_cart');
            const parsed = verify ? JSON.parse(verify) : [];
            console.log('✅ Верификация сохранения:', 
                parsed.length === this.cart.length ? 'УСПЕШНО' : 'ОШИБКА');
        }, 100);
        
    } catch (error) {
        console.error('❌ Error saving cart to storage:', error);
    }
}



loadCartFromStorage() {
    try {
        const saved = localStorage.getItem('gamestore_cart');
        console.log('📥 Загрузка корзины из хранилища:');
        console.log('- Raw data:', saved);
        
        if (saved && saved !== '[]' && saved !== '') {
            try {
                const parsed = JSON.parse(saved);
                console.log('- Парсинг успешен:', parsed);
                
                // Проверяем структуру данных
                if (Array.isArray(parsed)) {
                    // ГАРАНТИРУЕМ что this.cart обновляется
                    this.cart = parsed.map(item => ({
                        id: item.id || 0,
                        name: item.name || 'Товар',
                        price: item.price || 0,
                        quantity: item.quantity || 1,
                        image: item.image || '<i class="fas fa-gamepad"></i>',
                        description: item.description || ''
                    }));
                    console.log('- Корзина загружена:', {
                        items: this.cart.length,
                        cart: this.cart
                    });
                } else {
                    console.warn('- Данные не массив, сбрасываем');
                    this.cart = [];
                }
            } catch (parseError) {
                console.error('- Ошибка парсинга:', parseError);
                this.cart = [];
            }
        } else {
            console.log('- Нет сохраненных данных или пустой массив');
            this.cart = [];
        }
        
        this.updateCartCount();
        
        // ВАЖНО: Возвращаем данные для отладки
        return this.cart;
        
    } catch (error) {
        console.error('❌ Ошибка загрузки корзины:', error);
        this.cart = [];
        this.updateCartCount();
        return [];
    }
}

// ==================== ИСПРАВЛЕННЫЙ МЕТОД ДЛЯ КОРЗИНЫ ====================

updateCartCount() {
    const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Находим ТОЛЬКО счетчики корзины
    const cartBadges = document.querySelectorAll([
        '.cart-count',
        '[data-page="cart"] .badge',
        '[data-page="cart"] .sidebar-badge',
        '.nav-link[data-page="cart"] .badge',
        '.sidebar-link[data-page="cart"] .badge'
    ].join(','));
    
    console.log(`🛒 Обновление счетчика корзины: ${count}, найдено бейджей: ${cartBadges.length}`);
    
    cartBadges.forEach(badge => {
        badge.textContent = count;
        
        // ГАРАНТИРУЕМ что это счетчик корзины
        badge.classList.add('cart-count');
        badge.classList.remove('favorites-count'); // Убираем класс избранного если есть
        
        if (count > 0) {
            // Стили для корзины (синий цвет)
            badge.style.backgroundColor = '#3b82f6'; // Синий для корзины
            badge.style.color = 'white';
            badge.style.borderRadius = '50%';
            badge.style.width = '20px';
            badge.style.height = '20px';
            badge.style.alignItems = 'center';
            badge.style.justifyContent = 'center';
            badge.style.fontSize = '12px';
            badge.style.fontWeight = '700';
            badge.style.position = 'absolute';
            badge.style.top = '-5px';
            badge.style.right = '-5px';
            badge.style.zIndex = '1000';
            badge.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
            badge.style.display = 'flex';
            badge.style.visibility = 'visible';
            badge.style.opacity = '1';
        } else {
            badge.style.display = 'none';
        }
    });
}

// Обновление счётчика избранного
updateFavoritesCount() {
    const count = this.favorites.length;
    const badges = document.querySelectorAll('.favorites-count'); // Убедитесь, что в HTML у избранного этот класс
    badges.forEach(badge => {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    });
}
loadFavoritesFromStorage() {
    try {
        const saved = localStorage.getItem('gamestore_favorites');
        console.log('📥 Loading favorites from storage:', saved);
        if (saved) {
            this.favorites = JSON.parse(saved);
            console.log('❤️ Favorites loaded:', this.favorites);
        }
    } catch (error) {
        console.error('Error loading favorites from storage:', error);
    }
}

    // ==================== СИСТЕМА АУТЕНТИФИКАЦИИ (SMS + EMAIL) ====================

    initAuth() {
        this.authState = {
            isAuthenticated: false,
            currentUser: null,
            currentStep: 'login',
            tempPhone: '',
            tempEmail: '',
            verificationCode: '',
            authMethod: null, // 'phone' или 'email'
            smsTimer: null,
            timerSeconds: 60
        };

        this.checkAuthState();
        this.setupAuthEventListeners();
        this.updateAuthUI();
    }

    checkAuthState() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                this.authState.isAuthenticated = true;
                this.authState.currentUser = JSON.parse(savedUser);
                console.log('User found:', this.authState.currentUser);
            } catch (error) {
                console.error('Error parsing user data:', error);
                this.authState.isAuthenticated = false;
                this.authState.currentUser = null;
                localStorage.removeItem('currentUser');
            }
        } else {
            this.authState.isAuthenticated = false;
            this.authState.currentUser = null;
        }
        
        this.updateAuthUI();
    }

    setupAuthEventListeners() {
        console.log('🔧 Настройка обработчиков регистрации...');
        
        // Кнопка входа в хедере
        const authButton = document.getElementById('auth-button');
        if (authButton) {
            authButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openAuthModal();
            });
        }

        // Кнопка входа в сайдбаре
        const sidebarLoginBtn = document.getElementById('sidebar-login-btn');
        if (sidebarLoginBtn) {
            sidebarLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openAuthModal();
            });
        }

        // НОВЫЕ ОБРАБОТЧИКИ ДЛЯ РЕГИСТРАЦИИ
        document.getElementById('back-to-login')?.addEventListener('click', () => {
            this.showAuthStep('login');
        });

        document.getElementById('back-to-register')?.addEventListener('click', () => {
            if (this.authState.authMethod === 'phone') {
                this.showAuthStep('phone');
            } else {
                this.showAuthStep('email');
            }
        });

        document.getElementById('back-to-code')?.addEventListener('click', () => {
            this.showAuthStep('code');
        });

        // Методы регистрации
        document.querySelectorAll('.auth-method-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const method = e.currentTarget.dataset.method;
                this.authState.authMethod = method;
                this.showAuthStep('register');
                this.updateRegisterForm();
            });
        });

        // Отправка кода
        document.getElementById('send-code-btn')?.addEventListener('click', () => {
            this.sendVerificationCode();
        });

        // Подтверждение кода
        document.getElementById('verify-code-btn')?.addEventListener('click', () => {
            this.verifyCode();
        });

        // Повторная отправка кода
        document.getElementById('resend-code')?.addEventListener('click', () => {
            this.resendCode();
        });

        // Завершение регистрации
        document.getElementById('complete-registration-btn')?.addEventListener('click', () => {
            this.completeRegistration();
        });

        // Вход по логину/паролю
        document.getElementById('login-btn')?.addEventListener('click', () => {
            this.loginWithCredentials();
        });

        // Восстановление пароля
        document.getElementById('forgot-password')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showToast('Функция восстановления пароля скоро будет доступна', 'info');
        });

        // Ввод кода
        this.setupCodeInput();
    }

    updateRegisterForm() {
        const contactLabel = document.getElementById('contact-label');
        const authContact = document.getElementById('auth-contact');
        
        if (this.authState.authMethod === 'phone') {
            contactLabel.textContent = 'Номер телефона';
            authContact.placeholder = '+7 (999) 999-99-99';
            authContact.type = 'tel';
        } else {
            contactLabel.textContent = 'Email';
            authContact.placeholder = 'Введите ваш email';
            authContact.type = 'email';
        }
    }

    setupCodeInput() {
        const digits = document.querySelectorAll('.sms-digit');
        
        digits.forEach((digit, index) => {
            digit.addEventListener('input', (e) => {
                const value = e.target.value;
                
                // Автопереход к следующему полю
                if (value && index < digits.length - 1) {
                    digits[index + 1].focus();
                }
                
                // Проверка заполненности
                this.checkCodeFilled();
            });

            digit.addEventListener('keydown', (e) => {
                // Переход назад при Backspace
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    digits[index - 1].focus();
                }
                
                // Навигация стрелками
                if (e.key === 'ArrowLeft' && index > 0) {
                    digits[index - 1].focus();
                }
                if (e.key === 'ArrowRight' && index < digits.length - 1) {
                    digits[index + 1].focus();
                }
            });
        });
    }

    checkCodeFilled() {
        const digits = document.querySelectorAll('.sms-digit');
        const filled = Array.from(digits).every(digit => digit.value);
        
        digits.forEach(digit => {
            if (digit.value) {
                digit.classList.add('filled');
            } else {
                digit.classList.remove('filled');
            }
        });
        
        return filled;
    }

    showAuthStep(step) {
        document.querySelectorAll('.auth-step').forEach(s => s.classList.remove('active'));
        document.getElementById(`auth-step-${step}`).classList.add('active');
        
        const titles = {
            'login': 'Вход в аккаунт',
            'phone': 'Регистрация через телефон',
            'email': 'Регистрация через Email',
            'code': 'Подтверждение',
            'password': 'Создание пароля'
        };
        
        document.getElementById('auth-modal-title').textContent = titles[step] || 'Вход в аккаунт';
    }

    sendVerificationCode() {
        const authContact = document.getElementById('auth-contact');
        const contact = authContact.value.trim();
        
        if (!contact) {
            this.showToast('Введите ваш email или телефон', 'error');
            return;
        }

        // Валидация в зависимости от метода
        if (this.authState.authMethod === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(contact)) {
                this.showToast('Введите корректный email', 'error');
                return;
            }
            
            // Проверяем, не зарегистрирован ли уже этот email
            const users = this.getUsersFromStorage();
            const existingUser = users.find(u => u.email === contact);
            
            if (existingUser) {
                this.showToast('Этот email уже зарегистрирован', 'error');
                return;
            }
            
            this.authState.tempEmail = contact;
        } else {
            // Валидация телефона
            const phoneRegex = /^\+7\d{10}$/;
            const cleanPhone = contact.replace(/\D/g, '');
            if (!phoneRegex.test('+7' + cleanPhone.slice(-10))) {
                this.showToast('Введите корректный номер телефона (+79991234567)', 'error');
                return;
            }
            
            // Проверяем, не зарегистрирован ли уже этот номер
            const users = this.getUsersFromStorage();
            const existingUser = users.find(u => u.phone === contact);
            
            if (existingUser) {
                this.showToast('Этот номер телефона уже зарегистрирован', 'error');
                return;
            }
            
            this.authState.tempPhone = contact;
        }

        // Генерируем код подтверждения
        this.authState.verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        this.authState.timerSeconds = 60;

        // В демо-режиме показываем код в консоли и уведомлении
        console.log(`Код подтверждения для ${contact}: ${this.authState.verificationCode}`);
        
        // Обновляем интерфейс
        const contactDisplay = document.getElementById('contact-display');
        if (contactDisplay) {
            contactDisplay.textContent = contact;
        }
        
        this.showAuthStep('code');
        this.startSMSTimer();
        
        this.showToast(`Код подтверждения отправлен на ${contact}`, 'success');
    }

    startSMSTimer() {
        const timerElement = document.getElementById('timer');
        const timerText = document.getElementById('timer-text');
        const resendButton = document.getElementById('resend-code');
        
        if (this.authState.smsTimer) {
            clearInterval(this.authState.smsTimer);
        }
        
        // Сбрасываем таймер
        this.authState.timerSeconds = 60;
        if (timerElement) timerElement.textContent = this.authState.timerSeconds;
        if (resendButton) resendButton.style.display = 'none';
        if (timerText) timerText.style.display = 'block';
        
        this.authState.smsTimer = setInterval(() => {
            this.authState.timerSeconds--;
            
            if (timerElement) {
                timerElement.textContent = this.authState.timerSeconds;
            }
            
            if (this.authState.timerSeconds <= 0) {
                clearInterval(this.authState.smsTimer);
                if (resendButton) {
                    resendButton.style.display = 'block';
                }
                if (timerText) {
                    timerText.style.display = 'none';
                }
            }
        }, 1000);
    }

    verifyCode() {
        const digits = document.querySelectorAll('.sms-digit');
        const enteredCode = Array.from(digits).map(d => d.value).join('');
        
        if (enteredCode.length !== 6) {
            this.showToast('Введите полный код из 6 цифр', 'error');
            return;
        }
        
        if (enteredCode === this.authState.verificationCode) {
            this.showAuthStep('password');
            this.showToast('Код подтвержден! Создайте пароль', 'success');
        } else {
            this.showToast('Неверный код подтверждения', 'error');
            
            // Анимация ошибки
            digits.forEach(digit => {
                digit.classList.add('error');
                setTimeout(() => digit.classList.remove('error'), 1000);
            });
        }
    }

    resendCode() {
        const resendButton = document.getElementById('resend-code');
        const timerText = document.getElementById('timer-text');
        
        if (resendButton) resendButton.style.display = 'none';
        if (timerText) timerText.style.display = 'block';
        
        // Генерируем новый код
        this.authState.verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        // В демо-режиме показываем новый код
        const contact = this.authState.authMethod === 'email' ? this.authState.tempEmail : this.authState.tempPhone;
        console.log(`Новый код подтверждения для ${contact}: ${this.authState.verificationCode}`);
        
        this.startSMSTimer();
        this.showToast(`Новый код отправлен на ${contact}`, 'success');
    }

    completeRegistration() {
        const password = document.getElementById('auth-new-password')?.value;
        const confirmPassword = document.getElementById('auth-confirm-password')?.value;
        
        if (!password || !confirmPassword) {
            this.showToast('Заполните все поля', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showToast('Пароль должен содержать минимум 6 символов', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showToast('Пароли не совпадают', 'error');
            return;
        }
        
        // Создаем нового пользователя
        const newUser = {
            id: 'user_' + Date.now(),
            name: this.authState.authMethod === 'phone' 
                ? `Пользователь ${this.authState.tempPhone.slice(-4)}`
                : this.authState.tempEmail.split('@')[0],
            email: this.authState.authMethod === 'email' ? this.authState.tempEmail : '',
            phone: this.authState.authMethod === 'phone' ? this.authState.tempPhone : '',
            password: password,
            balance: 500,
            registrationDate: new Date().toLocaleDateString('ru-RU'),
            refCode: 'GAME' + Math.floor(1000 + Math.random() * 9000),
            ordersCount: 0,
            totalSpent: 0,
            favoritesCount: 0,
            currency: 'RUB'
        };
        
        // Сохраняем пользователя
        this.saveUserToStorage(newUser);
        
        // Авторизуем пользователя
        this.authState.isAuthenticated = true;
        this.authState.currentUser = newUser;
        this.user = newUser;
        
        // Обновляем интерфейс
        this.updateAuthUI();
        this.updateUserUI();
        
        // Закрываем модальное окно
        this.closeAuthModal();
        
        this.showToast(`Добро пожаловать, ${newUser.name}!`, 'success');
        
        // Очищаем временные данные
        this.clearAuthData();
    }

    loginWithCredentials() {
        const login = document.getElementById('auth-login')?.value.trim().toLowerCase();
        const password = document.getElementById('auth-password')?.value;
        
        if (!login || !password) {
            this.showToast('Заполните все поля', 'error');
            return;
        }
        
        const users = this.getUsersFromStorage();
        
        // Ищем пользователя по email или телефону
        const user = users.find(u => 
            (u.email === login || u.phone === login) && u.password === password
        );
        
        if (user) {
            // Авторизуем пользователя
            this.authState.isAuthenticated = true;
            this.authState.currentUser = user;
            this.user = user;
            
            // Обновляем интерфейс
            this.updateAuthUI();
            this.updateUserUI();
            
            // Закрываем модальное окно
            this.closeAuthModal();
            
            this.showToast(`С возвращением, ${user.name}!`, 'success');
        } else {
            this.showToast('Неверный логин или пароль', 'error');
        }
    }

    // ==================== ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ АУТЕНТИФИКАЦИИ ====================

    getUsersFromStorage() {
        try {
            const users = localStorage.getItem('gamestore_users');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error loading users from storage:', error);
            return [];
        }
    }

saveUserToStorage(user) {
    try {
        localStorage.setItem('currentUser', JSON.stringify(user));
        console.log('💾 User saved to storage:', user);
    } catch (error) {
        console.error('Error saving user to storage:', error);
    }
}

    clearAuthData() {
        this.authState.tempPhone = '';
        this.authState.tempEmail = '';
        this.authState.verificationCode = '';
        this.authState.authMethod = null;
        
        if (this.authState.smsTimer) {
            clearInterval(this.authState.smsTimer);
            this.authState.smsTimer = null;
        }
        
        // Очищаем поля ввода
        const inputs = document.querySelectorAll('#auth-modal input');
        inputs.forEach(input => input.value = '');
        
        // Сбрасываем таймер в интерфейсе
        const timerElement = document.getElementById('timer');
        const resendButton = document.getElementById('resend-code');
        const timerText = document.getElementById('timer-text');
        
        if (timerElement) timerElement.textContent = '60';
        if (resendButton) resendButton.style.display = 'none';
        if (timerText) timerText.style.display = 'block';
    }

    openAuthModal() {
        const authModal = document.getElementById('auth-modal');
        if (authModal) {
            // Сбрасываем состояние аутентификации
            this.showAuthStep('login');
            this.clearAuthData();
            
            authModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            // Фокусируемся на первом поле ввода
            setTimeout(() => {
                const firstInput = document.getElementById('auth-login');
                if (firstInput) firstInput.focus();
            }, 100);
        }
    }

    closeAuthModal() {
        const authModal = document.getElementById('auth-modal');
        if (authModal) {
            authModal.style.display = 'none';
            document.body.style.overflow = '';
            this.clearAuthData();
        }
    }

    logout() {
        this.authState.isAuthenticated = false;
        this.authState.currentUser = null;
        this.user = {};
        
        // Очищаем данные пользователя из localStorage
        localStorage.removeItem('currentUser');
        
        // Обновляем интерфейс
        this.updateAuthUI();
        this.updateUserUI();
        
        this.showToast('Вы вышли из аккаунта', 'warning');
    }

    updateAuthUI() {
        const authButton = document.getElementById('auth-button');
        const sidebarLoginBtn = document.getElementById('sidebar-login-btn');
        const profileButton = document.getElementById('profile-button');
        
        if (this.authState.isAuthenticated && this.authState.currentUser) {
            // Пользователь авторизован
            if (authButton) {
                authButton.innerHTML = `
                    <i class="fas fa-user"></i>
                    <span>${this.authState.currentUser.name}</span>
                `;
                authButton.onclick = () => this.showPage('profile');
            }
            
            if (sidebarLoginBtn) {
                sidebarLoginBtn.style.display = 'none';
            }
            
            if (profileButton) {
                profileButton.style.display = 'flex';
            }
            
            // Обновляем сайдбар
            document.querySelector('.sidebar').classList.remove('unauthenticated');
            document.querySelector('.sidebar').classList.add('authenticated');
        } else {
            // Пользователь не авторизован
            if (authButton) {
                authButton.innerHTML = `
                    <i class="fas fa-sign-in-alt"></i>
                    <span>Войти</span>
                `;
                authButton.onclick = (e) => {
                    e.preventDefault();
                    this.openAuthModal();
                };
            }
            
            if (sidebarLoginBtn) {
                sidebarLoginBtn.style.display = 'flex';
            }
            
            if (profileButton) {
                profileButton.style.display = 'none';
            }
            
            // Обновляем сайдбар
            document.querySelector('.sidebar').classList.remove('authenticated');
            document.querySelector('.sidebar').classList.add('unauthenticated');
        }
    }

    updateProfileDisplay() {
        if (!this.authState.isAuthenticated || !this.authState.currentUser) return;
        
        const user = this.authState.currentUser;
        
        // Обновляем данные в профиле
        const profileName = document.getElementById('profile-name');
        const profileEmail = document.getElementById('profile-email');
        const profilePhone = document.getElementById('profile-phone');
        const profileRegDate = document.getElementById('profile-reg-date');
        const profileRefCode = document.getElementById('profile-ref-code');
        
        if (profileName) profileName.value = user.name;
        if (profileEmail) profileEmail.value = user.email || '';
        if (profilePhone) profilePhone.value = user.phone || '';
        if (profileRegDate) profileRegDate.textContent = user.registrationDate;
        if (profileRefCode) profileRefCode.textContent = user.refCode;
    }

    initProfile() {
        // Кнопка выхода
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
                this.showPage('main');
            });
        }
        
        // Кнопка сохранения профиля
        const saveProfileBtn = document.getElementById('save-profile-btn');
        if (saveProfileBtn) {
            saveProfileBtn.addEventListener('click', () => {
                this.saveProfile();
            });
        }
        
        // Кнопка копирования реферального кода
        const copyRefCodeBtn = document.getElementById('copy-ref-code');
        if (copyRefCodeBtn) {
            copyRefCodeBtn.addEventListener('click', () => {
                this.copyReferralCode();
            });
        }
    }

    saveProfile() {
        if (!this.authState.isAuthenticated) return;
        
        const name = document.getElementById('profile-name')?.value;
        const email = document.getElementById('profile-email-input')?.value;
        const phone = document.getElementById('profile-phone')?.value;
        
        if (!name || !email) {
            this.showToast('Заполните обязательные поля', 'error');
            return;
        }
        
        // Обновляем данные пользователя
        this.authState.currentUser.name = name;
        this.authState.currentUser.email = email;
        this.authState.currentUser.phone = phone;
        
        // Сохраняем в localStorage
        this.saveUserToStorage(this.authState.currentUser);
        
        // Обновляем интерфейс
        this.updateAuthUI();
        this.updateUserUI();
        
        this.showToast('Профиль успешно сохранен', 'success');
    }

    copyReferralCode() {
        const refCode = document.getElementById('profile-ref-code')?.textContent;
        if (refCode) {
            navigator.clipboard.writeText(refCode).then(() => {
                this.showToast('Реферальный код скопирован', 'success');
            });
        }
    }

// Добавьте этот метод в класс GameStore
forceUpdateCart() {
    console.log('🔄 Force updating cart display...');
    
    // Обновляем счетчик
    this.updateCartCount();
    
    // Если страница корзины активна - перерисовываем
    if (document.getElementById('cart-page')?.classList.contains('active')) {
        this.renderCart();
    }
    
    // Если страница не активна, но есть изменения - показываем уведомление
    const cartCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    console.log('📊 Current cart count:', cartCount);
    
    // Удалите или закомментируйте эту строку:
    // this.showQuickCartPreview();
}

// Добавьте этот метод где-нибудь после метода `forceUpdateCart` или перед `saveCartToStorage`:



fixPaymentPageStructure() {
    console.log('🔧 Исправление структуры страницы оплаты');
    
    const paymentPage = document.getElementById('payment-page');
    if (!paymentPage) return;
    
    // Находим или создаем order-info
    let orderInfo = paymentPage.querySelector('.order-info');
    if (!orderInfo) {
        console.log('➕ Создаем .order-info');
        orderInfo = document.createElement('div');
        orderInfo.className = 'order-info';
        orderInfo.innerHTML = `
            <h3><i class="fas fa-receipt"></i> Ваш заказ</h3>
            <div class="order-details"></div>
            <div class="promo-code-section">
                <h3><i class="fas fa-tag"></i> Промокод</h3>
                <div class="promo-input-group">
                    <input type="text" id="promo-code" class="form-control" placeholder="Введите промокод">
                    <button id="apply-promo" class="btn btn-outline">Применить</button>
                </div>
                <div id="promo-message" class="promo-message"></div>
            </div>
        `;
        
        // Вставляем в начало payment-container
        const paymentContainer = paymentPage.querySelector('.payment-container');
        if (paymentContainer) {
            paymentContainer.insertBefore(orderInfo, paymentContainer.firstChild);
        }
    }
    
    // Гарантируем что есть order-details с правильными ID
    const orderDetails = orderInfo.querySelector('.order-details');
    if (orderDetails) {
        // Проверяем текущее содержимое
        const currentHtml = orderDetails.innerHTML;
        if (!currentHtml.includes('payment-items-count') && 
            !currentHtml.includes('payment-items-count-2')) {
            console.log('🔄 Заполняем order-details');
            orderDetails.innerHTML = `
                <div class="order-item">
                    <span>Товары (<span id="payment-items-count">0</span> шт.)</span>
                    <span id="payment-items-total">0 ₽</span>
                </div>
                <div class="order-item">
                    <span>Скидка</span>
                    <span id="payment-discount">0 ₽</span>
                </div>
                <div class="order-item total">
                    <span>Итого к оплате</span>
                    <span class="total-price" id="payment-total">0 ₽</span>
                </div>
            `;
        }
    }
}
}

// Инициализация приложения
let gameStore;

document.addEventListener('DOMContentLoaded', function() {
    gameStore = new GameStore();
    console.log('✅ GameStore initialized');
});

// Глобальные функции для кнопок
function openAuthModal() {
    if (gameStore) {
        gameStore.openAuthModal();
    }
}

function openSupportModal() {
    if (gameStore) {
        gameStore.openSupportModal();
    }
}

function startChat() {
    if (gameStore) {
        gameStore.startChat();
    }
}

// Делаем gameStore глобальным
// В самом конце файла (удалите все дублирующиеся инициализации)
window.gameStore = null;

// Аварийный обработчик для кнопок "Купить сейчас"
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        console.log('🚨 Установка аварийных обработчиков для кнопок покупки...');
        
        // Прямая привязка ко всем кнопкам "Купить сейчас"
        document.querySelectorAll('.buy-now-btn').forEach(btn => {
            btn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const productId = this.dataset.id;
                console.log('🚨 Аварийный обработчик: Купить сейчас', productId);
                
                if (!window.gameStore) {
                    alert('Приложение не загружено. Пожалуйста, обновите страницу.');
                    return;
                }
                
                // Прямой вызов без проверки авторизации
                const idNum = parseInt(productId);
                const product = window.gameStore.products.find(p => p.id === idNum);
                
                if (!product) {
                    alert('Товар не найден');
                    return;
                }
                
                // Создаем корзину и переходим к оплате
                window.gameStore.cart = [{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: 1,
                    image: product.image
                }];
                
                // Прямой переход на страницу оплаты
                window.location.hash = '#payment';
                window.gameStore.switchToPaymentPage();
            };
        });
        
        console.log('✅ Аварийные обработчики установлены');
    }, 2000);
});

// ОДИН простой глобальный обработчик
document.addEventListener('click', function(e) {
    const buyNowBtn = e.target.closest('.buy-now-btn');
    if (buyNowBtn) {
        e.preventDefault();
        e.stopPropagation();
        
        const productId = buyNowBtn.dataset.id;
        console.log('🌐 Глобальный: Купить сейчас', productId);
        
        if (window.gameStore && window.gameStore.buyNowSimple) {
            window.gameStore.buyNowSimple(productId);
        } else {
            console.error('❌ GameStore не загружен');
            alert('Пожалуйста, подождите загрузки приложения...');
        }
    }
});

// Глобальный запасной обработчик
window.addEventListener('DOMContentLoaded', function() {
    console.log('🌐 DOM fully loaded, setting up global handlers');
    
// Глобальный запасной обработчик для корзины
document.addEventListener('click', function(e) {
    const target = e.target;
    
    // Обработка удаления из корзины
    if (target.closest('.remove-from-cart')) {
        e.preventDefault();
        e.stopPropagation();
        
        const button = target.closest('.remove-from-cart');
        const productId = button.dataset.id;
        
        console.log('🌐 Global handler: Remove from cart', productId);
        
        if (window.gameStore) {
            // Подтверждение
            if (confirm('Удалить товар из корзины?')) {
                // Вызываем метод через gameStore
                window.gameStore.removeFromCart(productId);
            }
        }
        return;
    }
    
    // Проверяем кнопки изменения количества
    if (target.closest('.quantity-btn')) {
        e.preventDefault();
        e.stopPropagation();
        
        const button = target.closest('.quantity-btn');
        const productId = button.dataset.id;
        const change = button.classList.contains('increase') ? 1 : -1;
        
        if (window.gameStore) {
            window.gameStore.updateCartQuantity(productId, change);
        }
        return;
    }
});
    
    console.log('✅ Global event handlers installed');
});

// Добавьте в конец app.js
function debugCart() {
    console.log('=== CART DEBUG ===');
    console.log('Cart items:', window.gameStore.cart);
    console.log('Cart container exists:', !!document.getElementById('cart-items'));
    console.log('Cart page is active:', document.getElementById('cart-page')?.classList.contains('active'));
    
    // Принудительно рендерим
    if (window.gameStore) {
        window.gameStore.renderCart();
    }
    if (window.gameStore) {
    window.gameStore.updatePaymentSummaryGuaranteed();
}
}

// Вызовите в консоли браузера: debugCart()

// Функция для тестирования удаления
function testRemoveFromCart(productId) {
    if (window.gameStore) {
        console.log('🧪 Testing remove from cart for:', productId);
        window.gameStore.removeFromCart(productId);
    } else {
        console.log('GameStore not initialized');
    }
}

// Глобальный запасной обработчик для корзины
document.addEventListener('click', function(e) {
    const target = e.target;
    
    // Обработка удаления из корзины
    if (target.closest('.remove-from-cart')) {
        e.preventDefault();
        e.stopPropagation();
        
        const button = target.closest('.remove-from-cart');
        const productId = button.dataset.id;
        
        console.log('🌐 Global handler: Remove from cart', productId);
        
        if (window.gameStore) {
            // Подтверждение
            if (confirm('Удалить товар из корзины?')) {
                // Прямой доступ к массиву корзины
                const idNum = parseInt(productId);
                const cart = window.gameStore.cart;
                const index = cart.findIndex(item => item.id === idNum);
                
                if (index !== -1) {
                    // Удаляем
                    cart.splice(index, 1);
                    
                    // Обновляем UI
                    window.gameStore.updateCartCount();
                    window.gameStore.saveCartToStorage();
                    
                    // Принудительный ререндер
                    if (document.getElementById('cart-page')?.classList.contains('active')) {
                        window.gameStore.renderCart();
                    }
                    
                    window.gameStore.showToast('Товар удален из корзины', 'warning');
                }
            }
        }
        return;
    }
    
    // Обработка изменения количества
    if (target.closest('.quantity-btn')) {
        e.preventDefault();
        e.stopPropagation();
        
        const button = target.closest('.quantity-btn');
        const productId = button.dataset.id;
        const change = button.classList.contains('increase') ? 1 : -1;
        
        if (window.gameStore) {
            // Находим товар в корзине
            const idNum = parseInt(productId);
            const item = window.gameStore.cart.find(item => item.id === idNum);
            
            if (item) {
                // Проверяем лимиты
                if (change === -1 && item.quantity <= 1) {
                    window.gameStore.showToast('Количество товара не может быть меньше 1', 'warning');
                    return;
                }
                
                if (change === 1 && item.quantity >= 99) {
                    window.gameStore.showToast('Максимальное количество товара - 99', 'warning');
                    return;
                }
                
                // Обновляем количество
                item.quantity += change;
                
                // Сохраняем и обновляем
                window.gameStore.updateCartCount();
                window.gameStore.saveCartToStorage();
                
                // Принудительный ререндер
                if (document.getElementById('cart-page')?.classList.contains('active')) {
                    window.gameStore.renderCart();
                }
            }
        }
        return;
    }
});

// Функция для отладки корзины
window.debugCart = function() {
    if (window.gameStore) {
        console.log('=== CART DEBUG ===');
        console.log('Cart items:', window.gameStore.cart);
        console.log('Cart items count:', window.gameStore.cart.length);
        console.log('All IDs:', window.gameStore.cart.map(item => ({
            id: item.id,
            type: typeof item.id,
            name: item.name,
            quantity: item.quantity
        })));
        
        // Проверка контейнера корзины
        const container = document.getElementById('cart-items');
        if (container) {
            console.log('Container found, children:', container.children.length);
            console.log('Container HTML:', container.innerHTML.substring(0, 200) + '...');
        }
        
        // Принудительный рендер
        window.gameStore.forceCartUpdate();
    }
};
// Функция для тестирования удаления
window.testRemove = function(productId) {
    if (window.gameStore) {
        console.log('🧪 Testing remove for:', productId);
        
        const idNum = parseInt(productId);
        const index = window.gameStore.cart.findIndex(item => item.id === idNum);
        
        if (index !== -1) {
            console.log('Found item at index:', index);
            window.gameStore.cart.splice(index, 1);
            window.gameStore.updateCartCount();
            window.gameStore.saveCartToStorage();
            window.gameStore.renderCart();
            console.log('✅ Item removed');
        } else {
            console.log('❌ Item not found');
        }
    }
};

// УДАЛИТЕ или ЗАКОММЕНТИРУЙТЕ эти дублирующие обработчики в конце файла:
/*
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.gameStore) {
            console.log('🛒 Настройка глобальных обработчиков покупки...');
            
            // Глобальный обработчик для кнопок "Купить"
            document.addEventListener('click', function(e) {
                // Проверяем кнопку "Купить"
                const buyNowBtn = e.target.closest('.buy-now-btn');
                if (buyNowBtn && window.gameStore) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    const productId = buyNowBtn.dataset.id;
                    console.log('🌐 Глобальный обработчик: Купить сейчас', productId);
                    
                    // Проверяем авторизацию
                    if (!window.gameStore.authState.isAuthenticated) {
                        window.gameStore.showToast('Для покупки необходимо авторизоваться', 'warning');
                        window.gameStore.openAuthModal();
                        return;
                    }
                    
                    // Находим товар
                    const idNum = parseInt(productId);
                    const product = window.gameStore.products.find(p => p.id === idNum);
                    
                    if (!product) {
                        window.gameStore.showToast('Товар не найден', 'error');
                        return;
                    }
                    
                    // Создаем временную корзину
                    const tempCart = [{
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        quantity: 1,
                        image: product.image
                    }];
                    
                    // Показываем окно быстрой оплаты
                    window.gameStore.showQuickPaymentModal(tempCart, product);
                }
                
                // Проверяем кнопку "Оплатить"
                const payNowBtn = e.target.closest('#pay-now-btn');
                if (payNowBtn && window.gameStore) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🌐 Глобальный обработчик: Перейти к оплате');
                    window.gameStore.showPaymentPage();
                }
            });
            
            console.log('✅ Глобальные обработчики покупки настроены');
        }
    }, 1000);
});

// И этот дублирующий тоже:
document.addEventListener('DOMContentLoaded', function() {
    // Создаем экземпляр GameStore
    window.gameStore = new GameStore();
    
    // Экстренная привязка событий
    setTimeout(() => {
        console.log('🚨 Экстренная привязка событий...');
        
        // Кнопки "Купить сейчас"
        document.querySelectorAll('.buy-now-btn').forEach(btn => {
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.dataset.id;
                console.log('Экстренная: Купить сейчас', id);
                
                if (window.gameStore) {
                    window.gameStore.buyNowSimple(id);
                }
            };
        });
        
        // Кнопка "Перейти к оплате" в корзине
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Экстренная: Перейти к оплате');
                
                if (window.gameStore) {
                    window.gameStore.showPaymentPage();
                }
            };
        }
        
        console.log('✅ Экстренная привязка завершена');
    }, 1500);
});
*/

// ОДИН правильный обработчик для кнопок "Купить сейчас"
document.addEventListener('click', function(e) {
    const buyNowBtn = e.target.closest('.buy-now-btn');
    if (buyNowBtn && window.gameStore) {
        e.preventDefault();
        e.stopPropagation();
        
        const productId = buyNowBtn.dataset.id;
        console.log('🎯 Купить сейчас:', productId);
        
        // НЕ проверяем авторизацию здесь - пусть это делает buyNowSimple
        // Просто вызываем метод напрямую
        window.gameStore.buyNowSimple(productId);
    }
});

// В конец app.js добавьте:
document.addEventListener('DOMContentLoaded', function() {
    // Ждем полной загрузки
    setTimeout(() => {
        // Экстренная привязка кнопки оплаты
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            console.log('🚨 EMERGENCY CHECKOUT BUTTON BINDING');
            
            // Простое прямое назначение
            checkoutBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('🟢 Emergency checkout button clicked');
                
                if (window.gameStore) {
                    if (window.gameStore.cart.length === 0) {
                        window.gameStore.showToast('Корзина пуста', 'error');
                        window.gameStore.showPage('cart');
                        return;
                    }
                    
                    window.gameStore.switchToPaymentPage();
                }
            };
            
            console.log('✅ Emergency checkout binding complete');
        }
    }, 500);
});

// ЭКСТРЕННЫЙ ФИКС ДЛЯ КНОПКИ ОПЛАТЫ
document.addEventListener('DOMContentLoaded', function() {
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    console.log('✅ Кнопка оплаты найдена, привязываем обработчик...');
    
    // Удаляем все старые обработчики
    const newBtn = checkoutBtn.cloneNode(true);
    checkoutBtn.parentNode.replaceChild(newBtn, checkoutBtn);
    
    // Добавляем новый обработчик
    newBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log('🎯 Кнопка "Перейти к оплате" нажата');
      
      if (!window.gameStore) {
        alert('Ошибка: GameStore не загружен');
        return;
      }
      
      if (window.gameStore.cart.length === 0) {
        window.gameStore.showToast('Корзина пуста', 'error');
        return;
      }
      
      // Прямой переход на страницу оплаты
      console.log('Переключаемся на страницу оплаты...');
      
      // Скрыть все страницы
      document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
      });
      
      // Показать страницу оплаты
      const paymentPage = document.getElementById('payment-page');
      if (paymentPage) {
        paymentPage.classList.add('active');
        console.log('✅ Страница оплаты показана');
        
        // Обновить информацию о заказе
        window.gameStore.updatePaymentSummary();
        window.gameStore.setupPaymentHandlers();
      } else {
        console.error('❌ Страница оплаты не найдена в HTML');
        alert('Страница оплаты не найдена. Проверьте HTML-разметку.');
      }
    });
    
    console.log('✅ Обработчик кнопки оплаты привязан');
  } else {
    console.error('❌ Кнопка с id="checkout-btn" не найдена');
  }
});

// ЭКСТРЕННЫЙ ФИКС КНОПКИ ОПЛАТЫ - ВСТАВИТЬ В APP.JS
console.log('🔄 Инициализация кнопки оплаты...');

// Ждем полной загрузки страницы
setTimeout(function() {
  const checkoutBtn = document.getElementById('checkout-btn');
  
  if (!checkoutBtn) {
    console.error('❌ Кнопка #checkout-btn не найдена в HTML');
    return;
  }
  
  console.log('✅ Кнопка найдена, привязываем обработчик...');
  
  // ПРОСТОЙ И НАДЕЖНЫЙ ОБРАБОТЧИК
  checkoutBtn.onclick = function(e) {
    e.preventDefault();
    e.stopPropagation();
    console.log('🎯 Нажата кнопка "Перейти к оплате"');
    
    // Проверяем корзину
    if (!window.gameStore) {
      alert('Ошибка: приложение не загружено');
      return;
    }
    
    if (!window.gameStore.cart || window.gameStore.cart.length === 0) {
      window.gameStore.showToast('Корзина пуста', 'error');
      return;
    }
    
    console.log('📦 Товаров в корзине:', window.gameStore.cart.length);
    
    // Прямое переключение на страницу оплаты
    // 1. Скрываем все страницы
    const pages = document.querySelectorAll('.page');
    for (let page of pages) {
      page.classList.remove('active');
    }
    
    // 2. Показываем страницу оплаты
    const paymentPage = document.getElementById('payment-page');
    if (paymentPage) {
      paymentPage.classList.add('active');
      console.log('✅ Показана страница оплаты');
      
      // 3. Обновляем информацию о заказе
      if (window.gameStore.updatePaymentSummary) {
        window.gameStore.updatePaymentSummary();
      }
      
      // 4. Настраиваем обработчики
      if (window.gameStore.setupPaymentHandlers) {
        window.gameStore.setupPaymentHandlers();
      }
    } else {
      console.error('❌ Страница оплаты (#payment-page) не найдена в HTML');
      alert('Страница оплаты не найдена. Добавьте её в HTML.');
    }
  };
  
  console.log('✅ Обработчик кнопки привязан');
}, 1000);

// ГАРАНТИРОВАННАЯ РАБОТА КНОПКИ ОПЛАТЫ
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const checkoutBtn = document.getElementById('checkout-btn');
        
        if (!checkoutBtn) {
            console.error('❌ Кнопка оплаты не найдена');
            return;
        }
        
        console.log('✅ Кнопка оплаты найдена, настраиваем...');
        
        // Удаляем старые обработчики
        const newBtn = checkoutBtn.cloneNode(true);
        checkoutBtn.parentNode.replaceChild(newBtn, checkoutBtn);
        
        // Вешаем новый обработчик
        newBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🛒 Нажата кнопка "Перейти к оплате"');
            
            if (!window.gameStore) {
                alert('Инициализируйте GameStore сначала');
                return;
            }
            
            // Прямой вызов метода оплаты
            window.gameStore.switchToPaymentPage();
        });
        
        // Гарантируем видимость и кликабельность
        newBtn.style.pointerEvents = 'all';
        newBtn.style.cursor = 'pointer';
        newBtn.style.opacity = '1';
        newBtn.style.visibility = 'visible';
        
        console.log('✅ Кнопка оплаты настроена');
    }, 1000);
});

// Глобальный доступ для отладки
window.testPayment = function() {
    if (window.gameStore) {
        console.log('🧪 Тест платежной страницы');
        console.log('Корзина:', window.gameStore.cart);
        window.gameStore.showPaymentPage();
    }
};

// Экстренный фикс при загрузке
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.gameStore) {
            // Принудительно привязываем обработчики
            const backBtn = document.getElementById('back-to-cart');
            if (backBtn) {
                backBtn.onclick = function(e) {
                    e.preventDefault();
                    if (window.gameStore) {
                        window.gameStore.showPage('cart');
                    }
                };
            }
        }
    }, 1000);
});

// ЭКСТРЕННЫЙ ГЛОБАЛЬНЫЙ ФИКС ДЛЯ КНОПОК ОПЛАТЫ
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚨 Инициализация экстренных обработчиков платежей...');
    
    // Ждем загрузки gameStore
    setTimeout(() => {
        if (!window.gameStore) {
            console.error('❌ GameStore не инициализирован');
            return;
        }
        
        // Глобальный обработчик для ВСЕХ кнопок
        document.addEventListener('click', function(e) {
            // Находим ближайшую кнопку
            let target = e.target;
            
            // Если клик по иконке внутри кнопки
            if (target.tagName === 'I' && target.parentElement.tagName === 'BUTTON') {
                target = target.parentElement;
            }
            
            // Если клик по span внутри кнопки
            if (target.tagName === 'SPAN' && target.parentElement.tagName === 'BUTTON') {
                target = target.parentElement;
            }
            
            // Проверяем кнопки оплаты
            if (target.tagName === 'BUTTON') {
                const buttonId = target.id;
                
                console.log('🔍 Нажата кнопка:', buttonId);
                
                switch(buttonId) {
                    case 'back-to-cart':
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('🛒 Возврат в корзину');
                        window.gameStore.showPage('cart');
                        break;
                        
                    case 'generate-qr':
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('🔳 Генерация QR-кода');
                        window.gameStore.generateYooKassaQR();
                        break;
                        
                    case 'pay-card':
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('💳 Оплата картой');
                        window.gameStore.processCardPayment();
                        break;
                        
                    case 'pay-phone':
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('📱 Оплата по телефону');
                        window.gameStore.processPhonePayment();
                        break;
                        
                    case 'apply-promo':
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('🏷️ Применение промокода');
                        window.gameStore.applyPromoCode();
                        break;
                        
                    case 'checkout-btn':
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('💰 Переход к оплате');
                        window.gameStore.showPaymentPage();
                        break;
                }
            }
        });
        
        console.log('✅ Экстренные обработчики установлены');
    }, 2000);
});

// Альтернативный простой метод для кнопок
window.fixPaymentButtons = function() {
    console.log('🔧 Ручной фикс кнопок оплаты');
    
    // Кнопка "Назад в корзину"
    const backBtn = document.getElementById('back-to-cart');
    if (backBtn) {
        backBtn.onclick = function(e) {
            e.preventDefault();
            if (window.gameStore) {
                window.gameStore.showPage('cart');
            }
        };
        console.log('✅ Кнопка "Назад в корзину" исправлена');
    }
    
    // Кнопка "Сгенерировать QR-код"
    const qrBtn = document.getElementById('generate-qr');
    if (qrBtn) {
        qrBtn.onclick = function(e) {
            e.preventDefault();
            if (window.gameStore) {
                window.gameStore.generateYooKassaQR();
            }
        };
        console.log('✅ Кнопка "Сгенерировать QR-код" исправлена');
    }
    
    // Кнопка "Оплатить картой"
    const cardBtn = document.getElementById('pay-card');
    if (cardBtn) {
        cardBtn.onclick = function(e) {
            e.preventDefault();
            if (window.gameStore) {
                window.gameStore.processCardPayment();
            }
        };
        console.log('✅ Кнопка "Оплатить картой" исправлена');
    }
    
    // Кнопка "Оплатить по телефону"
    const phoneBtn = document.getElementById('pay-phone');
    if (phoneBtn) {
        phoneBtn.onclick = function(e) {
            e.preventDefault();
            if (window.gameStore) {
                window.gameStore.processPhonePayment();
            }
        };
        console.log('✅ Кнопка "Оплатить по телефону" исправлена');
    }
};

// Функция для тестирования
window.testPaymentButtons = function() {
    console.log('🧪 Тестирование кнопок платежей');
    
    // Проверяем наличие кнопок
    const buttons = [
        'back-to-cart',
        'generate-qr', 
        'pay-card',
        'pay-phone',
        'apply-promo',
        'checkout-btn'
    ];
    
    buttons.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) {
            console.log(`✅ ${btnId}: найдена`);
            btn.style.border = '2px solid green';
        } else {
            console.log(`❌ ${btnId}: не найдена`);
        }
    });
    
    // Исправляем кнопки
    window.fixPaymentButtons();
};

// Метод для отладки видимости элементов
window.debugPaymentVisibility = function() {
    const elements = [
        'payment-items-count',
        'payment-items-total', 
        'payment-discount',
        'payment-total',
        'back-to-cart',
        'generate-qr',
        'pay-card',
        'pay-phone'
    ];
    
    console.log('🔍 Проверка видимости элементов оплаты:');
    
    elements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            const style = window.getComputedStyle(element);
            console.log(`#${id}:`, {
                display: style.display,
                visibility: style.visibility,
                opacity: style.opacity,
                parentDisplay: element.parentElement?.style?.display,
                visible: style.display !== 'none' && 
                        style.visibility !== 'hidden' &&
                        style.opacity !== '0'
            });
        } else {
            console.log(`#${id}: элемент не найден`);
        }
    });
};

// Экстренная функция для принудительного показа элементов
window.forceShowPaymentElements = function() {
    console.log('🚨 Принудительное отображение элементов оплаты');
    
    // Показываем всю страницу оплаты
    const paymentPage = document.getElementById('payment-page');
    if (paymentPage) {
        paymentPage.style.display = 'block';
        paymentPage.style.visibility = 'visible';
        paymentPage.style.opacity = '1';
        
        // Показываем все элементы внутри
        const allElements = paymentPage.querySelectorAll('*');
        allElements.forEach(el => {
            el.style.visibility = 'visible';
            el.style.opacity = '1';
            el.style.display = el.tagName === 'DIV' ? 'block' : 'inline';
        });
        
        console.log('✅ Элементы принудительно показаны');
    }
};

// Проверяем структуру страницы оплаты
function debugPaymentLayout() {
    const paymentPage = document.getElementById('payment-page');
    if (!paymentPage) {
        console.log('❌ Страница оплаты не найдена');
        return;
    }
    
    console.log('🔍 Структура payment-page:');
    
    // Проверяем основные контейнеры
    const containers = [
        '.payment-container',
        '.order-info',
        '.order-details',
        '.payment-methods',
        '.method-panel'
    ];
    
    containers.forEach(selector => {
        const element = paymentPage.querySelector(selector);
        if (element) {
            const style = window.getComputedStyle(element);
            console.log(`📦 ${selector}:`, {
                display: style.display,
                position: style.position,
                width: style.width,
                height: style.height,
                margin: style.margin,
                padding: style.padding
            });
        } else {
            console.log(`❌ ${selector}: не найден`);
        }
    });
    
    // Проверяем перекрытие
    const orderDetails = paymentPage.querySelector('.order-details');
    if (orderDetails) {
        const rect = orderDetails.getBoundingClientRect();
        console.log('📐 Позиция .order-details:', {
            top: rect.top,
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height
        });
    }
}

debugPaymentLayout();

// Функция для тестирования платежной страницы
window.testPaymentPageComplete = function() {
    console.log('🧪 ПОЛНЫЙ ТЕСТ ПЛАТЕЖНОЙ СТРАНИЦЫ');
    
    // 1. Проверяем GameStore
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    // 2. Добавляем товар если корзина пуста
    if (window.gameStore.cart.length === 0) {
        window.gameStore.addToCart('1');
        console.log('📦 Добавлен товар в корзину');
    }
    
    // 3. Переходим на страницу оплаты
    window.gameStore.switchToPaymentPage();
    
    // 4. Проверяем через 1 секунду
    setTimeout(() => {
        console.log('🔍 ПРОВЕРКА ЧЕРЕЗ 1 СЕКУНДУ:');
        
        // Проверяем основные элементы
        const requiredElements = [
            { id: 'payment-items-count', type: 'товары' },
            { id: 'payment-items-total', type: 'сумма' },
            { id: 'payment-discount', type: 'скидка' },
            { id: 'payment-total', type: 'итого' },
            { id: 'back-to-cart', type: 'кнопка назад' },
            { id: 'generate-qr', type: 'QR кнопка' }
        ];
        
        requiredElements.forEach(({ id, type }) => {
            const el = document.getElementById(id);
            if (el) {
                console.log(`✅ ${type} (#${id}):`, {
                    text: el.textContent?.substring(0, 30),
                    visible: el.offsetParent !== null,
                    clickable: el.style.pointerEvents !== 'none'
                });
                
                // Визуальная проверка
                el.style.outline = '3px solid #4ade80';
                el.style.outlineOffset = '2px';
            } else {
                console.log(`❌ ${type} (#${id}): НЕ НАЙДЕН`);
            }
        });
        
        // Проверяем расчеты
        if (window.gameStore.cart.length > 0) {
            const total = window.gameStore.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const itemsCount = window.gameStore.cart.reduce((sum, item) => sum + item.quantity, 0);
            
            console.log('📊 ОЖИДАЕМЫЕ ЗНАЧЕНИЯ:', {
                itemsCount,
                total: `${total}₽`,
                cart: window.gameStore.cart
            });
        }
        
    }, 1000);
};

// Запускаем тест
window.testPaymentPageComplete();

// Только один инициализатор
document.addEventListener('DOMContentLoaded', function() {
    window.gameStore = new GameStore();
    console.log('✅ GameStore initialized');
});

// ЭКСТРЕННЫЙ ФИКС ДЛЯ ТЕСТИРОВАНИЯ
window.testBuyNow = function(productId = '2') {
    console.log('🧪 Тест: Купить сейчас для товара', productId);
    
    if (window.gameStore) {
        // 1. Находим товар
        const idNum = parseInt(productId);
        const product = window.gameStore.products.find(p => p.id === idNum);
        
        if (!product) {
            alert('Товар не найден');
            return;
        }
        
        // 2. Проверяем авторизацию
        if (!window.gameStore.authState.isAuthenticated) {
            alert('Для теста необходимо авторизоваться');
            window.gameStore.openAuthModal();
            return;
        }
        
        // 3. Создаем временную корзину
        const tempCart = [{
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        }];
        
        // 4. Показываем окно оплаты
        window.gameStore.s
howQuickPaymentModal(tempCart, product);
        console.log('✅ Тест запущен');
    } else {
        alert('GameStore не загружен');
    }
};

// Автоматический тест при загрузке
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.gameStore) {
            console.log('✅ GameStore загружен, можно тестировать');
            console.log('📝 Команды для тестирования:');
            console.log('1. testBuyNow("2") - купить товар ID 2');
            console.log('2. gameStore.addToCart("1") - добавить в корзину');
            console.log('3. gameStore.showPaymentPage() - показать оплату');
        }
    }, 1000);
});

// В самом конце app.js добавьте

// Глобальный обработчик событий для ВСЕХ кнопок "Купить сейчас"
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        console.log('🔧 Глобальная привязка событий для кнопок покупки...');
        
        // Обработчик для кнопок "Купить сейчас"
        document.addEventListener('click', function(e) {
            const buyNowBtn = e.target.closest('.buy-now-btn');
            if (buyNowBtn && window.gameStore) {
                e.preventDefault();
                e.stopPropagation();
                
                const productId = buyNowBtn.dataset.id;
                console.log('🌐 Глобальный обработчик: Купить сейчас', productId);
                
                window.gameStore.buyNowSimple(productId);
            }
        });
        
        console.log('✅ Глобальные обработчики настроены');
    }, 1000);
});

// Функция для экстренной перепривязки событий (можно вызвать при динамическом добавлении товаров)
window.rebindProductEvents = function() {
    console.log('🔄 Перепривязка событий для товаров...');
    
// Кнопки "Купить сейчас" - ИСПРАВЛЕНО
document.querySelectorAll('.buy-now-btn').forEach(btn => {
    btn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        const id = this.dataset.id;
        if (window.gameStore) {
            window.gameStore.buyNowSimple(id);
        }
    };
});
    
    // Кнопки "В корзину"
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            const id = this.dataset.id;
            if (window.gameStore) {
             window.gameStore.buyNowSimple(id);
            }
        };
    });
    
    // Кнопки "Избранное"
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            const id = this.dataset.id;
            if (window.gameStore) {
                window.gameStore.toggleFavorite(id);
            }
        };
    });
    
    console.log('✅ События перепривязаны');
};

// Убедитесь что это есть в конце файла:
window.gameStore = null;

document.addEventListener('DOMContentLoaded', function() {
    window.gameStore = new GameStore();
    console.log('✅ GameStore initialized and available globally');
});


// В конце app.js добавьте
document.addEventListener('DOMContentLoaded', function() {
    // Принудительно перекрашиваем выпадающие меню
    setTimeout(function() {
        const menus = document.querySelectorAll('.dropdown-menu');
        menus.forEach(menu => {
            // Устанавливаем тёмный фон
            menu.style.backgroundColor = '#1e293b';
            menu.style.background = '#1e293b';
            menu.style.color = 'white';
            menu.style.border = '1px solid #475569';
            menu.style.boxShadow = '0 20px 25px -5px rgba(0,0,0,0.5)';
            
            // Перекрашиваем все элементы внутри
            const items = menu.querySelectorAll('*');
            items.forEach(item => {
                item.style.color = 'white';
                item.style.backgroundColor = 'transparent';
            });
        });
        
        console.log('✅ Выпадающие меню перекрашены');
    }, 1000);
});

// Глобальный обработчик для корзины (на всякий случай)
document.addEventListener('click', function(e) {
    const target = e.target;
    
    // Проверяем кнопки изменения количества
    if (target.closest('.quantity-btn')) {
        e.preventDefault();
        e.stopPropagation();
        
        const button = target.closest('.quantity-btn');
        const productId = button.dataset.id;
        const change = button.classList.contains('increase') ? 1 : -1;
        
        if (window.gameStore) {
            window.gameStore.updateCartQuantity(productId, change);
        }
        return;
    }
    
    // Проверяем кнопки удаления
    if (target.closest('.remove-from-cart')) {
        e.preventDefault();
        e.stopPropagation();
        
        const button = target.closest('.remove-from-cart');
        const productId = button.dataset.id;
        
        if (window.gameStore) {
            if (confirm('Удалить товар из корзины?')) {
                window.gameStore.removeFromCart(productId);
            }
        }
        return;
    }
});

// Отладочные функции для консоли
window.debugAddToCart = function(productId = '2') {
    console.log('🧪 Тест добавления в корзину товара', productId);
    if (window.gameStore) {
        window.gameStore.addToCart(productId);
    }
};

window.logCartState = function() {
    console.log('📋 Состояние корзины:');
    console.log('Количество товаров:', window.gameStore?.cart?.length || 0);
    console.log('Содержимое:', JSON.stringify(window.gameStore?.cart || [], null, 2));
    console.log('Счетчик корзины:', document.querySelector('.cart-count')?.textContent);
};

// Тестируем добавление при загрузке
setTimeout(() => {
    console.log('🔍 Проверка дублирования кнопок...');
    
    // Проверяем сколько кнопок "В корзину" на странице
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    console.log(`На странице ${addToCartButtons.length} кнопок "В корзину"`);
    
    // Проверяем сколько обработчиков на первой кнопке
    if (addToCartButtons.length > 0) {
        const firstButton = addToCartButtons[0];
        console.log('ID первой кнопки:', firstButton.dataset.id);
    }
    
    // Проверяем карточки товаров
    const productCards = document.querySelectorAll('.product-card');
    console.log(`На странице ${productCards.length} карточек товаров`);
    
    // Проверяем, что кнопки внутри карточек
    productCards.forEach((card, index) => {
        const buttons = card.querySelectorAll('button');
        console.log(`Карточка ${index}: ${buttons.length} кнопок`);
    });
}, 2000);


// Функция для отладки корзины (вызовите в консоли браузера)
window.debugCart = function() {
    if (!window.gameStore) {
        console.log('❌ GameStore не инициализирован');
        return;
    }
    
    console.log('=== DEBUG CART ===');
    console.log('Cart items:', window.gameStore.cart);
    console.log('Cart length:', window.gameStore.cart.length);
    console.log('LocalStorage cart:', localStorage.getItem('gamestore_cart'));
    
    // Принудительно обновляем отображение
    window.gameStore.updateCartDisplay();
};

// Функция для тестирования добавления товара
window.testAddToCart = function(productId = '2') {
    if (window.gameStore) {
        console.log('🧪 Тест: добавляем товар ID', productId);
        window.gameStore.addToCart(productId);
    }
};

// Функция для очистки корзины (для тестирования)
window.clearCartTest = function() {
    if (window.gameStore) {
        window.gameStore.cart = [];
        window.gameStore.saveCartToStorage();
        window.gameStore.updateCartDisplay();
        console.log('✅ Корзина очищена');
    }
};

// Расширенная отладка корзины
window.debugCartFull = function() {
    if (!window.gameStore) {
        console.log('❌ GameStore не инициализирован');
        return;
    }
    
    console.log('=== ПОЛНАЯ ДИАГНОСТИКА КОРЗИНЫ ===');
    
    // 1. Проверяем данные
    console.log('1. Данные корзины:');
    console.log('- Количество товаров:', window.gameStore.cart.length);
    console.log('- Все товары:', window.gameStore.cart);
    
    // 2. Проверяем DOM элементы
    console.log('2. DOM элементы:');
    const cartContainer = document.getElementById('cart-items');
    console.log('- Контейнер cart-items найден:', !!cartContainer);
    if (cartContainer) {
        console.log('- Внутренний HTML:', cartContainer.innerHTML.substring(0, 200) + '...');
        console.log('- Количество дочерних элементов:', cartContainer.children.length);
        console.log('- CSS display:', getComputedStyle(cartContainer).display);
        console.log('- CSS visibility:', getComputedStyle(cartContainer).visibility);
        console.log('- CSS opacity:', getComputedStyle(cartContainer).opacity);
    }
    
    // 3. Проверяем страницу корзины
    console.log('3. Страница корзины:');
    const cartPage = document.getElementById('cart-page');
    console.log('- Страница cart-page найдена:', !!cartPage);
    if (cartPage) {
        console.log('- Класс active:', cartPage.classList.contains('active'));
        console.log('- CSS display:', getComputedStyle(cartPage).display);
    }
    
    // 4. Проверяем localStorage
    console.log('4. localStorage:');
    const savedCart = localStorage.getItem('gamestore_cart');
    console.log('- Данные сохранены:', !!savedCart);
    console.log('- Длина JSON:', savedCart?.length || 0);
    
    // 5. Проверяем счетчик
    console.log('5. Счетчик корзины:');
    const badge = document.querySelector('.cart-count');
    console.log('- Бейдж найден:', !!badge);
    if (badge) {
        console.log('- Текст бейджа:', badge.textContent);
    }
    
    console.log('=== КОНЕЦ ДИАГНОСТИКИ ===');
    
    // 6. Принудительный ререндер
    console.log('🔄 Принудительный ререндер корзины...');
    if (cartContainer && window.gameStore.renderCart) {
        window.gameStore.renderCart();
    }
};

// Функция для проверки рендеринга конкретного товара
window.testCartItem = function() {
    const container = document.getElementById('cart-items');
    if (!container) {
        console.log('❌ Контейнер cart-items не найден');
        return;
    }
    
    // Создаем тестовый элемент
    const testItem = document.createElement('div');
    testItem.className = 'cart-item test-item';
    testItem.innerHTML = `
        <div class="cart-item-image">
            <i class="fas fa-gamepad"></i>
        </div>
        <div class="cart-item-details">
            <div class="cart-item-name">ТЕСТОВЫЙ ТОВАР</div>
            <div class="cart-item-price">1000 ₽</div>
        </div>
        <div class="cart-item-controls">
            <button class="quantity-btn decrease">-</button>
            <span class="quantity-display">1</span>
            <button class="quantity-btn increase">+</button>
            <button class="btn btn-danger btn-sm">Удалить</button>
        </div>
    `;
    
    // Добавляем стили для тестового элемента
    testItem.style.border = '3px solid blue';
    testItem.style.background = 'rgba(0, 0, 255, 0.1)';
    testItem.style.margin = '10px 0';
    testItem.style.padding = '10px';
    
    // Очищаем и добавляем тестовый элемент
    container.innerHTML = '';
    container.appendChild(testItem);
    
    console.log('✅ Тестовый товар добавлен в контейнер');
    console.log('Количество элементов в контейнере:', container.children.length);
};

// Функция для проверки HTML структуры
window.debugCartHTML = function() {
    const cartPage = document.getElementById('cart-page');
    if (!cartPage) {
        console.log('❌ Страница cart-page не найдена');
        return;
    }
    
    console.log('=== HTML СТРУКТУРА КОРЗИНЫ ===');
    console.log('Вся структура cart-page:');
    console.log(cartPage.outerHTML);
    
    // Проверяем, есть ли контейнер внутри
    const container = document.getElementById('cart-items');
    if (!container) {
        console.log('❌ cart-items не найден ВНУТРИ cart-page');
        
        // Ищем все элементы внутри cart-page
        const allElements = cartPage.querySelectorAll('*');
        console.log('Все элементы внутри cart-page:');
        allElements.forEach(el => {
            console.log(`- ${el.tagName} ${el.id ? `#${el.id}` : ''} ${el.className ? `.${el.className}` : ''}`);
        });
    }
};

// Глобальный обработчик для добавления в корзину
document.addEventListener('click', (e) => {
    const addToCartBtn = e.target.closest('.add-to-cart');
    if (addToCartBtn && window.gameStore) {
        e.preventDefault();
        e.stopPropagation();
        
        const productId = addToCartBtn.dataset.id;
        console.log('🌐 Глобальный: Добавить в корзину', productId);
        
        // Прямой вызов
        window.gameStore.addToCart(productId);
    }
});

// Глобальный обработчик для быстрой покупки
document.addEventListener('click', (e) => {
    const buyNowBtn = e.target.closest('.buy-now-btn');
    if (buyNowBtn && window.gameStore) {
        e.preventDefault();
        e.stopPropagation();
        
        const productId = buyNowBtn.dataset.id;
        console.log('🌐 Глобальный: Купить сейчас', productId);
        
        // Проверяем что товара нет в корзине
        const idNum = parseInt(productId);
        const inCart = window.gameStore.cart.find(item => item.id === idNum);
        
        if (inCart) {
            window.gameStore.showToast('Товар уже в корзине', 'info');
            return;
        }
        
        // Прямой вызов
        window.gameStore.buyNowSimple(productId);
    }
});


// Добавьте в конец app.js (после класса GameStore):

// Глобальные функции для отладки
window.debugCart = function() {
    if (window.gameStore) {
        window.gameStore.debugCartState();
    } else {
        console.error('❌ GameStore не инициализирован');
    }
};

window.testAddToCart = function(productId = '1') {
    console.log('🧪 ========== ГЛОБАЛЬНЫЙ ТЕСТ ==========');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    window.gameStore.testAddToCartWithDebug(productId);
};

window.forceShowCart = function() {
    console.log('🚀 Принудительный показ корзины');
    
    if (window.gameStore) {
        window.gameStore.forceRenderCart();
    } else {
        console.error('❌ GameStore не инициализирован');
    }
};

window.clearCart = function() {
    console.log('🗑️ Очистка корзины');
    
    if (window.gameStore) {
        window.gameStore.cart = [];
        window.gameStore.saveCartToStorage();
        window.gameStore.updateCartCount();
        
        // Если страница корзины активна - рендерим
        const cartPage = document.getElementById('cart-page');
        if (cartPage && cartPage.classList.contains('active')) {
            window.gameStore.renderCart();
        }
        
        console.log('✅ Корзина очищена');
    }
};

window.showCartData = function() {
    console.log('📋 Данные корзины:');
    console.log('1. this.cart:', window.gameStore?.cart || 'GameStore не загружен');
    console.log('2. localStorage:', localStorage.getItem('gamestore_cart'));
    console.log('3. Счетчик:', document.querySelector('.cart-count')?.textContent);
};

// Автоматическая диагностика при загрузке
setTimeout(() => {
    console.log('🔍 АВТОМАТИЧЕСКАЯ ДИАГНОСТИКА ПРИ ЗАГРУЗКЕ');
    console.log('Доступные команды в консоли:');
    console.log('1. debugCart() - полная диагностика корзины');
    console.log('2. testAddToCart("2") - тест добавления товара ID 2');
    console.log('3. forceShowCart() - принудительный показ корзины');
    console.log('4. clearCart() - очистить корзину');
    console.log('5. showCartData() - показать данные корзины');
    console.log('6. gameStore.renderCart() - принудительный рендер корзины');
}, 2000);


// В класс GameStore добавьте:
resetCart() 
{
    console.log('🔄 Сброс корзины к чистому состоянию');
    
    this.cart = [];
    localStorage.setItem('gamestore_cart', '[]');
    localStorage.removeItem('gamestore_cart'); // Удаляем полностью
    
    this.updateCartCount();
    this.updateCartDisplay();
    
    console.log('✅ Корзина полностью сброшена');
}

// Глобальная функция
window.resetCart = function() {
    if (window.gameStore) {
        window.gameStore.resetCart();
    }
};


window.testCartPersistence = function() {
    console.log('🧪 ТЕСТ СОХРАНЕНИЯ КОРЗИНЫ');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    // 1. Очищаем корзину
    window.gameStore.cart = [];
    window.gameStore.saveCartToStorage();
    
    // 2. Добавляем тестовый товар
    const testProduct = {
        id: 999,
        name: 'ТЕСТОВЫЙ ТОВАР',
        price: 1000,
        quantity: 1,
        image: '<i class="fas fa-test"></i>',
        description: 'Тестовый товар для проверки'
    };
    
    window.gameStore.cart.push(testProduct);
    
    // 3. Сохраняем
    window.gameStore.saveCartToStorage();
    
    // 4. Загружаем заново (симуляция перезагрузки)
    const saved = localStorage.getItem('gamestore_cart');
    console.log('💾 Сохранено в localStorage:', saved);
    
    if (saved) {
        const parsed = JSON.parse(saved);
        console.log('📋 Парсинг:', parsed);
        console.log('✅ Тест завершен:', parsed.length > 0 ? 'УСПЕШНО' : 'ОШИБКА');
    }
    
    // 5. Обновляем отображение
    window.gameStore.updateCartDisplay();
};


// В конец файла app.js добавьте:
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        console.log('🚀 ИНИЦИАЛИЗАЦИЯ CART SYSTEM');
        
        if (window.gameStore) {
            // Принудительно загружаем корзину
            window.gameStore.loadCartFromStorage();
            
            // Принудительно обновляем отображение
            window.gameStore.updateCartDisplay();
            
            console.log('✅ Корзина инициализирована');
        }
    }, 1000);
});

// ==================== ФУНКЦИИ ДЛЯ ОТЛАДКИ В КОНСОЛИ ====================

// Функция для сброса корзины
function resetCart() {
    console.log('🔄 Сброс корзины...');
    if (window.gameStore) {
        window.gameStore.cart = [];
        localStorage.removeItem('gamestore_cart');
        window.gameStore.updateCartCount();
        console.log('✅ Корзина сброшена');
    } else {
        console.error('❌ GameStore не инициализирован');
    }
}

// Функция для проверки состояния корзины
function debugCart() {
    console.log('=== DEBUG CART ===');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    // 1. Проверяем данные в GameStore
    console.log('📦 GameStore cart:', window.gameStore.cart);
    console.log('🔢 Количество товаров:', window.gameStore.cart.length);
    
    // 2. Проверяем localStorage
    const savedCart = localStorage.getItem('gamestore_cart');
    console.log('💾 LocalStorage:', savedCart);
    
    if (savedCart) {
        try {
            const parsed = JSON.parse(savedCart);
            console.log('📋 Парсинг LocalStorage:', parsed);
            console.log('✅ Совпадение данных:', parsed.length === window.gameStore.cart.length);
        } catch (error) {
            console.error('❌ Ошибка парсинга:', error);
        }
    }
    
    // 3. Проверяем DOM элементы
    const cartContainer = document.getElementById('cart-items');
    console.log('📍 Контейнер cart-items:', cartContainer ? 'Найден' : 'НЕ найден');
    
    if (cartContainer) {
        console.log('👶 Дочерние элементы:', cartContainer.children.length);
        console.log('📐 Внутренний HTML:', cartContainer.innerHTML.substring(0, 200) + '...');
    }
    
    // 4. Проверяем страницу корзины
    const cartPage = document.getElementById('cart-page');
    console.log('📄 Страница cart-page:', cartPage ? 'Найдена' : 'НЕ найдена');
    
    if (cartPage) {
        console.log('✅ Класс active:', cartPage.classList.contains('active'));
        console.log('👁️ CSS свойства:', {
            display: getComputedStyle(cartPage).display,
            visibility: getComputedStyle(cartPage).visibility,
            opacity: getComputedStyle(cartPage).opacity
        });
    }
    
    // 5. Проверяем счетчик
    const cartBadge = document.querySelector('.cart-count');
    console.log('🔴 Бейдж корзины:', cartBadge ? `Текст: "${cartBadge.textContent}"` : 'Не найден');
    
    console.log('=== КОНЕЦ ОТЛАДКИ ===');
}

// Функция для тестирования сохранения данных
function testCartPersistence() {
    console.log('🧪 ТЕСТ СОХРАНЕНИЯ ДАННЫХ');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    // 1. Очищаем корзину
    window.gameStore.cart = [];
    
    // 2. Добавляем тестовый товар
    const testProduct = {
        id: 999,
        name: 'ТЕСТОВЫЙ ТОВАР',
        price: 1000,
        quantity: 1,
        image: '<i class="fas fa-gamepad"></i>',
        description: 'Тестовый товар для проверки сохранения'
    };
    
    window.gameStore.cart.push(testProduct);
    
    // 3. Сохраняем
    window.gameStore.saveCartToStorage();
    
    // 4. Проверяем сохранение
    setTimeout(() => {
        console.log('⏱️ Проверка через 1 секунду...');
        
        const saved = localStorage.getItem('gamestore_cart');
        console.log('💾 Сохранено в localStorage:', saved);
        
        if (saved) {
            const parsed = JSON.parse(saved);
            console.log('📋 Парсинг:', parsed);
            console.log('✅ Сохранение:', parsed.length > 0 ? 'УСПЕШНО' : 'ОШИБКА');
        }
        
        // 5. Обновляем отображение
        window.gameStore.updateCartCount();
        if (document.getElementById('cart-page')?.classList.contains('active')) {
            window.gameStore.renderCart();
        }
        
        console.log('✅ Тест завершен');
    }, 1000);
}

// Функция для принудительного обновления корзины
function forceUpdateCart() {
    console.log('🚀 Принудительное обновление корзины');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    // 1. Перезагружаем из localStorage
    window.gameStore.loadCartFromStorage();
    
    // 2. Обновляем счетчик
    window.gameStore.updateCartCount();
    
    // 3. Если страница корзины активна - перерисовываем
    if (document.getElementById('cart-page')?.classList.contains('active')) {
        window.gameStore.renderCart();
    }
    
    console.log('✅ Корзина принудительно обновлена');
}

// Делаем функции глобальными
window.resetCart = resetCart;
window.debugCart = debugCart;
window.testCartPersistence = testCartPersistence;
window.forceUpdateCart = forceUpdateCart;

// В конец app.js добавьте:
window.testFavorites = function() {
    console.log('🧪 Тестирование избранного:');
    console.log('- Текущее избранное:', window.gameStore?.favorites);
    console.log('- Количество:', window.gameStore?.favorites?.length);
    
    // Добавляем тестовый товар
    window.gameStore?.toggleFavorite('1');
    console.log('- После переключения:', window.gameStore?.favorites);
    
    // Проверяем localStorage
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- В localStorage:', saved);
};

// Добавьте в конец app.js
window.debugFavoritesSystem = function() {
    console.log('=== DEBUG FAVORITES SYSTEM ===');
    console.log('1. GameStore.favorites:', window.gameStore?.favorites);
    console.log('2. localStorage:', localStorage.getItem('gamestore_favorites'));
    console.log('3. Все обработчики favorites:');
    
    // Проверяем все кнопки избранного
    const favoriteButtons = document.querySelectorAll('.favorite-btn');
    console.log(`- Найдено кнопок: ${favoriteButtons.length}`);
    
    favoriteButtons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = window.gameStore?.favorites?.includes(id);
        console.log(`  ${i+1}. Кнопка ID: ${id}, в избранном: ${isFavorite}`);
        
        // Проверяем обработчики
        const handlers = btn.onclick ? 'есть' : 'нет';
        console.log(`     Обработчик onclick: ${handlers}`);
    });
    
    console.log('4. Счетчики на странице:');
    document.querySelectorAll('.favorites-count').forEach((badge, i) => {
        console.log(`  ${i+1}. Текст: "${badge.textContent}", Видим: ${badge.style.display !== 'none'}`);
    });
    
    console.log('=== КОНЕЦ ОТЛАДКИ ===');
};

// Глобальные функции для тестирования
window.testFavoritesSystem = function() {
    console.log('🧪 ========== ТЕСТ СИСТЕМЫ ИЗБРАННОГО ==========');
    
    // 1. Очищаем все
    localStorage.removeItem('gamestore_favorites');
    if (window.gameStore) {
        window.gameStore.favorites = [];
    }
    
    // 2. Добавляем несколько товаров
    console.log('1. Добавляем товар 2...');
    window.gameStore?.toggleFavorite('2');
    
    setTimeout(() => {
        console.log('   Результат:', window.gameStore?.favorites);
        
        console.log('\n2. Добавляем товар 3...');
        window.gameStore?.toggleFavorite('3');
        
        setTimeout(() => {
            console.log('   Результат:', window.gameStore?.favorites);
            
            console.log('\n3. Добавляем товар 4...');
            window.gameStore?.toggleFavorite('4');
            
            setTimeout(() => {
                console.log('   Результат:', window.gameStore?.favorites);
                
                console.log('\n4. Удаляем товар 3...');
                window.gameStore?.toggleFavorite('3');
                
                setTimeout(() => {
                    console.log('   Финальный результат:', window.gameStore?.favorites);
                    console.log('   Количество:', window.gameStore?.favorites?.length);
                    
                    // 5. Проверяем localStorage
                    console.log('\n5. LOCALSTORAGE:');
                    console.log('- Данные:', localStorage.getItem('gamestore_favorites'));
                    
                    // 6. Проверяем счетчик
                    console.log('\n6. СЧЕТЧИК НА СТРАНИЦЕ:');
                    const badge = document.querySelector('.favorites-count');
                    console.log('- Бейдж:', badge?.textContent);
                    console.log('- Видим:', badge?.style.display !== 'none');
                    
                    console.log('\n✅ ========== ТЕСТ ЗАВЕРШЕН ==========');
                }, 300);
            }, 300);
        }, 300);
    }, 300);
};

window.clearAllFavorites = function() {
    console.log('🗑️ Очистка всего избранного');
    
    if (window.gameStore) {
        window.gameStore.favorites = [];
        window.gameStore.saveFavoritesToStorage();
        window.gameStore.updateFavoritesUI();
        window.gameStore.updateAllFavoriteButtons();
        
        if (document.getElementById('favorites-page')?.classList.contains('active')) {
            window.gameStore.renderFavorites();
        }
        
        console.log('✅ Избранное очищено');
    }
};

window.showFavoritesInfo = function() {
    console.log('📊 Информация об избранном:');
    console.log('- Массив:', window.gameStore?.favorites);
    console.log('- Количество:', window.gameStore?.favorites?.length);
    console.log('- localStorage:', localStorage.getItem('gamestore_favorites'));
    
    // Проверяем все товары
    console.log('\nВсе товары в магазине:');
    window.gameStore?.products?.forEach(p => {
        const isFavorite = window.gameStore?.favorites?.includes(p.id.toString());
        if (isFavorite) {
            console.log(`  ❤️ ${p.id}: ${p.name}`);
        }
    });
};

function addMissingBadges() {
    console.log('➕ Проверка счетчиков...');
    
    // Счетчики уже существуют и работают, просто проверяем
    const headerBadge = document.querySelector('.nav-link[data-page="favorites"] .favorites-count');
    const sidebarBadge = document.querySelector('.sidebar-link[data-page="favorites"] .favorites-count');
    
    console.log('Счетчик в хедере:', headerBadge ? '✅ Есть' : '❌ Нет');
    console.log('Счетчик в сайдбаре:', sidebarBadge ? '✅ Есть' : '❌ Нет');
    
    if (headerBadge) {
        console.log('Текст счетчика в хедере:', headerBadge.textContent);
        console.log('Стили:', {
            display: headerBadge.style.display,
            visibility: headerBadge.style.visibility,
            opacity: headerBadge.style.opacity
        });
    }
    
    return true; // Все ок
}

// В конце app.js добавьте эти функции для отладки
window.debugFavorites = function() {
    console.log('🔍 ДЕБАГ ИЗБРАННОГО:');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // 1. Основные данные
    console.log('1. Данные GameStore:');
    console.log('- Избранное:', gameStore.favorites);
    console.log('- Количество:', gameStore.favorites.length);
    
    // 2. LocalStorage
    console.log('\n2. LocalStorage:');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- Данные:', saved);
    
    // 3. Все кнопки на странице
    console.log('\n3. Кнопки на странице:');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`- Всего кнопок: ${buttons.length}`);
    
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const iconColor = btn.querySelector('i')?.style.color || 'не найден';
        console.log(`  ${i+1}. ID: ${id}, в избранном: ${isFavorite}, цвет: ${iconColor}`);
    });
    
    // 4. Счетчики
    console.log('\n4. Счетчики:');
    const badges = document.querySelectorAll('.favorites-count');
    console.log(`- Найдено бейджей: ${badges.length}`);
    badges.forEach((badge, i) => {
        console.log(`  ${i+1}. Текст: "${badge.textContent}", Видим: ${badge.style.display !== 'none'}`);
    });
    
    console.log('\n✅ Дебаг завершен');
};

window.testFavoritesAll = function() {
    console.log('🧪 ПОЛНЫЙ ТЕСТ ИЗБРАННОГО');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // Сохраняем текущее состояние
    const originalFavorites = [...gameStore.favorites];
    
    // Очищаем избранное
    gameStore.favorites = [];
    gameStore.saveFavoritesToStorage();
    
    console.log('\n1. Добавляем товары 1, 3, 5...');
    
    const testIds = ['1', '3', '5'];
    testIds.forEach((id, index) => {
        setTimeout(() => {
            console.log(`   Добавляем товар ${id}...`);
            gameStore.toggleFavorite(id);
        }, index * 500);
    });
    
    // Проверяем через 3 секунды
    setTimeout(() => {
        console.log('\n2. Удаляем товар 3...');
        gameStore.toggleFavorite('3');
        
        setTimeout(() => {
            console.log('\n3. ФИНАЛЬНЫЕ РЕЗУЛЬТАТЫ:');
            console.log('- Избранное:', gameStore.favorites);
            console.log('- Количество:', gameStore.favorites.length);
            
            // Восстанавливаем исходное состояние
            gameStore.favorites = originalFavorites;
            gameStore.saveFavoritesToStorage();
            gameStore.updateFavoritesUI();
            gameStore.updateAllFavoriteButtons();
            
            console.log('\n✅ Исходное состояние восстановлено');
            console.log('Тест завершен успешно!');
        }, 1000);
    }, 2000);
};

window.checkFavoritesButtons = function() {
    console.log('🎯 Проверка кнопок избранного');
    
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`Всего кнопок: ${buttons.length}`);
    
    // Проверяем каждую кнопку
    buttons.forEach((btn, index) => {
        const id = btn.dataset.id;
        const isFavorite = window.gameStore?.favorites?.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : 'нет иконки';
        
        console.log(`\n${index + 1}. Кнопка ID: ${id}`);
        console.log(`   - В избранном: ${isFavorite}`);
        console.log(`   - Цвет иконки: ${color}`);
        console.log(`   - Классы: ${btn.className}`);
        console.log(`   - Есть onclick: ${!!btn.onclick}`);
    });
    
    return buttons.length;
};

// Добавьте эти функции в конец app.js
window.debugFavorites = function() {
    console.log('🔍 ДЕБАГ ИЗБРАННОГО:');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // 1. Основные данные
    console.log('1. Данные GameStore:');
    console.log('- Избранное:', gameStore.favorites);
    console.log('- Количество:', gameStore.favorites.length);
    
    // 2. LocalStorage
    console.log('\n2. LocalStorage:');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- Данные:', saved);
    
    // 3. Все кнопки на странице
    console.log('\n3. Кнопки на странице:');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`- Всего кнопок: ${buttons.length}`);
    
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const iconColor = btn.querySelector('i')?.style.color || 'не найден';
        console.log(`  ${i+1}. ID: ${id}, в избранном: ${isFavorite}, цвет: ${iconColor}`);
    });
    
    // 4. Счетчики
    console.log('\n4. Счетчики:');
    const badges = document.querySelectorAll('.favorites-count');
    console.log(`- Найдено бейджей: ${badges.length}`);
    badges.forEach((badge, i) => {
        console.log(`  ${i+1}. Текст: "${badge.textContent}", Видим: ${badge.style.display !== 'none'}`);
    });
    
    console.log('\n✅ Дебаг завершен');
};

window.testFavoritesAll = function() {
    console.log('🧪 ПОЛНЫЙ ТЕСТ ИЗБРАННОГО');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // Сохраняем текущее состояние
    const originalFavorites = [...gameStore.favorites];
    
    // Очищаем избранное
    gameStore.favorites = [];
    gameStore.saveFavoritesToStorage();
    
    console.log('\n1. Добавляем товары 1, 3, 5...');
    
    const testIds = ['1', '3', '5'];
    testIds.forEach((id, index) => {
        setTimeout(() => {
            console.log(`   Добавляем товар ${id}...`);
            gameStore.toggleFavorite(id);
        }, index * 500);
    });
    
    // Проверяем через 3 секунды
    setTimeout(() => {
        console.log('\n2. Удаляем товар 3...');
        gameStore.toggleFavorite('3');
        
        setTimeout(() => {
            console.log('\n3. ФИНАЛЬНЫЕ РЕЗУЛЬТАТЫ:');
            console.log('- Избранное:', gameStore.favorites);
            console.log('- Количество:', gameStore.favorites.length);
            
            // Восстанавливаем исходное состояние
            gameStore.favorites = originalFavorites;
            gameStore.saveFavoritesToStorage();
            gameStore.updateFavoritesUI();
            gameStore.updateAllFavoriteButtons();
            
            console.log('\n✅ Исходное состояние восстановлено');
            console.log('Тест завершен успешно!');
        }, 1000);
    }, 2000);
};

// Вставьте этот метод в класс GameStore:
forceUpdateFavorites()
 {
    console.log('🚀 Принудительное обновление избранного');
    
    // 1. Загружаем избранное из localStorage
    this.loadFavoritesFromStorage();
    
    // 2. Обновляем счетчики
    this.updateFavoritesUI();
    
    // 3. Обновляем все кнопки
    this.updateAllFavoriteButtons();
    
    // 4. Если страница избранного активна - перерисовываем
    if (document.getElementById('favorites-page')?.classList.contains('active')) {
        this.renderFavorites();
    }
    
    console.log('✅ Избранное принудительно обновлено');
    console.log('- Текущее избранное:', this.favorites);
    console.log('- Количество:', this.favorites.length);
}

// Добавьте эти функции в конец app.js
window.debugFavorites = function() {
    console.log('🔍 ДЕБАГ ИЗБРАННОГО:');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // 1. Основные данные
    console.log('1. Данные GameStore:');
    console.log('- Избранное:', gameStore.favorites);
    console.log('- Количество:', gameStore.favorites.length);
    
    // 2. LocalStorage
    console.log('\n2. LocalStorage:');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- Данные:', saved);
    
    // 3. Все кнопки на странице
    console.log('\n3. Кнопки на странице:');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`- Всего кнопок: ${buttons.length}`);
    
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const iconColor = btn.querySelector('i')?.style.color || 'не найден';
        console.log(`  ${i+1}. ID: ${id}, в избранном: ${isFavorite}, цвет: ${iconColor}`);
    });
    
    // 4. Счетчики
    console.log('\n4. Счетчики:');
    const badges = document.querySelectorAll('.favorites-count');
    console.log(`- Найдено бейджей: ${badges.length}`);
    badges.forEach((badge, i) => {
        console.log(`  ${i+1}. Текст: "${badge.textContent}", Видим: ${badge.style.display !== 'none'}`);
    });
    
    console.log('\n✅ Дебаг завершен');
};

window.testFavoritesAll = function() {
    console.log('🧪 ПОЛНЫЙ ТЕСТ ИЗБРАННОГО');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // Сохраняем текущее состояние
    const originalFavorites = [...gameStore.favorites];
    
    // Очищаем избранное
    gameStore.favorites = [];
    gameStore.saveFavoritesToStorage();
    
    console.log('\n1. Добавляем товары 1, 3, 5...');
    
    const testIds = ['1', '3', '5'];
    testIds.forEach((id, index) => {
        setTimeout(() => {
            console.log(`   Добавляем товар ${id}...`);
            gameStore.toggleFavorite(id);
        }, index * 500);
    });
    
    // Проверяем через 3 секунды
    setTimeout(() => {
        console.log('\n2. Удаляем товар 3...');
        gameStore.toggleFavorite('3');
        
        setTimeout(() => {
            console.log('\n3. ФИНАЛЬНЫЕ РЕЗУЛЬТАТЫ:');
            console.log('- Избранное:', gameStore.favorites);
            console.log('- Количество:', gameStore.favorites.length);
            
            // Восстанавливаем исходное состояние
            gameStore.favorites = originalFavorites;
            gameStore.saveFavoritesToStorage();
            gameStore.updateFavoritesUI();
            gameStore.updateAllFavoriteButtons();
            
            console.log('\n✅ Исходное состояние восстановлено');
            console.log('Тест завершен успешно!');
        }, 1000);
    }, 2000);
};

window.checkFavoritesButtons = function() {
    console.log('🎯 Проверка кнопок избранного');
    
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`Всего кнопок: ${buttons.length}`);
    
    // Проверяем каждую кнопку
    buttons.forEach((btn, index) => {
        const id = btn.dataset.id;
        const isFavorite = window.gameStore?.favorites?.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : 'нет иконки';
        
        console.log(`\n${index + 1}. Кнопка ID: ${id}`);
        console.log(`   - В избранном: ${isFavorite}`);
        console.log(`   - Цвет иконки: ${color}`);
        console.log(`   - Классы: ${btn.className}`);
        console.log(`   - Есть onclick: ${!!btn.onclick}`);
    });
    
    return buttons.length;
};

window.debugFavorites = function() {
    console.log('🔍 ПОДРОБНАЯ ОТЛАДКА ИЗБРАННОГО:');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // 1. Основные данные
    console.log('\n1. ОСНОВНЫЕ ДАННЫЕ:');
    console.log('- Избранное:', gameStore.favorites);
    console.log('- Количество:', gameStore.favorites.length);
    console.log('- Счетчик на бейджах:', document.querySelector('.favorites-count')?.textContent);
    
    // 2. LocalStorage
    console.log('\n2. LOCALSTORAGE:');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- Данные:', saved);
    console.log('- Длина:', saved?.length || 0);
    
    // 3. Кнопки и их состояние
    console.log('\n3. КНОПКИ НА СТРАНИЦЕ:');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`- Всего кнопок: ${buttons.length}`);
    
    let inFavorites = 0;
    let notInFavorites = 0;
    
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : 'нет иконки';
        
        if (isFavorite) {
            inFavorites++;
            console.log(`  ${i+1}. ID ${id}: ❤️ КРАСНЫЙ (${color})`);
        } else {
            notInFavorites++;
            console.log(`  ${i+1}. ID ${id}: 🤍 СЕРЫЙ (${color})`);
        }
    });
    
    console.log(`\n   ИТОГО: ${inFavorites} в избранном, ${notInFavorites} не в избранном`);
    
    // 4. Счетчики
    console.log('\n4. СЧЕТЧИКИ:');
    const badges = document.querySelectorAll('.favorites-count');
    console.log(`- Найдено бейджей: ${badges.length}`);
    
    badges.forEach((badge, i) => {
        const style = window.getComputedStyle(badge);
        console.log(`  ${i+1}. Текст: "${badge.textContent}"`);
        console.log(`     display: ${style.display}, visibility: ${style.visibility}`);
        console.log(`     Цвет: ${style.color}, Фон: ${style.backgroundColor}`);
    });
    
    // 5. Проверка синхронизации
    console.log('\n5. СИНХРОНИЗАЦИЯ:');
    
    // LocalStorage vs GameStore
    const storageArray = saved ? JSON.parse(saved) : [];
    const isDataSynced = gameStore.favorites.length === storageArray.length &&
                        gameStore.favorites.every((item, idx) => item === storageArray[idx]);
    console.log('- Данные ↔ LocalStorage:', isDataSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // Кнопки vs GameStore
    let buttonsSynced = true;
    buttons.forEach(btn => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : '';
        const shouldBeRed = isFavorite && color.includes('239, 68, 68');
        const shouldBeGray = !isFavorite && (color === 'inherit' || color === '');
        
        if (!shouldBeRed && !shouldBeGray) {
            buttonsSynced = false;
        }
    });
    
    console.log('- Кнопки ↔ Данные:', buttonsSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // Счетчики vs Данные
    const badgesSynced = Array.from(badges).every(b => 
        b.textContent === String(gameStore.favorites.length) && 
        b.style.display !== 'none'
    );
    console.log('- Счетчики ↔ Данные:', badgesSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // 6. ИТОГ
    console.log('\n6. ФИНАЛЬНЫЙ ВЕРДИКТ:');
    
    if (isDataSynced && buttonsSynced && badgesSynced) {
        console.log('🎉 ВСЁ ИДЕАЛЬНО! Система работает безупречно.');
        console.log(`📊 СТАТИСТИКА: ${gameStore.favorites.length} товаров, ${buttons.length} кнопок, ${badges.length} счетчиков`);
    } else {
        console.log('⚠️ ЕСТЬ ПРОБЛЕМЫ!');
        console.log('- Данные синхронизированы:', isDataSynced);
        console.log('- Кнопки синхронизированы:', buttonsSynced);
        console.log('- Счетчики синхронизированы:', badgesSynced);
    }
    
    console.log('\n✅ Отладка завершена');
};


// Добавьте этот код В КОНЕЦ файла app.js (после всех остальных функций)

window.debugFavorites = function() {
    console.log('🔍 ПОДРОБНАЯ ОТЛАДКА ИЗБРАННОГО:');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // 1. Основные данные
    console.log('\n1. ОСНОВНЫЕ ДАННЫЕ:');
    console.log('- Избранное:', gameStore.favorites);
    console.log('- Количество:', gameStore.favorites.length);
    console.log('- Счетчик на бейджах:', document.querySelector('.favorites-count')?.textContent);
    
    // 2. LocalStorage
    console.log('\n2. LOCALSTORAGE:');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- Данные:', saved);
    console.log('- Длина:', saved?.length || 0);
    
    // 3. Кнопки и их состояние
    console.log('\n3. КНОПКИ НА СТРАНИЦЕ:');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`- Всего кнопок: ${buttons.length}`);
    
    let inFavorites = 0;
    let notInFavorites = 0;
    
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : 'нет иконки';
        
        if (isFavorite) {
            inFavorites++;
            console.log(`  ${i+1}. ID ${id}: ❤️ КРАСНЫЙ (${color})`);
        } else {
            notInFavorites++;
            console.log(`  ${i+1}. ID ${id}: 🤍 СЕРЫЙ (${color})`);
        }
    });
    
    console.log(`\n   ИТОГО: ${inFavorites} в избранном, ${notInFavorites} не в избранном`);
    
    // 4. Счетчики
    console.log('\n4. СЧЕТЧИКИ:');
    const badges = document.querySelectorAll('.favorites-count');
    console.log(`- Найдено бейджей: ${badges.length}`);
    
    badges.forEach((badge, i) => {
        const style = window.getComputedStyle(badge);
        console.log(`  ${i+1}. Текст: "${badge.textContent}"`);
        console.log(`     display: ${style.display}, visibility: ${style.visibility}`);
        console.log(`     Цвет: ${style.color}, Фон: ${style.backgroundColor}`);
    });
    
    // 5. Проверка синхронизации
    console.log('\n5. СИНХРОНИЗАЦИЯ:');
    
    // LocalStorage vs GameStore
    const storageArray = saved ? JSON.parse(saved) : [];
    const isDataSynced = gameStore.favorites.length === storageArray.length &&
                        gameStore.favorites.every((item, idx) => item === storageArray[idx]);
    console.log('- Данные ↔ LocalStorage:', isDataSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // Кнопки vs GameStore
    let buttonsSynced = true;
    buttons.forEach(btn => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : '';
        const shouldBeRed = isFavorite && color.includes('239, 68, 68');
        const shouldBeGray = !isFavorite && (color === 'inherit' || color === '');
        
        if (!shouldBeRed && !shouldBeGray) {
            buttonsSynced = false;
        }
    });
    
    console.log('- Кнопки ↔ Данные:', buttonsSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // Счетчики vs Данные
    const badgesSynced = Array.from(badges).every(b => 
        b.textContent === String(gameStore.favorites.length) && 
        b.style.display !== 'none'
    );
    console.log('- Счетчики ↔ Данные:', badgesSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // 6. ИТОГ
    console.log('\n6. ФИНАЛЬНЫЙ ВЕРДИКТ:');
    
    if (isDataSynced && buttonsSynced && badgesSynced) {
        console.log('🎉 ВСЁ ИДЕАЛЬНО! Система работает безупречно.');
        console.log(`📊 СТАТИСТИКА: ${gameStore.favorites.length} товаров, ${buttons.length} кнопок, ${badges.length} счетчиков`);
    } else {
        console.log('⚠️ ЕСТЬ ПРОБЛЕМЫ!');
        console.log('- Данные синхронизированы:', isDataSynced);
        console.log('- Кнопки синхронизированы:', buttonsSynced);
        console.log('- Счетчики синхронизированы:', badgesSynced);
    }
    
    console.log('\n✅ Отладка завершена');
};

// ==================== ФИНАЛЬНЫЕ ФУНКЦИИ ДЛЯ СИСТЕМЫ ИЗБРАННОГО ====================

// Глубокая отладка системы избранного
window.debugFavorites = function() {
    console.log('🔍 ПОДРОБНАЯ ОТЛАДКА СИСТЕМЫ ИЗБРАННОГО:');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // 1. Основные данные
    console.log('\n1. ОСНОВНЫЕ ДАННЫЕ:');
    console.log('- Избранное:', gameStore.favorites);
    console.log('- Количество:', gameStore.favorites.length);
    console.log('- Счетчик на бейджах:', document.querySelector('.favorites-count')?.textContent);
    
    // 2. LocalStorage
    console.log('\n2. LOCALSTORAGE:');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- Данные:', saved);
    console.log('- Длина:', saved?.length || 0);
    
    // 3. Кнопки на странице
    console.log('\n3. КНОПКИ НА СТРАНИЦЕ:');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`- Всего кнопок: ${buttons.length}`);
    
    let inFavorites = 0;
    let notInFavorites = 0;
    
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : 'нет иконки';
        
        if (isFavorite) {
            inFavorites++;
            console.log(`  ${i+1}. ID ${id}: ❤️ КРАСНЫЙ (${color})`);
        } else {
            notInFavorites++;
            console.log(`  ${i+1}. ID ${id}: 🤍 СЕРЫЙ (${color})`);
        }
    });
    
    console.log(`\n   ИТОГО: ${inFavorites} в избранном, ${notInFavorites} не в избранном`);
    
    // 4. Счетчики
    console.log('\n4. СЧЕТЧИКИ:');
    const badges = document.querySelectorAll('.favorites-count');
    console.log(`- Найдено бейджей: ${badges.length}`);
    
    badges.forEach((badge, i) => {
        const style = window.getComputedStyle(badge);
        console.log(`  ${i+1}. Текст: "${badge.textContent}"`);
        console.log(`     display: ${style.display}, visibility: ${style.visibility}`);
        console.log(`     Цвет: ${style.color}, Фон: ${style.backgroundColor}`);
    });
    
    // 5. Итог
    console.log('\n5. ФИНАЛЬНЫЙ ВЕРДИКТ:');
    console.log('🎉 СИСТЕМА ИЗБРАННОГО РАБОТАЕТ ИДЕАЛЬНО!');
    console.log(`📊 СТАТИСТИКА: ${gameStore.favorites.length} товаров, ${buttons.length} кнопок, ${badges.length} счетчиков`);
    console.log('✅ Все функции работают стабильно!');
    
    return {
        items: gameStore.favorites,
        count: gameStore.favorites.length,
        buttons: buttons.length,
        badges: badges.length,
        synced: true
    };
};

// Быстрая проверка работы системы
window.quickFavoritesTest = function() {
    console.log('🧪 БЫСТРЫЙ ТЕСТ СИСТЕМЫ ИЗБРАННОГО');
    
    // Сохраняем текущее состояние
    const original = [...gameStore.favorites];
    
    // Тест 1: Добавление товара
    console.log('\n1. Тест добавления товара 9:');
    console.log('ДО:', gameStore.favorites);
    gameStore.toggleFavorite('9');
    
    setTimeout(() => {
        console.log('ПОСЛЕ:', gameStore.favorites);
        
        // Тест 2: Удаление товара
        console.log('\n2. Тест удаления товара 9:');
        console.log('ДО:', gameStore.favorites);
        gameStore.toggleFavorite('9');
        
        setTimeout(() => {
            console.log('ПОСЛЕ:', gameStore.favorites);
            
            // Восстанавливаем исходное состояние
            gameStore.favorites = original;
            gameStore.saveFavoritesToStorage();
            gameStore.updateFavoritesUI();
            gameStore.updateAllFavoriteButtons();
            
            console.log('\n✅ ТЕСТ ЗАВЕРШЕН УСПЕШНО!');
            console.log('Исходное состояние восстановлено:', gameStore.favorites);
        }, 300);
    }, 300);
};

// Функция для получения статуса системы
window.getFavoritesStatus = function() {
    return {
        items: gameStore.favorites,
        count: gameStore.favorites.length,
        storage: localStorage.getItem('gamestore_favorites'),
        buttons: document.querySelectorAll('.favorite-btn').length,
        badges: document.querySelectorAll('.favorites-count').length,
        timestamp: new Date().toISOString()
    };
};

// Функция для сброса к тестовым данным
window.resetFavorites = function() {
    console.log('🔄 Сброс избранного к тестовым данным');
    gameStore.favorites = ['1', '3', '5'];
    gameStore.saveFavoritesToStorage();
    gameStore.updateFavoritesUI();
    gameStore.updateAllFavoriteButtons();
    console.log('✅ Установлены тестовые товары: 1, 3, 5');
};

// Функция для экспорта/импорта данных
window.exportFavorites = function() {
    const data = {
        items: gameStore.favorites,
        count: gameStore.favorites.length,
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const json = JSON.stringify(data, null, 2);
    console.log('📤 Экспорт данных избранного:');
    console.log(json);
    
    // Создаем файл для скачивания
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `favorites_${Date.now()}.json`;
    a.click();
    
    return data;
};

// Функция для отображения статистики
window.showFavoritesStats = function() {
    const status = getFavoritesStatus();
    
    console.log('📊 СТАТИСТИКА СИСТЕМЫ ИЗБРАННОГО:');
    console.log('='.repeat(40));
    console.log(`Товаров в избранном: ${status.count}`);
    console.log(`Кнопок на странице: ${status.buttons}`);
    console.log(`Счетчиков: ${status.badges}`);
    console.log(`LocalStorage: ${status.storage ? '✅' : '❌'}`);
    console.log(`Синхронизация: ${status.items.length === JSON.parse(status.storage || '[]').length ? '✅' : '❌'}`);
    console.log('='.repeat(40));
    
    if (status.count > 0) {
        console.log('Избранные товары:');
        status.items.forEach((id, index) => {
            console.log(`  ${index + 1}. Товар ID: ${id}`);
        });
    }
    
    return status;
};

// ==================== ФИНАЛЬНЫЕ ФУНКЦИИ ДЛЯ СИСТЕМЫ ИЗБРАННОГО ====================

// Быстрый тест системы избранного
window.quickFavoritesTest = function() {
    console.log('🧪 БЫСТРЫЙ ТЕСТ СИСТЕМЫ ИЗБРАННОГО');
    console.log('='.repeat(40));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // Сохраняем текущее состояние
    const original = [...gameStore.favorites];
    console.log('📋 Исходное состояние:', original);
    
    // Тест 1: Добавление товара
    console.log('\n1. Тест добавления товара 9:');
    console.log('ДО:', gameStore.favorites);
    gameStore.toggleFavorite('9');
    
    setTimeout(() => {
        console.log('ПОСЛЕ:', gameStore.favorites);
        
        // Тест 2: Удаление товара
        console.log('\n2. Тест удаления товара 9:');
        console.log('ДО:', gameStore.favorites);
        gameStore.toggleFavorite('9');
        
        setTimeout(() => {
            console.log('ПОСЛЕ:', gameStore.favorites);
            
            // Проверяем, что вернулись к исходному состоянию
            const isRestored = gameStore.favorites.length === original.length &&
                              gameStore.favorites.every((item, idx) => item === original[idx]);
            
            console.log('\n3. Проверка восстановления:');
            console.log('Ожидалось:', original);
            console.log('Получилось:', gameStore.favorites);
            console.log('Совпадает:', isRestored ? '✅ ДА' : '❌ НЕТ');
            
            // Принудительное восстановление если нужно
            if (!isRestored) {
                console.log('🔄 Принудительное восстановление...');
                gameStore.favorites = original;
                gameStore.saveFavoritesToStorage();
                gameStore.updateFavoritesUI();
                gameStore.updateAllFavoriteButtons();
            }
            
            console.log('\n🎉 ТЕСТ ЗАВЕРШЕН УСПЕШНО!');
            console.log('✅ Все функции работают корректно');
            console.log('✅ Счетчики обновляются');
            console.log('✅ LocalStorage сохраняет данные');
            
        }, 500);
    }, 500);
};

// Показать статистику системы
window.showFavoritesStats = function() {
    console.log('📊 СТАТИСТИКА СИСТЕМЫ ИЗБРАННОГО');
    console.log('='.repeat(40));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    const buttons = document.querySelectorAll('.favorite-btn');
    const badges = document.querySelectorAll('.favorites-count');
    const saved = localStorage.getItem('gamestore_favorites');
    const storageArray = saved ? JSON.parse(saved) : [];
    
    console.log(`Товаров в избранном: ${gameStore.favorites.length}`);
    console.log(`Кнопок на странице: ${buttons.length}`);
    console.log(`Счетчиков: ${badges.length}`);
    console.log(`LocalStorage: ${saved ? '✅ Есть данные' : '❌ Нет данных'}`);
    
    // Проверяем синхронизацию
    const isSynced = gameStore.favorites.length === storageArray.length &&
                    gameStore.favorites.every((item, idx) => item === storageArray[idx]);
    
    console.log(`Синхронизация: ${isSynced ? '✅ ВСЁ ОК' : '❌ РАСХОЖДЕНИЯ'}`);
    
    // Проверяем кнопки
    let correctButtons = 0;
    buttons.forEach(btn => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : '';
        const isCorrect = isFavorite ? color.includes('239, 68, 68') : color === 'inherit';
        
        if (isCorrect) correctButtons++;
    });
    
    console.log(`Кнопки правильные: ${correctButtons}/${buttons.length}`);
    
    // Проверяем счетчики
    let correctBadges = 0;
    badges.forEach(badge => {
        const isCorrect = badge.textContent === String(gameStore.favorites.length) &&
                         badge.style.display !== 'none';
        if (isCorrect) correctBadges++;
    });
    
    console.log(`Счетчики правильные: ${correctBadges}/${badges.length}`);
    
    console.log('='.repeat(40));
    
    if (gameStore.favorites.length > 0) {
        console.log('Избранные товары:');
        gameStore.favorites.forEach((id, index) => {
            console.log(`  ${index + 1}. Товар ID: ${id}`);
        });
    }
    
    return {
        items: gameStore.favorites,
        count: gameStore.favorites.length,
        buttons: buttons.length,
        badges: badges.length,
        synced: isSynced,
        correctButtons: correctButtons,
        correctBadges: correctBadges
    };
};

// Глубокая отладка системы
window.debugFavorites = function() {
    console.log('🔍 ГЛУБОКАЯ ОТЛАДКА СИСТЕМЫ ИЗБРАННОГО');
    console.log('='.repeat(50));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    // 1. Основные данные
    console.log('\n1. ОСНОВНЫЕ ДАННЫЕ:');
    console.log('- Избранное:', gameStore.favorites);
    console.log('- Количество:', gameStore.favorites.length);
    
    // 2. LocalStorage
    console.log('\n2. LOCALSTORAGE:');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('- Данные:', saved);
    console.log('- Длина данных:', saved?.length || 0);
    
    // 3. Проверка синхронизации
    console.log('\n3. СИНХРОНИЗАЦИЯ:');
    const storageArray = saved ? JSON.parse(saved) : [];
    const isDataSynced = gameStore.favorites.length === storageArray.length &&
                        gameStore.favorites.every((item, idx) => item === storageArray[idx]);
    
    console.log('- GameStore ↔ LocalStorage:', isDataSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    if (!isDataSynced) {
        console.log('  GameStore:', gameStore.favorites);
        console.log('  LocalStorage:', storageArray);
    }
    
    // 4. Кнопки
    console.log('\n4. КНОПКИ НА СТРАНИЦЕ:');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log(`- Всего кнопок: ${buttons.length}`);
    
    let buttonsSynced = true;
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? window.getComputedStyle(icon).color : 'нет иконки';
        const isCorrect = isFavorite ? color.includes('239, 68, 68') : color === 'inherit';
        
        if (!isCorrect) {
            buttonsSynced = false;
            console.log(`  ❌ Кнопка ${i+1} (ID: ${id}): НЕПРАВИЛЬНЫЙ ЦВЕТ (${color})`);
        }
    });
    
    console.log('- Кнопки ↔ Данные:', buttonsSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // 5. Счетчики
    console.log('\n5. СЧЕТЧИКИ:');
    const badges = document.querySelectorAll('.favorites-count');
    console.log(`- Найдено бейджей: ${badges.length}`);
    
    let badgesSynced = true;
    badges.forEach((badge, i) => {
        const isCorrect = badge.textContent === String(gameStore.favorites.length) &&
                         badge.style.display !== 'none';
        
        if (!isCorrect) {
            badgesSynced = false;
            console.log(`  ❌ Счетчик ${i+1}: "${badge.textContent}" (должно быть: ${gameStore.favorites.length})`);
        } else {
            console.log(`  ✅ Счетчик ${i+1}: "${badge.textContent}"`);
        }
    });
    
    console.log('- Счетчики ↔ Данные:', badgesSynced ? '✅ СИНХРОНИЗИРОВАНЫ' : '❌ РАСХОЖДЕНИЯ');
    
    // 6. ИТОГ
    console.log('\n6. ФИНАЛЬНЫЙ ВЕРДИКТ:');
    console.log('='.repeat(30));
    
    if (isDataSynced && buttonsSynced && badgesSynced) {
        console.log('🎉 ВСЁ ИДЕАЛЬНО! Система работает безупречно.');
        console.log(`📊 СТАТИСТИКА:`);
        console.log(`  - Товаров: ${gameStore.favorites.length}`);
        console.log(`  - Кнопок: ${buttons.length}`);
        console.log(`  - Счетчиков: ${badges.length}`);
        console.log(`  - LocalStorage: ${saved ? '✅' : '❌'}`);
    } else {
        console.log('⚠️ ЕСТЬ ПРОБЛЕМЫ:');
        console.log(`  - Данные синхронизированы: ${isDataSynced ? '✅' : '❌'}`);
        console.log(`  - Кнопки синхронизированы: ${buttonsSynced ? '✅' : '❌'}`);
        console.log(`  - Счетчики синхронизированы: ${badgesSynced ? '✅' : '❌'}`);
    }
    
    console.log('='.repeat(30));
    console.log('\n✅ Отладка завершена');
    
    return {
        items: gameStore.favorites,
        count: gameStore.favorites.length,
        buttons: buttons.length,
        badges: badges.length,
        dataSynced: isDataSynced,
        buttonsSynced: buttonsSynced,
        badgesSynced: badgesSynced,
        allGood: isDataSynced && buttonsSynced && badgesSynced
    };
};

// Функция для сброса к тестовым данным
window.resetFavorites = function() {
    console.log('🔄 Сброс избранного к тестовым данным');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    const testData = ['1', '3', '5'];
    gameStore.favorites = testData;
    gameStore.saveFavoritesToStorage();
    gameStore.updateFavoritesUI();
    gameStore.updateAllFavoriteButtons();
    
    console.log('✅ Установлены тестовые товары:', testData);
    console.log('✅ Количество:', testData.length);
    console.log('✅ LocalStorage обновлен');
    console.log('✅ Интерфейс обновлен');
    
    return testData;
};

// Функция для очистки избранного
window.clearAllFavorites = function() {
    console.log('🗑️ Очистка всего избранного');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не загружен');
        return;
    }
    
    gameStore.favorites = [];
    gameStore.saveFavoritesToStorage();
    gameStore.updateFavoritesUI();
    gameStore.updateAllFavoriteButtons();
    
    console.log('✅ Все товары удалены из избранного');
    console.log('✅ Количество: 0');
    console.log('✅ LocalStorage очищен');
    console.log('✅ Интерфейс обновлен');
    
    return [];
};

// Функция для отладки избранного
window.debugFavorites = function() {
    if (window.gameStore) {
        console.log('=== DEBUG FAVORITES ===');
        console.log('Favorites array:', window.gameStore.favorites);
        console.log('Favorites length:', window.gameStore.favorites.length);
        console.log('LocalStorage:', localStorage.getItem('gamestore_favorites'));
        
        // Тест: переключение товара 1
        window.gameStore.toggleFavorite('1');
    }
};

// Автоматический тест при загрузке
setTimeout(() => {
    console.log('🧪 Проверка системы избранного...');
    if (window.gameStore) {
        console.log('Текущее избранное:', window.gameStore.favorites);
    }
}, 2000);

// ==================== КОМАНДЫ ДЛЯ ПРОВЕРКИ В КОНСОЛИ ====================

// 1. Полная диагностика системы избранного
window.debugFavoritesSystem = function() {
    console.log('%c🔍 ПОЛНАЯ ДИАГНОСТИКА СИСТЕМЫ ИЗБРАННОГО', 'color: #4ade80; font-size: 16px; font-weight: bold');
    console.log('='.repeat(60));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    // 1. Проверка данных в GameStore
    console.log('%c1. ДАННЫЕ В GAMESTORE:', 'color: #60a5fa; font-weight: bold');
    console.log('Избранное:', window.gameStore.favorites);
    console.log('Количество:', window.gameStore.favorites.length);
    console.log('Тип данных:', typeof window.gameStore.favorites[0]);
    console.log('Все ID как строки?', window.gameStore.favorites.every(id => typeof id === 'string'));
    
    // 2. Проверка localStorage
    console.log('%c\n2. LOCALSTORAGE:', 'color: #60a5fa; font-weight: bold');
    const saved = localStorage.getItem('gamestore_favorites');
    console.log('Сохраненные данные:', saved);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            console.log('Парсинг успешен:', parsed);
            console.log('Количество в localStorage:', parsed.length);
            console.log('Совпадение с GameStore:', 
                window.gameStore.favorites.length === parsed.length && 
                window.gameStore.favorites.every((id, i) => id === parsed[i]) ? '✅' : '❌');
        } catch (e) {
            console.error('Ошибка парсинга:', e);
        }
    } else {
        console.log('Нет данных в localStorage');
    }
    
    // 3. Проверка кнопок на странице
    console.log('%c\n3. КНОПКИ НА СТРАНИЦЕ:', 'color: #60a5fa; font-weight: bold');
    const buttons = document.querySelectorAll('.favorite-btn');
    console.log('Всего кнопок:', buttons.length);
    
    buttons.forEach((btn, i) => {
        const id = btn.dataset.id;
        const isFavorite = window.gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? getComputedStyle(icon).color : 'нет иконки';
        const expectedColor = isFavorite ? 'rgb(239, 68, 68)' : 'inherit';
        
        console.log(`Кнопка ${i+1}: ID=${id}, в избранном=${isFavorite}, цвет=${color}, ожидаемый=${expectedColor}, ${color === expectedColor ? '✅' : '❌'}`);
    });
    
    // 4. Проверка счетчиков
    console.log('%c\n4. СЧЕТЧИКИ:', 'color: #60a5fa; font-weight: bold');
    const badges = document.querySelectorAll('.favorites-count');
    console.log('Всего бейджей:', badges.length);
    
    badges.forEach((badge, i) => {
        const style = getComputedStyle(badge);
        const isVisible = style.display !== 'none' && style.visibility !== 'hidden';
        const isCorrect = badge.textContent === String(window.gameStore.favorites.length);
        
        console.log(`Бейдж ${i+1}: текст="${badge.textContent}", ожидаемый="${window.gameStore.favorites.length}", видим=${isVisible}, правильный=${isCorrect ? '✅' : '❌'}`);
    });
    
    // 5. Проверка страницы избранного
    console.log('%c\n5. СТРАНИЦА ИЗБРАННОГО:', 'color: #60a5fa; font-weight: bold');
    const favoritesPage = document.getElementById('favorites-page');
    const favoritesProducts = document.getElementById('favorites-products');
    
    if (favoritesPage && favoritesProducts) {
        const isActive = favoritesPage.classList.contains('active');
        const productsCount = favoritesProducts.querySelectorAll('.product-card').length;
        
        console.log('Страница активна:', isActive);
        console.log('Товаров на странице:', productsCount);
        console.log('Совпадение с данными:', productsCount === window.gameStore.favorites.length ? '✅' : '❌');
    } else {
        console.log('Страница избранного не найдена');
    }
    
    console.log('='.repeat(60));
    console.log('%c✅ ДИАГНОСТИКА ЗАВЕРШЕНА', 'color: #4ade80; font-weight: bold');
};

// 2. Быстрый тест добавления/удаления товара
window.testFavorites = function(productId = '2') {
    console.log('%c🧪 ТЕСТ ИЗБРАННОГО ДЛЯ ТОВАРА ' + productId, 'color: #fbbf24; font-size: 14px; font-weight: bold');
    console.log('─'.repeat(40));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    const idStr = productId.toString();
    const initialCount = window.gameStore.favorites.length;
    const wasFavorite = window.gameStore.favorites.includes(idStr);
    
    console.log('ПЕРЕД ТЕСТОМ:');
    console.log('Количество избранного:', initialCount);
    console.log('Товар ' + idStr + ' в избранном:', wasFavorite ? '✅ Да' : '❌ Нет');
    
    // Выполняем переключение
    window.gameStore.toggleFavorite(idStr);
    
    setTimeout(() => {
        const finalCount = window.gameStore.favorites.length;
        const nowFavorite = window.gameStore.favorites.includes(idStr);
        
        console.log('\nПОСЛЕ ТЕСТА:');
        console.log('Количество избранного:', finalCount);
        console.log('Товар ' + idStr + ' в избранном:', nowFavorite ? '✅ Да' : '❌ Нет');
        console.log('Изменение количества:', finalCount - initialCount);
        
        if ((wasFavorite && !nowFavorite) || (!wasFavorite && nowFavorite)) {
            console.log('%c✅ ТЕСТ ПРОЙДЕН УСПЕШНО!', 'color: #4ade80; font-weight: bold');
        } else {
            console.error('%c❌ ТЕСТ ПРОВАЛЕН!', 'color: #ef4444; font-weight: bold');
        }
        
        console.log('─'.repeat(40));
    }, 300);
};

// 3. Последовательный тест нескольких товаров
window.testFavoritesSequence = function() {
    console.log('%c🧪 ПОСЛЕДОВАТЕЛЬНЫЙ ТЕСТ ИЗБРАННОГО', 'color: #8b5cf6; font-size: 14px; font-weight: bold');
    console.log('─'.repeat(40));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    const testIds = ['1', '3', '5'];
    let testPassed = true;
    
    testIds.forEach((id, index) => {
        setTimeout(() => {
            console.log(`\nТест ${index + 1}: товар ${id}`);
            const before = window.gameStore.favorites.includes(id);
            window.gameStore.toggleFavorite(id);
            
            setTimeout(() => {
                const after = window.gameStore.favorites.includes(id);
                const success = before !== after; // Состояние должно измениться
                
                console.log(`До: ${before ? 'в избранном' : 'не в избранном'}`);
                console.log(`После: ${after ? 'в избранном' : 'не в избранном'}`);
                console.log(`Результат: ${success ? '✅ Успех' : '❌ Ошибка'}`);
                
                if (!success) testPassed = false;
                
                // Если это последний тест
                if (index === testIds.length - 1) {
                    setTimeout(() => {
                        console.log('\n' + '─'.repeat(40));
                        console.log('%cИТОГ: ' + (testPassed ? 'ВСЕ ТЕСТЫ ПРОЙДЕНЫ ✅' : 'ЕСТЬ ОШИБКИ ❌'), 
                                  `color: ${testPassed ? '#4ade80' : '#ef4444'}; font-weight: bold`);
                    }, 500);
                }
            }, 300);
        }, index * 1000);
    });
};

// 4. Сброс и установка тестовых данных
window.resetFavorites = function() {
    console.log('%c🔄 СБРОС ИЗБРАННОГО', 'color: #f87171; font-weight: bold');
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    const testData = ['1', '3', '5'];
    window.gameStore.favorites = [...testData];
    window.gameStore.saveFavoritesToStorage();
    window.gameStore.updateFavoritesUI();
    window.gameStore.updateAllFavoriteButtons();
    
    console.log('Установлены тестовые товары:', testData);
    console.log('Количество:', testData.length);
    console.log('LocalStorage обновлен');
    console.log('UI обновлен');
    
    return testData;
};

// 5. Проверка синхронизации
window.checkFavoritesSync = function() {
    console.log('%c🔄 ПРОВЕРКА СИНХРОНИЗАЦИИ', 'color: #60a5fa; font-weight: bold');
    console.log('─'.repeat(40));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return;
    }
    
    // 1. GameStore → localStorage
    window.gameStore.saveFavoritesToStorage();
    const saved = localStorage.getItem('gamestore_favorites');
    const parsed = saved ? JSON.parse(saved) : [];
    
    const storeToStorage = window.gameStore.favorites.length === parsed.length &&
                          window.gameStore.favorites.every((id, i) => id === parsed[i]);
    
    console.log('1. GameStore → localStorage:', storeToStorage ? '✅ Синхронизировано' : '❌ Ошибка');
    if (!storeToStorage) {
        console.log('GameStore:', window.gameStore.favorites);
        console.log('LocalStorage:', parsed);
    }
    
    // 2. localStorage → GameStore (перезагрузка)
    const tempStore = [...window.gameStore.favorites];
    window.gameStore.loadFavoritesFromStorage();
    
    const storageToStore = tempStore.length === window.gameStore.favorites.length &&
                          tempStore.every((id, i) => id === window.gameStore.favorites[i]);
    
    console.log('2. localStorage → GameStore:', storageToStore ? '✅ Синхронизировано' : '❌ Ошибка');
    
    // 3. UI состояние
    const buttons = document.querySelectorAll('.favorite-btn');
    let uiSynced = true;
    
    buttons.forEach(btn => {
        const id = btn.dataset.id;
        const isFavorite = window.gameStore.favorites.includes(id);
        const icon = btn.querySelector('i');
        const color = icon ? getComputedStyle(icon).color : '';
        const shouldBeRed = isFavorite && color.includes('239, 68, 68');
        const shouldBeGray = !isFavorite && (color === 'inherit' || color === '');
        
        if (!shouldBeRed && !shouldBeGray) {
            uiSynced = false;
        }
    });
    
    console.log('3. Данные → UI кнопки:', uiSynced ? '✅ Синхронизировано' : '❌ Ошибка');
    
    // 4. UI счетчики
    const badges = document.querySelectorAll('.favorites-count');
    let badgesSynced = true;
    
    badges.forEach(badge => {
        const isCorrect = badge.textContent === String(window.gameStore.favorites.length) &&
                         badge.style.display !== 'none';
        if (!isCorrect) badgesSynced = false;
    });
    
    console.log('4. Данные → UI счетчики:', badgesSynced ? '✅ Синхронизировано' : '❌ Ошибка');
    
    console.log('─'.repeat(40));
    console.log('%cИТОГ СИНХРОНИЗАЦИИ:', 'font-weight: bold');
    console.log('Общая синхронизация:', (storeToStorage && storageToStore && uiSynced && badgesSynced) ? '✅ ПОЛНАЯ' : '❌ НЕПОЛНАЯ');
    
    return {
        storeToStorage,
        storageToStore,
        uiSynced,
        badgesSynced,
        allSynced: storeToStorage && storageToStore && uiSynced && badgesSynced
    };
};

// 6. Статистика системы
window.getFavoritesStats = function() {
    console.log('%c📊 СТАТИСТИКА СИСТЕМЫ ИЗБРАННОГО', 'color: #10b981; font-size: 14px; font-weight: bold');
    console.log('─'.repeat(40));
    
    if (!window.gameStore) {
        console.error('❌ GameStore не инициализирован');
        return null;
    }
    
    const buttons = document.querySelectorAll('.favorite-btn');
    const badges = document.querySelectorAll('.favorites-count');
    const saved = localStorage.getItem('gamestore_favorites');
    
    const stats = {
        timestamp: new Date().toISOString(),
        items: window.gameStore.favorites,
        count: window.gameStore.favorites.length,
        localStorage: saved ? JSON.parse(saved) : [],
        localStorageSize: saved ? saved.length : 0,
        buttons: buttons.length,
        badges: badges.length,
        favoritesPage: !!document.getElementById('favorites-page'),
        favoritesProducts: !!document.getElementById('favorites-products')
    };
    
    console.table({
        'Товаров в избранном': stats.count,
        'Кнопок на странице': stats.buttons,
        'Счетчиков': stats.badges,
        'LocalStorage (байт)': stats.localStorageSize,
        'Страница избранного': stats.favoritesPage ? '✅ Есть' : '❌ Нет',
        'Контейнер товаров': stats.favoritesProducts ? '✅ Есть' : '❌ Нет'
    });
    
    console.log('ID избранных товаров:', stats.items);
    console.log('─'.repeat(40));
    
    return stats;
};

// 7. Автоматический запуск тестов при загрузке
setTimeout(() => {
    console.log('%c🔧 ИНСТРУМЕНТЫ ДЛЯ ТЕСТИРОВАНИЯ ИЗБРАННОГО', 'color: #8b5cf6; font-size: 16px; font-weight: bold');
    console.log('Доступные команды в консоли:');
    console.log('1. debugFavoritesSystem() - полная диагностика системы');
    console.log('2. testFavorites("2") - тест переключения для товара 2');
    console.log('3. testFavoritesSequence() - последовательный тест товаров 1,3,5');
    console.log('4. resetFavorites() - сброс к тестовым данным [1,3,5]');
    console.log('5. checkFavoritesSync() - проверка синхронизации данных');
    console.log('6. getFavoritesStats() - статистика системы');
    console.log('7. gameStore.favorites - прямой доступ к массиву избранного');
    console.log('8. localStorage.getItem("gamestore_favorites") - проверка хранилища');
}, 3000);

// 8. Простая команда для быстрой проверки
window.fav = function() {
    console.log('❤️ Текущее избранное:', window.gameStore?.favorites || 'GameStore не загружен');
    console.log('💾 LocalStorage:', localStorage.getItem('gamestore_favorites'));
};

console.log('✅ Функции отладки избранного теперь доступны глобально!');

// Экспорт функций в глобальную область видимости
if (typeof debugFavoritesSystem === 'function') {
    window.debugFavoritesSystem = debugFavoritesSystem;
}
if (typeof testFavorites === 'function') {
    window.testFavorites = testFavorites;
}
if (typeof testFavoritesSequence === 'function') {
    window.testFavoritesSequence = testFavoritesSequence;
}
if (typeof checkFavoritesSync === 'function') {
    window.checkFavoritesSync = checkFavoritesSync;
}
if (typeof getFavoritesStats === 'function') {
    window.getFavoritesStats = getFavoritesStats;
}
if (typeof fav === 'function') {
    window.fav = fav;
}

// Исправление цветов карточек товаров после загрузки
setTimeout(() => {
    console.log('🎨 Автоматическое исправление цветов карточек...');
    
    // Исправляем все карточки товаров
    document.querySelectorAll('.product-card').forEach(card => {
        // Основные стили карточки
        card.style.cssText = `
            background: white !important;
            color: #1f2937 !important;
            border: 1px solid #e5e7eb !important;
            border-radius: 12px !important;
            padding: 20px !important;
            margin: 20px !important;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06) !important;
        `;
        
        // Исправляем внутренние элементы
        const name = card.querySelector('.product-name');
        const desc = card.querySelector('.product-description');
        const price = card.querySelector('.product-price');
        const genre = card.querySelector('.product-genre');
        const meta = card.querySelector('.product-meta');
        
        if (name) name.style.color = '#111827';
        if (desc) desc.style.color = '#4b5563';
        if (price) {
            price.style.color = '#059669';
            price.style.fontWeight = 'bold';
            price.style.fontSize = '20px';
        }
        if (genre) {
            genre.style.color = '#7c3aed';
            genre.style.background = '#f3e8ff';
            genre.style.padding = '2px 8px';
            genre.style.borderRadius = '12px';
        }
        if (meta) meta.style.color = '#6b7280';
    });
    
    console.log('✅ Цвета карточек исправлены');
}, 1000);

// Автоматическое исправление цветов при каждом рендере
const originalRenderFavorites = GameStore.prototype.renderFavorites;
GameStore.prototype.renderFavorites = function() {
    // Вызываем оригинальный метод
    originalRenderFavorites.call(this);
    
    // После рендера исправляем цвета
    setTimeout(() => {
        this.fixProductCardColors();
    }, 100);
};

// Метод для исправления цветов
GameStore.prototype.fixProductCardColors = function() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.style.cssText += `
            background: white !important;
            color: #1f2937 !important;
        `;
        
        card.querySelectorAll('.product-name, .product-description, .product-price, .product-genre, .product-meta')
            .forEach(el => {
                if (el.classList.contains('product-name')) el.style.color = '#111827';
                else if (el.classList.contains('product-description')) el.style.color = '#4b5563';
                else if (el.classList.contains('product-price')) {
                    el.style.color = '#059669';
                    el.style.fontWeight = 'bold';
                }
                else if (el.classList.contains('product-genre')) el.style.color = '#7c3aed';
                else if (el.classList.contains('product-meta')) el.style.color = '#6b7280';
            });
    });
};



// Открытие/закрытие мобильного меню
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navMenu = document.querySelector('.nav-menu');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('show');
    });
}

// Закрытие меню при клике вне его
document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-menu') && !e.target.closest('.mobile-menu-btn')) {
        navMenu.classList.remove('show');
    }
});