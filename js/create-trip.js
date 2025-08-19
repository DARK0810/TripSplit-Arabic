// Create Trip JavaScript Functionality
class TripCreator {
    constructor() {
        this.currentStep = 1;
        this.selectedTemplate = null;
        this.tripData = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupTemplateCategories();
    }

    bindEvents() {
        // Template selection
        document.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', (e) => this.selectTemplate(e));
        });

        // Step navigation
        document.getElementById('nextStep1')?.addEventListener('click', () => this.nextStep());
        document.getElementById('nextStep2')?.addEventListener('click', () => this.nextStep());
        document.getElementById('backStep2')?.addEventListener('click', () => this.previousStep());
        document.getElementById('backStep3')?.addEventListener('click', () => this.previousStep());
        document.getElementById('createTrip')?.addEventListener('click', () => this.createTrip());

        // Form validation
        document.getElementById('tripDetailsForm')?.addEventListener('input', () => this.validateStep2());

        // Modal actions
        document.getElementById('inviteParticipants')?.addEventListener('click', () => this.inviteParticipants());
        document.getElementById('goToTrip')?.addEventListener('click', () => this.goToTrip());

        // Mobile menu
        document.getElementById('mobile-menu-btn')?.addEventListener('click', this.toggleMobileMenu);
    }

    selectTemplate(e) {
        // Remove previous selection
        document.querySelectorAll('.template-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Add selection to clicked card
        const card = e.currentTarget;
        card.classList.add('selected');
        this.selectedTemplate = card.dataset.template;

        // Enable next button
        document.getElementById('nextStep1').disabled = false;

        // Update expense categories based on template
        this.updateExpenseCategories();
    }

    setupTemplateCategories() {
        this.templateCategories = {
            umrah: [
                { id: 'transport', name: 'النقل والمواصلات', icon: 'fas fa-bus', selected: true },
                { id: 'accommodation', name: 'الإقامة', icon: 'fas fa-bed', selected: true },
                { id: 'food', name: 'الطعام والشراب', icon: 'fas fa-utensils', selected: true },
                { id: 'religious', name: 'الأنشطة الدينية', icon: 'fas fa-pray', selected: true },
                { id: 'shopping', name: 'التسوق والهدايا', icon: 'fas fa-shopping-bag', selected: true },
                { id: 'medical', name: 'الطبية والصحة', icon: 'fas fa-medkit', selected: false },
                { id: 'guides', name: 'الأدلة والجولات', icon: 'fas fa-map', selected: false },
                { id: 'misc', name: 'متنوعة', icon: 'fas fa-ellipsis-h', selected: true }
            ],
            family: [
                { id: 'transport', name: 'النقل والمواصلات', icon: 'fas fa-car', selected: true },
                { id: 'accommodation', name: 'الإقامة', icon: 'fas fa-home', selected: true },
                { id: 'food', name: 'الطعام والمطاعم', icon: 'fas fa-utensils', selected: true },
                { id: 'entertainment', name: 'الترفيه والأنشطة', icon: 'fas fa-gamepad', selected: true },
                { id: 'shopping', name: 'التسوق', icon: 'fas fa-shopping-cart', selected: true },
                { id: 'childcare', name: 'رعاية الأطفال', icon: 'fas fa-child', selected: false },
                { id: 'emergency', name: 'الطوارئ', icon: 'fas fa-first-aid', selected: false },
                { id: 'misc', name: 'متنوعة', icon: 'fas fa-ellipsis-h', selected: true }
            ],
            weekend: [
                { id: 'transport', name: 'النقل', icon: 'fas fa-car', selected: true },
                { id: 'food', name: 'الطعام والمشروبات', icon: 'fas fa-coffee', selected: true },
                { id: 'activities', name: 'الأنشطة والجولات', icon: 'fas fa-hiking', selected: true },
                { id: 'accommodation', name: 'الإقامة', icon: 'fas fa-bed', selected: false },
                { id: 'shopping', name: 'التسوق والهدايا', icon: 'fas fa-gift', selected: false },
                { id: 'misc', name: 'متنوعة', icon: 'fas fa-ellipsis-h', selected: true }
            ]
        };
    }

    updateExpenseCategories() {
        const categoriesContainer = document.getElementById('expenseCategories');
        if (!categoriesContainer || !this.selectedTemplate) return;

        const categories = this.templateCategories[this.selectedTemplate] || [];
        categoriesContainer.innerHTML = '';

        categories.forEach(category => {
            const categoryElement = document.createElement('label');
            categoryElement.className = 'flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50';
            categoryElement.innerHTML = `
                <input type="checkbox" name="categories" value="${category.id}" ${category.selected ? 'checked' : ''} class="rounded border-gray-300 text-purple-600 focus:ring-purple-500">
                <i class="${category.icon} mr-3 text-gray-600"></i>
                <span class="text-sm font-medium">${category.name}</span>
            `;
            categoriesContainer.appendChild(categoryElement);
        });
    }

    nextStep() {
        if (this.currentStep === 1 && this.validateStep1()) {
            this.showStep(2);
        } else if (this.currentStep === 2 && this.validateStep2()) {
            this.showStep(3);
            this.setupCulturalSettings();
        }
    }

    previousStep() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        }
    }

    showStep(stepNumber) {
        // Hide all steps
        document.querySelectorAll('.step-content').forEach(step => {
            step.classList.add('hidden');
        });

        // Show current step
        document.getElementById(`step${stepNumber}`).classList.remove('hidden');

        // Update step indicators
        document.querySelectorAll('.step-indicator').forEach((indicator, index) => {
            if (index + 1 <= stepNumber) {
                indicator.classList.add('active');
                indicator.querySelector('div').className = 'w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-semibold';
                indicator.querySelector('span').className = 'mr-2 text-purple-600 font-semibold';
            } else {
                indicator.classList.remove('active');
                indicator.querySelector('div').className = 'w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-semibold';
                indicator.querySelector('span').className = 'mr-2 text-gray-500';
            }
        });

        this.currentStep = stepNumber;
    }

    validateStep1() {
        return this.selectedTemplate !== null;
    }

    validateStep2() {
        const tripName = document.getElementById('tripName')?.value.trim();
        const startDate = document.getElementById('startDate')?.value;
        const endDate = document.getElementById('endDate')?.value;
        const destination = document.getElementById('destination')?.value.trim();

        const isValid = tripName && startDate && endDate && destination;
        
        // Validate date range
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            if (start >= end) {
                this.showError('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
                return false;
            }
        }

        return isValid;
    }

    setupCulturalSettings() {
        // Set default cultural settings based on template
        const prayerTimes = document.getElementById('prayerTimes');
        const giftHandling = document.getElementById('giftHandling');
        const familyDynamics = document.getElementById('familyDynamics');

        if (this.selectedTemplate === 'umrah') {
            prayerTimes.checked = true;
            giftHandling.checked = true;
            familyDynamics.checked = true;
        } else if (this.selectedTemplate === 'family') {
            prayerTimes.checked = true;
            giftHandling.checked = true;
            familyDynamics.checked = true;
        } else if (this.selectedTemplate === 'weekend') {
            prayerTimes.checked = false;
            giftHandling.checked = false;
            familyDynamics.checked = false;
        }
    }

    async createTrip() {
        try {
            // Show loading state
            const createBtn = document.getElementById('createTrip');
            const originalText = createBtn.innerHTML;
            createBtn.innerHTML = '<i class="fas fa-spinner fa-spin ml-2"></i>جاري الإنشاء...';
            createBtn.disabled = true;

            // Collect all trip data
            this.tripData = {
                template: this.selectedTemplate,
                name: document.getElementById('tripName').value.trim(),
                startDate: document.getElementById('startDate').value,
                endDate: document.getElementById('endDate').value,
                destination: document.getElementById('destination').value.trim(),
                description: document.getElementById('tripDescription').value.trim(),
                currency: document.getElementById('currency').value,
                categories: Array.from(document.querySelectorAll('input[name="categories"]:checked')).map(cb => cb.value),
                settings: {
                    prayerTimes: document.getElementById('prayerTimes').checked,
                    giftHandling: document.getElementById('giftHandling').checked,
                    familyDynamics: document.getElementById('familyDynamics').checked,
                    expenseVisibility: document.getElementById('expenseVisibility').value,
                    allowGuestInvites: document.getElementById('allowGuestInvites').checked
                },
                createdAt: new Date().toISOString(),
                id: this.generateTripId()
            };

            // Save to localStorage (in real app, this would be an API call)
            this.saveTripData();

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Show success modal
            document.getElementById('successModal').classList.remove('hidden');

            // Reset button
            createBtn.innerHTML = originalText;
            createBtn.disabled = false;

        } catch (error) {
            console.error('Error creating trip:', error);
            this.showError('حدث خطأ أثناء إنشاء الرحلة. يرجى المحاولة مرة أخرى.');
        }
    }

    generateTripId() {
        return 'trip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    saveTripData() {
        // Get existing trips
        const existingTrips = JSON.parse(localStorage.getItem('tripsplit_trips') || '[]');
        
        // Add new trip
        existingTrips.push(this.tripData);
        
        // Save back to localStorage
        localStorage.setItem('tripsplit_trips', JSON.stringify(existingTrips));
        
        // Save current trip ID for easy access
        localStorage.setItem('tripsplit_current_trip', this.tripData.id);
    }

    inviteParticipants() {
        // Close modal
        document.getElementById('successModal').classList.add('hidden');
        
        // Redirect to invite page (to be created)
        window.location.href = `invite_participants.html?trip=${this.tripData.id}`;
    }

    goToTrip() {
        // Close modal
        document.getElementById('successModal').classList.add('hidden');
        
        // Redirect to trip dashboard (to be created)
        window.location.href = `trip_dashboard.html?trip=${this.tripData.id}`;
    }

    showError(message) {
        // Create error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        errorDiv.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-exclamation-triangle ml-2"></i>
                <span>${message}</span>
                <button class="mr-4 text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentElement) {
                errorDiv.remove();
            }
        }, 5000);
    }

    toggleMobileMenu() {
        // Mobile menu functionality (to be implemented)
        console.log('Mobile menu toggle');
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TripCreator();
});

