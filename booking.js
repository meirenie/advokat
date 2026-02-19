// booking.js - дополнительный код для страницы записи

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация календаря, если он есть
    initDatePicker();
    
    // Расчет стоимости в зависимости от выбранной услуги
    const serviceSelect = document.getElementById('service');
    const priceElement = document.getElementById('priceValue');
    
    if (serviceSelect && priceElement) {
        serviceSelect.addEventListener('change', updatePrice);
        updatePrice(); // Инициализация начальной цены
    }
    
    // Предварительная проверка доступности времени
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.addEventListener('change', checkAvailableTime);
    }
});

// Инициализация календаря
function initDatePicker() {
    // Можно подключить библиотеку для календаря, например flatpickr
    // Для простоты используем нативный input type="date"
}

// Обновление цены в зависимости от выбранной услуги
function updatePrice() {
    const serviceSelect = document.getElementById('service');
    const priceElement = document.getElementById('priceValue');
    
    if (!serviceSelect || !priceElement) return;
    
    const service = serviceSelect.value;
    let price = 0;
    
    switch(service) {
        case 'consultation':
            price = 3000;
            break;
        case 'criminal':
            price = 15000;
            break;
        case 'civil':
            price = 10000;
            break;
        case 'corporate':
            price = 20000;
            break;
        case 'document':
            price = 5000;
            break;
        default:
            price = 0;
    }
    
    priceElement.textContent = price.toLocaleString('ru-RU') + ' ₽';
}

// Проверка доступности времени
function checkAvailableTime() {
    const dateInput = document.getElementById('date');
    const timeSelect = document.getElementById('time');
    
    if (!dateInput || !timeSelect) return;
    
    const selectedDate = dateInput.value;
    if (!selectedDate) return;
    
    // Получаем все записи на выбранную дату
    const appointments = JSON.parse(localStorage.getItem('advocateAppointments')) || [];
    const appointmentsForDate = appointments.filter(app => 
        app.date === selectedDate && 
        (app.status === 'pending' || app.status === 'confirmed')
    );
    
    // Получаем занятые времена
    const busyTimes = appointmentsForDate.map(app => app.time);
    
    // Отмечаем занятые времена в выпадающем списке
    Array.from(timeSelect.options).forEach(option => {
        if (option.value && busyTimes.includes(option.value)) {
            option.disabled = true;
            option.textContent = option.value + ' (занято)';
        } else if (option.value) {
            option.disabled = false;
            option.textContent = option.value;
        }
    });
}