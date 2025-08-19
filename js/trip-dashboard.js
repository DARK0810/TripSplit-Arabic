// Trip Dashboard JavaScript for Organizer Interface
class TripDashboard {
    constructor() {
        this.tripData = null;
        this.participants = [];
        this.expenses = [];
        this.activities = [];
        this.notifications = [];
        this.init();
    }

    init() {
        this.loadTripData();
        this.loadParticipants();
        this.loadExpenses();
        this.loadActivities();
        this.loadNotifications();
        this.bindEvents();
        this.updateUI();
        this.startRealTimeUpdates();
    }

    loadTripData() {
        const urlParams = new URLSearchParams(window.location.search);
        const tripId = urlParams.get('trip');
        
        if (tripId) {
            const trips = JSON.parse(localStorage.getItem('tripsplit_trips') || '[]');
            this.tripData = trips.find(trip => trip.id === tripId);
        }
        
        // Fallback to demo data if no trip found
        if (!this.tripData) {
            this.tripData = {
                id: 'demo-trip-1',
                name: 'رحلة العمرة الشتوية',
                destination: 'مكة المكرمة والمدينة المنورة',
                startDate: '2024-12-15',
                endDate: '2024-12-22',
                type: 'umrah',
                status: 'active',
                currency: 'SAR',
                organizer: 'me',
                settings: {
                    prayerReminders: true,
                    giftTracking: true,
                    whatsappNotifications: true,
                    allowReviewers: false
                },
                createdAt: new Date().toISOString()
            };
        }
        
        this.updateTripHeader();
    }

    updateTripHeader() {
        if (!this.tripData) return;
        
        document.getElementById('tripName').textContent = this.tripData.name;
        document.getElementById('tripDestination').textContent = this.tripData.destination;
        
        const startDate = new Date(this.tripData.startDate).toLocaleDateString('ar-SA');
        const endDate = new Date(this.tripData.endDate).toLocaleDateString('ar-SA');
        document.getElementById('tripDates').textContent = `${startDate} - ${endDate}`;
        
        // Update trip icon based on type
        const iconMap = {
            'umrah': 'fas fa-mosque',
            'family': 'fas fa-home',
            'weekend': 'fas fa-calendar-weekend',
            'business': 'fas fa-briefcase',
            'other': 'fas fa-suitcase-rolling'
        };
        
        const tripIcon = document.getElementById('tripIcon');
        if (tripIcon) {
            tripIcon.className = iconMap[this.tripData.type] || iconMap['other'] + ' text-white text-2xl';
        }
        
        // Update status
        const statusElement = document.getElementById('tripStatus');
        const statusMap = {
            'planning': { text: 'في التخطيط', class: 'bg-yellow-100 text-yellow-800', icon: 'fas fa-clock' },
            'active': { text: 'نشطة', class: 'bg-green-100 text-green-800', icon: 'fas fa-check-circle' },
            'completed': { text: 'مكتملة', class: 'bg-blue-100 text-blue-800', icon: 'fas fa-flag-checkered' },
            'cancelled': { text: 'ملغية', class: 'bg-red-100 text-red-800', icon: 'fas fa-times-circle' }
        };
        
        const status = statusMap[this.tripData.status] || statusMap['planning'];
        statusElement.className = `status-badge px-3 py-1 ${status.class} rounded-full text-sm font-medium`;
        statusElement.innerHTML = `<i class="${status.icon} ml-1"></i>${status.text}`;
    }

    loadParticipants() {
        if (!this.tripData) return;
        
        const participantKey = `tripsplit_participants_${this.tripData.id}`;
        this.participants = JSON.parse(localStorage.getItem(participantKey) || '[]');
        
        // Add demo participants if none exist
        if (this.participants.length === 0) {
            this.participants = [
                {
                    id: 'participant-1',
                    name: 'أحمد محمد',
                    phone: '+966501234567',
                    status: 'confirmed',
                    role: 'participant',
                    joinedAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
                },
                {
                    id: 'participant-2',
                    name: 'فاطمة علي',
                    phone: '+966507654321',
                    status: 'confirmed',
                    role: 'participant',
                    joinedAt: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
                },
                {
                    id: 'participant-3',
                    name: 'سارة أحمد',
                    phone: '+966509876543',
                    status: 'pending',
                    role: 'participant',
                    invitedAt: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
                }
            ];
        }
        
        this.renderParticipants();
    }

