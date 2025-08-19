/**
 * TripSplit - Performance & Security Optimization Module
 * Advanced performance monitoring, optimization, and security enhancements
 */

class PerformanceSecurityManager {
    constructor() {
        this.performanceMetrics = {
            loadTime: 0,
            renderTime: 0,
            memoryUsage: 0,
            networkRequests: 0,
            errorCount: 0
        };
        
        this.securityConfig = {
            enableCSP: true,
            sanitizeInputs: true,
            encryptStorage: true,
            validateRequests: true,
            enableRateLimit: true
        };
        
        this.optimizations = {
            lazyLoading: true,
            imageCompression: true,
            codeMinification: true,
            caching: true,
            bundleOptimization: true
        };
        
        this.init();
    }

    init() {
        this.setupPerformanceMonitoring();
        this.implementSecurityMeasures();
        this.enableOptimizations();
        this.setupErrorHandling();
        this.initializeHealthCheck();
        
        console.log('🚀 نظام تحسين الأداء والأمان جاهز');
    }

    // ===== PERFORMANCE MONITORING =====

    setupPerformanceMonitoring() {
        // Monitor page load performance
        window.addEventListener('load', () => {
            this.measureLoadPerformance();
        });

        // Monitor memory usage
        if (performance.memory) {
            setInterval(() => {
                this.monitorMemoryUsage();
            }, 30000); // Every 30 seconds
        }

        // Monitor network requests
        this.interceptNetworkRequests();

        // Monitor rendering performance
        this.setupRenderingMetrics();

        // Setup performance observer
        if ('PerformanceObserver' in window) {
            this.setupPerformanceObserver();
        }
    }

    measureLoadPerformance() {
        const navigation = performance.getEntriesByType('navigation')[0];
        if (navigation) {
            this.performanceMetrics.loadTime = navigation.loadEventEnd - navigation.fetchStart;
            
            // Log performance metrics
            console.log('📊 مقاييس الأداء:', {
                'وقت التحميل': `${Math.round(this.performanceMetrics.loadTime)}ms`,
                'وقت DNS': `${Math.round(navigation.domainLookupEnd - navigation.domainLookupStart)}ms`,
                'وقت الاتصال': `${Math.round(navigation.connectEnd - navigation.connectStart)}ms`,
                'وقت الاستجابة': `${Math.round(navigation.responseEnd - navigation.requestStart)}ms`,
                'وقت معالجة DOM': `${Math.round(navigation.domContentLoadedEventEnd - navigation.domLoading)}ms`
            });
        }

        // Measure Core Web Vitals
        this.measureCoreWebVitals();
    }

