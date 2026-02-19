// appointments.js - JavaScript для страницы "Мои записи"

// Основные переменные
let currentAppointments = [];
let currentAppointmentId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация страницы
    initAppointmentsPage();
    
    // Загрузка записей
    loadAppointments();
    
    // Инициализация модальных окон
    initModals();
});

// Инициализация страницы
function initAppointmentsPage() {
    // Обработчик для кнопки обновления
    const refreshBtn = document.getElementById('refreshAppointments');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            // Добавляем анимацию вращения
            const icon = this.querySelector('i');
            icon.classList.add('fa-spin');
            
            // Обновляем записи
            loadAppointments();
            
            // Убираем анимацию через 1 секунду
            setTimeout(() => {
                icon.classList.remove('fa-spin');
            }, 1000);
        });
    }
    
    // Обработчики для фильтров
    const filters = ['statusFilter', 'serviceFilter', 'dateFilter'];
    filters.forEach(filterId => {
        const filter = document.getElementById(filterId);
        if (filter) {
            filter.addEventListener('change', function() {
                filterAppointments();
            });
        }
    });
    
    // Обработчик для кнопки сброса фильтров
    const clearFiltersBtn = document.getElementById('clearFilters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function() {
            resetFilters();
            filterAppointments();
        });
    }
}

// Загрузка записей из localStorage
function loadAppointments() {
    const appointmentsList = document.getElementById('appointmentsList');
    const noAppointments = document.getElementById('noAppointments');
    
    if (!appointmentsList || !noAppointments) return;
    
    // Показываем индикатор загрузки
    appointmentsList.innerHTML = `
        <div class="loading-appointments">
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
            </div>
            <p>Загрузка ваших записей...</p>
        </div>
    `;
    
    // Получаем записи из localStorage
    setTimeout(() => {
        currentAppointments = JSON.parse(localStorage.getItem('advocateAppointments')) || [];
        
        // Сохраняем оригинальный список
        window.originalAppointments = [...currentAppointments];
        
        // Применяем фильтры
        filterAppointments();
    }, 500); // Имитация загрузки данных
}

// Фильтрация записей
function filterAppointments() {
    // Получаем значения фильтров
    const statusFilter = document.getElementById('statusFilter') ? document.getElementById('statusFilter').value : 'all';
    const serviceFilter = document.getElementById('serviceFilter') ? document.getElementById('serviceFilter').value : 'all';
    const dateFilter = document.getElementById('dateFilter') ? document.getElementById('dateFilter').value : 'all';
    
    // Начинаем с оригинального списка
    let filteredAppointments = window.originalAppointments ? [...window.originalAppointments] : [...currentAppointments];
    
    // Фильтр по статусу
    if (statusFilter !== 'all') {
        filteredAppointments = filteredAppointments.filter(app => app.status === statusFilter);
    }
    
    // Фильтр по услуге
    if (serviceFilter !== 'all') {
        filteredAppointments = filteredAppointments.filter(app => app.service === serviceFilter);
    }
    
    // Фильтр по дате
    if (dateFilter !== 'all') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        filteredAppointments = filteredAppointments.filter(app => {
            const appointmentDate = new Date(app.date);
            
            switch(dateFilter) {
                case 'upcoming':
                    return appointmentDate >= today;
                case 'past':
                    return appointmentDate < today;
                case 'today':
                    const todayStr = today.toISOString().split('T')[0];
                    return app.date === todayStr;
                case 'week':
                    const weekLater = new Date(today);
                    weekLater.setDate(weekLater.getDate() + 7);
                    return appointmentDate >= today && appointmentDate <= weekLater;
                case 'month':
                    const monthLater = new Date(today);
                    monthLater.setMonth(monthLater.getMonth() + 1);
                    return appointmentDate >= today && appointmentDate <= monthLater;
                default:
                    return true;
            }
        });
    }
    
    // Сортируем по дате (новые/предстоящие сверху)
    filteredAppointments.sort((a, b) => {
        const dateA = new Date(a.date + ' ' + a.time);
        const dateB = new Date(b.date + ' ' + b.time);
        // Если дата в прошлом - сортируем по убыванию (новые сверху)
        // Если дата в будущем - сортируем по возрастанию (ближайшие сверху)
        const now = new Date();
        
        if (dateA < now && dateB < now) {
            return dateB - dateA; // Обе даты в прошлом - новые сверху
        } else if (dateA >= now && dateB >= now) {
            return dateA - dateB; // Обе даты в будущем - ближайшие сверху
        } else {
            return dateA >= now ? -1 : 1; // Будущие перед прошлыми
        }
    });
    
    // Отображаем записи
    renderAppointments(filteredAppointments);
    
    // Обновляем статистику
    updateStats(filteredAppointments);
}