    renderParticipants() {
        const participantsList = document.getElementById('participantsList');
        const participantCount = document.getElementById('participantCount');
        
        if (!participantsList) return;
        
        // Clear existing participants (except organizer)
        const organizerElement = participantsList.querySelector('.organizer');
        participantsList.innerHTML = '';
        
        // Add organizer first
        const organizerDiv = document.createElement('div');
        organizerDiv.className = 'organizer flex items-center justify-between p-3 bg-gray-50 rounded-lg';
        organizerDiv.innerHTML = `
            <div class="flex items-center">
                <div class="participant-avatar w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                    <i class="fas fa-crown text-purple-600 text-sm"></i>
                </div>
                <div>
                    <div class="text-sm font-medium text-gray-900">أنت (المنظم)</div>
                    <div class="text-xs text-gray-600">منظم الرحلة</div>
                </div>
            </div>
            <span class="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">مؤكد</span>
        `;
        participantsList.appendChild(organizerDiv);
        
        // Add participants
        this.participants.forEach((participant, index) => {
            const participantDiv = document.createElement('div');
            participantDiv.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
            
            const avatarColors = ['bg-blue-100 text-blue-600', 'bg-pink-100 text-pink-600', 'bg-yellow-100 text-yellow-600', 'bg-green-100 text-green-600'];
            const avatarColor = avatarColors[index % avatarColors.length];
            
            const statusMap = {
                'confirmed': { text: 'مؤكد', class: 'bg-green-100 text-green-800' },
                'pending': { text: 'معلق', class: 'bg-yellow-100 text-yellow-800' },
                'declined': { text: 'رفض', class: 'bg-red-100 text-red-800' }
            };
            
            const status = statusMap[participant.status] || statusMap['pending'];
            
            participantDiv.innerHTML = `
                <div class="flex items-center">
                    <div class="participant-avatar w-10 h-10 ${avatarColor} rounded-full flex items-center justify-center ml-3">
                        <i class="fas fa-user text-sm"></i>
                    </div>
                    <div>
                        <div class="text-sm font-medium text-gray-900">${participant.name}</div>
                        <div class="text-xs text-gray-600">${participant.role === 'reviewer' ? 'مراجع' : 'مشارك'}</div>
                    </div>
                </div>
                <span class="px-2 py-1 ${status.class} rounded-full text-xs font-medium">${status.text}</span>
            `;
            
            participantsList.appendChild(participantDiv);
        });
        
        // Update participant count
        const totalParticipants = this.participants.filter(p => p.status === 'confirmed').length + 1; // +1 for organizer
        participantCount.textContent = `${totalParticipants} أشخاص`;
    }

    loadExpenses() {
        if (!this.tripData) return;
        
        const expenseKey = `tripsplit_expenses_${this.tripData.id}`;
        this.expenses = JSON.parse(localStorage.getItem(expenseKey) || '[]');
        
        // Add demo expenses if none exist
        if (this.expenses.length === 0) {
            this.expenses = [
                {
                    id: 'expense-1',
                    description: 'غداء في مطعم البيك',
                    amount: 45.50,
                    category: 'food',
                    date: new Date().toISOString().split('T')[0],
                    participants: ['me', 'participant-1'],
                    addedBy: 'participant-1',
                    addedAt: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
                    method: 'manual',
                    status: 'approved'
                },
                {
                    id: 'expense-2',
                    description: 'فندق الحرم',
                    amount: 800.00,
                    category: 'accommodation',
                    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // yesterday
                    participants: ['me', 'participant-1', 'participant-2'],
                    addedBy: 'me',
                    addedAt: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
                    method: 'receipt',
                    status: 'approved'
                },
                {
                    id: 'expense-3',
                    description: 'تاكسي من المطار',
                    amount: 120.00,
                    category: 'transport',
                    date: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
                    participants: ['me', 'participant-1', 'participant-2'],
                    addedBy: 'me',
                    addedAt: new Date(Date.now() - 172800000).toISOString(),
                    method: 'manual',
                    status: 'approved'
                },
                {
                    id: 'expense-4',
                    description: 'مشتريات من الحرم',
                    amount: 150.00,
                    category: 'shopping',
                    date: new Date().toISOString().split('T')[0],
                    participants: ['me', 'participant-2'],
                    addedBy: 'participant-2',
                    addedAt: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
                    method: 'receipt',
                    status: 'pending'
                }
            ];
        }
        
        this.updateExpenseOverview();
    }

