// data.js - тестовые данные для демонстрации работы сайта

// Функция для инициализации тестовых данных
function initTestData() {
    // Проверяем, есть ли уже данные
    const hasAppointments = localStorage.getItem('advocateAppointments');
    const hasMessages = localStorage.getItem('advocateMessages');
    
    // Если данных нет, создаем тестовые
    if (!hasAppointments) {
        createTestAppointments();
    }
    
    if (!hasMessages) {
        createTestMessages();
    }
}

// Создание тестовых записей на консультации
function createTestAppointments() {
    const testAppointments = [
        {
            id: 'appt_1',
            service: 'consultation',
            date: getFutureDate(5),
            time: '10:00',
            name: 'Иванов Иван Иванович',
            phone: '+7 (999) 123-45-67',
            email: 'ivanov@example.com',
            consultationType: 'office',
            comments: 'Нужна консультация по вопросу наследства',
            status: 'confirmed',
            createdDate: getPastDate(10),
            privacyAccepted: true,
            newsletterSubscribed: true
        },
        {
            id: 'appt_2',
            service: 'criminal',
            date: getFutureDate(3),
            time: '14:30',
            name: 'Петрова Мария Сергеевна',
            phone: '+7 (916) 234-56-78',
            email: 'petrova@example.com',
            consultationType: 'online',
            comments: 'Консультация по уголовному делу о мошенничестве',
            status: 'pending',
            createdDate: getPastDate(5),
            privacyAccepted: true,
            newsletterSubscribed: false
        },
        {
            id: 'appt_3',
            service: 'civil',
            date: getPastDate(2),
            time: '11:00',
            name: 'Сидоров Алексей Викторович',
            phone: '+7 (903) 345-67-89',
            email: 'sidorov@example.com',
            consultationType: 'office',
            comments: 'Жилищный спор с соседями',
            status: 'completed',
            createdDate: getPastDate(15),
            privacyAccepted: true,
            newsletterSubscribed: true
        },
        {
            id: 'appt_4',
            service: 'corporate',
            date: getPastDate(20),
            time: '16:00',
            name: 'ООО "ТехноПрофи"',
            phone: '+7 (495) 456-78-90',
            email: 'info@technoprofi.ru',
            consultationType: 'online',
            comments: 'Налоговый спор с ИФНС',
            status: 'completed',
            createdDate: getPastDate(30),
            privacyAccepted: true,
            newsletterSubscribed: true
        },
        {
            id: 'appt_5',
            service: 'family',
            date: getPastDate(40),
            time: '13:00',
            name: 'Козлова Елена Дмитриевна',
            phone: '+7 (926) 567-89-01',
            email: 'kozlova@example.com',
            consultationType: 'phone',
            comments: 'Развод и раздел имущества',
            status: 'cancelled',
            createdDate: getPastDate(45),
            privacyAccepted: true,
            newsletterSubscribed: false,
            cancelReason: 'Проблема решилась самостоятельно'
        }
    ];
    
    localStorage.setItem('advocateAppointments', JSON.stringify(testAppointments));
    console.log('Тестовые записи созданы');
}

// Создание тестовых сообщений
function createTestMessages() {
    const testMessages = [
        {
            id: 'msg_1',
            name: 'Алексеев Дмитрий',
            phone: '+7 (915) 123-45-67',
            email: 'alexeev@example.com',
            subject: 'consultation',
            message: 'Здравствуйте! Нужна консультация по вопросу долевого строительства. Купил квартиру в новостройке, но сроки сдачи постоянно переносят. Какие у меня есть права и как действовать?',
            date: getPastDate(3),
            status: 'read'
        },
        {
            id: 'msg_2',
            name: 'Семенова Ольга',
            phone: '+7 (916) 234-56-78',
            email: 'semenova@example.com',
            subject: 'document',
            message: 'Добрый день! Могу ли я отправить вам договор аренды для проверки? Нужно понять, какие есть риски и что нужно исправить. Спасибо!',
            date: getPastDate(1),
            status: 'replied'
        },
        {
            id: 'msg_3',
            name: 'Волков Андрей',
            phone: '+7 (903) 345-67-89',
            email: 'volkov@example.com',
            subject: 'representation',
            message: 'Здравствуйте! Меня обвиняют в нарушении ПДД, хотя я не виновен. Нужен адвокат для представления интересов в суде. Какие у вас условия и стоимость услуг?',
            date: getPastDate(7),
            status: 'new'
        }
    ];
    
    localStorage.setItem('advocateMessages', JSON.stringify(testMessages));
    console.log('Тестовые сообщения созданы');
}

// Вспомогательные функции для дат
function getFutureDate(daysFromNow) {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
}

function getPastDate(daysAgo) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
}

// Инициализация тестовых данных при загрузке
document.addEventListener('DOMContentLoaded', function() {
    // Только для демонстрации - в реальном проекте удалить
    initTestData();
});