// Отображение записей
function renderAppointments(appointments) {
    const appointmentsList = document.getElementById('appointmentsList');
    const noAppointments = document.getElementById('noAppointments');
    
    if (!appointmentsList || !noAppointments) return;
    
    if (appointments.length === 0) {
        appointmentsList.style.display = 'none';
        noAppointments.style.display = 'block';
        return;
    }
    
    appointmentsList.style.display = 'block';
    noAppointments.style.display = 'none';
    
    let appointmentsHTML = '';
    
    appointments.forEach((appointment, index) => {
        // Форматируем дату и время
        const formattedDate = formatDate(appointment.date);
        const formattedTime = appointment.time;
        
        // Получаем название услуги
        const serviceName = getServiceName(appointment.service);
        
        // Получаем текст статуса
        const statusText = getStatusText(appointment.status);
        const statusClass = getStatusClass(appointment.status);
        
        // Форматируем тип консультации
        const consultationType = getConsultationType(appointment.consultationType);
        
        // Определяем, можно ли отменить запись
        const canCancel = (appointment.status === 'pending' || appointment.status === 'confirmed') && 
                         isAppointmentUpcoming(appointment.date, appointment.time);
        
        // Определяем, можно ли перенести запись
        const canReschedule = appointment.status === 'confirmed' && 
                             isAppointmentUpcoming(appointment.date, appointment.time);
        
        // Примечания (если есть)
        const notes = appointment.comments ? 
            `<div class="appointment-notes">
                <i class="fas fa-sticky-note"></i>
                <span>${appointment.comments.substring(0, 60)}${appointment.comments.length > 60 ? '...' : ''}</span>
            </div>` : '';
        
        appointmentsHTML += `
            <div class="appointment-item" data-id="${appointment.id}" style="animation-delay: ${index * 0.05}s">
                <div class="appointment-header">
                    <div class="appointment-info">
                        <div class="appointment-service">${serviceName}</div>
                        <div class="appointment-date">
                            <i class="fas fa-calendar-alt"></i>
                            <span>${formattedDate} в ${formattedTime}</span>
                        </div>
                    </div>
                    <div class="appointment-status ${statusClass}">${statusText}</div>
                </div>
                <div class="appointment-body">
                    <div class="appointment-detail">
                        <div class="detail-label">ФИО</div>
                        <div class="detail-value">${appointment.name}</div>
                    </div>
                    <div class="appointment-detail">
                        <div class="detail-label">Телефон</div>
                        <div class="detail-value">${appointment.phone}</div>
                    </div>
                    <div class="appointment-detail">
                        <div class="detail-label">Email</div>
                        <div class="detail-value">${appointment.email}</div>
                    </div>
                    <div class="appointment-detail">
                        <div class="detail-label">Формат</div>
                        <div class="detail-value">${consultationType}</div>
                    </div>
                </div>
                <div class="appointment-footer">
                    ${notes}
                    <div class="appointment-actions">
                        <button class="btn btn-details" data-id="${appointment.id}">
                            <i class="fas fa-info-circle"></i>
                            <span>Подробнее</span>
                        </button>
                        ${canCancel ? `
                            <button class="btn btn-cancel" data-id="${appointment.id}">
                                <i class="fas fa-times"></i>
                                <span>Отменить</span>
                            </button>
                        ` : ''}
                        ${canReschedule ? `
                            <button class="btn btn-reschedule" data-id="${appointment.id}">
                                <i class="fas fa-calendar-alt"></i>
                                <span>Перенести</span>
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });
    
    appointmentsList.innerHTML = appointmentsHTML;
    
    // Добавляем обработчики событий для кнопок
    addAppointmentEventListeners();
}