// Prayer times functionality for cultural sensitivity
class PrayerTimesManager {
    constructor() {
        this.prayerTimes = {
            fajr: '05:30',
            dhuhr: '12:15',
            asr: '15:45',
            maghrib: '18:20',
            isha: '19:50'
        };
    }

    getCurrentPrayerTime() {
        const now = new Date();
        const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        
        for (const [prayer, time] of Object.entries(this.prayerTimes)) {
            if (currentTime < time) {
                return { next: prayer, time: time };
            }
        }
        
        return { next: 'fajr', time: this.prayerTimes.fajr };
    }

    getTimeUntilNextPrayer() {
        const next = this.getCurrentPrayerTime();
        const now = new Date();
        const nextPrayerTime = new Date();
        const [hours, minutes] = next.time.split(':').map(Number);
        
        nextPrayerTime.setHours(hours, minutes, 0, 0);
        
        if (nextPrayerTime <= now) {
            nextPrayerTime.setDate(nextPrayerTime.getDate() + 1);
        }
        
        const diff = nextPrayerTime - now;
        const hoursLeft = Math.floor(diff / (1000 * 60 * 60));
        const minutesLeft = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        
        return { hours: hoursLeft, minutes: minutesLeft };
    }
}

// Cultural features helper
class CulturalFeatures {
    static getGiftSuggestions(occasion) {
        const suggestions = {
            umrah: ['مسابح', 'مصاحف', 'عطور', 'تمر المدينة', 'ماء زمزم'],
            family: ['ألعاب للأطفال', 'حلويات محلية', 'هدايا تذكارية', 'ملابس تقليدية'],
            weekend: ['هدايا تذكارية', 'منتجات محلية', 'صور فوتوغرافية', 'حرف يدوية']
        };
        
        return suggestions[occasion] || suggestions.family;
    }

    static getFamilyRoles() {
        return {
            father: 'رب الأسرة - المسؤول الرئيسي',
            mother: 'ربة المنزل - منسقة الأنشطة',
            elder_son: 'الابن الأكبر - مساعد في التنظيم',
            elder_daughter: 'الابنة الكبرى - مساعدة في رعاية الصغار',
            children: 'الأطفال - المشاركون',
            elderly: 'كبار السن - ضيوف الشرف'
        };
    }

    static getLocalPaymentMethods(country = 'SA') {
        const methods = {
            SA: ['STC Pay', 'تحويل بنكي', 'نقدي', 'Apple Pay', 'مدى'],
            AE: ['Emirates NBD', 'ADCB', 'تحويل بنكي', 'نقدي', 'Apple Pay'],
            KW: ['K-Net', 'تحويل بنكي', 'نقدي'],
            QA: ['QNB', 'تحويل بنكي', 'نقدي'],
            default: ['تحويل بنكي', 'نقدي', 'PayPal']
        };
        
        return methods[country] || methods.default;
    }
}