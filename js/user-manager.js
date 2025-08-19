// User Management System for TripSplit
// This file handles user authentication and profile management across all pages

class UserManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    // Initialize user manager
    init() {
        // Wait for DOM to be fully loaded before setting up interface
        setTimeout(() => {
            this.setupUserInterface();
            this.checkUserLogin();
        }, 100);
    }

    // Check if user is logged in
    checkUserLogin() {
        const savedUser = localStorage.getItem('tripSplitUser') || sessionStorage.getItem('tripSplitUser');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                // Wait a bit more to ensure UI elements are ready
                setTimeout(() => {
                    this.showUserProfile();
                }, 50);
            } catch (error) {
                console.error('Error parsing saved user data:', error);
                localStorage.removeItem('tripSplitUser');
                sessionStorage.removeItem('tripSplitUser');
                this.showLoginButton();
            }
        } else {
            this.showLoginButton();
        }
    }

    // Setup user interface elements
    setupUserInterface() {
        // Create user profile element if it doesn't exist
        this.createUserProfileElement();
        
        // Setup login modal if it doesn't exist
        this.createLoginModal();
    }

    // Create user profile element in header
    createUserProfileElement() {
        const header = document.querySelector('header nav > div');
        if (!header) return;

        // Remove existing user section if any
        const existingUserSection = document.getElementById('userProfileSection');
        if (existingUserSection) {
            existingUserSection.remove();
        }

        // Create new user profile section
        const userProfileSection = document.createElement('div');
        userProfileSection.id = 'userProfileSection';
        userProfileSection.className = 'flex items-center space-x-reverse space-x-4';
        
        userProfileSection.innerHTML = `
            <!-- User Profile (shown when logged in) -->
            <div id="userProfile" class="hidden flex items-center space-x-reverse space-x-3 bg-primary-50 rounded-full px-4 py-2">
                <div class="flex items-center space-x-reverse space-x-2">
                    <div class="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                        <span id="userInitial"></span>
                    </div>
                    <div class="text-right">
                        <div id="userDisplayName" class="text-sm font-medium text-primary"></div>
                        <div class="text-xs text-text-secondary">مرحباً بك</div>
                    </div>
                </div>
                <div class="relative">
                    <button id="userMenuButton" class="p-1 hover:bg-primary-100 rounded-full transition-colors">
                        <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                    </button>
                    <!-- Dropdown Menu -->
                    <div id="userDropdown" class="hidden absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <div class="py-2">
                            <a href="my-trips.html" class="block px-4 py-2 text-sm text-text-primary hover:bg-gray-50 transition-colors">
                                <svg class="w-4 h-4 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                رحلاتي
                            </a>
                            <button onclick="userManager.logout()" class="w-full text-right block px-4 py-2 text-sm text-error hover:bg-gray-50 transition-colors">
                                <svg class="w-4 h-4 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                                </svg>
                                تسجيل خروج
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Login Button (shown when not logged in) -->
            <div id="loginButton">
                <button onclick="userManager.showLoginModal()" class="btn-secondary">تسجيل دخول</button>
            </div>
        `;

        // Insert before the last child (CTA button)
        const lastChild = header.lastElementChild;
        header.insertBefore(userProfileSection, lastChild);

        // Setup dropdown toggle
        this.setupDropdownToggle();
    }

    // Setup dropdown toggle functionality
    setupDropdownToggle() {
        const userMenuButton = document.getElementById('userMenuButton');
        const userDropdown = document.getElementById('userDropdown');
        
        if (userMenuButton && userDropdown) {
            userMenuButton.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('hidden');
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', () => {
                userDropdown.classList.add('hidden');
            });
        }
    }

    // Show user profile
    showUserProfile() {
        const userProfile = document.getElementById('userProfile');
        const loginButton = document.getElementById('loginButton');
        const userDisplayName = document.getElementById('userDisplayName');
        const userInitial = document.getElementById('userInitial');

        if (userProfile && loginButton && this.currentUser) {
            userProfile.classList.remove('hidden');
            loginButton.classList.add('hidden');
            
            if (userDisplayName) {
                userDisplayName.textContent = this.currentUser.name;
            }
            
            if (userInitial) {
                userInitial.textContent = this.currentUser.name.charAt(0).toUpperCase();
            }
        }
    }

    // Show login button
    showLoginButton() {
        const userProfile = document.getElementById('userProfile');
        const loginButton = document.getElementById('loginButton');

        if (userProfile && loginButton) {
            userProfile.classList.add('hidden');
            loginButton.classList.remove('hidden');
        }
    }

    // Create login modal
    createLoginModal() {
        // Check if modal already exists
        if (document.getElementById('loginModal')) return;

        const modalHTML = `
            <!-- Login Modal -->
            <div id="loginModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 id="modalTitle" class="modal-title">تسجيل دخول</h2>
                        <button onclick="userManager.closeLoginModal()" class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <!-- Login Form -->
                        <form id="loginForm" onsubmit="userManager.handleLogin(event)">
                            <div class="form-group">
                                <label for="loginEmail" class="form-label">البريد الإلكتروني</label>
                                <input type="email" id="loginEmail" class="input-field" required>
                            </div>
                            <div class="form-group">
                                <label for="loginPassword" class="form-label">كلمة المرور</label>
                                <input type="password" id="loginPassword" class="input-field" required>
                            </div>
                            <div class="form-group">
                                <label class="flex items-center">
                                    <input type="checkbox" id="rememberMe" class="ml-2">
                                    <span class="text-sm text-text-secondary">تذكرني</span>
                                </label>
                            </div>
                            <div class="flex gap-3">
                                <button type="submit" class="btn-primary flex-1">تسجيل دخول</button>
                                <button type="button" onclick="userManager.showRegisterForm()" class="btn-secondary flex-1">إنشاء حساب</button>
                            </div>
                        </form>

                        <!-- Register Form -->
                        <form id="registerForm" class="hidden" onsubmit="userManager.handleRegister(event)">
                            <div class="form-group">
                                <label for="registerName" class="form-label">الاسم الكامل</label>
                                <input type="text" id="registerName" class="input-field" required>
                            </div>
                            <div class="form-group">
                                <label for="registerEmail" class="form-label">البريد الإلكتروني</label>
                                <input type="email" id="registerEmail" class="input-field" required>
                            </div>
                            <div class="form-group">
                                <label for="registerPassword" class="form-label">كلمة المرور</label>
                                <input type="password" id="registerPassword" class="input-field" required>
                            </div>
                            <div class="form-group">
                                <label for="confirmPassword" class="form-label">تأكيد كلمة المرور</label>
                                <input type="password" id="confirmPassword" class="input-field" required>
                            </div>
                            <div class="flex gap-3">
                                <button type="submit" class="btn-primary flex-1">إنشاء حساب</button>
                                <button type="button" onclick="userManager.showLoginForm()" class="btn-secondary flex-1">تسجيل دخول</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // Show login modal
    showLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.add('active');
            this.showLoginForm();
        }
    }

    // Close login modal
    closeLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Show login form
    showLoginForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const modalTitle = document.getElementById('modalTitle');

        if (loginForm && registerForm && modalTitle) {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
            modalTitle.textContent = 'تسجيل دخول';
        }
    }

    // Show register form
    showRegisterForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const modalTitle = document.getElementById('modalTitle');

        if (loginForm && registerForm && modalTitle) {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
            modalTitle.textContent = 'إنشاء حساب جديد';
        }
    }

    // Handle login
    handleLogin(event) {
        event.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Simple validation (in real app, this would be server-side)
        const users = JSON.parse(localStorage.getItem('tripSplitUsers') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            if (rememberMe) {
                localStorage.setItem('tripSplitUser', JSON.stringify(user));
            } else {
                sessionStorage.setItem('tripSplitUser', JSON.stringify(user));
            }
            this.closeLoginModal();
            this.showUserProfile();
            this.showNotification('تم تسجيل الدخول بنجاح', 'success');
        } else {
            this.showNotification('بيانات الدخول غير صحيحة', 'error');
        }
    }

    // Handle registration
    handleRegister(event) {
        event.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) {
            this.showNotification('كلمات المرور غير متطابقة', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('tripSplitUsers') || '[]');
        
        if (users.find(u => u.email === email)) {
            this.showNotification('البريد الإلكتروني مستخدم بالفعل', 'error');
            return;
        }

        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('tripSplitUsers', JSON.stringify(users));
        
        this.currentUser = newUser;
        localStorage.setItem('tripSplitUser', JSON.stringify(newUser));
        
        this.closeLoginModal();
        this.showUserProfile();
        this.showNotification('تم إنشاء الحساب بنجاح', 'success');
    }

    // Logout
    logout() {
        this.currentUser = null;
        localStorage.removeItem('tripSplitUser');
        sessionStorage.removeItem('tripSplitUser');
        this.showLoginButton();
        this.showNotification('تم تسجيل الخروج بنجاح', 'success');
        
        // Redirect to homepage if on my-trips page
        if (window.location.pathname.includes('my-trips.html')) {
            window.location.href = 'homepage.html';
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification fixed top-4 left-4 px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-all duration-300 ${
            type === 'success' ? 'bg-success text-white' : 
            type === 'error' ? 'bg-error text-white' : 
            'bg-primary text-white'
        }`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        // Hide notification after 3 seconds
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is logged in
    isLoggedIn() {
        return this.currentUser !== null;
    }
}

// Initialize user manager when DOM is loaded
let userManager;

// Multiple initialization methods to ensure it works across different loading scenarios
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        userManager = new UserManager();
    });
} else {
    // DOM is already loaded
    userManager = new UserManager();
}

// Also initialize on window load as a fallback
window.addEventListener('load', function() {
    if (!userManager) {
        userManager = new UserManager();
    }
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UserManager;
}