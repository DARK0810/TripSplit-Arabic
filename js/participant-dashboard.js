// Participant Dashboard JavaScript
class ParticipantDashboard {
    constructor() {
        this.tripData = null;
        this.participantData = null;
        this.expenses = [];
        this.payments = [];
        this.notifications = [];
        this.selectedPaymentMethod = null;
        this.init();
    }

    init() {
        this.loadTripData();
        this.loadParticipantData();
        this.loadExpenses();
        this.loadPayments();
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
                organizer: 'organizer-1',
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

    loadParticipantData() {
        // In a real app, this would be the current user's data
        this.participantData = {
            id: 'participant-1',
            name: 'أحمد محمد',
            phone: '+966501234567',
            role: 'participant',
            status: 'confirmed',
            joinedAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
        };
    }

    updateTripHeader() {
        if (!this.tripData) return;
        
        document.getElementById('tripName').textContent = this.tripData.name;
        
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
            tripIcon.className = iconMap[this.tripData.type] || iconMap['other'] + ' text-white text-lg';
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
                    participants: ['me', 'participant-1', 'participant-2'],
                    addedBy: 'participant-1',
                    addedAt: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
                    method: 'manual',
                    status: 'approved',
                    receipt: null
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
                    status: 'approved',
                    receipt: 'receipt-2.jpg'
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
                    status: 'approved',
                    receipt: null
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
                    status: 'pending',
                    receipt: 'receipt-4.jpg'
                }
            ];
        }
        
        this.renderRecentExpenses();
        this.updateExpenseStats();
    }

    renderRecentExpenses() {
        const expensesContainer = document.getElementById('recentExpenses');
        if (!expensesContainer) return;
        
        expensesContainer.innerHTML = '';
        
        // Sort expenses by date (most recent first)
        const sortedExpenses = [...this.expenses].sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
        
        sortedExpenses.slice(0, 5).forEach(expense => {
            const expenseDiv = document.createElement('div');
            expenseDiv.className = 'expense-card flex items-center justify-between p-4 bg-gray-50 rounded-lg';
            
            const categoryIcons = {
                'food': { icon: 'fas fa-utensils', color: 'text-orange-600', bg: 'bg-orange-100' },
                'accommodation': { icon: 'fas fa-bed', color: 'text-blue-600', bg: 'bg-blue-100' },
                'transport': { icon: 'fas fa-car', color: 'text-green-600', bg: 'bg-green-100' },
                'shopping': { icon: 'fas fa-shopping-bag', color: 'text-purple-600', bg: 'bg-purple-100' },
                'entertainment': { icon: 'fas fa-gamepad', color: 'text-pink-600', bg: 'bg-pink-100' },
                'other': { icon: 'fas fa-receipt', color: 'text-gray-600', bg: 'bg-gray-100' }
            };
            
            const categoryInfo = categoryIcons[expense.category] || categoryIcons['other'];
            
            const statusInfo = {
                'approved': { text: 'مؤكد', class: 'bg-green-100 text-green-800' },
                'pending': { text: 'معلق', class: 'bg-yellow-100 text-yellow-800' },
                'rejected': { text: 'مرفوض', class: 'bg-red-100 text-red-800' }
            };
            
            const status = statusInfo[expense.status] || statusInfo['pending'];
            
            // Calculate participant's share
            const participantShare = expense.participants.length > 0 ? expense.amount / expense.participants.length : 0;
            const isParticipant = expense.participants.includes('participant-1') || expense.participants.includes('me');
            
            const timeAgo = this.getTimeAgo(expense.addedAt);
            
            expenseDiv.innerHTML = `
                <div class="flex items-center flex-1">
                    <div class="w-10 h-10 ${categoryInfo.bg} rounded-lg flex items-center justify-center ml-3">
                        <i class="${categoryInfo.icon} ${categoryInfo.color} text-sm"></i>
                    </div>
                    <div class="flex-1">
                        <div class="text-sm font-medium text-gray-900">${expense.description}</div>
                        <div class="text-xs text-gray-600">
                            ${new Date(expense.date).toLocaleDateString('ar-SA')} • ${timeAgo}
                            ${expense.receipt ? ' • <i class="fas fa-paperclip ml-1"></i>' : ''}
                        </div>
                    </div>
                </div>
                <div class="text-left">
                    <div class="text-sm font-bold text-gray-900">${expense.amount.toFixed(2)} ريال</div>
                    ${isParticipant ? `<div class="text-xs text-blue-600">نصيبك: ${participantShare.toFixed(2)} ريال</div>` : '<div class="text-xs text-gray-500">غير مشارك</div>'}
                    <span class="inline-block px-2 py-1 ${status.class} rounded-full text-xs font-medium mt-1">${status.text}</span>
                </div>
            `;
            
            // Add click event to view expense details
            expenseDiv.addEventListener('click', () => {
                this.showExpenseDetails(expense);
            });
            
            expensesContainer.appendChild(expenseDiv);
        });
        
        if (sortedExpenses.length === 0) {
            expensesContainer.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="fas fa-receipt text-4xl mb-4"></i>
                    <p>لا توجد مصاريف حتى الآن</p>
                </div>
            `;
        }
    }

    updateExpenseStats() {
        // Calculate participant's expenses and share
        const participantExpenses = this.expenses.filter(expense => 
            expense.participants.includes('participant-1') || expense.participants.includes('me')
        );
        
        const totalTripExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const participantShare = participantExpenses.reduce((sum, expense) => {
            return sum + (expense.amount / expense.participants.length);
        }, 0);
        
        // Calculate payments made
        const totalPaid = this.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const remainingBalance = participantShare - totalPaid;
        
        // Update UI elements
        document.getElementById('yourShare').textContent = `${participantShare.toFixed(2)} ريال`;
        document.getElementById('amountPaid').textContent = `${totalPaid.toFixed(2)} ريال`;
        document.getElementById('remainingBalance').textContent = `${remainingBalance.toFixed(2)} ريال`;
        document.getElementById('yourExpenses').textContent = `${participantExpenses.length} مصاريف`;
        
        // Update sidebar summary
        document.getElementById('totalTripExpenses').textContent = `${totalTripExpenses.toFixed(2)} ريال`;
        
        // Calculate total participants (assuming 4 for demo)
        const totalParticipants = 4;
        document.getElementById('totalParticipants').textContent = `${totalParticipants} أشخاص`;
        
        // Update remaining balance color
        const remainingElement = document.getElementById('remainingBalance');
        if (remainingBalance <= 0) {
            remainingElement.className = remainingElement.className.replace('text-orange-600', 'text-green-600');
        }
    }

    loadPayments() {
        const paymentKey = `tripsplit_payments_${this.tripData.id}_${this.participantData.id}`;
        this.payments = JSON.parse(localStorage.getItem(paymentKey) || '[]');
        
        // Add demo payment if none exist
        if (this.payments.length === 0) {
            this.payments = [
                {
                    id: 'payment-1',
                    amount: 150.00,
                    method: 'stc',
                    status: 'completed',
                    date: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
                    reference: 'STC123456789',
                    description: 'دفعة جزئية للرحلة'
                }
            ];
        }
    }

    loadNotifications() {
        this.notifications = [
            {
                id: 'notif-1',
                type: 'expense_added',
                title: 'مصروف جديد',
                message: 'تم إضافة مصروف: مشتريات من الحرم - 150.00 ريال',
                timestamp: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
                read: false,
                icon: 'fas fa-plus-circle',
                color: 'blue'
            },
            {
                id: 'notif-2',
                type: 'prayer_reminder',
                title: 'تذكير: وقت الصلاة',
                message: 'حان وقت صلاة المغرب',
                timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
                read: false,
                icon: 'fas fa-pray',
                color: 'green'
            },
            {
                id: 'notif-3',
                type: 'payment_reminder',
                title: 'تذكير دفع',
                message: 'لديك مبلغ متبقي: 128.75 ريال',
                timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
                read: false,
                icon: 'fas fa-credit-card',
                color: 'orange'
            }
        ];
        
        this.updateNotificationCount();
        this.renderNotifications();
    }

    renderNotifications() {
        const notificationsList = document.getElementById('notificationsList');
        if (!notificationsList) return;
        
        notificationsList.innerHTML = '';
        
        this.notifications.forEach(notification => {
            const notificationDiv = document.createElement('div');
            notificationDiv.className = `flex items-start space-x-3 space-x-reverse p-3 rounded-lg ${notification.read ? 'bg-gray-50' : 'bg-blue-50'} cursor-pointer hover:bg-gray-100`;
            
            const timeAgo = this.getTimeAgo(notification.timestamp);
            
            notificationDiv.innerHTML = `
                <div class="w-8 h-8 bg-${notification.color}-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <i class="${notification.icon} text-${notification.color}-600 text-xs"></i>
                </div>
                <div class="flex-1">
                    <div class="text-sm font-medium text-gray-900">${notification.title}</div>
                    <div class="text-xs text-gray-600">${notification.message}</div>
                    <div class="text-xs text-gray-400 mt-1">${timeAgo}</div>
                </div>
                ${!notification.read ? '<div class="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>' : ''}
            `;
            
            notificationDiv.addEventListener('click', () => {
                this.markNotificationAsRead(notification.id);
            });
            
            notificationsList.appendChild(notificationDiv);
        });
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
            window.location.href = `expense_management.html?trip=${this.tripData.id}&participant=true`;
        });
        
        document.getElementById('payShareBtn')?.addEventListener('click', () => {
            this.showPaymentModal();
        });
        
        document.getElementById('payNowBtn')?.addEventListener('click', () => {
            this.showPaymentModal();
        });
        
        document.getElementById('viewReceiptsBtn')?.addEventListener('click', () => {
            this.showReceipts();
        });
        
        document.getElementById('chatGroupBtn')?.addEventListener('click', () => {
            this.openWhatsAppGroup();
        });
        
        // Payment modal events
        document.getElementById('closePaymentModal')?.addEventListener('click', () => {
            this.hidePaymentModal();
        });
        
        document.getElementById('cancelPayment')?.addEventListener('click', () => {
            this.hidePaymentModal();
        });
        
        document.getElementById('confirmPayment')?.addEventListener('click', () => {
            this.processPayment();
        });
        
        // Payment method selection
        document.querySelectorAll('.payment-method').forEach(method => {
            method.addEventListener('click', () => {
                this.selectPaymentMethod(method.dataset.method);
            });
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
    }

    showPaymentModal() {
        const modal = document.getElementById('paymentModal');
        modal.classList.remove('hidden');
        
        // Reset payment method selection
        this.selectedPaymentMethod = null;
        document.querySelectorAll('.payment-method').forEach(method => {
            method.classList.remove('selected');
            method.querySelector('.w-3').classList.add('hidden');
        });
        
        document.getElementById('confirmPayment').disabled = true;
        document.getElementById('paymentDetails').classList.add('hidden');
    }

    hidePaymentModal() {
        const modal = document.getElementById('paymentModal');
        modal.classList.add('hidden');
    }

    selectPaymentMethod(method) {
        this.selectedPaymentMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-method').forEach(methodEl => {
            methodEl.classList.remove('selected');
            methodEl.querySelector('.w-3').classList.add('hidden');
        });
        
        const selectedMethod = document.querySelector(`[data-method="${method}"]`);
        selectedMethod.classList.add('selected');
        selectedMethod.querySelector('.w-3').classList.remove('hidden');
        
        // Show payment details
        this.showPaymentDetails(method);
        
        // Enable confirm button
        document.getElementById('confirmPayment').disabled = false;
    }

    showPaymentDetails(method) {
        const detailsContainer = document.getElementById('paymentDetails');
        detailsContainer.classList.remove('hidden');
        
        let detailsHTML = '';
        
        switch (method) {
            case 'stc':
                detailsHTML = `
                    <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <h5 class="text-sm font-medium text-purple-900 mb-2">تفاصيل الدفع عبر STC Pay</h5>
                        <div class="text-sm text-purple-700">
                            <p class="mb-2">• سيتم توجيهك إلى تطبيق STC Pay</p>
                            <p class="mb-2">• أدخل رقم الجوال: <span class="font-mono">+966501234567</span></p>
                            <p>• أكمل عملية الدفع في التطبيق</p>
                        </div>
                    </div>
                `;
                break;
            case 'bank':
                detailsHTML = `
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h5 class="text-sm font-medium text-blue-900 mb-2">تفاصيل التحويل البنكي</h5>
                        <div class="text-sm text-blue-700 space-y-2">
                            <div class="flex justify-between">
                                <span>اسم المستفيد:</span>
                                <span class="font-medium">محمد أحمد (المنظم)</span>
                            </div>
                            <div class="flex justify-between">
                                <span>رقم الحساب:</span>
                                <span class="font-mono">1234567890</span>
                            </div>
                            <div class="flex justify-between">
                                <span>البنك:</span>
                                <span>البنك الأهلي السعودي</span>
                            </div>
                            <div class="flex justify-between">
                                <span>IBAN:</span>
                                <span class="font-mono text-xs">SA1234567890123456789012</span>
                            </div>
                        </div>
                    </div>
                `;
                break;
            case 'cash':
                detailsHTML = `
                    <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h5 class="text-sm font-medium text-green-900 mb-2">الدفع النقدي</h5>
                        <div class="text-sm text-green-700">
                            <p class="mb-2">• قم بتسليم المبلغ نقدياً للمنظم</p>
                            <p class="mb-2">• تأكد من الحصول على إيصال</p>
                            <p>• سيتم تأكيد الدفع من قبل المنظم</p>
                        </div>
                    </div>
                `;
                break;
        }
        
        detailsContainer.innerHTML = detailsHTML;
    }

    processPayment() {
        if (!this.selectedPaymentMethod) return;
        
        // Show loading state
        const confirmBtn = document.getElementById('confirmPayment');
        const originalText = confirmBtn.textContent;
        confirmBtn.textContent = 'جاري المعالجة...';
        confirmBtn.disabled = true;
        
        // Simulate payment processing
        setTimeout(() => {
            const payment = {
                id: `payment-${Date.now()}`,
                amount: 128.75,
                method: this.selectedPaymentMethod,
                status: this.selectedPaymentMethod === 'cash' ? 'pending' : 'completed',
                date: new Date().toISOString(),
                reference: this.generatePaymentReference(),
                description: 'دفع نصيب الرحلة'
            };
            
            this.payments.push(payment);
            this.savePayments();
            
            // Update UI
            this.updateExpenseStats();
            
            // Show success message
            const statusText = payment.status === 'completed' ? 'تم الدفع بنجاح' : 'تم إرسال طلب الدفع';
            this.showNotification(statusText, 'success');
            
            // Add notification
            this.notifications.unshift({
                id: `payment-notif-${Date.now()}`,
                type: 'payment_completed',
                title: 'تم الدفع',
                message: `تم دفع ${payment.amount.toFixed(2)} ريال بنجاح`,
                timestamp: new Date().toISOString(),
                read: false,
                icon: 'fas fa-check-circle',
                color: 'green'
            });
            
            this.updateNotificationCount();
            this.renderNotifications();
            
            // Reset and close modal
            confirmBtn.textContent = originalText;
            confirmBtn.disabled = false;
            this.hidePaymentModal();
            
        }, 2000);
    }

    generatePaymentReference() {
        const methods = {
            'stc': 'STC',
            'bank': 'BANK',
            'cash': 'CASH'
        };
        
        const prefix = methods[this.selectedPaymentMethod] || 'PAY';
        const timestamp = Date.now().toString().slice(-6);
        return `${prefix}${timestamp}`;
    }

    savePayments() {
        const paymentKey = `tripsplit_payments_${this.tripData.id}_${this.participantData.id}`;
        localStorage.setItem(paymentKey, JSON.stringify(this.payments));
    }

    showReceipts() {
        // Filter expenses that have receipts and participant is involved
        const expensesWithReceipts = this.expenses.filter(expense => 
            expense.receipt && (expense.participants.includes('participant-1') || expense.participants.includes('me'))
        );
        
        if (expensesWithReceipts.length === 0) {
            this.showNotification('لا توجد إيصالات متاحة', 'info');
            return;
        }
        
        // In a real app, this would open a receipts viewer
        this.showNotification(`عرض ${expensesWithReceipts.length} إيصال`, 'info');
    }

    openWhatsAppGroup() {
        // Generate WhatsApp group link
        const groupName = encodeURIComponent(this.tripData.name);
        const whatsappUrl = `https://chat.whatsapp.com/invite/${groupName}`;
        
        // In a real app, this would be a real group link
        window.open('https://wa.me/', '_blank');
        this.showNotification('تم فتح واتساب', 'success');
    }

    showExpenseDetails(expense) {
        // In a real app, this would show a detailed expense modal
        const participantShare = expense.participants.length > 0 ? expense.amount / expense.participants.length : 0;
        const isParticipant = expense.participants.includes('participant-1') || expense.participants.includes('me');
        
        const details = `
            المصروف: ${expense.description}\n
            المبلغ الإجمالي: ${expense.amount.toFixed(2)} ريال\n
            ${isParticipant ? `نصيبك: ${participantShare.toFixed(2)} ريال` : 'غير مشارك في هذا المصروف'}\n
            التاريخ: ${new Date(expense.date).toLocaleDateString('ar-SA')}\n
            أضافه: ${expense.addedBy === 'me' ? 'أنت' : 'مشارك آخر'}\n
            الحالة: ${expense.status === 'approved' ? 'مؤكد' : expense.status === 'pending' ? 'معلق' : 'مرفوض'}
        `;
        
        alert(details);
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

    markNotificationAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.updateNotificationCount();
            this.renderNotifications();
        }
    }

    updateUI() {
        this.renderParticipants();
    }

    renderParticipants() {
        const participantsList = document.getElementById('participantsList');
        if (!participantsList) return;
        
        // Demo participants data
        const participants = [
            { name: 'محمد أحمد', role: 'organizer', status: 'confirmed' },
            { name: 'أحمد محمد', role: 'participant', status: 'confirmed', isMe: true },
            { name: 'فاطمة علي', role: 'participant', status: 'confirmed' },
            { name: 'سارة أحمد', role: 'participant', status: 'pending' }
        ];
        
        participantsList.innerHTML = '';
        
        participants.forEach((participant, index) => {
            const participantDiv = document.createElement('div');
            participantDiv.className = 'flex items-center justify-between';
            
            const avatarColors = ['bg-purple-100 text-purple-600', 'bg-blue-100 text-blue-600', 'bg-pink-100 text-pink-600', 'bg-yellow-100 text-yellow-600'];
            const avatarColor = participant.role === 'organizer' ? 'bg-purple-100 text-purple-600' : avatarColors[index % avatarColors.length];
            
            const statusMap = {
                'confirmed': { text: 'مؤكد', class: 'bg-green-100 text-green-800' },
                'pending': { text: 'معلق', class: 'bg-yellow-100 text-yellow-800' },
                'declined': { text: 'رفض', class: 'bg-red-100 text-red-800' }
            };
            
            const status = statusMap[participant.status] || statusMap['pending'];
            
            participantDiv.innerHTML = `
                <div class="flex items-center">
                    <div class="w-8 h-8 ${avatarColor} rounded-full flex items-center justify-center ml-2">
                        <i class="${participant.role === 'organizer' ? 'fas fa-crown' : 'fas fa-user'} text-xs"></i>
                    </div>
                    <div>
                        <div class="text-sm font-medium text-gray-900">
                            ${participant.name}${participant.isMe ? ' (أنت)' : ''}
                        </div>
                        <div class="text-xs text-gray-600">${participant.role === 'organizer' ? 'منظم' : 'مشارك'}</div>
                    </div>
                </div>
                <span class="px-2 py-1 ${status.class} rounded-full text-xs font-medium">${status.text}</span>
            `;
            
            participantsList.appendChild(participantDiv);
        });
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

// Cultural Features for Participants
class ParticipantCulturalFeatures {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.init();
    }

    init() {
        this.setupPrayerReminders();
        this.setupGiftSuggestions();
        this.setupFamilyFeatures();
    }

    setupPrayerReminders() {
        if (!this.dashboard.tripData?.settings?.prayerReminders) return;
        
        // Schedule prayer reminders
        this.schedulePrayerReminders();
    }

    schedulePrayerReminders() {
        // In a real app, this would fetch prayer times from an API
        const prayerTimes = {
            fajr: '05:30',
            dhuhr: '12:15',
            asr: '15:45',
            maghrib: '18:20',
            isha: '19:50'
        };
        
        const prayerNames = {
            fajr: 'الفجر',
            dhuhr: 'الظهر',
            asr: 'العصر',
            maghrib: 'المغرب',
            isha: 'العشاء'
        };
        
        // Check if it's time for any prayer
        const now = new Date();
        const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        
        for (const [prayer, time] of Object.entries(prayerTimes)) {
            if (Math.abs(this.timeToMinutes(currentTime) - this.timeToMinutes(time)) <= 5) {
                this.showPrayerReminder(prayerNames[prayer]);
                break;
            }
        }
    }

    timeToMinutes(time) {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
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
            color: 'green'
        });
        
        this.dashboard.updateNotificationCount();
        this.dashboard.renderNotifications();
    }

    setupGiftSuggestions() {
        if (!this.dashboard.tripData?.settings?.giftTracking) return;
        
        // Suggest gifts based on trip type
        const giftSuggestions = {
            'umrah': ['هدايا من الحرم', 'ماء زمزم', 'تمر المدينة', 'مسابح'],
            'family': ['هدايا للأطفال', 'تذكارات العائلة', 'صور جماعية'],
            'weekend': ['هدايا بسيطة', 'حلويات محلية', 'تذكارات المكان']
        };
        
        this.currentGiftSuggestions = giftSuggestions[this.dashboard.tripData.type] || giftSuggestions['weekend'];
    }

    setupFamilyFeatures() {
        // Handle family-specific features for participants
        if (this.dashboard.tripData.type === 'family') {
            this.enableFamilyMode();
        }
    }

    enableFamilyMode() {
        // Add family-specific UI elements and behaviors
        // This could include special expense categories, family roles, etc.
    }
}

// Initialize dashboard when DOM is loaded
let participantDashboard;
let participantCulturalFeatures;

document.addEventListener('DOMContentLoaded', () => {
    participantDashboard = new ParticipantDashboard();
    participantCulturalFeatures = new ParticipantCulturalFeatures(participantDashboard);
});