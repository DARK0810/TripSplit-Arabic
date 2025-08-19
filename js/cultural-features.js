/**
 * Cultural Features Management System
 * Handles prayer times, gift management, and family dynamics
 */

class CulturalFeaturesManager {
    constructor() {
        this.currentTrip = null;
        this.prayerTimes = {};
        this.gifts = [];
        this.familyRoles = {};
        this.notifications = [];
        this.location = { city: 'الرياض', country: 'المملكة العربية السعودية' };
        
        this.init();
    }

    init() {
        this.loadTripData();
        this.loadPrayerTimes();
        this.loadGifts();
        this.loadFamilyRoles();
        this.bindEvents();
        this.updateUI();
        this.startPrayerTimeUpdates();
    }

    loadTripData() {
        // Load current trip data from localStorage or API
        const tripData = localStorage.getItem('currentTrip');
        if (tripData) {
            this.currentTrip = JSON.parse(tripData);
        } else {
            // Mock data for demonstration
            this.currentTrip = {
                id: 'trip-001',
                name: 'رحلة العمرة - رمضان 2024',
                type: 'umrah',
                participants: [
                    { id: 'p1', name: 'أحمد محمد', role: 'head', phone: '+966501234567' },
                    { id: 'p2', name: 'فاطمة علي', role: 'spouse', phone: '+966501234568' },
                    { id: 'p3', name: 'سارة أحمد', role: 'adult_child', phone: '+966501234569' },
                    { id: 'p4', name: 'عبدالله محمد', role: 'adult_child', phone: '+966501234570' },
                    { id: 'p5', name: 'نورا أحمد', role: 'child', age: 12 },
                    { id: 'p6', name: 'يوسف أحمد', role: 'child', age: 8 },
                    { id: 'p7', name: 'مريم أحمد', role: 'child', age: 5 },
                    { id: 'p8', name: 'عمر أحمد', role: 'child', age: 3 }
                ],
                startDate: '2024-03-15',
                endDate: '2024-03-25',
                destination: 'مكة المكرمة والمدينة المنورة'
            };
        }
    }

    loadPrayerTimes() {
        // In a real app, this would fetch from an Islamic prayer times API
        const today = new Date();
        this.prayerTimes = {
            fajr: { time: '05:15', name: 'الفجر', icon: 'fas fa-sun', color: 'orange' },
            sunrise: { time: '06:42', name: 'الشروق', icon: 'fas fa-sun', color: 'yellow' },
            dhuhr: { time: '12:18', name: 'الظهر', icon: 'fas fa-sun', color: 'blue' },
            asr: { time: '15:45', name: 'العصر', icon: 'fas fa-sun', color: 'green' },
            maghrib: { time: '18:30', name: 'المغرب', icon: 'fas fa-moon', color: 'purple' },
            isha: { time: '20:00', name: 'العشاء', icon: 'fas fa-star', color: 'indigo' }
        };
        
        this.updatePrayerTimeCountdowns();
    }

    loadGifts() {
        const savedGifts = localStorage.getItem('tripGifts');
        if (savedGifts) {
            this.gifts = JSON.parse(savedGifts);
        } else {
            // Mock data
            this.gifts = [
                {
                    id: 'gift-1',
                    category: 'host',
                    description: 'عطور وحلويات للمضيف',
                    amount: 250,
                    participants: ['p1', 'p2', 'p3', 'p4'],
                    date: new Date().toISOString(),
                    status: 'purchased'
                },
                {
                    id: 'gift-2',
                    category: 'religious',
                    description: 'مصاحف صغيرة للتوزيع',
                    amount: 180,
                    participants: ['p1', 'p2', 'p3'],
                    date: new Date().toISOString(),
                    status: 'purchased'
                },
                {
                    id: 'gift-3',
                    category: 'family',
                    description: 'ألعاب للأطفال في العائلة',
                    amount: 320,
                    participants: ['p1', 'p2', 'p3', 'p4', 'p5'],
                    date: new Date().toISOString(),
                    status: 'planned'
                }
            ];
        }
    }

    loadFamilyRoles() {
        const savedRoles = localStorage.getItem('familyRoles');
        if (savedRoles) {
            this.familyRoles = JSON.parse(savedRoles);
        } else {
            // Default family role settings
            this.familyRoles = {
                childPrivacy: true,
                headApproval: true,
                incomeBasedSplit: false,
                approvalLimit: 500,
                childExpenseSplit: 'parents',
                familyLanguage: 'ar'
            };
        }
    }

