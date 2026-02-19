// Основной JavaScript файл

document.addEventListener('DOMContentLoaded', function() {
    // Мобильное меню
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
        
        // Закрытие меню при клике на ссылку
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
            });
        });
        
        // Закрытие меню при клике вне меню
        document.addEventListener('click', function(event) {
            if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
            }
        });
    }
    
    // Плавная прокрутка для якорных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Пропускаем якорные ссылки, которые не указывают на элемент на странице
            if (href === '#') return;
            
            // Если ссылка ведет на элемент на этой странице
            if (href.startsWith('#') && document.querySelector(href)) {
                e.preventDefault();
                
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Анимация при прокрутке
    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.advantage-card, .specialization-card, .review-card');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.2;
            
            if (elementPosition < screenPosition) {
                element.classList.add('animated');
            }
        });
    };
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Вызов при загрузке
    
    // Форматирование телефона в формах
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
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
            
            e.target.value = value;
        });
    });
    
    // Инициализация для страницы "Мои записи"
    if (document.querySelector('.appointments-list')) {
        initAppointmentsPage();
    }
    
    // Инициализация для страницы записи
    if (document.getElementById('bookingForm')) {
        initBookingPage();
    }
});

// Функция для инициализации страницы "Мои записи"
function initAppointmentsPage() {
    // Загрузка записей из localStorage
    loadAppointments();
    
    // Фильтрация записей
    const filterSelects = document.querySelectorAll('.filter-select');
    filterSelects.forEach(select => {
        select.addEventListener('change', filterAppointments);
    });
}

// Функция для загрузки записей
function loadAppointments() {
    const appointmentsContainer = document.querySelector('.appointments-list');
    if (!appointmentsContainer) return;
    
    // Получаем записи из localStorage
    let appointments = JSON.parse(localStorage.getItem('advocateAppointments')) || [];
    
    // Получаем фильтры
    const serviceFilter = document.getElementById('serviceFilter') ? document.getElementById('serviceFilter').value : 'all';
    const statusFilter = document.getElementById('statusFilter') ? document.getElementById('statusFilter').value : 'all';
    
    // Применяем фильтры
    let filteredAppointments = appointments;
    
    if (serviceFilter !== 'all') {
        filteredAppointments = filteredAppointments.filter(app => app.service === serviceFilter);
    }
    
    if (statusFilter !== 'all') {
        filteredAppointments = filteredAppointments.filter(app => app.status === statusFilter);
    }
    
    // Отображаем записи
    if (filteredAppointments.length === 0) {
        appointmentsContainer.innerHTML = `
            <div class="no-appointments">
                <i class="fas fa-calendar-times"></i>
                <h3>Записи не найдены</h3>
                <p>У вас нет записей на консультации. <a href="booking.html">Запишитесь прямо сейчас!</a></p>
            </div>
        `;
        return;
    }
    
    // Сортируем по дате (новые сверху)
    filteredAppointments.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
    
    // Генерируем HTML для записей
    let appointmentsHTML = '';
    
    filteredAppointments.forEach((appointment, index) => {
        const statusText = getStatusText(appointment.status);
        const statusClass = getStatusClass(appointment.status);
        
        appointmentsHTML += `
            <div class="appointment-card" data-id="${appointment.id}">
                <div class="appointment-header">
                    <div class="appointment-service">${appointment.service}</div>
                    <div class="appointment-status ${statusClass}">${statusText}</div>
                </div>
                <div class="appointment-details">
                    <div class="detail-item">
                        <span class="detail-label">Дата и время</span>
                        <span class="detail-value">${formatDate(appointment.date)} в ${appointment.time}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">ФИО</span>
                        <span class="detail-value">${appointment.name}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Телефон</span>
                        <span class="detail-value">${appointment.phone}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Email</span>
                        <span class="detail-value">${appointment.email}</span>
                    </div>
                </div>
                <div class="appointment-actions">
                    <button class="btn btn-secondary btn-small btn-details">Подробнее</button>
                    ${appointment.status === 'pending' || appointment.status === 'confirmed' ? 
                      `<button class="btn btn-cancel btn-small" onclick="cancelAppointment('${appointment.id}')">Отменить запись</button>` : ''}
                </div>
            </div>
        `;
    });
    
    appointmentsContainer.innerHTML = appointmentsHTML;
    
    // Добавляем обработчики для кнопок "Подробнее"
    document.querySelectorAll('.btn-details').forEach(button => {
        button.addEventListener('click', function() {
            const appointmentCard = this.closest('.appointment-card');
            const appointmentId = appointmentCard.dataset.id;
            showAppointmentDetails(appointmentId);
        });
    });
}

