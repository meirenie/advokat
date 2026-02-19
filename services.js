// services.js - JavaScript для страницы услуг

document.addEventListener('DOMContentLoaded', function() {
    // Навигация по услугам
    const serviceNavLinks = document.querySelectorAll('.service-nav-link');
    const serviceSections = document.querySelectorAll('.service-section');
    
    // Плавная прокрутка к секции услуги
    serviceNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                // Убираем активный класс у всех ссылок
                serviceNavLinks.forEach(l => l.classList.remove('active'));
                
                // Добавляем активный класс текущей ссылке
                this.classList.add('active');
                
                // Плавная прокрутка к секции
                window.scrollTo({
                    top: targetSection.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Изменение активной ссылки при прокрутке
    window.addEventListener('scroll', function() {
        let currentSection = '';
        
        serviceSections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.clientHeight;
            
            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                currentSection = '#' + section.getAttribute('id');
            }
        });
        
        serviceNavLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === currentSection) {
                link.classList.add('active');
            }
        });
    });
    
    // Инициализация активной секции при загрузке
    const hash = window.location.hash;
    if (hash) {
        const activeLink = document.querySelector(`.service-nav-link[href="${hash}"]`);
        if (activeLink) {
            serviceNavLinks.forEach(l => l.classList.remove('active'));
            activeLink.classList.add('active');
            
            // Прокрутка к секции
            setTimeout(() => {
                const targetSection = document.querySelector(hash);
                if (targetSection) {
                    window.scrollTo({
                        top: targetSection.offsetTop - 100,
                        behavior: 'smooth'
                    });
                }
            }, 100);
        }
    }
    
    // Анимация появления секций при прокрутке
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    serviceSections.forEach(section => {
        observer.observe(section);
    });
    
    // Обработка нажатия на кнопки "Записаться на консультацию"
    const bookButtons = document.querySelectorAll('.service-section .btn-primary');
    bookButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Если кнопка внутри секции с id, сохраняем тип услуги
            const section = this.closest('.service-section');
            if (section && section.id) {
                const serviceType = section.id;
                
                // Сохраняем выбранный тип услуги в sessionStorage
                sessionStorage.setItem('selectedService', serviceType);
                
                // Перенаправляем на страницу записи
                window.location.href = 'booking.html';
                
                // Отменяем стандартное поведение, если нужно
                if (this.getAttribute('href') === 'booking.html') {
                    e.preventDefault();
                }
            }
        });
    });
});