// success.js - JavaScript для страницы успехов

document.addEventListener('DOMContentLoaded', function() {
    // Анимация счетчиков статистики
    animateCounters();
    
    // Фильтрация кейсов
    initCaseFilter();
    
    // Инициализация слайдера отзывов
    initTestimonialsSlider();
    
    // Анимация появления элементов при прокрутке
    initScrollAnimations();
});

// Анимация счетчиков
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const speed = 200; // Скорость анимации
    
    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-count');
            const count = +counter.innerText;
            const increment = target / speed;
            
            if (count < target) {
                counter.innerText = Math.ceil(count + increment);
                setTimeout(updateCount, 10);
            } else {
                counter.innerText = target;
                counter.classList.add('animated');
            }
        };
        
        // Запускаем анимацию при появлении элемента в viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateCount();
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(counter);
    });
}

// Фильтрация кейсов
function initCaseFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const caseCards = document.querySelectorAll('.case-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Убираем активный класс у всех кнопок
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Добавляем активный класс текущей кнопке
            this.classList.add('active');
            
            // Получаем фильтр
            const filter = this.getAttribute('data-filter');
            
            // Фильтруем кейсы
            caseCards.forEach(card => {
                if (filter === 'all') {
                    card.classList.remove('hidden');
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 10);
                } else {
                    const category = card.getAttribute('data-category');
                    if (category === filter) {
                        card.classList.remove('hidden');
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 10);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            card.classList.add('hidden');
                        }, 300);
                    }
                }
            });
        });
    });
}

// Слайдер отзывов
function initTestimonialsSlider() {
    const testimonialsContainer = document.querySelector('.testimonials-slider');
    if (!testimonialsContainer) return;
    
    const testimonials = document.querySelectorAll('.testimonial-card');
    let currentIndex = 0;
    
    // Создаем навигацию для слайдера
    const sliderNav = document.createElement('div');
    sliderNav.className = 'slider-nav';
    sliderNav.innerHTML = `
        <button class="slider-prev"><i class="fas fa-chevron-left"></i></button>
        <div class="slider-dots"></div>
        <button class="slider-next"><i class="fas fa-chevron-right"></i></button>
    `;
    
    testimonialsContainer.parentNode.insertBefore(sliderNav, testimonialsContainer.nextSibling);
    
    // Создаем точки навигации
    const dotsContainer = sliderNav.querySelector('.slider-dots');
    testimonials.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = `slider-dot ${index === 0 ? 'active' : ''}`;
        dot.setAttribute('data-index', index);
        dotsContainer.appendChild(dot);
    });
    
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = sliderNav.querySelector('.slider-prev');
    const nextBtn = sliderNav.querySelector('.slider-next');
    
    // Функция для показа конкретного слайда
    function showSlide(index) {
        // Скрываем все слайды
        testimonials.forEach(testimonial => {
            testimonial.style.display = 'none';
            testimonial.classList.remove('active');
        });
        
        // Показываем текущий слайд
        testimonials[index].style.display = 'block';
        setTimeout(() => {
            testimonials[index].classList.add('active');
        }, 10);
        
        // Обновляем активную точку
        dots.forEach(dot => dot.classList.remove('active'));
        dots[index].classList.add('active');
        
        currentIndex = index;
    }
    
    // Инициализация первого слайда
    showSlide(0);
    
    // Обработчики событий для кнопок навигации
    prevBtn.addEventListener('click', () => {
        let newIndex = currentIndex - 1;
        if (newIndex < 0) newIndex = testimonials.length - 1;
        showSlide(newIndex);
    });
    
    nextBtn.addEventListener('click', () => {
        let newIndex = currentIndex + 1;
        if (newIndex >= testimonials.length) newIndex = 0;
        showSlide(newIndex);
    });
    
    // Обработчики событий для точек
    dots.forEach(dot => {
        dot.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            showSlide(index);
        });
    });
    
    // Автопереключение слайдов
    let slideInterval = setInterval(() => {
        let newIndex = currentIndex + 1;
        if (newIndex >= testimonials.length) newIndex = 0;
        showSlide(newIndex);
    }, 5000);
    
    // Останавливаем автопереключение при наведении
    testimonialsContainer.addEventListener('mouseenter', () => {
        clearInterval(slideInterval);
    });
    
    testimonialsContainer.addEventListener('mouseleave', () => {
        slideInterval = setInterval(() => {
            let newIndex = currentIndex + 1;
            if (newIndex >= testimonials.length) newIndex = 0;
            showSlide(newIndex);
        }, 5000);
    });
}

// Анимация появления элементов при прокрутке
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.case-card, .testimonial-card, .award-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

// Добавляем стили для слайдера
const sliderStyles = document.createElement('style');
sliderStyles.textContent = `
    .slider-nav {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 20px;
        margin-top: 30px;
        margin-bottom: 50px;
    }
    
    .slider-prev,
    .slider-next {
        background-color: var(--primary-color);
        color: white;
        border: none;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: var(--transition);
    }
    
    .slider-prev:hover,
    .slider-next:hover {
        background-color: var(--accent-color);
        transform: scale(1.1);
    }
    
    .slider-dots {
        display: flex;
        gap: 10px;
    }
    
    .slider-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background-color: #e2e8f0;
        border: none;
        cursor: pointer;
        transition: var(--transition);
        padding: 0;
    }
    
    .slider-dot.active {
        background-color: var(--secondary-color);
        transform: scale(1.2);
    }
    
    .testimonial-card {
        display: none;
        opacity: 0;
        transition: opacity 0.5s ease;
    }
    
    .testimonial-card.active {
        opacity: 1;
    }
    
    @media (min-width: 992px) {
        .testimonials-slider {
            display: flex;
            overflow: hidden;
        }
        
        .testimonial-card {
            flex: 0 0 100%;
            display: block;
        }
    }
`;

document.head.appendChild(sliderStyles);
document.head.appendChild(sliderStyles);