// form-validation.js - валидация форм на сайте

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация валидации для всех форм на сайте
    initFormValidation();
    
    // Специфическая валидация для формы записи
    if (document.getElementById('bookingForm')) {
        initBookingFormValidation();
    }
});

// Инициализация валидации для всех форм
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            // Если форма уже имеет обработчик валидации, пропускаем
            if (this.classList.contains('validated')) return;
            
            const isValid = validateForm(this);
            if (!isValid) {
                e.preventDefault();
            }
        });
        
        // Валидация при вводе для улучшения UX
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            // Очистка ошибок при начале ввода
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    });
}

// Валидация конкретной формы
function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    
    // Очищаем предыдущие ошибки
    clearFormErrors(form);
    
    // Проверяем обязательные поля
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Дополнительная валидация для email
    const emailFields = form.querySelectorAll('input[type="email"]');
    emailFields.forEach(field => {
        if (field.value && !validateEmail(field.value)) {
            showFieldError(field, 'Введите корректный email адрес');
            isValid = false;
        }
    });
    
    // Дополнительная валидация для телефона
    const phoneFields = form.querySelectorAll('input[type="tel"]');
    phoneFields.forEach(field => {
        if (field.value && !validatePhone(field.value)) {
            showFieldError(field, 'Введите телефон в формате +7 (XXX) XXX-XX-XX');
            isValid = false;
        }
    });
    
    // Валидация чекбоксов
    const requiredCheckboxes = form.querySelectorAll('input[type="checkbox"][required]');
    requiredCheckboxes.forEach(checkbox => {
        if (!checkbox.checked) {
            showFieldError(checkbox, 'Это поле обязательно для заполнения');
            isValid = false;
        }
    });
    
    return isValid;
}

// Валидация отдельного поля
function validateField(field) {
    let isValid = true;
    
    // Очищаем предыдущие ошибки
    clearFieldError(field);
    
    // Проверка обязательных полей
    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(field, 'Это поле обязательно для заполнения');
        isValid = false;
    }
    
    // Проверка email
    if (field.type === 'email' && field.value.trim()) {
        if (!validateEmail(field.value.trim())) {
            showFieldError(field, 'Введите корректный email адрес');
            isValid = false;
        }
    }
    
    // Проверка телефона
    if (field.type === 'tel' && field.value.trim()) {
        if (!validatePhone(field.value.trim())) {
            showFieldError(field, 'Введите телефон в формате +7 (XXX) XXX-XX-XX');
            isValid = false;
        }
    }
    
    // Проверка минимальной длины
    const minLength = field.getAttribute('minlength');
    if (minLength && field.value.length < parseInt(minLength)) {
        showFieldError(field, `Минимальная длина: ${minLength} символов`);
        isValid = false;
    }
    
    // Проверка максимальной длины
    const maxLength = field.getAttribute('maxlength');
    if (maxLength && field.value.length > parseInt(maxLength)) {
        showFieldError(field, `Максимальная длина: ${maxLength} символов`);
        isValid = false;
    }
    
    return isValid;
}

// Валидация email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Валидация телефона
function validatePhone(phone) {
    // Формат: +7 (XXX) XXX-XX-XX
    const phoneRegex = /^\+7\s\(\d{3}\)\s\d{3}-\d{2}-\d{2}$/;
    return phoneRegex.test(phone);
}

// Показать ошибку для поля
function showFieldError(field, message) {
    field.classList.add('error');
    
    // Создаем элемент с ошибкой
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    
    // Вставляем после поля
    field.parentNode.appendChild(errorElement);
    
    // Для чекбоксов и радио кнопок вставляем после метки
    if (field.type === 'checkbox' || field.type === 'radio') {
        const label = field.closest('label');
        if (label) {
            label.parentNode.appendChild(errorElement);
        }
    }
}

// Очистить ошибку поля
function clearFieldError(field) {
    field.classList.remove('error');
    
    const errorElement = field.parentNode.querySelector('.error-message');
    if (errorElement) {
        errorElement.remove();
    }
}

// Очистить все ошибки формы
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