// Функция для фильтрации записей
function filterAppointments() {
    loadAppointments();
}

// Функция для отмены записи
function cancelAppointment(id) {
    if (confirm('Вы уверены, что хотите отменить запись?')) {
        let appointments = JSON.parse(localStorage.getItem('advocateAppointments')) || [];
        appointments = appointments.filter(app => app.id !== id);
        localStorage.setItem('advocateAppointments', JSON.stringify(appointments));
        loadAppointments();
        
        // Показываем уведомление
        showNotification('Запись успешно отменена', 'success');
    }
}

// Функция для показа деталей записи
function showAppointmentDetails(id) {
    const appointments = JSON.parse(localStorage.getItem('advocateAppointments')) || [];
    const appointment = appointments.find(app => app.id === id);
    
    if (!appointment) return;
    
    const statusText = getStatusText(appointment.status);
    const formattedDate = formatDate(appointment.date);
    
    const detailsHTML = `
        <div class="appointment-details-modal">
            <h3>Детали записи</h3>
            <div class="detail-item">
                <strong>Услуга:</strong> ${appointment.service}
            </div>
            <div class="detail-item">
                <strong>Дата и время:</strong> ${formattedDate} в ${appointment.time}
            </div>
            <div class="detail-item">
                <strong>ФИО:</strong> ${appointment.name}
            </div>
            <div class="detail-item">
                <strong>Телефон:</strong> ${appointment.phone}
            </div>
            <div class="detail-item">
                <strong>Email:</strong> ${appointment.email}
            </div>
            <div class="detail-item">
                <strong>Статус:</strong> ${statusText}
            </div>
            <div class="detail-item">
                <strong>Комментарий:</strong> ${appointment.comments || 'Без комментариев'}
            </div>
            <div class="detail-item">
                <strong>Дата создания:</strong> ${formatDate(appointment.createdDate)}
            </div>
        </div>
    `;
    
    // Показываем модальное окно
    showModal('Детали записи', detailsHTML);
}

// Функция для получения текста статуса
function getStatusText(status) {
    switch(status) {
        case 'pending': return 'Ожидание подтверждения';
        case 'confirmed': return 'Подтверждена';
        case 'completed': return 'Завершена';
        case 'cancelled': return 'Отменена';
        default: return 'Неизвестно';
    }
}

// Функция для получения класса статуса
function getStatusClass(status) {
    switch(status) {
        case 'pending': return 'status-pending';
        case 'confirmed': return 'status-confirmed';
        case 'completed': return 'status-completed';
        case 'cancelled': return 'status-cancelled';
        default: return '';
    }
}

// Функция для форматирования даты
function formatDate(dateString) {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
}