    bindEvents() {
        // Navigation
        document.getElementById('backBtn')?.addEventListener('click', () => {
            window.history.back();
        });

        // User menu
        document.getElementById('userMenuBtn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            const menu = document.getElementById('userMenu');
            menu.classList.toggle('hidden');
        });

        // Close user menu when clicking outside
        document.addEventListener('click', () => {
            document.getElementById('userMenu')?.classList.add('hidden');
        });

        // Prayer settings
        document.getElementById('prayerSettingsBtn')?.addEventListener('click', () => {
            this.showPrayerSettings();
        });

        document.getElementById('locationBtn')?.addEventListener('click', () => {
            this.showLocationSettings();
        });

        // Gift management
        document.getElementById('addGiftBtn')?.addEventListener('click', () => {
            this.showAddGiftModal();
        });

        document.getElementById('giftManagementBtn')?.addEventListener('click', () => {
            this.showAddGiftModal();
        });

        // Family management
        document.getElementById('manageFamilyBtn')?.addEventListener('click', () => {
            this.showFamilyManagement();
        });

        document.getElementById('familySettingsBtn')?.addEventListener('click', () => {
            this.showFamilyManagement();
        });

        // Modal events
        this.bindModalEvents();

        // Settings toggles
        this.bindSettingsEvents();