// Добавление обработчиков событий для записей
function addAppointmentEventListeners() {
    // Кнопки "Подробнее"
    document.querySelectorAll('.btn-details').forEach(button => {
        button.addEventListener('click', function() {
            const appointmentId = this.getAttribute('data-id');
            showAppointmentDetails(appointmentId);
        });
    });
    
    // Кнопки "Отменить"
    document.querySelectorAll('.btn-cancel').forEach(button => {
        button.addEventListener('click', function() {
            const appointmentId = this.getAttribute('data-id');
            showCancelModal(appointmentId);
        });
    });
    
    // Кнопки "Перенести"
    document.querySelectorAll('.btn-reschedule').forEach(button => {
        button.addEventListener('click', function() {
            const appointmentId = this.getAttribute('data-id');
            rescheduleAppointment(appointmentId);
        });
    });
}

// Обновление статистики
function updateStats(appointments) {
    // Общее количество
    const totalCount = document.getElementById('totalCount');
    if (totalCount) totalCount.textContent = appointments.length;
    
    // Предстоящие
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const upcoming = appointments.filter(app => {
        const appointmentDate = new Date(app.date);
        return appointmentDate >= today && (app.status === 'pending' || app.status === 'confirmed');
    }).length;
    
    const upcomingCount = document.getElementById('upcomingCount');
    if (upcomingCount) upcomingCount.textContent = upcoming;
    
    // Завершенные
    const completed = appointments.filter(app => app.status === 'completed').length;
    const completedCount = document.getElementById('completedCount');
    if (completedCount) completedCount.textContent = completed;
    
    // Отмененные
    const cancelled = appointments.filter(app => app.status === 'cancelled').length;
    const cancelledCount = document.getElementById('cancelledCount');
    if (cancelledCount) cancelledCount.textContent = cancelled;
}

// Сброс фильтров
function resetFilters() {
    const filters = ['statusFilter', 'serviceFilter', 'dateFilter'];
    filters.forEach(filterId => {
        const filter = document.getElementById(filterId);
        if (filter) {
            filter.value = 'all';
        }
    });
}

// Инициализация модальных окон
function initModals() {
    // Модальное окно отмены
    const cancelModal = document.getElementById('cancelModal');
    const cancelModalClose = document.getElementById('cancelModalClose');
    const cancelOverlay = cancelModal.querySelector('.modal-overlay');
    
    if (cancelModal && cancelModalClose && cancelOverlay) {
        // Закрытие модального окна
        const closeCancelModal = () => {
            cancelModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        };
        
        cancelModalClose.addEventListener('click', closeCancelModal);
        cancelOverlay.addEventListener('click', closeCancelModal);
        
        // Подтверждение отмены
        const confirmCancelBtn = document.getElementById('confirmCancel');
        if (confirmCancelBtn) {
            confirmCancelBtn.addEventListener('click', function() {
                if (currentAppointmentId) {
                    cancelAppointment(currentAppointmentId);
                    closeCancelModal();
                }
            });
        }
    }
    
    // Модальное окно деталей
    const detailsModal = document.getElementById('detailsModal');
    const detailsModalClose = document.getElementById('detailsModalClose');
    const detailsOverlay = detailsModal.querySelector('.modal-overlay');
    
    if (detailsModal && detailsModalClose && detailsOverlay) {
        // Закрытие модального окна
        const closeDetailsModal = () => {
            detailsModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        };
        
        detailsModalClose.addEventListener('click', closeDetailsModal);
        detailsOverlay.addEventListener('click', closeDetailsModal);
        
        // Кнопка печати
        const printBtn = document.getElementById('printDetails');
        if (printBtn) {
            printBtn.addEventListener('click', function() {
                window.print();
            });
        }
    }
    
    // Закрытие модальных окон по ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        }
    });
}