// Функция для показа уведомления
function showNotification(message, type = 'info') {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Добавляем уведомление в документ
    document.body.appendChild(notification);
    
    // Показываем уведомление
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Закрытие уведомления
    notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    });
    
    // Автоматическое закрытие через 5 секунд
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// Функция для показа модального окна
function showModal(title, content) {
    // Создаем модальное окно
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-close-btn">Закрыть</button>
            </div>
        </div>
    `;
    
    // Добавляем модальное окно в документ
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    
    // Закрытие модального окна
    const closeModal = function() {
        modal.classList.add('closing');
        setTimeout(() => {
            document.body.removeChild(modal);
            document.body.style.overflow = 'auto';
        }, 300);
    };
    
    modal.querySelector('.modal-overlay').addEventListener('click', closeModal);
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    modal.querySelector('.modal-close-btn').addEventListener('click', closeModal);
}

// Инициализация страницы записи
function initBookingPage() {
    const bookingForm = document.getElementById('bookingForm');
    const serviceSelect = document.getElementById('service');
    const dateInput = document.getElementById('date');
    const timeSelect = document.getElementById('time');
    
    // Устанавливаем минимальную дату (завтрашний день)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.toISOString().split('T')[0];
    
    // Устанавливаем максимальную дату (через 3 месяца)
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    dateInput.max = maxDate.toISOString().split('T')[0];
    
    // Заполняем варианты времени
    fillTimeOptions();
    
    // Обработка отправки формы
    bookingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Валидация формы
        if (validateBookingForm()) {
            saveAppointment();
        }
    });
    
    // Обновление времени при изменении даты
    dateInput.addEventListener('change', function() {
        fillTimeOptions();
    });
}

// Заполнение вариантов времени
function fillTimeOptions() {
    const dateInput = document.getElementById('date');
    const timeSelect = document.getElementById('time');
    
    if (!dateInput || !timeSelect) return;
    
    // Очищаем существующие варианты
    timeSelect.innerHTML = '<option value="">Выберите время</option>';
    
    // Если дата не выбрана, выходим
    if (!dateInput.value) return;
    
    // Получаем выбранную дату
    const selectedDate = new Date(dateInput.value);
    const dayOfWeek = selectedDate.getDay(); // 0 - воскресенье, 1 - понедельник, ...
    
    // Определяем рабочие часы в зависимости от дня недели
    let startHour, endHour;
    
    // Рабочие часы: Пн-Пт 9:00-19:00, Сб 10:00-15:00
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        // Пн-Пт
        startHour = 9;
        endHour = 19;
    } else if (dayOfWeek === 6) {
        // Сб
        startHour = 10;
        endHour = 15;
    } else {
        // Вс - нерабочий день
        timeSelect.innerHTML = '<option value="">Выходной день</option>';
        timeSelect.disabled = true;
        return;
    }
    
    timeSelect.disabled = false;
    
    // Генерируем варианты времени (каждые 30 минут)
    for (let hour = startHour; hour < endHour; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            // Пропускаем обеденное время (13:00-14:00)
            if (hour === 13 && minute === 0) continue;
            
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            const option = document.createElement('option');
            option.value = timeString;
            option.textContent = timeString;
            timeSelect.appendChild(option);
        }
    }
}

// Валидация формы записи
function validateBookingForm() {
    const form = document.getElementById('bookingForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    let isValid = true;
    
    inputs.forEach(input => {
        // Сбрасываем предыдущие ошибки
        input.classList.remove('error');
        const errorElement = input.nextElementSibling;
        if (errorElement && errorElement.classList.contains('error-message')) {
            errorElement.remove();
        }
        
        // Проверка на обязательные поля
        if (input.hasAttribute('required') && !input.value.trim()) {
            showFieldError(input, 'Это поле обязательно для заполнения');
            isValid = false;
        }
        
        // Проверка email
        if (input.type === 'email' && input.value.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value.trim())) {
                showFieldError(input, 'Введите корректный email');
                isValid = false;
            }
        }
        
        // Проверка телефона
        if (input.type === 'tel' && input.value.trim()) {
            const phoneRegex = /^\+7\s\(\d{3}\)\s\d{3}-\d{2}-\d{2}$/;
            if (!phoneRegex.test(input.value.trim())) {
                showFieldError(input, 'Введите телефон в формате +7 (XXX) XXX-XX-XX');
                isValid = false;
            }
        }
    });
    
    return isValid;
}

// Показать ошибку для поля
function showFieldError(input, message) {
    input.classList.add('error');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    errorElement.style.color = '#e53e3e';
    errorElement.style.fontSize = '0.9rem';
    errorElement.style.marginTop = '5px';
    
    input.parentNode.appendChild(errorElement);
}

// Сохранение записи
function saveAppointment() {
    const form = document.getElementById('bookingForm');
    const formData = new FormData(form);
    
    // Создаем объект записи
    const appointment = {
        id: generateId(),
        service: formData.get('service'),
        date: formData.get('date'),
        time: formData.get('time'),
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        comments: formData.get('comments'),
        status: 'pending',
        createdDate: new Date().toISOString().split('T')[0]
    };
    
    // Получаем существующие записи
    let appointments = JSON.parse(localStorage.getItem('advocateAppointments')) || [];
    
    // Проверяем, нет ли уже записи на это время
    const isTimeTaken = appointments.some(app => 
        app.date === appointment.date && 
        app.time === appointment.time && 
        (app.status === 'pending' || app.status === 'confirmed')
    );
    
    if (isTimeTaken) {
        showNotification('Выбранное время уже занято. Пожалуйста, выберите другое время.', 'error');
        return;
    }
    
    // Добавляем новую запись
    appointments.push(appointment);
    
    // Сохраняем в localStorage
    localStorage.setItem('advocateAppointments', JSON.stringify(appointments));
    
    // Очищаем форму
    form.reset();
    
    // Показываем уведомление
    showNotification('Запись успешно создана! Мы свяжемся с вами для подтверждения.', 'success');
    
    // Перенаправляем на страницу с записями через 2 секунды
    setTimeout(() => {
        window.location.href = 'my-appointments.html';
    }, 2000);
}

// Генерация уникального ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}