(function() {
    'use strict';

    const app = {
        config: {
            animationDuration: 600,
            scrollOffset: 80,
            debounceDelay: 200,
            throttleDelay: 100
        },

        utils: {
            debounce(func, wait) {
                let timeout;
                return function executedFunction(...args) {
                    clearTimeout(timeout);
                    timeout = setTimeout(() => func.apply(this, args), wait);
                };
            },

            throttle(func, limit) {
                let inThrottle;
                return function executedFunction(...args) {
                    if (!inThrottle) {
                        func.apply(this, args);
                        inThrottle = true;
                        setTimeout(() => inThrottle = false, limit);
                    }
                };
            },

            sanitizeInput(input) {
                const div = document.createElement('div');
                div.textContent = input;
                return div.innerHTML;
            }
        },

        validation: {
            patterns: {
                email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                phone: /^[\d\s+\-()\/]{10,20}$/,
                name: /^[a-zA-ZÀ-ÿ\s-']{2,50}$/,
                message: /^.{10,500}$/s
            },

            messages: {
                name: 'Naam moet 2-50 tekens bevatten en mag alleen letters, spaties, koppeltekens en apostrofs bevatten.',
                email: 'Voer een geldig e-mailadres in (bijvoorbeeld: naam@domein.nl).',
                phone: 'Telefoonnummer moet 10-20 tekens bevatten en mag alleen cijfers, spaties en +()-/ bevatten.',
                message: 'Bericht moet minimaal 10 tekens bevatten.',
                privacy: 'U moet akkoord gaan met het privacybeleid.',
                required: 'Dit veld is verplicht.',
                general: 'Controleer de gemarkeerde velden en probeer opnieuw.'
            },

            validateField(field) {
                const value = field.value.trim();
                const type = field.type;
                const id = field.id;
                const name = field.name;

                if (field.hasAttribute('required') && !value) {
                    return { valid: false, message: this.messages.required };
                }

                if (type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
                    return { valid: false, message: this.messages.privacy };
                }

                if (type === 'email' && value) {
                    if (!this.patterns.email.test(value)) {
                        return { valid: false, message: this.messages.email };
                    }
                }

                if (type === 'tel' && value) {
                    if (!this.patterns.phone.test(value)) {
                        return { valid: false, message: this.messages.phone };
                    }
                }

                if ((type === 'text' || !type) && (id.includes('name') || name.includes('name')) && value) {
                    if (!this.patterns.name.test(value)) {
                        return { valid: false, message: this.messages.name };
                    }
                }

                if (field.tagName === 'TEXTAREA' && value) {
                    if (!this.patterns.message.test(value)) {
                        return { valid: false, message: this.messages.message };
                    }
                }

                return { valid: true, message: '' };
            },

            showError(field, message) {
                field.classList.add('has-error', 'is-invalid');
                field.setAttribute('aria-invalid', 'true');

                let errorElement = field.parentElement.querySelector('.c-form__error, .invalid-feedback');
                if (!errorElement) {
                    errorElement = document.createElement('div');
                    errorElement.className = 'c-form__error invalid-feedback';
                    field.parentElement.appendChild(errorElement);
                }
                errorElement.textContent = message;
                errorElement.style.display = 'block';
            },

            clearError(field) {
                field.classList.remove('has-error', 'is-invalid');
                field.removeAttribute('aria-invalid');

                const errorElement = field.parentElement.querySelector('.c-form__error, .invalid-feedback');
                if (errorElement) {
                    errorElement.textContent = '';
                    errorElement.style.display = 'none';
                }
            }
        },

        animations: {
            init() {
                this.initScrollAnimations();
                this.initImageAnimations();
                this.initButtonAnimations();
                this.initCardAnimations();
                this.initCountUpAnimations();
            },

            initScrollAnimations() {
                const observerOptions = {
                    threshold: 0.15,
                    rootMargin: '0px 0px -50px 0px'
                };

                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0)';
                        }
                    });
                }, observerOptions);

                const animatedElements = document.querySelectorAll('.c-card, .c-service-box, .c-feature, .c-legal-content section, .content-block');
                animatedElements.forEach(el => {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(30px)';
                    el.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
                    observer.observe(el);
                });
            },

            initImageAnimations() {
                const images = document.querySelectorAll('img:not(.c-logo__img)');
                const imageObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const img = entry.target;
                            img.style.opacity = '1';
                            img.style.transform = 'scale(1)';
                            imageObserver.unobserve(img);
                        }
                    });
                }, { threshold: 0.1 });

                images.forEach(img => {
                    img.style.opacity = '0';
                    img.style.transform = 'scale(0.95)';
                    img.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
                    imageObserver.observe(img);
                });
            },

            initButtonAnimations() {
                const buttons = document.querySelectorAll('.c-button, button[type="submit"]');
                buttons.forEach(button => {
                    button.addEventListener('mouseenter', function() {
                        this.style.transform = 'translateY(-2px) scale(1.02)';
                    });
                    button.addEventListener('mouseleave', function() {
                        this.style.transform = 'translateY(0) scale(1)';
                    });

                    button.addEventListener('click', function(e) {
                        const ripple = document.createElement('span');
                        const rect = this.getBoundingClientRect();
                        const size = Math.max(rect.width, rect.height);
                        const x = e.clientX - rect.left - size / 2;
                        const y = e.clientY - rect.top - size / 2;

                        ripple.style.width = ripple.style.height = size + 'px';
                        ripple.style.left = x + 'px';
                        ripple.style.top = y + 'px';
                        ripple.style.position = 'absolute';
                        ripple.style.borderRadius = '50%';
                        ripple.style.background = 'rgba(255, 255, 255, 0.5)';
                        ripple.style.transform = 'scale(0)';
                        ripple.style.animation = 'ripple 0.6s ease-out';
                        ripple.style.pointerEvents = 'none';

                        this.style.position = 'relative';
                        this.style.overflow = 'hidden';
                        this.appendChild(ripple);

                        setTimeout(() => ripple.remove(), 600);
                    });
                });

                const style = document.createElement('style');
                style.textContent = `
                    @keyframes ripple {
                        to { transform: scale(4); opacity: 0; }
                    }
                `;
                document.head.appendChild(style);
            },

            initCardAnimations() {
                const cards = document.querySelectorAll('.c-card, .card, .c-service-box');
                cards.forEach(card => {
                    card.addEventListener('mouseenter', function() {
                        this.style.transform = 'translateY(-8px) scale(1.02)';
                        this.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.2)';
                    });
                    card.addEventListener('mouseleave', function() {
                        this.style.transform = 'translateY(0) scale(1)';
                        this.style.boxShadow = '';
                    });
                });
            },

            initCountUpAnimations() {
                const counters = document.querySelectorAll('.c-stats__number');
                const counterObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const target = entry.target;
                            const endValue = parseInt(target.textContent.replace(/\D/g, ''));
                            const duration = 2000;
                            const increment = endValue / (duration / 16);
                            let current = 0;

                            const updateCounter = () => {
                                current += increment;
                                if (current < endValue) {
                                    target.textContent = Math.floor(current).toLocaleString('nl-NL');
                                    requestAnimationFrame(updateCounter);
                                } else {
                                    target.textContent = endValue.toLocaleString('nl-NL');
                                }
                            };

                            updateCounter();
                            counterObserver.unobserve(target);
                        }
                    });
                }, { threshold: 0.5 });

                counters.forEach(counter => counterObserver.observe(counter));
            }
        },

        navigation: {
            init() {
                this.initBurgerMenu();
                this.initSmoothScroll();
                this.initScrollSpy();
                this.initHeaderShadow();
            },

            initBurgerMenu() {
                const toggle = document.querySelector('.c-nav__toggle, .navbar-toggler');
                const nav = document.querySelector('.navbar-collapse');
                const body = document.body;

                if (!toggle || !nav) return;

                const closeMenu = () => {
                    nav.classList.remove('show');
                    toggle.setAttribute('aria-expanded', 'false');
                    body.classList.remove('nav-open');
                };

                const openMenu = () => {
                    nav.classList.add('show');
                    toggle.setAttribute('aria-expanded', 'true');
                    body.classList.add('nav-open');
                };

                toggle.addEventListener('click', (e) => {
                    e.preventDefault();
                    nav.classList.contains('show') ? closeMenu() : openMenu();
                });

                document.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape' && nav.classList.contains('show')) {
                        closeMenu();
                    }
                });

                document.addEventListener('click', (e) => {
                    if (nav.classList.contains('show') && !nav.contains(e.target) && !toggle.contains(e.target)) {
                        closeMenu();
                    }
                });

                const navLinks = document.querySelectorAll('.c-nav__link, .nav-link');
                navLinks.forEach(link => {
                    link.addEventListener('click', () => {
                        if (nav.classList.contains('show')) {
                            closeMenu();
                        }
                    });
                });

                const handleResize = app.utils.debounce(() => {
                    if (window.innerWidth >= 1024 && nav.classList.contains('show')) {
                        closeMenu();
                    }
                }, app.config.debounceDelay);

                window.addEventListener('resize', handleResize);

                const mobileStyle = document.createElement('style');
                mobileStyle.textContent = `
                    @media (max-width: 1023px) {
                        .navbar-collapse {
                            height: calc(100vh - var(--header-h));
                        }
                    }
                `;
                document.head.appendChild(mobileStyle);
            },

            initSmoothScroll() {
                const links = document.querySelectorAll('a[href^="#"]');
                links.forEach(link => {
                    link.addEventListener('click', function(e) {
                        const href = this.getAttribute('href');
                        if (!href || href === '#' || href === '#!') return;

                        const targetId = href.substring(1);
                        const target = document.getElementById(targetId);

                        if (target) {
                            e.preventDefault();
                            const headerHeight = document.querySelector('.l-header')?.offsetHeight || 80;
                            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                            window.scrollTo({
                                top: targetPosition,
                                behavior: 'smooth'
                            });
                        }
                    });
                });
            },

            initScrollSpy() {
                const sections = document.querySelectorAll('[id]');
                const navLinks = document.querySelectorAll('.c-nav__link, .nav-link');

                const observerOptions = {
                    threshold: 0.3,
                    rootMargin: '-80px 0px -80px 0px'
                };

                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const id = entry.target.id;
                            navLinks.forEach(link => {
                                link.classList.remove('active', 'is-active');
                                link.removeAttribute('aria-current');

                                if (link.getAttribute('href') === `#${id}` || link.getAttribute('href') === `/#${id}`) {
                                    link.classList.add('active', 'is-active');
                                    link.setAttribute('aria-current', 'page');
                                }
                            });
                        }
                    });
                }, observerOptions);

                sections.forEach(section => observer.observe(section));
            },

            initHeaderShadow() {
                const header = document.querySelector('.l-header');
                if (!header) return;

                const handleScroll = app.utils.throttle(() => {
                    if (window.scrollY > 10) {
                        header.classList.add('has-shadow');
                    } else {
                        header.classList.remove('has-shadow');
                    }
                }, app.config.throttleDelay);

                window.addEventListener('scroll', handleScroll);
            }
        },

        forms: {
            init() {
                this.initFormValidation();
                this.initFormSubmission();
            },

            initFormValidation() {
                const forms = document.querySelectorAll('.c-form, form');
                forms.forEach(form => {
                    const fields = form.querySelectorAll('input, textarea, select');
                    fields.forEach(field => {
                        field.addEventListener('blur', () => {
                            const result = app.validation.validateField(field);
                            if (!result.valid) {
                                app.validation.showError(field, result.message);
                            } else {
                                app.validation.clearError(field);
                            }
                        });

                        field.addEventListener('input', () => {
                            if (field.classList.contains('has-error')) {
                                const result = app.validation.validateField(field);
                                if (result.valid) {
                                    app.validation.clearError(field);
                                }
                            }
                        });
                    });
                });
            },

            initFormSubmission() {
                const forms = document.querySelectorAll('.c-form, form');
                forms.forEach(form => {
                    form.addEventListener('submit', async function(e) {
                        e.preventDefault();

                        const fields = this.querySelectorAll('input, textarea, select');
                        let isValid = true;
                        let errors = [];

                        fields.forEach(field => {
                            const result = app.validation.validateField(field);
                            if (!result.valid) {
                                isValid = false;
                                app.validation.showError(field, result.message);
                                errors.push({ field: field.name || field.id, message: result.message });
                            } else {
                                app.validation.clearError(field);
                            }
                        });

                        if (!isValid) {
                            app.ui.notify(app.validation.messages.general, 'danger');
                            return;
                        }

                        const submitBtn = this.querySelector('button[type="submit"]');
                        const originalBtnText = submitBtn.innerHTML;

                        submitBtn.disabled = true;
                        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Verzenden...';

                        setTimeout(() => {
                            app.ui.notify('Bericht succesvol verzonden!', 'success');
                            submitBtn.disabled = false;
                            submitBtn.innerHTML = originalBtnText;
                            this.reset();

                            setTimeout(() => {
                                window.location.href = 'thank_you.html';
                            }, 1500);
                        }, 1000);
                    });
                });
            }
        },

        ui: {
            init() {
                this.initImages();
                this.initScrollToTop();
                this.initModalBackdrop();
            },

            notify(message, type = 'info') {
                let container = document.getElementById('toast-container');
                if (!container) {
                    container = document.createElement('div');
                    container.id = 'toast-container';
                    container.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; max-width: 350px;';
                    document.body.appendChild(container);
                }

                const toast = document.createElement('div');
                toast.className = `alert alert-${type} alert-dismissible fade show`;
                toast.setAttribute('role', 'alert');
                toast.style.cssText = 'margin-bottom: 10px; animation: slideInRight 0.3s ease-out;';
                toast.innerHTML = `
                    ${app.utils.sanitizeInput(message)}
                    <button type="button" class="btn-close" aria-label="Close"></button>
                `;

                container.appendChild(toast);

                const closeBtn = toast.querySelector('.btn-close');
                closeBtn.addEventListener('click', () => {
                    toast.style.animation = 'slideOutRight 0.3s ease-out';
                    setTimeout(() => toast.remove(), 300);
                });

                setTimeout(() => {
                    toast.style.animation = 'slideOutRight 0.3s ease-out';
                    setTimeout(() => toast.remove(), 300);
                }, 5000);

                const style = document.createElement('style');
                style.textContent = `
                    @keyframes slideInRight {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                    @keyframes slideOutRight {
                        from { transform: translateX(0); opacity: 1; }
                        to { transform: translateX(100%); opacity: 0; }
                    }
                `;
                if (!document.getElementById('toast-animations')) {
                    style.id = 'toast-animations';
                    document.head.appendChild(style);
                }
            },

            initImages() {
                const images = document.querySelectorAll('img');
                const placeholderSVG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23e9ecef" width="400" height="300"/%3E%3Ctext fill="%236c757d" font-family="Arial,sans-serif" font-size="16" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EAfbeelding niet beschikbaar%3C/text%3E%3C/svg%3E';

                images.forEach(img => {
                    if (!img.hasAttribute('loading') && !img.classList.contains('c-logo__img')) {
                        img.setAttribute('loading', 'lazy');
                    }

                    img.addEventListener('error', function() {
                        if (this.src !== placeholderSVG) {
                            this.src = placeholderSVG;
                            this.style.objectFit = 'contain';
                        }
                    });
                });
            },

            initScrollToTop() {
                const scrollBtn = document.createElement('button');
                scrollBtn.innerHTML = '↑';
                scrollBtn.className = 'scroll-to-top';
                scrollBtn.setAttribute('aria-label', 'Scroll naar boven');
                scrollBtn.style.cssText = `
                    position: fixed;
                    bottom: 30px;
                    right: 30px;
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
                    color: white;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    z-index: 1000;
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.3s ease-in-out;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                `;

                document.body.appendChild(scrollBtn);

                const toggleBtn = app.utils.throttle(() => {
                    if (window.scrollY > 300) {
                        scrollBtn.style.opacity = '1';
                        scrollBtn.style.visibility = 'visible';
                    } else {
                        scrollBtn.style.opacity = '0';
                        scrollBtn.style.visibility = 'hidden';
                    }
                }, app.config.throttleDelay);

                window.addEventListener('scroll', toggleBtn);

                scrollBtn.addEventListener('click', () => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });

                scrollBtn.addEventListener('mouseenter', function() {
                    this.style.transform = 'scale(1.1) translateY(-3px)';
                });

                scrollBtn.addEventListener('mouseleave', function() {
                    this.style.transform = 'scale(1) translateY(0)';
                });
            },

            initModalBackdrop() {
                const privacyLinks = document.querySelectorAll('a[href*="privacy"]');
                privacyLinks.forEach(link => {
                    if (link.getAttribute('href').includes('.html')) {
                        link.addEventListener('click', function(e) {
                            const backdrop = document.createElement('div');
                            backdrop.style.cssText = `
                                position: fixed;
                                top: 0;
                                left: 0;
                                width: 100%;
                                height: 100%;
                                background: rgba(0, 0, 0, 0.5);
                                z-index: 1800;
                                opacity: 0;
                                transition: opacity 0.3s ease-in-out;
                            `;
                            document.body.appendChild(backdrop);

                            setTimeout(() => backdrop.style.opacity = '1', 10);
                            setTimeout(() => backdrop.remove(), 300);
                        });
                    }
                });
            }
        },

        init() {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.navigation.init();
                    this.forms.init();
                    this.animations.init();
                    this.ui.init();
                });
            } else {
                this.navigation.init();
                this.forms.init();
                this.animations.init();
                this.ui.init();
            }
        }
    };

    app.init();
})();