// Специфическая валидация для формы записи
function initBookingFormValidation() {
    const bookingForm = document.getElementById('bookingForm');
    if (!bookingForm) return;
    
    bookingForm.classList.add('validated');
    
    // Валидация даты (нельзя выбрать прошедшую дату)
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                showFieldError(this, 'Нельзя выбрать прошедшую дату');
                this.value = '';
            } else {
                clearFieldError(this);
            }
        });
    }
    
    // Валидация времени (должно быть выбрано после выбора даты)
    const timeSelect = document.getElementById('time');
    if (timeSelect) {
        timeSelect.addEventListener('change', function() {
            if (!dateInput || !dateInput.value) {
                showFieldError(this, 'Сначала выберите дату');
                this.value = '';
            } else {
                clearFieldError(this);
            }
        });
    }
    
    // Форматирование телефона в реальном времени
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            formatPhoneInput(this);
        });
        
        // Валидация при потере фокуса
        phoneInput.addEventListener('blur', function() {
            if (this.value && !validatePhone(this.value)) {
                showFieldError(this, 'Введите телефон в формате +7 (XXX) XXX-XX-XX');
            }
        });
    }
    
    // Обновление цены при выборе услуги
    const serviceSelect = document.getElementById('service');
    const priceValue = document.getElementById('priceValue');
    const serviceName = document.getElementById('selectedServiceName');
    
    if (serviceSelect && priceValue && serviceName) {
        serviceSelect.addEventListener('change', function() {
            updatePriceDisplay(this, priceValue, serviceName);
        });
        
        // Инициализация при загрузке
        updatePriceDisplay(serviceSelect, priceValue, serviceName);
    }
    
    // Обработка отправки формы с индикацией загрузки
    bookingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const isValid = validateForm(this);
        
        if (isValid) {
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
                // Сохраняем запись
                saveAppointment(this);
                
                // Скрываем индикатор загрузки
                if (btnText && btnLoader) {
                    btnText.style.opacity = '1';
                    btnLoader.style.display = 'none';
                    submitBtn.disabled = false;
                }
                
                // Показываем сообщение об успехе
                showSuccessMessage(this);
                
                // Очищаем форму через 3 секунды
                setTimeout(() => {
                    this.reset();
                    updatePriceDisplay(serviceSelect, priceValue, serviceName);
                }, 3000);
            }, 1500);
        }
    });
    
    // Инициализация FAQ аккордеона
    initFAQAccordion();
}

// Форматирование телефонного номера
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

// Обновление отображения цены
function updatePriceDisplay(selectElement, priceElement, serviceNameElement) {
    const service = selectElement.value;
    let price = 0;
    let serviceText = 'Не выбрана';
    
    switch(service) {
        case 'consultation':
            price = 3000;
            serviceText = 'Первичная консультация';
            break;
        case 'criminal':
            price = 5000;
            serviceText = 'Консультация по уголовному делу';
            break;
        case 'civil':
            price = 4000;
            serviceText = 'Консультация по гражданскому делу';
            break;
        case 'corporate':
            price = 6000;
            serviceText = 'Консультация по корпоративному праву';
            break;
        case 'family':
            price = 4000;
            serviceText = 'Консультация по семейному праву';
            break;
        case 'document':
            price = 5000;
            serviceText = 'Анализ документов';
            break;
        default:
            price = 0;
    }
    
    priceElement.textContent = price.toLocaleString('ru-RU');
    serviceNameElement.textContent = serviceText;
}

// Сохранение записи (в реальном проекте здесь будет отправка на сервер)
function saveAppointment(form) {
    const formData = new FormData(form);
    
    // Создаем объект записи
    const appointment = {
        id: 'appt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        service: formData.get('service'),
        date: formData.get('date'),
        time: formData.get('time'),
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        consultationType: formData.get('consultationType'),
        comments: formData.get('comments'),
        status: 'pending', // pending, confirmed, completed, cancelled
        createdDate: new Date().toISOString().split('T')[0],
        privacyAccepted: formData.get('privacyPolicy') === 'on',
        newsletterSubscribed: formData.get('newsletter') === 'on'
    };
    
    // Получаем существующие записи из localStorage
    let appointments = JSON.parse(localStorage.getItem('advocateAppointments')) || [];
    
    // Добавляем новую запись
    appointments.push(appointment);
    
    // Сохраняем обратно в localStorage
    localStorage.setItem('advocateAppointments', JSON.stringify(appointments));
    
    // Также сохраняем в sessionStorage для текущей сессии
    sessionStorage.setItem('lastAppointment', JSON.stringify(appointment));
    
    console.log('Запись сохранена:', appointment);
}

// Показать сообщение об успешной отправке
function showSuccessMessage(form) {
    // Создаем элемент сообщения
    let successMessage = form.querySelector('.success-message');
    
    if (!successMessage) {
        successMessage = document.createElement('div');
        successMessage.className = 'success-message';
        form.appendChild(successMessage);
    }
    
    successMessage.innerHTML = `
        <div style="display: flex; align-items: flex-start;">
            <i class="fas fa-check-circle" style="font-size: 1.5rem; margin-right: 15px; color: #38a169;"></i>
            <div>
                <strong style="display: block; margin-bottom: 5px;">Запись успешно создана!</strong>
                <p style="margin: 0;">Мы свяжемся с вами в ближайшее время для подтверждения. Детали записи доступны в разделе <a href="my-appointments.html" style="color: #22543d; font-weight: 600;">"Мои записи"</a>.</p>
            </div>
        </div>
    `;
    
    successMessage.classList.add('show');
    
    // Автоматически скрыть через 10 секунд
    setTimeout(() => {
        successMessage.classList.remove('show');
        setTimeout(() => {
            successMessage.remove();
        }, 500);
    }, 10000);
}

// Инициализация FAQ аккордеона
function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    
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