// Показать модальное окно отмены
function showCancelModal(appointmentId) {
    const cancelModal = document.getElementById('cancelModal');
    const cancelPreview = document.getElementById('cancelPreview');
    
    if (!cancelModal || !cancelPreview) return;
    
    // Сохраняем ID записи
    currentAppointmentId = appointmentId;
    
    // Получаем информацию о записи
    const appointment = findAppointmentById(appointmentId);
    
    if (!appointment) return;
    
    // Формируем предпросмотр
    const serviceName = getServiceName(appointment.service);
    const formattedDate = formatDate(appointment.date);
    
    cancelPreview.innerHTML = `
        <div class="detail-item">
            <strong>Услуга:</strong>
            <span>${serviceName}</span>
        </div>
        <div class="detail-item">
            <strong>Дата и время:</strong>
            <span>${formattedDate} в ${appointment.time}</span>
        </div>
        <div class="detail-item">
            <strong>ФИО:</strong>
            <span>${appointment.name}</span>
        </div>
    `;
    
    // Сбрасываем текстовое поле причины
    const cancelReason = document.getElementById('cancelReason');
    if (cancelReason) cancelReason.value = '';
    
    // Показываем модальное окно
    cancelModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Показать детали записи
function showAppointmentDetails(appointmentId) {
    const detailsModal = document.getElementById('detailsModal');
    const detailsContent = document.getElementById('detailsContent');
    
    if (!detailsModal || !detailsContent) return;
    
    // Получаем информацию о записи
    const appointment = findAppointmentById(appointmentId);
    
    if (!appointment) return;
    
    // Формируем детали
    const serviceName = getServiceName(appointment.service);
    const formattedDate = formatDate(appointment.date);
    const statusText = getStatusText(appointment.status);
    const consultationType = getConsultationType(appointment.consultationType);
    const createdDate = formatDate(appointment.createdDate || appointment.date);
    
    detailsContent.innerHTML = `
        <div class="details-grid">
            <div class="detail-item">
                <strong>Услуга:</strong>
                <span>${serviceName}</span>
            </div>
            <div class="detail-item">
                <strong>Дата и время:</strong>
                <span>${formattedDate} в ${appointment.time}</span>
            </div>
            <div class="detail-item">
                <strong>Статус:</strong>
                <span>${statusText}</span>
            </div>
            <div class="detail-item">
                <strong>Формат консультации:</strong>
                <span>${consultationType}</span>
            </div>
            <div class="detail-item">
                <strong>ФИО:</strong>
                <span>${appointment.name}</span>
            </div>
            <div class="detail-item">
                <strong>Телефон:</strong>
                <span>${appointment.phone}</span>
            </div>
            <div class="detail-item">
                <strong>Email:</strong>
                <span>${appointment.email}</span>
            </div>
            <div class="detail-item">
                <strong>Дата создания записи:</strong>
                <span>${createdDate}</span>
            </div>
            ${appointment.cancelReason ? `
                <div class="detail-item">
                    <strong>Причина отмены:</strong>
                    <span>${appointment.cancelReason}</span>
                </div>
            ` : ''}
            ${appointment.comments ? `
                <div class="detail-item" style="grid-column: 1 / -1;">
                    <strong>Комментарий:</strong>
                    <span>${appointment.comments}</span>
                </div>
            ` : ''}
        </div>
    `;
    
    // Показываем модальное окно
    detailsModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Отмена записи
function cancelAppointment(appointmentId) {
    // Получаем причину отмены
    const cancelReasonInput = document.getElementById('cancelReason');
    const cancelReason = cancelReasonInput ? cancelReasonInput.value : '';
    
    // Находим запись в массиве
    const appointmentIndex = currentAppointments.findIndex(app => app.id === appointmentId);
    
    if (appointmentIndex === -1) return;
    
    // Обновляем статус
    currentAppointments[appointmentIndex].status = 'cancelled';
    
    // Добавляем причину отмены и дату
    if (cancelReason) {
        currentAppointments[appointmentIndex].cancelReason = cancelReason;
    }
    currentAppointments[appointmentIndex].cancelledAt = new Date().toISOString();
    
    // Сохраняем изменения в localStorage
    localStorage.setItem('advocateAppointments', JSON.stringify(currentAppointments));
    
    // Обновляем оригинальный список
    window.originalAppointments = [...currentAppointments];
    
    // Показываем уведомление
    showNotification('Запись успешно отменена', 'success');
    
    // Обновляем список записей
    filterAppointments();
    
    // Сбрасываем ID записи
    currentAppointmentId = null;
}

// Перенос записи
function rescheduleAppointment(appointmentId) {
    // Находим запись
    const appointment = findAppointmentById(appointmentId);
    
    if (!appointment) return;
    
    // Сохраняем информацию о записи для переноса
    sessionStorage.setItem('rescheduleAppointment', JSON.stringify({
        id: appointmentId,
        service: appointment.service,
        name: appointment.name,
        phone: appointment.phone,
        email: appointment.email
    }));
    
    // Перенаправляем на страницу записи
    window.location.href = 'booking.html';
}

// Поиск записи по ID
function findAppointmentById(appointmentId) {
    return currentAppointments.find(app => app.id === appointmentId);
}

// Вспомогательные функции
function formatDate(dateString) {
    if (!dateString) return 'Не указана';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Неверная дата';
        
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        
        return `${day}.${month}.${year}`;
    } catch (error) {
        return 'Ошибка даты';
    }
}

function getServiceName(serviceCode) {
    const services = {
        'consultation': 'Первичная консультация',
        'criminal': 'Консультация по уголовному делу',
        'civil': 'Консультация по гражданскому делу',
        'corporate': 'Консультация по корпоративному праву',
        'family': 'Консультация по семейному праву',
        'document': 'Анализ документов'
    };
    
    return services[serviceCode] || 'Неизвестная услуга';
}

function getStatusText(status) {
    const statuses = {
        'pending': 'Ожидание подтверждения',
        'confirmed': 'Подтверждена',
        'completed': 'Завершена',
        'cancelled': 'Отменена'
    };
    
    return statuses[status] || 'Неизвестный статус';
}

function getStatusClass(status) {
    return `status-${status}`;
}

function getConsultationType(type) {
    const types = {
        'office': 'Очно в офисе',
        'online': 'Онлайн (Zoom/Skype)',
        'phone': 'Телефонная консультация'
    };
    
    return types[type] || 'Не указан';
}

function isAppointmentUpcoming(dateString, timeString) {
    try {
        const appointmentDateTime = new Date(`${dateString}T${timeString}`);
        const now = new Date();
        
        // Добавляем 24 часа для проверки возможности отмены
        const cancelDeadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        
        return appointmentDateTime > cancelDeadline;
    } catch (error) {
        return false;
    }
}

function showNotification(message, type = 'success') {
    // Создаем уведомление
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Добавляем стили для уведомления
    if (!document.querySelector('.notification-styles')) {
        const style = document.createElement('style');
        style.className = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background-color: white;
                border-radius: 8px;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
                padding: 15px 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 300px;
                max-width: 500px;
                z-index: 10000;
                transform: translateX(150%);
                transition: transform 0.3s ease;
                border-left: 4px solid;
            }
            
            .notification.show {
                transform: translateX(0);
            }
            
            .notification-success {
                border-left-color: #38a169;
            }
            
            .notification-error {
                border-left-color: #e53e3e;
            }
            
            .notification-info {
                border-left-color: #3182ce;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                flex: 1;
            }
            
            .notification-content i {
                margin-right: 10px;
                font-size: 1.2rem;
            }
            
            .notification-success .notification-content i {
                color: #38a169;
            }
            
            .notification-error .notification-content i {
                color: #e53e3e;
            }
            
            .notification-info .notification-content i {
                color: #3182ce;
            }
            
            .notification-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #718096;
                margin-left: 15px;
                line-height: 1;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: color 0.2s ease;
            }
            
            .notification-close:hover {
                color: #2d3748;
            }
        `;
        document.head.appendChild(style);
    }
    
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
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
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