    updateExpenseOverview() {
        const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const confirmedParticipants = this.participants.filter(p => p.status === 'confirmed').length + 1; // +1 for organizer
        const perPersonAmount = confirmedParticipants > 0 ? totalExpenses / confirmedParticipants : 0;
        const pendingExpenses = this.expenses.filter(e => e.status === 'pending').length;
        
        document.getElementById('totalExpenses').textContent = `${totalExpenses.toFixed(2)} ريال`;
        document.getElementById('perPersonAmount').textContent = `${perPersonAmount.toFixed(2)} ريال`;
        document.getElementById('pendingExpenses').textContent = pendingExpenses;
    }

    loadActivities() {
        this.activities = [
            {
                id: 'activity-1',
                type: 'expense_added',
                user: 'أحمد',
                description: 'أضاف مصروف جديد',
                details: 'غداء في مطعم البيك - 45.50 ريال',
                timestamp: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
                icon: 'fas fa-plus',
                color: 'green'
            },
            {
                id: 'activity-2',
                type: 'participant_joined',
                user: 'فاطمة',
                description: 'انضم إلى الرحلة',
                details: 'تم قبول الدعوة وتأكيد المشاركة',
                timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
                icon: 'fas fa-user-plus',
                color: 'blue'
            },
            {
                id: 'activity-3',
                type: 'receipt_scanned',
                user: 'أنت',
                description: 'تم مسح إيصال جديد',
                details: 'فندق الحرم - 800.00 ريال',
                timestamp: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
                icon: 'fas fa-receipt',
                color: 'purple'
            }
        ];
        
        this.renderActivities();
    }

    renderActivities() {
        const activitiesContainer = document.getElementById('recentActivities');
        if (!activitiesContainer) return;
        
        activitiesContainer.innerHTML = '';
        
        this.activities.forEach(activity => {
            const activityDiv = document.createElement('div');
            activityDiv.className = 'flex items-start space-x-3 space-x-reverse p-3 bg-gray-50 rounded-lg';
            
            const timeAgo = this.getTimeAgo(activity.timestamp);
            
            activityDiv.innerHTML = `
                <div class="w-8 h-8 bg-${activity.color}-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <i class="${activity.icon} text-${activity.color}-600 text-xs"></i>
                </div>
                <div class="flex-1">
                    <div class="text-sm font-medium text-gray-900">${activity.description} ${activity.user}</div>
                    <div class="text-xs text-gray-600">${activity.details}</div>
                    <div class="text-xs text-gray-400 mt-1">${timeAgo}</div>
                </div>
            `;
            
            activitiesContainer.appendChild(activityDiv);
        });
    }

    loadNotifications() {
        this.notifications = [
            {
                id: 'notif-1',
                type: 'prayer_reminder',
                title: 'تذكير: وقت الصلاة',
                message: 'حان وقت صلاة المغرب',
                timestamp: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
                read: false,
                icon: 'fas fa-info-circle',
                color: 'blue'
            },
            {
                id: 'notif-2',
                type: 'participant_joined',
                title: 'تم قبول الدعوة',
                message: 'فاطمة علي انضمت إلى الرحلة',
                timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
                read: false,
                icon: 'fas fa-check-circle',
                color: 'green'
            },
            {
                id: 'notif-3',
                type: 'expense_review',
                title: 'مصروف يحتاج مراجعة',
                message: 'إيصال غير واضح - 150.00 ريال',
                timestamp: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
                read: false,
                icon: 'fas fa-exclamation-triangle',
                color: 'yellow'
            }
        ];
        
        this.updateNotificationCount();
    }

    updateNotificationCount() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        const notificationCount = document.getElementById('notificationCount');
        
