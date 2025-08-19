/**
 * TripSplit - UI Enhancements and Interactive Features
 * Advanced JavaScript for enhanced user experience with Arabic cultural elements
 */

class UIEnhancements {
    constructor() {
        this.init();
        this.bindEvents();
        this.initializeAnimations();
        this.setupCulturalFeatures();
    }

    init() {
        // Initialize UI components
        this.initializeTooltips();
        this.initializeDropdowns();
        this.initializeModals();
        this.initializeTabs();
        this.initializeAccordions();
        this.initializeProgressBars();
        this.initializePagination();
        this.initializeNotifications();
        
        // Add loading states
        this.addLoadingStates();
        
        // Initialize theme switcher
        this.initializeThemeSwitcher();
        
        // Initialize RTL support
        this.initializeRTLSupport();
    }

    bindEvents() {
        // Enhanced button interactions
        this.bindButtonEvents();
        
        // Form enhancements
        this.bindFormEvents();
        
        // Navigation enhancements
        this.bindNavigationEvents();
        
        // Search enhancements
        this.bindSearchEvents();
        
        // Keyboard navigation
        this.bindKeyboardEvents();
        
        // Touch gestures for mobile
        this.bindTouchEvents();
    }

    initializeAnimations() {
        // Intersection Observer for scroll animations
        this.setupScrollAnimations();
        
        // Page transition animations
        this.setupPageTransitions();
        
        // Loading animations
        this.setupLoadingAnimations();
        
        // Micro-interactions
        this.setupMicroInteractions();
    }

    setupCulturalFeatures() {
        // Prayer time notifications
        this.initializePrayerTimeFeatures();
        
        // Arabic number formatting
        this.initializeArabicNumbers();
        
        // Cultural color themes
        this.initializeCulturalThemes();
        
        // Family role indicators
        this.initializeFamilyRoles();
    }

