// contacts.js - JavaScript для страницы контактов

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация карты
    initMap();
    
    // Инициализация формы обратной связи
    initContactForm();
    
    // Инициализация FAQ аккордеона
    initContactFAQ();
    
    // Инициализация социальных ссылок
    initSocialLinks();
});

// Инициализация карты
function initMap() {
    const mapContainer = document.getElementById('mapContainer');
    if (!mapContainer) return;
    
    // Координаты офиса (Москва, ул. Правды, д. 15)
    const officeCoords = [55.7558, 37.6173];
    
    // Проверяем, доступен ли API Яндекс.Карт
    if (typeof ymaps === 'undefined') {
        // Если API недоступен, показываем статичную карту
        showStaticMap(mapContainer, officeCoords);
        return;
    }
    
    // Инициализация Яндекс.Карт
    ymaps.ready(function() {
        try {
            // Создаем карту
            const map = new ymaps.Map(mapContainer, {
                center: officeCoords,
                zoom: 16,
                controls: ['zoomControl', 'fullscreenControl']
            });
            
            // Добавляем метку
            const placemark = new ymaps.Placemark(officeCoords, {
                balloonContent: `
                    <div style="padding: 10px;">
                        <h3 style="margin: 0 0 10px 0; color: #1a365d;">Офис адвоката Петрова А.И.</h3>
                        <p style="margin: 0 0 5px 0;">г. Москва, ул. Правды, д. 15, офис 304</p>
                        <p style="margin: 0;">Телефон: +7 (495) 123-45-67</p>
                    </div>
                `,
                hintContent: 'Офис адвоката Петрова А.И.'
            }, {
                iconLayout: 'default#image',
                iconImageHref: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIwIDBDMTIuMjY4IDAgNiA2LjI2OCA2IDE0QzYgMjQgMjAgNDAgMjAgNDBDMjAgNDAgMzQgMjQgMzQgMTRDMzQgNi4yNjggMjcuNzMyIDAgMjAgMFoiIGZpbGw9IiMxQTM2NUQiLz4KPHBhdGggZD0iTTIwIDhDMTcuNzkxIDggMTYgOS43OTEgMTYgMTJDMTYgMTQuMjA5IDE3Ljc5MSAxNiAyMCAxNkMyMi4yMDkgMTYgMjQgMTQuMjA5IDI0IDEyQzI0IDkuNzkxIDIyLjIwOSA4IDIwIDhaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K',
                iconImageSize: [40, 40],
                iconImageOffset: [-20, -40]
            });
            
            map.geoObjects.add(placemark);
            
            // Открываем балун при клике на метку
            placemark.events.add('click', function() {
                placemark.balloon.open();
            });
            
            // Убираем placeholder
            const placeholder = mapContainer.querySelector('.map-placeholder');
            if (placeholder) {
                placeholder.style.display = 'none';
            }
            
        } catch (error) {
            console.error('Ошибка при загрузке карты:', error);
            showStaticMap(mapContainer, officeCoords);
        }
    });
}

// Показать статичную карту
function showStaticMap(container, coords) {
    const [lat, lon] = coords;
    
    const staticMap = document.createElement('img');
    staticMap.src = `https://static-maps.yandex.ru/1.x/?ll=${lon},${lat}&size=600,350&z=16&l=map&pt=${lon},${lat},pm2rdm`;
    staticMap.alt = 'Карта расположения офиса';
    staticMap.style.width = '100%';
    staticMap.style.height = '100%';
    staticMap.style.objectFit = 'cover';
    
    const placeholder = container.querySelector('.map-placeholder');
    if (placeholder) {
        placeholder.style.display = 'none';
    }
    
    container.appendChild(staticMap);
}

// Инициализация формы обратной связи
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;
    
    // Форматирование телефона
    const phoneInput = document.getElementById('contactPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            formatPhoneInput(this);
        });
    }
    
    // Обработка отправки формы
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Валидация формы
        if (validateContactForm()) {
            // Показываем индикатор загрузки
            const submitBtn = this.querySelector('button[type="submit"]');
            const btnText = submitBtn.querySelector('.btn-text');
            const btnLoader = submitBtn.querySelector('.btn-loader');
            
            if (btnText && btnLoader) {
                btnText.style.opacity = '0';
                btnLoader.style.display = 'block';
                submitBtn.disabled = true;
            }
            
            // Имитация отправки на сервер
            setTimeout(() => {
                // Сохраняем сообщение
                saveContactMessage(this);
                
                // Скрываем индикатор загрузки
                if (btnText && btnLoader) {
                    btnText.style.opacity = '1';
                    btnLoader.style.display = 'none';
                    submitBtn.disabled = false;
                }
                
                // Показываем сообщение об успехе
                showContactSuccessMessage(this);
                
                // Очищаем форму через 3 секунды
                setTimeout(() => {
                    this.reset();
                }, 3000);
            }, 1500);
        }
    });
}