        if (unreadCount > 0) {
            notificationCount.textContent = unreadCount;
            notificationCount.classList.remove('hidden');
        } else {
            notificationCount.classList.add('hidden');
        }
    }

    bindEvents() {
        // Quick actions
        document.getElementById('addExpenseBtn')?.addEventListener('click', () => {
            window.location.href = `expense_management.html?trip=${this.tripData.id}`;
        });
        
        document.getElementById('inviteParticipantBtn')?.addEventListener('click', () => {
            window.location.href = `invite_participants.html?trip=${this.tripData.id}`;
        });
        
        document.getElementById('viewSettlementBtn')?.addEventListener('click', () => {
            window.location.href = `settlement.html?trip=${this.tripData.id}`;
        });
        
        document.getElementById('shareReportBtn')?.addEventListener('click', () => {
            this.shareReport();
        });
        
        // Trip management
        document.getElementById('editTripBtn')?.addEventListener('click', () => {
            this.editTrip();
        });
        
        document.getElementById('manageParticipantsBtn')?.addEventListener('click', () => {
            this.manageParticipants();
        });
        
        document.getElementById('advancedSettingsBtn')?.addEventListener('click', () => {
            this.showAdvancedSettings();
        });
        
        // Notifications
        document.getElementById('notificationsBtn')?.addEventListener('click', () => {
            this.toggleNotifications();
        });
        
        document.getElementById('closeNotifications')?.addEventListener('click', () => {
            this.closeNotifications();
        });
        
        // User menu
        document.getElementById('userMenuBtn')?.addEventListener('click', () => {
            this.toggleUserMenu();
        });
        
        // Overlay
        document.getElementById('overlay')?.addEventListener('click', () => {
            this.closeAllPanels();
        });
        
        // Settings toggles
        this.bindSettingsToggles();
    }

    bindSettingsToggles() {
        const settingsToggles = document.querySelectorAll('input[type="checkbox"]');
        settingsToggles.forEach(toggle => {
            toggle.addEventListener('change', (e) => {
                this.updateTripSetting(e.target);
            });
        });
    }

    updateTripSetting(toggle) {
        if (!this.tripData) return;
        
        // Map toggle to setting
        const settingMap = {
            0: 'prayerReminders',
            1: 'giftTracking',
            2: 'whatsappNotifications',
            3: 'allowReviewers'
        };
        
        const toggleIndex = Array.from(document.querySelectorAll('input[type="checkbox"]')).indexOf(toggle);
        const settingKey = settingMap[toggleIndex];
        
        if (settingKey) {
            this.tripData.settings[settingKey] = toggle.checked;
            this.saveTripData();
            
            // Show feedback
            const settingNames = {
                'prayerReminders': 'تذكير أوقات الصلاة',
                'giftTracking': 'تتبع الهدايا والكرم',
                'whatsappNotifications': 'إشعارات واتساب',
                'allowReviewers': 'السماح للمراجعين'
            };
            
            const action = toggle.checked ? 'تم تفعيل' : 'تم إلغاء';
            this.showNotification(`${action} ${settingNames[settingKey]}`, 'success');
        }
    }

    saveTripData() {
        if (!this.tripData) return;
        
        const trips = JSON.parse(localStorage.getItem('tripsplit_trips') || '[]');
        const tripIndex = trips.findIndex(trip => trip.id === this.tripData.id);
        
        if (tripIndex >= 0) {
            trips[tripIndex] = this.tripData;
        } else {
            trips.push(this.tripData);
        }
        
        localStorage.setItem('tripsplit_trips', JSON.stringify(trips));
    }

    shareReport() {
        const reportData = this.generateReportData();
        
        if (navigator.share) {
            navigator.share({
                title: `تقرير رحلة ${this.tripData.name}`,
                text: reportData.summary,
                url: window.location.href
            }).catch(console.error);
        } else {
            // Fallback to copying to clipboard
            navigator.clipboard.writeText(reportData.summary).then(() => {
                this.showNotification('تم نسخ التقرير إلى الحافظة', 'success');
            }).catch(() => {
                this.showNotification('فشل في نسخ التقرير', 'error');
            });
        }
    }

    generateReportData() {
        const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const confirmedParticipants = this.participants.filter(p => p.status === 'confirmed').length + 1;
        const perPersonAmount = confirmedParticipants > 0 ? totalExpenses / confirmedParticipants : 0;
        
        const summary = `📊 تقرير رحلة ${this.tripData.name}\n\n` +
                       `📅 التاريخ: ${new Date(this.tripData.startDate).toLocaleDateString('ar-SA')} - ${new Date(this.tripData.endDate).toLocaleDateString('ar-SA')}\n` +
                       `📍 الوجهة: ${this.tripData.destination}\n\n` +
                       `💰 إجمالي المصاريف: ${totalExpenses.toFixed(2)} ريال\n` +
                       `👥 عدد المشاركين: ${confirmedParticipants}\n` +
                       `💳 نصيب الفرد: ${perPersonAmount.toFixed(2)} ريال\n\n` +
                       `🚀 تم إنشاؤه بواسطة TripSplit`;
        
        return {
            summary,
            totalExpenses,
            confirmedParticipants,
            perPersonAmount
        };
    }

    editTrip() {
        window.location.href = `create_trip.html?edit=${this.tripData.id}`;
    }

    manageParticipants() {
        window.location.href = `invite_participants.html?trip=${this.tripData.id}&manage=true`;
    }

    showAdvancedSettings() {
        // This would open a modal with advanced settings
        this.showNotification('إعدادات متقدمة - قريباً', 'info');
    }

    toggleNotifications() {
        const panel = document.getElementById('notificationsPanel');
        const overlay = document.getElementById('overlay');
        
        if (panel.classList.contains('translate-x-full')) {
            panel.classList.remove('translate-x-full');
            overlay.classList.remove('hidden');
        } else {
            this.closeNotifications();
        }
    }

    closeNotifications() {
        const panel = document.getElementById('notificationsPanel');
        const overlay = document.getElementById('overlay');
        
        panel.classList.add('translate-x-full');
        overlay.classList.add('hidden');
    }

    toggleUserMenu() {
        const menu = document.getElementById('userMenu');
        menu.classList.toggle('hidden');
    }

    closeAllPanels() {
        this.closeNotifications();
        document.getElementById('userMenu')?.classList.add('hidden');
    }

    updateUI() {
        this.updateProgress();
        this.updateQuickStats();
    }

    updateProgress() {
        // Calculate trip progress based on various factors
        let progress = 0;
        
        // Planning phase (25%)
        if (this.tripData) progress += 25;
        
        // Participants phase (25%)
        const confirmedParticipants = this.participants.filter(p => p.status === 'confirmed').length;
        if (confirmedParticipants > 0) progress += 25;
        
        // Expenses phase (25%)
        if (this.expenses.length > 0) progress += 25;
        
        // Settlement phase (25%)
        const approvedExpenses = this.expenses.filter(e => e.status === 'approved').length;
        if (approvedExpenses === this.expenses.length && this.expenses.length > 0) progress += 25;
        
        // Update progress bar
        const progressBar = document.getElementById('progressBar');
        const progressPercentage = document.getElementById('progressPercentage');
        
        if (progressBar && progressPercentage) {
            progressBar.style.width = `${progress}%`;
            progressPercentage.textContent = `${progress}%`;
        }
    }

    updateQuickStats() {
        // Calculate days remaining
        const endDate = new Date(this.tripData.endDate);
        const today = new Date();
        const daysRemaining = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
        
        // Calculate today's expenses
        const todayExpenses = this.expenses
            .filter(expense => expense.date === new Date().toISOString().split('T')[0])
            .reduce((sum, expense) => sum + expense.amount, 0);
        
        // Calculate average daily expense
        const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const tripDays = Math.ceil((new Date(this.tripData.endDate) - new Date(this.tripData.startDate)) / (1000 * 60 * 60 * 24));
        const avgDailyExpense = tripDays > 0 ? totalExpenses / tripDays : 0;
        
        // Update quick stats (these would be in the quick stats card)
        const quickStatsElements = document.querySelectorAll('.quick-stats span');
        // This is a placeholder - in a real implementation, you'd update specific elements
    }

    startRealTimeUpdates() {
        // Simulate real-time updates
        setInterval(() => {
            this.checkForUpdates();
        }, 30000); // Check every 30 seconds
    }

    checkForUpdates() {
        // In a real app, this would check for updates from the server
        // For now, we'll just update the UI
        this.updateUI();
    }

    getTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffInSeconds = Math.floor((now - time) / 1000);
        
        if (diffInSeconds < 60) {
            return 'منذ لحظات';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `منذ ${minutes} دقيقة${minutes > 1 ? '' : ''}`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `منذ ${hours} ساعة${hours > 1 ? '' : ''}`;
        } else {
            const days = Math.floor(diffInSeconds / 86400);
            return `منذ ${days} يوم${days > 1 ? '' : ''}`;
        }
    }

    showNotification(message, type = 'info') {
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500',
            warning: 'bg-yellow-500'
        };
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle',
            warning: 'fas fa-exclamation-triangle'
        };
        
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300`;
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="${icons[type]} ml-2"></i>
                <span>${message}</span>
                <button class="mr-4 text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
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
            if (notification.parentElement) {
                notification.classList.add('translate-x-full');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
}

// Cultural Features Integration
class CulturalDashboard {
    constructor(tripDashboard) {
        this.dashboard = tripDashboard;
        this.prayerTimes = null;
        this.init();
    }

    init() {
        this.setupPrayerReminders();
        this.setupGiftTracking();
        this.setupFamilyFeatures();
    }

    setupPrayerReminders() {
        if (!this.dashboard.tripData?.settings?.prayerReminders) return;
        
        // In a real app, this would fetch prayer times from an API
        this.prayerTimes = {
            fajr: '05:30',
            dhuhr: '12:15',
            asr: '15:45',
            maghrib: '18:20',
            isha: '19:50'
        };
        
        this.scheduleNextPrayerReminder();
    }

    scheduleNextPrayerReminder() {
        const now = new Date();
        const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        
        // Find next prayer time
        const prayerNames = {
            fajr: 'الفجر',
            dhuhr: 'الظهر',
            asr: 'العصر',
            maghrib: 'المغرب',
            isha: 'العشاء'
        };
        
        for (const [prayer, time] of Object.entries(this.prayerTimes)) {
            if (time > currentTime) {
                const [hours, minutes] = time.split(':').map(Number);
                const prayerTime = new Date();
                prayerTime.setHours(hours, minutes, 0, 0);
                
                const timeUntilPrayer = prayerTime - now;
                
                if (timeUntilPrayer > 0) {
                    setTimeout(() => {
                        this.showPrayerReminder(prayerNames[prayer]);
                        this.scheduleNextPrayerReminder();
                    }, timeUntilPrayer);
                    break;
                }
            }
        }
    }

    showPrayerReminder(prayerName) {
        this.dashboard.showNotification(`حان وقت صلاة ${prayerName}`, 'info');
        
        // Add to notifications
        this.dashboard.notifications.unshift({
            id: `prayer-${Date.now()}`,
            type: 'prayer_reminder',
            title: 'تذكير: وقت الصلاة',
            message: `حان وقت صلاة ${prayerName}`,
            timestamp: new Date().toISOString(),
            read: false,
            icon: 'fas fa-pray',
            color: 'blue'
        });
        
        this.dashboard.updateNotificationCount();
    }

    setupGiftTracking() {
        if (!this.dashboard.tripData?.settings?.giftTracking) return;
        
        // Track gifts and generous acts
        this.giftSuggestions = [
            'هدية للمضيف',
            'صدقة للفقراء',
            'هدايا تذكارية',
            'ضيافة للمجموعة'
        ];
    }

    setupFamilyFeatures() {
        // Handle family dynamics and roles
        this.familyRoles = {
            'father': 'رب الأسرة',
            'mother': 'ربة المنزل',
            'son': 'الابن',
            'daughter': 'الابنة',
            'elder': 'كبير العائلة'
        };
    }
}

// Initialize dashboard when DOM is loaded
let tripDashboard;
let culturalDashboard;

document.addEventListener('DOMContentLoaded', () => {
    tripDashboard = new TripDashboard();
    culturalDashboard = new CulturalDashboard(tripDashboard);
});