    // ===== TOOLTIP SYSTEM =====
    initializeTooltips() {
        const tooltips = document.querySelectorAll('[data-tooltip]');
        
        tooltips.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target);
            });
            
            element.addEventListener('mouseleave', (e) => {
                this.hideTooltip(e.target);
            });
        });
    }

    showTooltip(element) {
        const tooltip = element.getAttribute('data-tooltip');
        const tooltipElement = document.createElement('div');
        tooltipElement.className = 'tooltip-popup';
        tooltipElement.textContent = tooltip;
        tooltipElement.style.cssText = `
            position: absolute;
            background: var(--gray-900);
            color: var(--primary-white);
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-family: var(--font-arabic);
            white-space: nowrap;
            z-index: var(--z-tooltip);
            opacity: 0;
            transform: translateY(-5px);
            transition: all 0.3s ease;
            pointer-events: none;
        `;
        
        document.body.appendChild(tooltipElement);
        
        const rect = element.getBoundingClientRect();
        tooltipElement.style.left = rect.left + (rect.width / 2) - (tooltipElement.offsetWidth / 2) + 'px';
        tooltipElement.style.top = rect.top - tooltipElement.offsetHeight - 10 + 'px';
        
        requestAnimationFrame(() => {
            tooltipElement.style.opacity = '1';
            tooltipElement.style.transform = 'translateY(0)';
        });
        
        element._tooltip = tooltipElement;
    }

    hideTooltip(element) {
        if (element._tooltip) {
            element._tooltip.style.opacity = '0';
            element._tooltip.style.transform = 'translateY(-5px)';
            setTimeout(() => {
                if (element._tooltip && element._tooltip.parentNode) {
                    element._tooltip.parentNode.removeChild(element._tooltip);
                }
                element._tooltip = null;
            }, 300);
        }
    }

    // ===== DROPDOWN SYSTEM =====
    initializeDropdowns() {
        const dropdowns = document.querySelectorAll('.dropdown-enhanced');
        
        dropdowns.forEach(dropdown => {
            const trigger = dropdown.querySelector('.dropdown-trigger');
            const menu = dropdown.querySelector('.dropdown-menu-enhanced');
            
            if (trigger && menu) {
                trigger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleDropdown(dropdown);
                });
                
                // Close dropdown when clicking outside
                document.addEventListener('click', (e) => {
                    if (!dropdown.contains(e.target)) {
                        this.closeDropdown(dropdown);
                    }
                });
                
                // Keyboard navigation
                menu.addEventListener('keydown', (e) => {
                    this.handleDropdownKeyboard(e, menu);
                });
            }
        });
    }

    toggleDropdown(dropdown) {
        const isActive = dropdown.classList.contains('active');
        
        // Close all other dropdowns
        document.querySelectorAll('.dropdown-enhanced.active').forEach(d => {
            if (d !== dropdown) {
                this.closeDropdown(d);
            }
        });
        
        if (isActive) {
            this.closeDropdown(dropdown);
        } else {
            this.openDropdown(dropdown);
        }
    }

    openDropdown(dropdown) {
        dropdown.classList.add('active');
        const menu = dropdown.querySelector('.dropdown-menu-enhanced');
        if (menu) {
            menu.style.display = 'block';
            requestAnimationFrame(() => {
                menu.style.opacity = '1';
                menu.style.transform = 'translateY(0)';
            });
        }
    }

    closeDropdown(dropdown) {
        dropdown.classList.remove('active');
        const menu = dropdown.querySelector('.dropdown-menu-enhanced');
        if (menu) {
            menu.style.opacity = '0';
            menu.style.transform = 'translateY(-10px)';
            setTimeout(() => {
                menu.style.display = 'none';
            }, 300);
        }
    }

    handleDropdownKeyboard(e, menu) {
        const items = menu.querySelectorAll('.dropdown-item-enhanced');
        const currentIndex = Array.from(items).findIndex(item => item === document.activeElement);
        
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
                items[nextIndex].focus();
                break;
            case 'ArrowUp':
                e.preventDefault();
                const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
                items[prevIndex].focus();
                break;
            case 'Escape':
                this.closeDropdown(menu.closest('.dropdown-enhanced'));
                break;
        }
    }

    // ===== MODAL SYSTEM =====
    initializeModals() {
        const modalTriggers = document.querySelectorAll('[data-modal-target]');
        const modalCloses = document.querySelectorAll('[data-modal-close]');
        
        modalTriggers.forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = trigger.getAttribute('data-modal-target');
                const modal = document.getElementById(targetId);
                if (modal) {
                    this.openModal(modal);
                }
            });
        });
        
        modalCloses.forEach(close => {
            close.addEventListener('click', (e) => {
                e.preventDefault();
                const modal = close.closest('.modal-enhanced');
                if (modal) {
                    this.closeModal(modal);
                }
            });
        });
        
        // Close modal on backdrop click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-enhanced')) {
                this.closeModal(e.target);
            }
        });
        
        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const activeModal = document.querySelector('.modal-enhanced.active');
                if (activeModal) {
                    this.closeModal(activeModal);
                }
            }
        });
    }

    openModal(modal) {
        modal.classList.add('active');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        requestAnimationFrame(() => {
            modal.style.opacity = '1';
            const content = modal.querySelector('.modal-content-enhanced');
            if (content) {
                content.style.transform = 'scale(1)';
            }
        });
        
        // Focus management
        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        }
    }

    closeModal(modal) {
        modal.style.opacity = '0';
        const content = modal.querySelector('.modal-content-enhanced');
        if (content) {
            content.style.transform = 'scale(0.95)';
        }
        
        setTimeout(() => {
            modal.classList.remove('active');
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }, 300);
    }

    // ===== TAB SYSTEM =====
    initializeTabs() {
        const tabContainers = document.querySelectorAll('.tabs-enhanced');
        
        tabContainers.forEach(container => {
            const tabLinks = container.querySelectorAll('.tab-link-enhanced');
            const tabContents = container.querySelectorAll('.tab-content-enhanced');
            
            tabLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const targetId = link.getAttribute('href').substring(1);
                    this.switchTab(container, targetId);
                });
            });
        });
    }

    switchTab(container, targetId) {
        const tabLinks = container.querySelectorAll('.tab-link-enhanced');
        const tabContents = document.querySelectorAll('.tab-content-enhanced');
        
        // Remove active class from all tabs
        tabLinks.forEach(link => link.classList.remove('active'));
        tabContents.forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none';
        });
        
        // Add active class to current tab
        const activeLink = container.querySelector(`[href="#${targetId}"]`);
        const activeContent = document.getElementById(targetId);
        
        if (activeLink && activeContent) {
            activeLink.classList.add('active');
            activeContent.classList.add('active');
            activeContent.style.display = 'block';
            
            // Animate content
            activeContent.style.opacity = '0';
            activeContent.style.transform = 'translateY(10px)';
            
            requestAnimationFrame(() => {
                activeContent.style.opacity = '1';
                activeContent.style.transform = 'translateY(0)';
            });
        }
    }

    // ===== ACCORDION SYSTEM =====
    initializeAccordions() {
        const accordionHeaders = document.querySelectorAll('.accordion-header-enhanced');
        
        accordionHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const item = header.closest('.accordion-item-enhanced');
                const content = item.querySelector('.accordion-content-enhanced');
                const isActive = header.classList.contains('active');
                
                if (isActive) {
                    this.closeAccordionItem(header, content);
                } else {
                    // Close other accordion items in the same group
                    const accordion = header.closest('.accordion-enhanced');
                    const otherHeaders = accordion.querySelectorAll('.accordion-header-enhanced.active');
                    otherHeaders.forEach(otherHeader => {
                        if (otherHeader !== header) {
                            const otherItem = otherHeader.closest('.accordion-item-enhanced');
                            const otherContent = otherItem.querySelector('.accordion-content-enhanced');
                            this.closeAccordionItem(otherHeader, otherContent);
                        }
                    });
                    
                    this.openAccordionItem(header, content);
                }
            });
        });
    }

    openAccordionItem(header, content) {
        header.classList.add('active');
        content.style.display = 'block';
        content.style.maxHeight = content.scrollHeight + 'px';
        
        requestAnimationFrame(() => {
            content.style.opacity = '1';
        });
    }

    closeAccordionItem(header, content) {
        header.classList.remove('active');
        content.style.maxHeight = '0';
        content.style.opacity = '0';
        
        setTimeout(() => {
            content.style.display = 'none';
        }, 300);
    }

    // ===== PROGRESS BAR ANIMATIONS =====
    initializeProgressBars() {
        const progressBars = document.querySelectorAll('.progress-bar-enhanced');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const progressBar = entry.target;
                    const targetWidth = progressBar.getAttribute('data-progress') || '0';
                    
                    setTimeout(() => {
                        progressBar.style.width = targetWidth + '%';
                    }, 200);
                }
            });
        });
        
        progressBars.forEach(bar => {
            observer.observe(bar);
        });
    }

    // ===== PAGINATION =====
    initializePagination() {
        const paginationContainers = document.querySelectorAll('.pagination-enhanced');
        
        paginationContainers.forEach(container => {
            const items = container.querySelectorAll('.pagination-item');
            
            items.forEach(item => {
                item.addEventListener('click', (e) => {
                    if (!item.classList.contains('disabled') && !item.classList.contains('active')) {
                        e.preventDefault();
                        
                        // Remove active class from all items
                        items.forEach(i => i.classList.remove('active'));
                        
                        // Add active class to clicked item
                        item.classList.add('active');
                        
                        // Trigger custom event
                        const pageNumber = item.textContent.trim();
                        const event = new CustomEvent('pageChange', {
                            detail: { page: pageNumber }
                        });
                        container.dispatchEvent(event);
                    }
                });
            });
        });
    }

    // ===== NOTIFICATION SYSTEM =====
    initializeNotifications() {
        // Create notification container if it doesn't exist
        if (!document.getElementById('notification-container')) {
            const container = document.createElement('div');
            container.id = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: var(--z-toast);
                max-width: 400px;
            `;
            document.body.appendChild(container);
        }
    }

    showNotification(message, type = 'info', duration = 5000) {
        const container = document.getElementById('notification-container');
        const notification = document.createElement('div');
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        notification.className = `alert-enhanced alert-${type}`;
        notification.style.cssText = `
            margin-bottom: 10px;
            transform: translateX(100%);
            transition: all 0.3s ease;
            cursor: pointer;
        `;
        
        notification.innerHTML = `
            <span class="alert-icon">${icons[type] || icons.info}</span>
            <span>${message}</span>
            <button class="notification-close" style="
                background: none;
                border: none;
                color: inherit;
                font-size: 18px;
                cursor: pointer;
                margin-right: 10px;
                opacity: 0.7;
            ">×</button>
        `;
        
        container.appendChild(notification);
        
        // Animate in
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
        });
        
        // Auto dismiss
        const dismissTimer = setTimeout(() => {
            this.dismissNotification(notification);
        }, duration);
        
        // Manual dismiss
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            clearTimeout(dismissTimer);
            this.dismissNotification(notification);
        });
        
        // Click to dismiss
        notification.addEventListener('click', () => {
            clearTimeout(dismissTimer);
            this.dismissNotification(notification);
        });
    }

    dismissNotification(notification) {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    // ===== ENHANCED BUTTON INTERACTIONS =====
    bindButtonEvents() {
        const buttons = document.querySelectorAll('.btn-primary-enhanced, .btn-outline-enhanced');
        
        buttons.forEach(button => {
            // Ripple effect
            button.addEventListener('click', (e) => {
                this.createRippleEffect(e, button);
            });
            
            // Loading state
            button.addEventListener('click', () => {
                if (button.hasAttribute('data-loading')) {
                    this.setButtonLoading(button, true);
                    
                    // Simulate async operation
                    setTimeout(() => {
                        this.setButtonLoading(button, false);
                    }, 2000);
                }
            });
        });
    }

    createRippleEffect(e, button) {
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;
        
        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    setButtonLoading(button, loading) {
        if (loading) {
            button.disabled = true;
            button.classList.add('loading');
            const originalText = button.textContent;
            button.setAttribute('data-original-text', originalText);
            button.innerHTML = `
                <span class="spinner" style="
                    display: inline-block;
                    width: 16px;
                    height: 16px;
                    border: 2px solid transparent;
                    border-top: 2px solid currentColor;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin-left: 8px;
                "></span>
                جاري التحميل...
            `;
        } else {
            button.disabled = false;
            button.classList.remove('loading');
            const originalText = button.getAttribute('data-original-text');
            button.textContent = originalText;
        }
    }

    // ===== FORM ENHANCEMENTS =====
    bindFormEvents() {
        const formControls = document.querySelectorAll('.form-control-enhanced');
        
        formControls.forEach(control => {
            // Floating labels
            control.addEventListener('focus', () => {
                const label = control.previousElementSibling;
                if (label && label.classList.contains('form-label-enhanced')) {
                    label.style.transform = 'translateY(-20px) scale(0.8)';
                    label.style.color = 'var(--primary-green)';
                }
            });
            
            control.addEventListener('blur', () => {
                const label = control.previousElementSibling;
                if (label && label.classList.contains('form-label-enhanced') && !control.value) {
                    label.style.transform = '';
                    label.style.color = '';
                }
            });
            
            // Real-time validation
            control.addEventListener('input', () => {
                this.validateField(control);
            });
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const type = field.type;
        let isValid = true;
        let message = '';
        
        // Remove existing validation classes
        field.classList.remove('valid', 'invalid');
        
        // Basic validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'هذا الحقل مطلوب';
        } else if (type === 'email' && value && !this.isValidEmail(value)) {
            isValid = false;
            message = 'يرجى إدخال بريد إلكتروني صحيح';
        } else if (type === 'tel' && value && !this.isValidPhone(value)) {
            isValid = false;
            message = 'يرجى إدخال رقم هاتف صحيح';
        }
        
        // Apply validation styles
        field.classList.add(isValid ? 'valid' : 'invalid');
        
        // Show/hide validation message
        let messageElement = field.parentNode.querySelector('.validation-message');
        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.className = 'validation-message';
            messageElement.style.cssText = `
                font-size: 0.75rem;
                margin-top: 4px;
                font-family: var(--font-arabic);
            `;
            field.parentNode.appendChild(messageElement);
        }
        
        if (!isValid && message) {
            messageElement.textContent = message;
            messageElement.style.color = 'var(--error)';
            messageElement.style.display = 'block';
        } else {
            messageElement.style.display = 'none';
        }
        
        return isValid;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        const phoneRegex = /^[+]?[0-9]{10,15}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    // ===== SCROLL ANIMATIONS =====
    setupScrollAnimations() {
        const animatedElements = document.querySelectorAll('.animate-on-scroll');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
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

    // ===== PRAYER TIME FEATURES =====
    initializePrayerTimeFeatures() {
        this.checkPrayerTimes();
        
        // Check prayer times every minute
        setInterval(() => {
            this.checkPrayerTimes();
        }, 60000);
    }

    checkPrayerTimes() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        // Mock prayer times (should be fetched from API)
        const prayerTimes = {
            fajr: 5 * 60 + 30,    // 5:30 AM
            dhuhr: 12 * 60 + 15,  // 12:15 PM
            asr: 15 * 60 + 45,    // 3:45 PM
            maghrib: 18 * 60 + 30, // 6:30 PM
            isha: 20 * 60 + 0     // 8:00 PM
        };
        
        // Check if it's prayer time (within 5 minutes)
        Object.entries(prayerTimes).forEach(([prayer, time]) => {
            if (Math.abs(currentTime - time) <= 5) {
                this.showPrayerNotification(prayer);
            }
        });
    }

    showPrayerNotification(prayer) {
        const prayerNames = {
            fajr: 'الفجر',
            dhuhr: 'الظهر',
            asr: 'العصر',
            maghrib: 'المغرب',
            isha: 'العشاء'
        };
        
        this.showNotification(
            `حان وقت صلاة ${prayerNames[prayer]}`,
            'info',
            10000
        );
    }

    // ===== ARABIC NUMBER FORMATTING =====
    initializeArabicNumbers() {
        const numberElements = document.querySelectorAll('.arabic-numbers');
        
        numberElements.forEach(element => {
            const text = element.textContent;
            const arabicText = this.convertToArabicNumbers(text);
            element.textContent = arabicText;
        });
    }

    convertToArabicNumbers(text) {
        const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
        return text.replace(/[0-9]/g, (digit) => arabicNumbers[parseInt(digit)]);
    }

    // ===== THEME SWITCHER =====
    initializeThemeSwitcher() {
        const themeSwitcher = document.getElementById('theme-switcher');
        if (themeSwitcher) {
            themeSwitcher.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.body.classList.add(savedTheme);
        }
    }

    toggleTheme() {
        const isDark = document.body.classList.contains('dark-theme');
        
        if (isDark) {
            document.body.classList.remove('dark-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            document.body.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
    }

    // ===== RTL SUPPORT =====
    initializeRTLSupport() {
        // Set RTL direction for Arabic content
        document.documentElement.setAttribute('dir', 'rtl');
        document.documentElement.setAttribute('lang', 'ar');
        
        // Adjust animations for RTL
        const style = document.createElement('style');
        style.textContent = `
            [dir="rtl"] .slideInLeft {
                animation-name: slideInRight;
            }
            [dir="rtl"] .slideInRight {
                animation-name: slideInLeft;
            }
        `;
        document.head.appendChild(style);
    }

    // ===== LOADING STATES =====
    addLoadingStates() {
        // Add CSS for loading states
        const style = document.createElement('style');
        style.textContent = `
            .loading-skeleton {
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: loading 1.5s infinite;
            }
            
            @keyframes loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
            
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // ===== KEYBOARD NAVIGATION =====
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            // Global keyboard shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'k':
                        e.preventDefault();
                        this.focusSearch();
                        break;
                    case 'm':
                        e.preventDefault();
                        this.toggleMainMenu();
                        break;
                }
            }
            
            // Escape key handling
            if (e.key === 'Escape') {
                this.handleEscapeKey();
            }
        });
    }

    focusSearch() {
        const searchInput = document.querySelector('input[type="search"], .search-input');
        if (searchInput) {
            searchInput.focus();
        }
    }

    toggleMainMenu() {
        const mainMenu = document.querySelector('.main-menu');
        if (mainMenu) {
            mainMenu.classList.toggle('active');
        }
    }

    handleEscapeKey() {
        // Close active modal
        const activeModal = document.querySelector('.modal-enhanced.active');
        if (activeModal) {
            this.closeModal(activeModal);
            return;
        }
        
        // Close active dropdown
        const activeDropdown = document.querySelector('.dropdown-enhanced.active');
        if (activeDropdown) {
            this.closeDropdown(activeDropdown);
            return;
        }
        
        // Clear search
        const searchInput = document.querySelector('input[type="search"]:focus');
        if (searchInput) {
            searchInput.value = '';
            searchInput.blur();
        }
    }

    // ===== TOUCH GESTURES =====
    bindTouchEvents() {
        let startX, startY, startTime;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
        });
        
        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const endTime = Date.now();
            
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            const deltaTime = endTime - startTime;
            
            // Swipe detection
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50 && deltaTime < 300) {
                if (deltaX > 0) {
                    this.handleSwipeRight();
                } else {
                    this.handleSwipeLeft();
                }
            }
            
            startX = startY = null;
        });
    }

    handleSwipeRight() {
        // Open sidebar or go back
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.add('active');
        }
    }

    handleSwipeLeft() {
        // Close sidebar or go forward
        const sidebar = document.querySelector('.sidebar.active');
        if (sidebar) {
            sidebar.classList.remove('active');
        }
    }

    // ===== UTILITY METHODS =====
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    formatCurrency(amount, currency = 'SAR') {
        return new Intl.NumberFormat('ar-SA', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            calendar: 'islamic'
        };
        
        return new Intl.DateTimeFormat('ar-SA', { ...defaultOptions, ...options }).format(date);
    }

    getRelativeTime(date) {
        const now = new Date();
        const diff = now - date;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (seconds < 60) return 'الآن';
        if (minutes < 60) return `منذ ${minutes} دقيقة`;
        if (hours < 24) return `منذ ${hours} ساعة`;
        if (days < 7) return `منذ ${days} يوم`;
        
        return this.formatDate(date);
    }
}

// Initialize UI enhancements when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.uiEnhancements = new UIEnhancements();
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIEnhancements;
}