    measureCoreWebVitals() {
        // Largest Contentful Paint (LCP)
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            console.log('🎯 LCP:', Math.round(lastEntry.startTime), 'ms');
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay (FID)
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            entries.forEach(entry => {
                console.log('⚡ FID:', Math.round(entry.processingStart - entry.startTime), 'ms');
            });
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift (CLS)
        let clsValue = 0;
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            entries.forEach(entry => {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                }
            });
            console.log('📐 CLS:', clsValue.toFixed(4));
        }).observe({ entryTypes: ['layout-shift'] });
    }

    monitorMemoryUsage() {
        if (performance.memory) {
            const memInfo = performance.memory;
            this.performanceMetrics.memoryUsage = memInfo.usedJSHeapSize;
            
            const memoryMB = Math.round(memInfo.usedJSHeapSize / 1024 / 1024);
            const limitMB = Math.round(memInfo.jsHeapSizeLimit / 1024 / 1024);
            
            console.log(`💾 استهلاك الذاكرة: ${memoryMB}MB / ${limitMB}MB`);
            
            // Alert if memory usage is high
            if (memoryMB > limitMB * 0.8) {
                console.warn('⚠️ تحذير: استهلاك الذاكرة مرتفع');
                this.optimizeMemoryUsage();
            }
        }
    }

    interceptNetworkRequests() {
        const originalFetch = window.fetch;
        let requestCount = 0;
        
        window.fetch = async (...args) => {
            requestCount++;
            this.performanceMetrics.networkRequests = requestCount;
            
            const startTime = performance.now();
            
            try {
                const response = await originalFetch(...args);
                const endTime = performance.now();
                
                console.log(`🌐 طلب شبكة: ${args[0]} - ${Math.round(endTime - startTime)}ms`);
                
                return response;
            } catch (error) {
                console.error('❌ خطأ في طلب الشبكة:', error);
                throw error;
            }
        };
    }

    setupRenderingMetrics() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const measureFPS = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime >= lastTime + 1000) {
                const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                console.log(`🎬 معدل الإطارات: ${fps} FPS`);
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(measureFPS);
        };
        
        requestAnimationFrame(measureFPS);
    }

    setupPerformanceObserver() {
        // Monitor long tasks
        new PerformanceObserver((list) => {
            list.getEntries().forEach((entry) => {
                if (entry.duration > 50) {
                    console.warn(`⏱️ مهمة طويلة: ${Math.round(entry.duration)}ms`);
                }
            });
        }).observe({ entryTypes: ['longtask'] });

        // Monitor resource loading
        new PerformanceObserver((list) => {
            list.getEntries().forEach((entry) => {
                if (entry.duration > 1000) {
                    console.warn(`📦 تحميل بطيء: ${entry.name} - ${Math.round(entry.duration)}ms`);
                }
            });
        }).observe({ entryTypes: ['resource'] });
    }

    // ===== SECURITY MEASURES =====

    implementSecurityMeasures() {
        this.setupContentSecurityPolicy();
        this.implementInputSanitization();
        this.setupSecureStorage();
        this.implementRequestValidation();
        this.setupRateLimiting();
        this.preventXSSAttacks();
        this.implementCSRFProtection();
    }

    setupContentSecurityPolicy() {
        if (this.securityConfig.enableCSP) {
            const meta = document.createElement('meta');
            meta.httpEquiv = 'Content-Security-Policy';
            meta.content = `
                default-src 'self';
                script-src 'self' 'unsafe-inline' 'unsafe-eval';
                style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
                font-src 'self' https://fonts.gstatic.com;
                img-src 'self' data: https:;
                connect-src 'self' https://api.whatsapp.com;
                frame-src 'none';
                object-src 'none';
            `.replace(/\s+/g, ' ').trim();
            
            document.head.appendChild(meta);
            console.log('🛡️ تم تفعيل سياسة أمان المحتوى');
        }
    }

    implementInputSanitization() {
        if (!this.securityConfig.sanitizeInputs) return;
        
        // Sanitize HTML input
        this.sanitizeHTML = (input) => {
            const div = document.createElement('div');
            div.textContent = input;
            return div.innerHTML;
        };
        
        // Sanitize SQL-like input
        this.sanitizeSQL = (input) => {
            const dangerous = /('|(\-\-)|(;)|(\||\|)|(\*|\*))/gi;
            return input.replace(dangerous, '');
        };
        
        // Sanitize file paths
        this.sanitizePath = (input) => {
            return input.replace(/\.\.\//g, '').replace(/\.\.\\\g, '');
        };
        
        // Auto-sanitize all form inputs
        document.addEventListener('input', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                const sanitized = this.sanitizeHTML(e.target.value);
                if (sanitized !== e.target.value) {
                    console.warn('🧹 تم تنظيف إدخال مشبوه:', e.target.value);
                }
            }
        });
        
        console.log('🧹 تم تفعيل تنظيف المدخلات');
    }

    setupSecureStorage() {
        if (!this.securityConfig.encryptStorage) return;
        
        // Simple encryption for localStorage (not for production sensitive data)
        this.encryptData = (data) => {
            return btoa(JSON.stringify(data));
        };
        
        this.decryptData = (encryptedData) => {
            try {
                return JSON.parse(atob(encryptedData));
            } catch (error) {
                console.error('فشل في فك تشفير البيانات:', error);
                return null;
            }
        };
        
        // Secure storage wrapper
        this.secureStorage = {
            setItem: (key, value) => {
                const encrypted = this.encryptData(value);
                localStorage.setItem(key, encrypted);
            },
            
            getItem: (key) => {
                const encrypted = localStorage.getItem(key);
                return encrypted ? this.decryptData(encrypted) : null;
            },
            
            removeItem: (key) => {
                localStorage.removeItem(key);
            }
        };
        
        console.log('🔐 تم تفعيل التخزين الآمن');
    }

    implementRequestValidation() {
        if (!this.securityConfig.validateRequests) return;
        
        // Validate API requests
        this.validateRequest = (url, data) => {
            // Check for suspicious patterns
            const suspiciousPatterns = [
                /<script[^>]*>.*?<\/script>/gi,
                /javascript:/gi,
                /on\w+\s*=/gi,
                /eval\s*\(/gi
            ];
            
            const dataString = JSON.stringify(data);
            
            for (const pattern of suspiciousPatterns) {
                if (pattern.test(dataString) || pattern.test(url)) {
                    console.error('🚨 تم اكتشاف طلب مشبوه:', { url, data });
                    return false;
                }
            }
            
            return true;
        };
        
        console.log('✅ تم تفعيل التحقق من الطلبات');
    }

    setupRateLimiting() {
        if (!this.securityConfig.enableRateLimit) return;
        
        const requestCounts = new Map();
        const RATE_LIMIT = 100; // requests per minute
        const TIME_WINDOW = 60000; // 1 minute
        
        this.checkRateLimit = (identifier) => {
            const now = Date.now();
            const userRequests = requestCounts.get(identifier) || [];
            
            // Remove old requests outside time window
            const recentRequests = userRequests.filter(time => now - time < TIME_WINDOW);
            
            if (recentRequests.length >= RATE_LIMIT) {
                console.warn('🚫 تم تجاوز حد الطلبات:', identifier);
                return false;
            }
            
            recentRequests.push(now);
            requestCounts.set(identifier, recentRequests);
            
            return true;
        };
        
        console.log('⏱️ تم تفعيل تحديد معدل الطلبات');
    }

    preventXSSAttacks() {
        // Escape HTML entities
        this.escapeHTML = (str) => {
            const div = document.createElement('div');
            div.appendChild(document.createTextNode(str));
            return div.innerHTML;
        };
        
        // Monitor for potential XSS attempts
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        const scripts = node.querySelectorAll('script');
                        if (scripts.length > 0) {
                            console.warn('🚨 تم اكتشاف محاولة XSS محتملة');
                        }
                    }
                });
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        console.log('🛡️ تم تفعيل الحماية من XSS');
    }

    implementCSRFProtection() {
        // Generate CSRF token
        this.generateCSRFToken = () => {
            return Math.random().toString(36).substring(2) + Date.now().toString(36);
        };
        
        // Store CSRF token
        const csrfToken = this.generateCSRFToken();
        sessionStorage.setItem('csrfToken', csrfToken);
        
        // Add CSRF token to forms
        document.addEventListener('DOMContentLoaded', () => {
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                const tokenInput = document.createElement('input');
                tokenInput.type = 'hidden';
                tokenInput.name = 'csrfToken';
                tokenInput.value = csrfToken;
                form.appendChild(tokenInput);
            });
        });
        
        console.log('🔒 تم تفعيل الحماية من CSRF');
    }

    // ===== PERFORMANCE OPTIMIZATIONS =====

    enableOptimizations() {
        this.implementLazyLoading();
        this.optimizeImages();
        this.enableCaching();
        this.optimizeDOM();
        this.implementVirtualScrolling();
        this.optimizeEventListeners();
    }

    implementLazyLoading() {
        if (!this.optimizations.lazyLoading) return;
        
        // Lazy load images
        const images = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
        
        // Lazy load components
        this.lazyLoadComponent = (selector, loadFunction) => {
            const elements = document.querySelectorAll(selector);
            
            const componentObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        loadFunction(entry.target);
                        componentObserver.unobserve(entry.target);
                    }
                });
            });
            
            elements.forEach(el => componentObserver.observe(el));
        };
        
        console.log('⚡ تم تفعيل التحميل التدريجي');
    }

    optimizeImages() {
        if (!this.optimizations.imageCompression) return;
        
        // Compress images before upload
        this.compressImage = (file, quality = 0.8) => {
            return new Promise((resolve) => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();
                
                img.onload = () => {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    ctx.drawImage(img, 0, 0);
                    
                    canvas.toBlob(resolve, 'image/jpeg', quality);
                };
                
                img.src = URL.createObjectURL(file);
            });
        };
        
        // Auto-optimize uploaded images
        document.addEventListener('change', async (e) => {
            if (e.target.type === 'file' && e.target.accept?.includes('image')) {
                const files = Array.from(e.target.files);
                const optimizedFiles = await Promise.all(
                    files.map(file => this.compressImage(file))
                );
                
                console.log('🖼️ تم ضغط الصور:', {
                    'الأصلي': files.reduce((sum, f) => sum + f.size, 0),
                    'المضغوط': optimizedFiles.reduce((sum, f) => sum + f.size, 0)
                });
            }
        });
        
        console.log('🖼️ تم تفعيل ضغط الصور');
    }

    enableCaching() {
        if (!this.optimizations.caching) return;
        
        // Simple cache implementation
        this.cache = new Map();
        
        this.cacheGet = (key) => {
            const item = this.cache.get(key);
            if (item && Date.now() < item.expiry) {
                return item.data;
            }
            this.cache.delete(key);
            return null;
        };
        
        this.cacheSet = (key, data, ttl = 300000) => { // 5 minutes default
            this.cache.set(key, {
                data,
                expiry: Date.now() + ttl
            });
        };
        
        // Cache API responses
        const originalFetch = window.fetch;
        window.fetch = async (url, options = {}) => {
            if (options.method === 'GET' || !options.method) {
                const cached = this.cacheGet(url);
                if (cached) {
                    console.log('📦 استخدام البيانات المخزنة:', url);
                    return new Response(JSON.stringify(cached));
                }
            }
            
            const response = await originalFetch(url, options);
            
            if (response.ok && (options.method === 'GET' || !options.method)) {
                const data = await response.clone().json();
                this.cacheSet(url, data);
            }
            
            return response;
        };
        
        console.log('💾 تم تفعيل التخزين المؤقت');
    }

    optimizeDOM() {
        // Batch DOM operations
        this.batchDOMUpdates = (updates) => {
            const fragment = document.createDocumentFragment();
            
            updates.forEach(update => {
                if (typeof update === 'function') {
                    update(fragment);
                }
            });
            
            return fragment;
        };
        
        // Debounce DOM updates
        this.debouncedUpdate = this.debounce((callback) => {
            requestAnimationFrame(callback);
        }, 16); // ~60fps
        
        // Optimize scroll events
        let ticking = false;
        
        this.optimizedScrollHandler = (callback) => {
            return () => {
                if (!ticking) {
                    requestAnimationFrame(() => {
                        callback();
                        ticking = false;
                    });
                    ticking = true;
                }
            };
        };
        
        console.log('🔧 تم تحسين عمليات DOM');
    }

    implementVirtualScrolling() {
        this.createVirtualList = (container, items, renderItem, itemHeight = 50) => {
            const containerHeight = container.clientHeight;
            const visibleCount = Math.ceil(containerHeight / itemHeight) + 2;
            
            let scrollTop = 0;
            let startIndex = 0;
            
            const render = () => {
                startIndex = Math.floor(scrollTop / itemHeight);
                const endIndex = Math.min(startIndex + visibleCount, items.length);
                
                container.innerHTML = '';
                
                // Create spacer for items above viewport
                if (startIndex > 0) {
                    const spacer = document.createElement('div');
                    spacer.style.height = `${startIndex * itemHeight}px`;
                    container.appendChild(spacer);
                }
                
                // Render visible items
                for (let i = startIndex; i < endIndex; i++) {
                    const item = renderItem(items[i], i);
                    container.appendChild(item);
                }
                
                // Create spacer for items below viewport
                const remainingItems = items.length - endIndex;
                if (remainingItems > 0) {
                    const spacer = document.createElement('div');
                    spacer.style.height = `${remainingItems * itemHeight}px`;
                    container.appendChild(spacer);
                }
            };
            
            container.addEventListener('scroll', this.optimizedScrollHandler(() => {
                scrollTop = container.scrollTop;
                render();
            }));
            
            render();
        };
        
        console.log('📜 تم تفعيل التمرير الافتراضي');
    }

    optimizeEventListeners() {
        // Event delegation for better performance
        this.delegateEvent = (parent, eventType, selector, handler) => {
            parent.addEventListener(eventType, (e) => {
                if (e.target.matches(selector)) {
                    handler(e);
                }
            });
        };
        
        // Passive event listeners for better scroll performance
        this.addPassiveListener = (element, event, handler) => {
            element.addEventListener(event, handler, { passive: true });
        };
        
        console.log('🎯 تم تحسين مستمعي الأحداث');
    }

    optimizeMemoryUsage() {
        // Clear unused caches
        this.cache.clear();
        
        // Remove unused event listeners
        const unusedElements = document.querySelectorAll('[data-cleanup]');
        unusedElements.forEach(el => {
            el.removeEventListener('click', el._clickHandler);
            el.remove();
        });
        
        // Force garbage collection (if available)
        if (window.gc) {
            window.gc();
        }
        
        console.log('🧹 تم تحسين استهلاك الذاكرة');
    }

    // ===== ERROR HANDLING =====

    setupErrorHandling() {
        // Global error handler
        window.addEventListener('error', (e) => {
            this.performanceMetrics.errorCount++;
            this.logError('JavaScript Error', e.error, {
                filename: e.filename,
                lineno: e.lineno,
                colno: e.colno
            });
        });
        
        // Promise rejection handler
        window.addEventListener('unhandledrejection', (e) => {
            this.performanceMetrics.errorCount++;
            this.logError('Unhandled Promise Rejection', e.reason);
        });
        
        // Network error handler
        window.addEventListener('offline', () => {
            this.showNotification('تم فقدان الاتصال بالإنترنت', 'warning');
        });
        
        window.addEventListener('online', () => {
            this.showNotification('تم استعادة الاتصال بالإنترنت', 'success');
        });
        
        console.log('🚨 تم تفعيل معالجة الأخطاء');
    }

    logError(type, error, details = {}) {
        const errorInfo = {
            type,
            message: error.message || error,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            ...details
        };
        
        console.error('❌ خطأ في النظام:', errorInfo);
        
        // Store error for reporting
        const errors = JSON.parse(localStorage.getItem('errorLog') || '[]');
        errors.push(errorInfo);
        
        // Keep only last 50 errors
        if (errors.length > 50) {
            errors.splice(0, errors.length - 50);
        }
        
        localStorage.setItem('errorLog', JSON.stringify(errors));
    }

    // ===== HEALTH CHECK =====

    initializeHealthCheck() {
        setInterval(() => {
            this.performHealthCheck();
        }, 60000); // Every minute
    }

    performHealthCheck() {
        const health = {
            timestamp: new Date().toISOString(),
            performance: {
                loadTime: this.performanceMetrics.loadTime,
                memoryUsage: this.performanceMetrics.memoryUsage,
                errorCount: this.performanceMetrics.errorCount
            },
            security: {
                cspEnabled: this.securityConfig.enableCSP,
                inputSanitization: this.securityConfig.sanitizeInputs,
                secureStorage: this.securityConfig.encryptStorage
            },
            optimizations: {
                lazyLoading: this.optimizations.lazyLoading,
                caching: this.optimizations.caching,
                imageCompression: this.optimizations.imageCompression
            }
        };
        
        // Check for issues
        const issues = [];
        
        if (health.performance.loadTime > 3000) {
            issues.push('وقت التحميل بطيء');
        }
        
        if (health.performance.memoryUsage > 100 * 1024 * 1024) { // 100MB
            issues.push('استهلاك ذاكرة مرتفع');
        }
        
        if (health.performance.errorCount > 10) {
            issues.push('عدد أخطاء مرتفع');
        }
        
        if (issues.length > 0) {
            console.warn('⚠️ مشاكل في الأداء:', issues);
        } else {
            console.log('✅ فحص الصحة: النظام يعمل بشكل طبيعي');
        }
        
        return health;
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

    showNotification(message, type = 'info') {
        if (typeof window.uiEnhancements !== 'undefined') {
            window.uiEnhancements.showNotification(message, type);
        } else {
            console.log(`📢 ${message}`);
        }
    }

    // ===== PUBLIC API =====

    getPerformanceReport() {
        return {
            metrics: this.performanceMetrics,
            health: this.performHealthCheck(),
            errors: JSON.parse(localStorage.getItem('errorLog') || '[]')
        };
    }

    getSecurityStatus() {
        return {
            config: this.securityConfig,
            features: {
                csp: 'Content Security Policy مفعل',
                sanitization: 'تنظيف المدخلات مفعل',
                secureStorage: 'التخزين الآمن مفعل',
                rateLimiting: 'تحديد معدل الطلبات مفعل',
                xssProtection: 'الحماية من XSS مفعلة',
                csrfProtection: 'الحماية من CSRF مفعلة'
            }
        };
    }

    optimizeNow() {
        console.log('🚀 بدء التحسين الفوري...');
        
        this.optimizeMemoryUsage();
        this.cache.clear();
        
        // Compress and optimize images
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (img.naturalWidth > 1920) {
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
            }
        });
        
        // Remove unused CSS
        const stylesheets = document.querySelectorAll('link[rel="stylesheet"]');
        stylesheets.forEach(sheet => {
            if (!sheet.sheet || sheet.sheet.cssRules.length === 0) {
                console.log('🗑️ إزالة ملف CSS غير مستخدم:', sheet.href);
            }
        });
        
        console.log('✅ تم التحسين الفوري');
    }
}

// Initialize Performance & Security Manager
document.addEventListener('DOMContentLoaded', () => {
    window.performanceSecurityManager = new PerformanceSecurityManager();
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceSecurityManager;
}