// Валидация формы обратной связи
function validateContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return false;
    
    let isValid = true;
    
    // Очищаем предыдущие ошибки
    clearFormErrors(form);
    
    // Проверяем обязательные поля
    const requiredFields = form.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'Это поле обязательно для заполнения');
            isValid = false;
        }
    });
    
    // Проверка email
    const emailField = document.getElementById('contactEmail');
    if (emailField && emailField.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value.trim())) {
            showFieldError(emailField, 'Введите корректный email адрес');
            isValid = false;
        }
    }
    
    // Проверка телефона
    const phoneField = document.getElementById('contactPhone');
    if (phoneField && phoneField.value.trim()) {
        const phoneRegex = /^\+7\s\(\d{3}\)\s\d{3}-\d{2}-\d{2}$/;
        if (!phoneRegex.test(phoneField.value.trim())) {
            showFieldError(phoneField, 'Введите телефон в формате +7 (XXX) XXX-XX-XX');
            isValid = false;
        }
    }
    
    return isValid;
}

// Сохранение сообщения (в реальном проекте здесь будет отправка на сервер)
function saveContactMessage(form) {
    const formData = new FormData(form);
    
    // Создаем объект сообщения
    const message = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        date: new Date().toISOString(),
        status: 'new' // new, read, replied
    };
    
    // Получаем существующие сообщения из localStorage
    let messages = JSON.parse(localStorage.getItem('advocateMessages')) || [];
    
    // Добавляем новое сообщение
    messages.push(message);
    
    // Сохраняем обратно в localStorage
    localStorage.setItem('advocateMessages', JSON.stringify(messages));
    
    console.log('Сообщение сохранено:', message);
}

// Показать сообщение об успешной отправке
function showContactSuccessMessage(form) {
    // Создаем элемент сообщения
    let successMessage = form.querySelector('.success-message');
    
    if (!successMessage) {
        successMessage = document.createElement('div');
        successMessage.className = 'success-message';
        successMessage.style.cssText = `
            background-color: #c6f6d5;
            color: #22543d;
            padding: 20px;
            border-radius: var(--border-radius);
            margin-top: 20px;
            border-left: 4px solid #38a169;
        `;
        form.appendChild(successMessage);
    }
    
    successMessage.innerHTML = `
        <div style="display: flex; align-items: flex-start;">
            <i class="fas fa-check-circle" style="font-size: 1.5rem; margin-right: 15px; color: #38a169;"></i>
            <div>
                <strong style="display: block; margin-bottom: 5px;">Сообщение успешно отправлено!</strong>
                <p style="margin: 0;">Я свяжусь с вами в ближайшее время по указанным контактам.</p>
            </div>
        </div>
    `;
    
    successMessage.style.display = 'block';
    
    // Автоматически скрыть через 10 секунд
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 10000);
}

// Инициализация FAQ аккордеона
function initContactFAQ() {
    const faqItems = document.querySelectorAll('.contact-faq .faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {
            // Закрываем все остальные вопросы
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Переключаем текущий вопрос
            item.classList.toggle('active');
        });
    });
}

// Инициализация социальных ссылок
function initSocialLinks() {
    const socialLinks = document.querySelectorAll('.social-link');
    
    socialLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // В реальном проекте здесь будет переход на соцсети
            e.preventDefault();
            
            const platform = this.querySelector('span').textContent;
            showSocialNotification(platform);
        });
    });
}

// Показать уведомление для социальных ссылок
function showSocialNotification(platform) {
    const notification = document.createElement('div');
    notification.className = 'social-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-external-link-alt"></i>
            <span>В реальном проекте здесь будет переход на ${platform}</span>
        </div>
    `;
    
    // Добавляем стили для уведомления
    if (!document.querySelector('.social-notification-styles')) {
        const style = document.createElement('style');
        style.className = 'social-notification-styles';
        style.textContent = `
            .social-notification {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background-color: var(--primary-color);
                color: white;
                border-radius: var(--border-radius);
                padding: 15px 20px;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
                z-index: 9999;
                transform: translateY(100%);
                opacity: 0;
                transition: transform 0.3s ease, opacity 0.3s ease;
                max-width: 300px;
            }
            
            .social-notification.show {
                transform: translateY(0);
                opacity: 1;
            }
            
            .social-notification .notification-content {
                display: flex;
                align-items: center;
            }
            
            .social-notification .notification-content i {
                margin-right: 10px;
                font-size: 1.2rem;
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Показываем уведомление
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Автоматически скрываем через 3 секунды
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Вспомогательные функции (повторяются из других файлов)
function formatPhoneInput(input) {
    let value = input.value.replace(/\D/g, '');
    
    if (value.length > 0) {
        if (value.length <= 1) {
            value = '+7 (' + value;
        } else if (value.length <= 4) {
            value = '+7 (' + value.substring(1, 4);
        } else if (value.length <= 7) {
            value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7);
        } else if (value.length <= 9) {
            value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7) + '-' + value.substring(7, 9);
        } else {
            value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7) + '-' + value.substring(7, 9) + '-' + value.substring(9, 11);
        }
    }
    
    input.value = value;
}

function showFieldError(field, message) {
    field.classList.add('error');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    errorElement.style.cssText = `
        color: #e53e3e;
        font-size: 0.9rem;
        margin-top: 5px;
    `;
    
    field.parentNode.appendChild(errorElement);
}

function clearFormErrors(form) {
    const errorFields = form.querySelectorAll('.error');
    errorFields.forEach(field => {
        field.classList.remove('error');
    });
    
    const errorMessages = form.querySelectorAll('.error-message');
    errorMessages.forEach(message => {
        message.remove();
    });
}