        // Notifications
        document.getElementById('notificationsBtn')?.addEventListener('click', () => {
            this.showNotifications();
        });
    }

    bindModalEvents() {
        // Add Gift Modal
        const addGiftModal = document.getElementById('addGiftModal');
        const closeAddGiftModal = document.getElementById('closeAddGiftModal');
        const cancelAddGift = document.getElementById('cancelAddGift');
        const addGiftForm = document.getElementById('addGiftForm');

        closeAddGiftModal?.addEventListener('click', () => {
            this.hideAddGiftModal();
        });

        cancelAddGift?.addEventListener('click', () => {
            this.hideAddGiftModal();
        });

        addGiftForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddGift();
        });

        // Close modal when clicking overlay
        document.getElementById('overlay')?.addEventListener('click', () => {
            this.hideAddGiftModal();
            this.hideNotifications();
        });
    }

    bindSettingsEvents() {
        // Prayer settings
        document.getElementById('prayerReminders')?.addEventListener('change', (e) => {
            this.updateSetting('prayerReminders', e.target.checked);
        });

        document.getElementById('silentDuringPrayer')?.addEventListener('change', (e) => {
            this.updateSetting('silentDuringPrayer', e.target.checked);
        });

        document.getElementById('reminderTime')?.addEventListener('change', (e) => {
            this.updateSetting('reminderTime', parseInt(e.target.value));
        });

        // Gift settings
        document.getElementById('giftSuggestions')?.addEventListener('change', (e) => {
            this.updateSetting('giftSuggestions', e.target.checked);
        });

        document.getElementById('autoDistributeGifts')?.addEventListener('change', (e) => {
            this.updateSetting('autoDistributeGifts', e.target.checked);
        });

        // Family settings
        document.getElementById('childPrivacy')?.addEventListener('change', (e) => {
            this.familyRoles.childPrivacy = e.target.checked;
            this.saveFamilyRoles();
        });

        document.getElementById('headApproval')?.addEventListener('change', (e) => {
            this.familyRoles.headApproval = e.target.checked;
            this.saveFamilyRoles();
        });

        document.getElementById('incomeBasedSplit')?.addEventListener('change', (e) => {
            this.familyRoles.incomeBasedSplit = e.target.checked;
            this.saveFamilyRoles();
        });

        document.getElementById('approvalLimit')?.addEventListener('change', (e) => {
            this.familyRoles.approvalLimit = parseInt(e.target.value);
            this.saveFamilyRoles();
        });

        document.getElementById('childExpenseSplit')?.addEventListener('change', (e) => {
            this.familyRoles.childExpenseSplit = e.target.value;
            this.saveFamilyRoles();
        });

        document.getElementById('familyLanguage')?.addEventListener('change', (e) => {
            this.familyRoles.familyLanguage = e.target.value;
            this.saveFamilyRoles();
        });
    }

    updateUI() {
        this.updatePrayerTimesDisplay();
        this.updateGiftsDisplay();
        this.updateFamilyDisplay();
        this.updateNotificationCount();
    }

    updatePrayerTimesDisplay() {
        // Update next prayer time in header card
        const nextPrayer = this.getNextPrayer();
        if (nextPrayer) {
            document.getElementById('nextPrayerTime').textContent = nextPrayer.time;
            document.getElementById('nextPrayerName').textContent = nextPrayer.name;
        }

        // Update prayer times list with countdowns
        this.updatePrayerTimeCountdowns();
    }

    updateGiftsDisplay() {
        // Update gift counts in header cards
        const giftCounts = this.getGiftCounts();
        document.getElementById('totalGifts').textContent = this.gifts.length;

        // Update gift category counts
        document.querySelectorAll('.gift-category-card').forEach(card => {
            const category = card.dataset.category;
            const count = giftCounts[category] || 0;
            const badge = card.querySelector('.text-xs');
            if (badge) {
                badge.textContent = `${count} ${count === 1 ? 'هدية' : 'هدايا'}`;
            }
        });

        // Update recent gifts list
        this.updateRecentGiftsList();
    }

    updateFamilyDisplay() {
        // Update family member counts
        const familyCounts = this.getFamilyCounts();
        document.getElementById('familyMembers').textContent = this.currentTrip.participants.length;

        // Update role cards
        document.querySelectorAll('.family-role-card').forEach(card => {
            const roleText = card.querySelector('h3').textContent;
            let count = 0;
            
            if (roleText.includes('رب الأسرة')) {
                count = familyCounts.head;
            } else if (roleText.includes('ربة المنزل')) {
                count = familyCounts.spouse;
            } else if (roleText.includes('الأبناء البالغون')) {
                count = familyCounts.adult_children;
            } else if (roleText.includes('الأطفال')) {
                count = familyCounts.children;
            }
            
            const badge = card.querySelector('.text-xs');
            if (badge) {
                badge.textContent = `${count} ${count === 1 ? 'شخص' : 'أشخاص'}`;
            }
        });
    }

    getNextPrayer() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        const prayerOrder = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
        
        for (const prayerKey of prayerOrder) {
            const prayer = this.prayerTimes[prayerKey];
            const [hours, minutes] = prayer.time.split(':').map(Number);
            const prayerTime = hours * 60 + minutes;
            
            if (prayerTime > currentTime) {
                return prayer;
            }
        }
        
        // If no prayer found today, return tomorrow's Fajr
        return this.prayerTimes.fajr;
    }

    updatePrayerTimeCountdowns() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        document.querySelectorAll('.prayer-time-item').forEach((item, index) => {
            const prayerKeys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
            const prayerKey = prayerKeys[index];
            const prayer = this.prayerTimes[prayerKey];
            
            if (prayer) {
                const [hours, minutes] = prayer.time.split(':').map(Number);
                const prayerTime = hours * 60 + minutes;
                const timeDiff = prayerTime - currentTime;
                
                const countdownElement = item.querySelector('.text-xs.text-gray-500');
                if (countdownElement) {
                    if (timeDiff > 0) {
                        const hoursLeft = Math.floor(timeDiff / 60);
                        const minutesLeft = timeDiff % 60;
                        
                        if (hoursLeft > 0) {
                            countdownElement.textContent = `باقي ${hoursLeft} ${hoursLeft === 1 ? 'ساعة' : 'ساعات'}`;
                        } else {
                            countdownElement.textContent = `باقي ${minutesLeft} ${minutesLeft === 1 ? 'دقيقة' : 'دقائق'}`;
                        }
                    } else {
                        countdownElement.textContent = 'انتهت';
                    }
                }
            }
        });
    }

    getGiftCounts() {
        const counts = {
            host: 0,
            religious: 0,
            family: 0,
            souvenirs: 0,
            other: 0
        };
        
        this.gifts.forEach(gift => {
            counts[gift.category] = (counts[gift.category] || 0) + 1;
        });
        
        return counts;
    }

    getFamilyCounts() {
        const counts = {
            head: 0,
            spouse: 0,
            adult_children: 0,
            children: 0
        };
        
        this.currentTrip.participants.forEach(participant => {
            if (participant.role === 'head') {
                counts.head++;
            } else if (participant.role === 'spouse') {
                counts.spouse++;
            } else if (participant.role === 'adult_child') {
                counts.adult_children++;
            } else if (participant.role === 'child') {
                counts.children++;
            }
        });
        
        return counts;
    }

    updateRecentGiftsList() {
        const recentGiftsContainer = document.getElementById('recentGifts');
        if (!recentGiftsContainer) return;
        
        const recentGifts = this.gifts.slice(-3).reverse();
        
        recentGiftsContainer.innerHTML = recentGifts.map(gift => {
            const categoryInfo = this.getGiftCategoryInfo(gift.category);
            const participantCount = gift.participants.length;
            
            return `
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div class="flex items-center">
                        <div class="w-8 h-8 ${categoryInfo.bgColor} rounded-full flex items-center justify-center ml-3">
                            <i class="${categoryInfo.icon} ${categoryInfo.textColor} text-sm"></i>
                        </div>
                        <div>
                            <div class="text-sm font-medium text-gray-900">${gift.description}</div>
                            <div class="text-xs text-gray-600">${categoryInfo.name}</div>
                        </div>
                    </div>
                    <div class="text-left">
                        <div class="text-sm font-semibold text-gray-900">${gift.amount} ريال</div>
                        <div class="text-xs text-gray-500">مشترك: ${participantCount} ${participantCount === 1 ? 'شخص' : 'أشخاص'}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    getGiftCategoryInfo(category) {
        const categoryMap = {
            host: { name: 'هدية للمضيف', icon: 'fas fa-home', bgColor: 'bg-green-100', textColor: 'text-green-600' },
            religious: { name: 'هدية دينية', icon: 'fas fa-mosque', bgColor: 'bg-purple-100', textColor: 'text-purple-600' },
            family: { name: 'هدية عائلية', icon: 'fas fa-users', bgColor: 'bg-blue-100', textColor: 'text-blue-600' },
            souvenirs: { name: 'تذكارات', icon: 'fas fa-camera', bgColor: 'bg-yellow-100', textColor: 'text-yellow-600' },
            other: { name: 'أخرى', icon: 'fas fa-gift', bgColor: 'bg-gray-100', textColor: 'text-gray-600' }
        };
        
        return categoryMap[category] || categoryMap.other;
    }

    showAddGiftModal() {
        const modal = document.getElementById('addGiftModal');
        const overlay = document.getElementById('overlay');
        
        modal.classList.remove('hidden');
        overlay.classList.remove('hidden');
        
        // Reset form
        document.getElementById('addGiftForm').reset();
        
        // Populate participants
        this.populateGiftParticipants();
    }

    hideAddGiftModal() {
        const modal = document.getElementById('addGiftModal');
        const overlay = document.getElementById('overlay');
        
        modal.classList.add('hidden');
        overlay.classList.add('hidden');
    }

    populateGiftParticipants() {
        const container = document.querySelector('#addGiftModal .space-y-2');
        if (!container) return;
        
        const adultParticipants = this.currentTrip.participants.filter(p => p.role !== 'child');
        
        container.innerHTML = adultParticipants.map(participant => `
            <label class="flex items-center">
                <input type="checkbox" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500 ml-2" value="${participant.id}" checked>
                <span class="text-sm text-gray-700">${participant.name}</span>
            </label>
        `).join('');
    }

    handleAddGift() {
        const form = document.getElementById('addGiftForm');
        const formData = new FormData(form);
        
        const category = document.getElementById('giftCategory').value;
        const description = document.getElementById('giftDescription').value;
        const amount = parseFloat(document.getElementById('giftAmount').value);
        
        // Get selected participants
        const selectedParticipants = [];
        document.querySelectorAll('#addGiftModal input[type="checkbox"]:checked').forEach(checkbox => {
            selectedParticipants.push(checkbox.value);
        });
        
        if (!description || !amount || selectedParticipants.length === 0) {
            this.showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }
        
        const newGift = {
            id: `gift-${Date.now()}`,
            category,
            description,
            amount,
            participants: selectedParticipants,
            date: new Date().toISOString(),
            status: 'planned'
        };
        
        this.gifts.push(newGift);
        this.saveGifts();
        this.updateGiftsDisplay();
        this.hideAddGiftModal();
        
        this.showNotification('تم إضافة الهدية بنجاح', 'success');
    }

    showPrayerSettings() {
        this.showNotification('إعدادات أوقات الصلاة متاحة في القسم أدناه', 'info');
    }

    showLocationSettings() {
        // In a real app, this would show a location picker
        this.showNotification('سيتم إضافة إعدادات الموقع قريباً', 'info');
    }

    showFamilyManagement() {
        this.showNotification('إعدادات العائلة متاحة في القسم أدناه', 'info');
    }

    showNotifications() {
        const panel = document.getElementById('notificationsPanel');
        const overlay = document.getElementById('overlay');
        
        panel.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        
        this.populateNotifications();
        
        // Close notifications
        document.getElementById('closeNotifications')?.addEventListener('click', () => {
            this.hideNotifications();
        });
    }

    hideNotifications() {
        const panel = document.getElementById('notificationsPanel');
        const overlay = document.getElementById('overlay');
        
        panel.classList.add('translate-x-full');
        overlay.classList.add('hidden');
    }

    populateNotifications() {
        const container = document.getElementById('notificationsList');
        if (!container) return;
        
        // Generate sample notifications
        const notifications = [
            {
                id: 1,
                type: 'prayer',
                title: 'تذكير صلاة المغرب',
                message: 'باقي 30 دقيقة على صلاة المغرب',
                time: new Date(Date.now() - 5 * 60000),
                icon: 'fas fa-mosque',
                color: 'text-purple-600'
            },
            {
                id: 2,
                type: 'gift',
                title: 'هدية جديدة مضافة',
                message: 'تم إضافة هدية للمضيف بقيمة 250 ريال',
                time: new Date(Date.now() - 15 * 60000),
                icon: 'fas fa-gift',
                color: 'text-pink-600'
            },
            {
                id: 3,
                type: 'family',
                title: 'موافقة مطلوبة',
                message: 'مصروف كبير يحتاج موافقة رب الأسرة',
                time: new Date(Date.now() - 30 * 60000),
                icon: 'fas fa-user-check',
                color: 'text-blue-600'
            }
        ];
        
        container.innerHTML = notifications.map(notification => `
            <div class="flex items-start space-x-3 space-x-reverse p-3 bg-gray-50 rounded-lg">
                <div class="w-8 h-8 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <i class="${notification.icon} ${notification.color} text-sm"></i>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="text-sm font-medium text-gray-900">${notification.title}</div>
                    <div class="text-xs text-gray-600 mt-1">${notification.message}</div>
                    <div class="text-xs text-gray-400 mt-1">${this.formatTimeAgo(notification.time)}</div>
                </div>
            </div>
        `).join('');
    }

    updateNotificationCount() {
        const count = 3; // Mock count
        const badge = document.getElementById('notificationCount');
        if (badge) {
            if (count > 0) {
                badge.textContent = count;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }
    }

    formatTimeAgo(date) {
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) {
            return 'الآن';
        } else if (diffInMinutes < 60) {
            return `منذ ${diffInMinutes} ${diffInMinutes === 1 ? 'دقيقة' : 'دقائق'}`;
        } else if (diffInMinutes < 1440) {
            const hours = Math.floor(diffInMinutes / 60);
            return `منذ ${hours} ${hours === 1 ? 'ساعة' : 'ساعات'}`;
        } else {
            const days = Math.floor(diffInMinutes / 1440);
            return `منذ ${days} ${days === 1 ? 'يوم' : 'أيام'}`;
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transform translate-x-full transition-transform duration-300`;
        
        const colors = {
            success: 'bg-green-500 text-white',
            error: 'bg-red-500 text-white',
            warning: 'bg-yellow-500 text-white',
            info: 'bg-blue-500 text-white'
        };
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        notification.className += ` ${colors[type] || colors.info}`;
        
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="${icons[type] || icons.info} ml-2"></i>
                <span class="text-sm">${message}</span>
                <button class="mr-2 text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);
    }

    updateSetting(key, value) {
        // Save setting to localStorage
        const settings = JSON.parse(localStorage.getItem('culturalSettings') || '{}');
        settings[key] = value;
        localStorage.setItem('culturalSettings', JSON.stringify(settings));
        
        this.showNotification('تم حفظ الإعداد بنجاح', 'success');
    }

    saveGifts() {
        localStorage.setItem('tripGifts', JSON.stringify(this.gifts));
    }

    saveFamilyRoles() {
        localStorage.setItem('familyRoles', JSON.stringify(this.familyRoles));
    }

    startPrayerTimeUpdates() {
        // Update prayer time countdowns every minute
        setInterval(() => {
            this.updatePrayerTimeCountdowns();
            this.updatePrayerTimesDisplay();
        }, 60000);
        
        // Check for prayer time notifications
        setInterval(() => {
            this.checkPrayerNotifications();
        }, 30000);
    }

    checkPrayerNotifications() {
        const settings = JSON.parse(localStorage.getItem('culturalSettings') || '{}');
        if (!settings.prayerReminders) return;
        
        const reminderMinutes = settings.reminderTime || 10;
        const nextPrayer = this.getNextPrayer();
        
        if (nextPrayer) {
            const now = new Date();
            const [hours, minutes] = nextPrayer.time.split(':').map(Number);
            const prayerTime = new Date();
            prayerTime.setHours(hours, minutes, 0, 0);
            
            const timeDiff = (prayerTime - now) / (1000 * 60); // in minutes
            
            if (timeDiff <= reminderMinutes && timeDiff > reminderMinutes - 1) {
                this.showNotification(`تذكير: باقي ${Math.ceil(timeDiff)} دقائق على صلاة ${nextPrayer.name}`, 'info');
            }
        }
    }
}

// Prayer Times API Helper
class PrayerTimesAPI {
    static async getPrayerTimes(city, country, date = new Date()) {
        // In a real implementation, this would call an Islamic prayer times API
        // For now, return mock data
        return {
            fajr: '05:15',
            sunrise: '06:42',
            dhuhr: '12:18',
            asr: '15:45',
            maghrib: '18:30',
            isha: '20:00'
        };
    }
    
    static async getQiblaDirection(latitude, longitude) {
        // Calculate Qibla direction
        // For Riyadh, approximately 244 degrees
        return 244;
    }
}

// Gift Suggestions Helper
class GiftSuggestions {
    static getCulturalGiftSuggestions(tripType, destination) {
        const suggestions = {
            umrah: [
                { category: 'religious', item: 'مصاحف صغيرة', price: 15 },
                { category: 'religious', item: 'سجادات صلاة', price: 25 },
                { category: 'religious', item: 'تسابيح', price: 10 },
                { category: 'religious', item: 'عطور إسلامية', price: 50 },
                { category: 'souvenirs', item: 'تذكارات من الحرم', price: 20 }
            ],
            family: [
                { category: 'host', item: 'حلويات شرقية', price: 30 },
                { category: 'host', item: 'عطور', price: 40 },
                { category: 'family', item: 'ألعاب للأطفال', price: 25 },
                { category: 'family', item: 'هدايا تذكارية', price: 35 }
            ],
            weekend: [
                { category: 'host', item: 'قهوة عربية فاخرة', price: 45 },
                { category: 'host', item: 'تمور فاخرة', price: 35 },
                { category: 'souvenirs', item: 'تذكارات محلية', price: 20 }
            ]
        };
        
        return suggestions[tripType] || suggestions.family;
    }
}

// Family Role Manager
class FamilyRoleManager {
    static getDefaultRoles() {
        return {
            head: {
                name: 'رب الأسرة',
                permissions: ['approve_expenses', 'manage_budget', 'final_decisions'],
                responsibilities: ['اعتماد المصاريف الكبيرة', 'إدارة الميزانية العامة', 'اتخاذ القرارات النهائية']
            },
            spouse: {
                name: 'ربة المنزل',
                permissions: ['plan_meals', 'manage_food_expenses', 'coordinate_activities'],
                responsibilities: ['تخطيط الوجبات', 'إدارة مصاريف الطعام', 'تنسيق الأنشطة العائلية']
            },
            adult_child: {
                name: 'الأبناء البالغون',
                permissions: ['contribute_expenses', 'manage_personal_expenses', 'assist_organization'],
                responsibilities: ['المساهمة في التكاليف', 'إدارة مصاريفهم الشخصية', 'المساعدة في التنظيم']
            },
            child: {
                name: 'الأطفال',
                permissions: [],
                responsibilities: ['مصاريف منفصلة', 'أنشطة خاصة', 'هدايا وألعاب']
            }
        };
    }
    
    static calculateExpenseDistribution(amount, participants, familyRoles) {
        const distribution = {};
        
        if (familyRoles.incomeBasedSplit) {
            // Implement income-based distribution
            // This would require income data for each participant
        } else {
            // Equal distribution among adults
            const adults = participants.filter(p => p.role !== 'child');
            const sharePerAdult = amount / adults.length;
            
            adults.forEach(adult => {
                distribution[adult.id] = sharePerAdult;
            });
        }
        
        return distribution;
    }
}

// Initialize the Cultural Features Manager when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.culturalFeaturesManager = new CulturalFeaturesManager();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CulturalFeaturesManager,
        PrayerTimesAPI,
        GiftSuggestions,
        FamilyRoleManager
    };
}