// Reviewer Dashboard JavaScript
class ReviewerDashboard {
    constructor() {
        this.tripData = null;
        this.reviewerData = null;
        this.expenses = [];
        this.reviews = [];
        this.inquiries = [];
        this.notifications = [];
        this.selectedExpenses = new Set();
        this.currentExpense = null;
        this.init();
    }

    init() {
        this.loadTripData();
        this.loadReviewerData();
        this.loadExpenses();
        this.loadReviews();
        this.loadInquiries();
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
                    allowReviewers: true
                },
                createdAt: new Date().toISOString()
            };
        }
        
        this.updateTripHeader();
    }

    loadReviewerData() {
        // In a real app, this would be the current reviewer's data
        this.reviewerData = {
            id: 'reviewer-1',
            name: 'د. سارة أحمد',
            email: 'sara.ahmed@example.com',
            role: 'reviewer',
            specialization: 'مراجعة مالية',
            status: 'active',
            assignedAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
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
                    participants: ['participant-1', 'participant-2', 'participant-3'],
                    addedBy: 'participant-1',
                    addedAt: new Date(Date.now() - 300000).toISOString(),
                    method: 'manual',
                    status: 'pending',
                    receipt: null,
                    reviewStatus: 'pending',
                    reviewedBy: null,
                    reviewedAt: null,
                    reviewNotes: null
                },
                {
                    id: 'expense-2',
                    description: 'فندق الحرم - ليلة واحدة',
                    amount: 800.00,
                    category: 'accommodation',
                    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
                    participants: ['participant-1', 'participant-2', 'participant-3', 'participant-4'],
                    addedBy: 'organizer-1',
                    addedAt: new Date(Date.now() - 10800000).toISOString(),
                    method: 'receipt',
                    status: 'approved',
                    receipt: 'hotel-receipt.jpg',
                    reviewStatus: 'approved',
                    reviewedBy: 'reviewer-1',
                    reviewedAt: new Date(Date.now() - 7200000).toISOString(),
                    reviewNotes: 'الإيصال واضح والمبلغ صحيح'
                },
                {
                    id: 'expense-3',
                    description: 'تاكسي من المطار إلى الفندق',
                    amount: 120.00,
                    category: 'transport',
                    date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
                    participants: ['participant-1', 'participant-2', 'participant-3', 'participant-4'],
                    addedBy: 'participant-2',
                    addedAt: new Date(Date.now() - 172800000).toISOString(),
                    method: 'manual',
                    status: 'approved',
                    receipt: null,
                    reviewStatus: 'approved',
                    reviewedBy: 'reviewer-1',
                    reviewedAt: new Date(Date.now() - 86400000).toISOString(),
                    reviewNotes: 'مبلغ معقول للمسافة'
                },
                {
                    id: 'expense-4',
                    description: 'مشتريات من الحرم الشريف',
                    amount: 350.00,
                    category: 'shopping',
                    date: new Date().toISOString().split('T')[0],
                    participants: ['participant-1', 'participant-3'],
                    addedBy: 'participant-3',
                    addedAt: new Date(Date.now() - 1800000).toISOString(),
                    method: 'receipt',
                    status: 'pending',
                    receipt: 'shopping-receipt.jpg',
                    reviewStatus: 'inquiry',
                    reviewedBy: null,
                    reviewedAt: null,
                    reviewNotes: null,
                    inquiryReason: 'يرجى توضيح تفاصيل المشتريات'
                },
                {
                    id: 'expense-5',
                    description: 'وجبة عشاء في المطعم',
                    amount: 180.00,
                    category: 'food',
                    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
                    participants: ['participant-1', 'participant-2', 'participant-3', 'participant-4'],
                    addedBy: 'participant-4',
                    addedAt: new Date(Date.now() - 3600000).toISOString(),
                    method: 'receipt',
                    status: 'pending',
                    receipt: 'dinner-receipt.jpg',
                    reviewStatus: 'pending',
                    reviewedBy: null,
                    reviewedAt: null,
                    reviewNotes: null
                },
                {
                    id: 'expense-6',
                    description: 'هدايا وتذكارات',
                    amount: 250.00,
                    category: 'shopping',
                    date: new Date(Date.now() - 43200000).toISOString().split('T')[0],
                    participants: ['participant-1', 'participant-2'],
                    addedBy: 'participant-1',
                    addedAt: new Date(Date.now() - 43200000).toISOString(),
                    method: 'manual',
                    status: 'pending',
                    receipt: null,
                    reviewStatus: 'rejected',
                    reviewedBy: 'reviewer-1',
                    reviewedAt: new Date(Date.now() - 21600000).toISOString(),
                    reviewNotes: 'يرجى إرفاق الإيصال للمراجعة'
                }
            ];
        }
        
        this.renderExpensesList();
        this.updateReviewStats();
    }

    loadReviews() {
        const reviewKey = `tripsplit_reviews_${this.tripData.id}_${this.reviewerData.id}`;
        this.reviews = JSON.parse(localStorage.getItem(reviewKey) || '[]');
    }

    loadInquiries() {
        const inquiryKey = `tripsplit_inquiries_${this.tripData.id}`;
        this.inquiries = JSON.parse(localStorage.getItem(inquiryKey) || '[]');
    }

    loadNotifications() {
        this.notifications = [
            {
                id: 'notif-1',
                type: 'new_expense',
                title: 'مصروف جديد للمراجعة',
                message: 'تم إضافة مصروف: وجبة عشاء في المطعم - 180.00 ريال',
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                read: false,
                icon: 'fas fa-plus-circle',
                color: 'blue'
            },
            {
                id: 'notif-2',
                type: 'inquiry_response',
                title: 'رد على الاستفسار',
                message: 'تم الرد على استفسارك حول مشتريات الحرم',
                timestamp: new Date(Date.now() - 7200000).toISOString(),
                read: false,
                icon: 'fas fa-reply',
                color: 'green'
            },
            {
                id: 'notif-3',
                type: 'review_reminder',
                title: 'تذكير مراجعة',
                message: 'لديك 3 مصاريف في انتظار المراجعة',
                timestamp: new Date(Date.now() - 10800000).toISOString(),
                read: false,
                icon: 'fas fa-clock',
                color: 'orange'
            }
        ];
        
        this.updateNotificationCount();
        this.renderNotifications();
    }

    renderExpensesList() {
        const expensesContainer = document.getElementById('expensesList');
        if (!expensesContainer) return;
        
        expensesContainer.innerHTML = '';
        
        // Apply filters
        const searchTerm = document.getElementById('searchExpenses')?.value.toLowerCase() || '';
        const statusFilter = document.getElementById('filterStatus')?.value || 'all';
        const categoryFilter = document.getElementById('filterCategory')?.value || 'all';
        
        let filteredExpenses = this.expenses.filter(expense => {
            const matchesSearch = expense.description.toLowerCase().includes(searchTerm);
            const matchesStatus = statusFilter === 'all' || expense.reviewStatus === statusFilter;
            const matchesCategory = categoryFilter === 'all' || expense.category === categoryFilter;
            return matchesSearch && matchesStatus && matchesCategory;
        });
        
        // Sort by date (most recent first)
        filteredExpenses.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
        
        filteredExpenses.forEach(expense => {
            const expenseDiv = document.createElement('div');
            expenseDiv.className = 'expense-card p-6 hover:bg-gray-50 cursor-pointer';
            
            const categoryIcons = {
                'food': { icon: 'fas fa-utensils', color: 'text-orange-600', bg: 'bg-orange-100' },
                'accommodation': { icon: 'fas fa-bed', color: 'text-blue-600', bg: 'bg-blue-100' },
                'transport': { icon: 'fas fa-car', color: 'text-green-600', bg: 'bg-green-100' },
                'shopping': { icon: 'fas fa-shopping-bag', color: 'text-purple-600', bg: 'bg-purple-100' },
                'entertainment': { icon: 'fas fa-gamepad', color: 'text-pink-600', bg: 'bg-pink-100' },
                'other': { icon: 'fas fa-receipt', color: 'text-gray-600', bg: 'bg-gray-100' }
            };
            
            const categoryInfo = categoryIcons[expense.category] || categoryIcons['other'];
            
            const reviewStatusInfo = {
                'approved': { text: 'مؤكد', class: 'bg-green-100 text-green-800', icon: 'fas fa-check-circle' },
                'pending': { text: 'في الانتظار', class: 'bg-yellow-100 text-yellow-800', icon: 'fas fa-clock' },
                'rejected': { text: 'مرفوض', class: 'bg-red-100 text-red-800', icon: 'fas fa-times-circle' },
                'inquiry': { text: 'يحتاج توضيح', class: 'bg-orange-100 text-orange-800', icon: 'fas fa-question-circle' }
            };
            
            const reviewStatus = reviewStatusInfo[expense.reviewStatus] || reviewStatusInfo['pending'];
            
            const timeAgo = this.getTimeAgo(expense.addedAt);
            const sharePerPerson = expense.participants.length > 0 ? expense.amount / expense.participants.length : 0;
            
            expenseDiv.innerHTML = `
                <div class="flex items-center justify-between">
                    <div class="flex items-center flex-1">
                        <input type="checkbox" class="expense-checkbox rounded border-gray-300 text-blue-600 focus:ring-blue-500 ml-4" 
                               data-expense-id="${expense.id}" ${this.selectedExpenses.has(expense.id) ? 'checked' : ''}>
                        
                        <div class="w-12 h-12 ${categoryInfo.bg} rounded-lg flex items-center justify-center ml-4">
                            <i class="${categoryInfo.icon} ${categoryInfo.color} text-lg"></i>
                        </div>
                        
                        <div class="flex-1">
                            <div class="flex items-center">
                                <h4 class="text-lg font-semibold text-gray-900">${expense.description}</h4>
                                ${expense.receipt ? '<i class="fas fa-paperclip text-gray-400 mr-2" title="يحتوي على إيصال"></i>' : ''}
                                ${expense.reviewStatus === 'inquiry' ? '<i class="fas fa-exclamation-triangle text-orange-500 mr-2 inquiry-badge" title="يحتاج توضيح"></i>' : ''}
                            </div>
                            <div class="flex items-center text-sm text-gray-600 mt-1">
                                <span>${new Date(expense.date).toLocaleDateString('ar-SA')}</span>
                                <span class="mx-2">•</span>
                                <span>${timeAgo}</span>
                                <span class="mx-2">•</span>
                                <span>${expense.participants.length} مشارك</span>
                                <span class="mx-2">•</span>
                                <span>أضافه: ${this.getParticipantName(expense.addedBy)}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="text-left">
                        <div class="text-xl font-bold text-gray-900">${expense.amount.toFixed(2)} ريال</div>
                        <div class="text-sm text-gray-600">للشخص: ${sharePerPerson.toFixed(2)} ريال</div>
                        <div class="flex items-center justify-end mt-2">
                            <span class="inline-flex items-center px-3 py-1 ${reviewStatus.class} rounded-full text-sm font-medium">
                                <i class="${reviewStatus.icon} ml-1"></i>${reviewStatus.text}
                            </span>
                        </div>
                        
                        ${expense.reviewStatus === 'pending' ? `
                            <div class="flex items-center space-x-2 space-x-reverse mt-3">
                                <button class="approve-btn px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors" 
                                        data-expense-id="${expense.id}">
                                    <i class="fas fa-check ml-1"></i>اعتماد
                                </button>
                                <button class="reject-btn px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors" 
                                        data-expense-id="${expense.id}">
                                    <i class="fas fa-times ml-1"></i>رفض
                                </button>
                                <button class="inquiry-btn px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700 transition-colors" 
                                        data-expense-id="${expense.id}">
                                    <i class="fas fa-question ml-1"></i>استفسار
                                </button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
            
            // Add click event to view expense details (but not on buttons)
            expenseDiv.addEventListener('click', (e) => {
                if (!e.target.closest('button') && !e.target.closest('input[type="checkbox"]')) {
                    this.showExpenseDetails(expense);
                }
            });
            
            expensesContainer.appendChild(expenseDiv);
        });
        
        if (filteredExpenses.length === 0) {
            expensesContainer.innerHTML = `
                <div class="text-center py-12 text-gray-500">
                    <i class="fas fa-search text-4xl mb-4"></i>
                    <p class="text-lg">لا توجد مصاريف تطابق البحث</p>
                </div>
            `;
        }
        
        // Bind action buttons
        this.bindExpenseActions();
    }

    bindExpenseActions() {
        // Approve buttons
        document.querySelectorAll('.approve-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const expenseId = btn.dataset.expenseId;
                this.approveExpense(expenseId);
            });
        });
        
        // Reject buttons
        document.querySelectorAll('.reject-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const expenseId = btn.dataset.expenseId;
                this.rejectExpense(expenseId);
            });
        });
        
        // Inquiry buttons
        document.querySelectorAll('.inquiry-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const expenseId = btn.dataset.expenseId;
                this.showInquiryModal(expenseId);
            });
        });
        
        // Checkboxes
        document.querySelectorAll('.expense-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const expenseId = checkbox.dataset.expenseId;
                if (checkbox.checked) {
                    this.selectedExpenses.add(expenseId);
                } else {
                    this.selectedExpenses.delete(expenseId);
                }
                this.updateBulkActions();
            });
        });
    }

    updateBulkActions() {
        const bulkApproveBtn = document.getElementById('bulkApproveBtn');
        const selectAllCheckbox = document.getElementById('selectAll');
        
        if (bulkApproveBtn) {
            bulkApproveBtn.disabled = this.selectedExpenses.size === 0;
            bulkApproveBtn.innerHTML = `<i class="fas fa-check ml-1"></i>اعتماد المحدد (${this.selectedExpenses.size})`;
        }
        
        // Update select all checkbox state
        if (selectAllCheckbox) {
            const allCheckboxes = document.querySelectorAll('.expense-checkbox');
            const checkedCount = this.selectedExpenses.size;
            const totalCount = allCheckboxes.length;
            
            if (checkedCount === 0) {
                selectAllCheckbox.checked = false;
                selectAllCheckbox.indeterminate = false;
            } else if (checkedCount === totalCount) {
                selectAllCheckbox.checked = true;
                selectAllCheckbox.indeterminate = false;
            } else {
                selectAllCheckbox.checked = false;
                selectAllCheckbox.indeterminate = true;
            }
        }
    }

    approveExpense(expenseId, notes = '') {
        const expense = this.expenses.find(e => e.id === expenseId);
        if (!expense) return;
        
        expense.reviewStatus = 'approved';
        expense.reviewedBy = this.reviewerData.id;
        expense.reviewedAt = new Date().toISOString();
        expense.reviewNotes = notes || 'تم اعتماد المصروف';
        expense.status = 'approved';
        
        this.saveExpenses();
        this.renderExpensesList();
        this.updateReviewStats();
        
        // Add notification
        this.addNotification({
            type: 'expense_approved',
            title: 'تم اعتماد المصروف',
            message: `تم اعتماد: ${expense.description}`,
            icon: 'fas fa-check-circle',
            color: 'green'
        });
        
        this.showNotification(`تم اعتماد المصروف: ${expense.description}`, 'success');
    }

    rejectExpense(expenseId, reason = '') {
        const expense = this.expenses.find(e => e.id === expenseId);
        if (!expense) return;
        
        const rejectionReason = reason || prompt('سبب الرفض (اختياري):');
        
        expense.reviewStatus = 'rejected';
        expense.reviewedBy = this.reviewerData.id;
        expense.reviewedAt = new Date().toISOString();
        expense.reviewNotes = rejectionReason || 'تم رفض المصروف';
        expense.status = 'rejected';
        
        this.saveExpenses();
        this.renderExpensesList();
        this.updateReviewStats();
        
        // Add notification
        this.addNotification({
            type: 'expense_rejected',
            title: 'تم رفض المصروف',
            message: `تم رفض: ${expense.description}`,
            icon: 'fas fa-times-circle',
            color: 'red'
        });
        
        this.showNotification(`تم رفض المصروف: ${expense.description}`, 'error');
    }

    showInquiryModal(expenseId) {
        this.currentExpense = this.expenses.find(e => e.id === expenseId);
        if (!this.currentExpense) return;
        
        const modal = document.getElementById('inquiryModal');
        modal.classList.remove('hidden');
        
        // Reset form
        document.getElementById('inquiryType').value = 'other';
        document.getElementById('inquiryMessage').value = '';
    }

    sendInquiry() {
        if (!this.currentExpense) return;
        
        const type = document.getElementById('inquiryType').value;
        const message = document.getElementById('inquiryMessage').value.trim();
        
        if (!message) {
            this.showNotification('يرجى كتابة رسالة الاستفسار', 'error');
            return;
        }
        
        const inquiry = {
            id: `inquiry-${Date.now()}`,
            expenseId: this.currentExpense.id,
            type: type,
            message: message,
            reviewerId: this.reviewerData.id,
            reviewerName: this.reviewerData.name,
            createdAt: new Date().toISOString(),
            status: 'sent',
            response: null,
            respondedAt: null
        };
        
        this.inquiries.push(inquiry);
        this.saveInquiries();
        
        // Update expense status
        this.currentExpense.reviewStatus = 'inquiry';
        this.currentExpense.inquiryReason = message;
        this.saveExpenses();
        
        this.renderExpensesList();
        this.updateReviewStats();
        
        // Add notification
        this.addNotification({
            type: 'inquiry_sent',
            title: 'تم إرسال الاستفسار',
            message: `استفسار حول: ${this.currentExpense.description}`,
            icon: 'fas fa-question-circle',
            color: 'blue'
        });
        
        this.showNotification('تم إرسال الاستفسار بنجاح', 'success');
        this.hideInquiryModal();
    }

    hideInquiryModal() {
        const modal = document.getElementById('inquiryModal');
        modal.classList.add('hidden');
        this.currentExpense = null;
    }

    showExpenseDetails(expense) {
        this.currentExpense = expense;
        const modal = document.getElementById('expenseModal');
        const content = document.getElementById('expenseModalContent');
        
        const categoryNames = {
            'food': 'طعام',
            'accommodation': 'إقامة',
            'transport': 'مواصلات',
            'shopping': 'تسوق',
            'entertainment': 'ترفيه',
            'other': 'أخرى'
        };
        
        const reviewStatusNames = {
            'approved': 'مؤكد',
            'pending': 'في الانتظار',
            'rejected': 'مرفوض',
            'inquiry': 'يحتاج توضيح'
        };
        
        const sharePerPerson = expense.participants.length > 0 ? expense.amount / expense.participants.length : 0;
        
        content.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">وصف المصروف</label>
                        <p class="text-lg font-semibold text-gray-900">${expense.description}</p>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">المبلغ الإجمالي</label>
                            <p class="text-xl font-bold text-gray-900">${expense.amount.toFixed(2)} ريال</p>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">نصيب الشخص</label>
                            <p class="text-lg font-semibold text-blue-600">${sharePerPerson.toFixed(2)} ريال</p>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
                            <p class="text-gray-900">${categoryNames[expense.category] || expense.category}</p>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
                            <p class="text-gray-900">${new Date(expense.date).toLocaleDateString('ar-SA')}</p>
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">المشاركون (${expense.participants.length})</label>
                        <div class="flex flex-wrap gap-2">
                            ${expense.participants.map(p => `
                                <span class="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                    <i class="fas fa-user ml-1"></i>${this.getParticipantName(p)}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">أضافه</label>
                        <p class="text-gray-900">${this.getParticipantName(expense.addedBy)}</p>
                        <p class="text-sm text-gray-600">${this.getTimeAgo(expense.addedAt)}</p>
                    </div>
                </div>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">حالة المراجعة</label>
                        <span class="inline-flex items-center px-3 py-1 bg-${expense.reviewStatus === 'approved' ? 'green' : expense.reviewStatus === 'rejected' ? 'red' : expense.reviewStatus === 'inquiry' ? 'orange' : 'yellow'}-100 text-${expense.reviewStatus === 'approved' ? 'green' : expense.reviewStatus === 'rejected' ? 'red' : expense.reviewStatus === 'inquiry' ? 'orange' : 'yellow'}-800 rounded-full text-sm font-medium">
                            ${reviewStatusNames[expense.reviewStatus] || expense.reviewStatus}
                        </span>
                    </div>
                    
                    ${expense.reviewedBy ? `
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">راجعه</label>
                            <p class="text-gray-900">${this.reviewerData.name}</p>
                            <p class="text-sm text-gray-600">${this.getTimeAgo(expense.reviewedAt)}</p>
                        </div>
                    ` : ''}
                    
                    ${expense.reviewNotes ? `
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">ملاحظات المراجعة</label>
                            <p class="text-gray-900 bg-gray-50 p-3 rounded-lg">${expense.reviewNotes}</p>
                        </div>
                    ` : ''}
                    
                    ${expense.inquiryReason ? `
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">سبب الاستفسار</label>
                            <p class="text-orange-800 bg-orange-50 p-3 rounded-lg">${expense.inquiryReason}</p>
                        </div>
                    ` : ''}
                    
                    ${expense.receipt ? `
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">الإيصال</label>
                            <div class="receipt-viewer bg-gray-100 p-4 rounded-lg">
                                <div class="flex items-center justify-center h-32 bg-white rounded border-2 border-dashed border-gray-300">
                                    <div class="text-center">
                                        <i class="fas fa-file-image text-4xl text-gray-400 mb-2"></i>
                                        <p class="text-sm text-gray-600">${expense.receipt}</p>
                                        <button class="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors">
                                            <i class="fas fa-eye ml-1"></i>عرض الإيصال
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ` : `
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">الإيصال</label>
                            <p class="text-gray-500 italic">لا يوجد إيصال مرفق</p>
                        </div>
                    `}
                    
                    ${expense.reviewStatus === 'pending' ? `
                        <div class="pt-4 border-t border-gray-200">
                            <label class="block text-sm font-medium text-gray-700 mb-2">إجراءات المراجعة</label>
                            <div class="flex space-x-3 space-x-reverse">
                                <button id="modalApproveBtn" class="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                                    <i class="fas fa-check ml-1"></i>اعتماد
                                </button>
                                <button id="modalRejectBtn" class="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                                    <i class="fas fa-times ml-1"></i>رفض
                                </button>
                                <button id="modalInquiryBtn" class="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
                                    <i class="fas fa-question ml-1"></i>استفسار
                                </button>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        // Bind modal action buttons
        document.getElementById('modalApproveBtn')?.addEventListener('click', () => {
            this.approveExpense(expense.id);
            this.hideExpenseModal();
        });
        
        document.getElementById('modalRejectBtn')?.addEventListener('click', () => {
            this.rejectExpense(expense.id);
            this.hideExpenseModal();
        });
        
        document.getElementById('modalInquiryBtn')?.addEventListener('click', () => {
            this.hideExpenseModal();
            this.showInquiryModal(expense.id);
        });
        
        modal.classList.remove('hidden');
    }

    hideExpenseModal() {
        const modal = document.getElementById('expenseModal');
        modal.classList.add('hidden');
        this.currentExpense = null;
    }

    updateReviewStats() {
        const totalExpenses = this.expenses.length;
        const reviewedExpenses = this.expenses.filter(e => e.reviewStatus === 'approved' || e.reviewStatus === 'rejected').length;
        const pendingExpenses = this.expenses.filter(e => e.reviewStatus === 'pending').length;
        const inquiryExpenses = this.expenses.filter(e => e.reviewStatus === 'inquiry').length;
        
        const totalAmount = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const totalParticipants = 4; // Demo value
        const averageShare = totalAmount / totalParticipants;
        const reviewPercentage = totalExpenses > 0 ? Math.round((reviewedExpenses / totalExpenses) * 100) : 0;
        
        // Update stats cards
        document.getElementById('totalExpenses').textContent = totalExpenses;
        document.getElementById('reviewedExpenses').textContent = reviewedExpenses;
        document.getElementById('pendingExpenses').textContent = pendingExpenses;
        document.getElementById('inquiryExpenses').textContent = inquiryExpenses;
        
        // Update sidebar summary
        document.getElementById('totalAmount').textContent = `${totalAmount.toFixed(2)} ريال`;
        document.getElementById('totalParticipants').textContent = `${totalParticipants} أشخاص`;
        document.getElementById('averageShare').textContent = `${averageShare.toFixed(2)} ريال`;
        document.getElementById('reviewPercentage').textContent = `${reviewPercentage}%`;
        
        // Update header progress
        document.getElementById('reviewProgress').textContent = `${reviewedExpenses}/${totalExpenses}`;
    }

    bindEvents() {
        // Search and filters
        document.getElementById('searchExpenses')?.addEventListener('input', () => {
            this.renderExpensesList();
        });
        
        document.getElementById('filterStatus')?.addEventListener('change', () => {
            this.renderExpensesList();
        });
        
        document.getElementById('filterCategory')?.addEventListener('change', () => {
            this.renderExpensesList();
        });
        
        // Select all checkbox
        document.getElementById('selectAll')?.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.expense-checkbox');
            checkboxes.forEach(checkbox => {
                checkbox.checked = e.target.checked;
                const expenseId = checkbox.dataset.expenseId;
                if (e.target.checked) {
                    this.selectedExpenses.add(expenseId);
                } else {
                    this.selectedExpenses.delete(expenseId);
                }
            });
            this.updateBulkActions();
        });
        
        // Bulk actions
        document.getElementById('bulkApproveBtn')?.addEventListener('click', () => {
            this.bulkApproveExpenses();
        });
        
        document.getElementById('exportReportBtn')?.addEventListener('click', () => {
            this.exportReport();
        });
        
        // Sidebar actions
        document.getElementById('approveAllBtn')?.addEventListener('click', () => {
            this.approveAllPendingExpenses();
        });
        
        document.getElementById('requestClarificationBtn')?.addEventListener('click', () => {
            this.requestClarificationForAll();
        });
        
        document.getElementById('generateReportBtn')?.addEventListener('click', () => {
            this.generateDetailedReport();
        });
        
        document.getElementById('contactOrganizerBtn')?.addEventListener('click', () => {
            this.contactOrganizer();
        });
        
        // Modal events
        document.getElementById('closeExpenseModal')?.addEventListener('click', () => {
            this.hideExpenseModal();
        });
        
        document.getElementById('closeInquiryModal')?.addEventListener('click', () => {
            this.hideInquiryModal();
        });
        
        document.getElementById('cancelInquiry')?.addEventListener('click', () => {
            this.hideInquiryModal();
        });
        
        document.getElementById('sendInquiry')?.addEventListener('click', () => {
            this.sendInquiry();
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

    bulkApproveExpenses() {
        if (this.selectedExpenses.size === 0) return;
        
        const expenseIds = Array.from(this.selectedExpenses);
        const pendingExpenses = expenseIds.filter(id => {
            const expense = this.expenses.find(e => e.id === id);
            return expense && expense.reviewStatus === 'pending';
        });
        
        if (pendingExpenses.length === 0) {
            this.showNotification('لا توجد مصاريف معلقة في المحدد', 'warning');
            return;
        }
        
        if (confirm(`هل تريد اعتماد ${pendingExpenses.length} مصروف؟`)) {
            pendingExpenses.forEach(expenseId => {
                this.approveExpense(expenseId, 'تم الاعتماد ضمن الاعتماد الجماعي');
            });
            
            this.selectedExpenses.clear();
            this.updateBulkActions();
            this.showNotification(`تم اعتماد ${pendingExpenses.length} مصروف بنجاح`, 'success');
        }
    }

    approveAllPendingExpenses() {
        const pendingExpenses = this.expenses.filter(e => e.reviewStatus === 'pending');
        
        if (pendingExpenses.length === 0) {
            this.showNotification('لا توجد مصاريف معلقة', 'info');
            return;
        }
        
        if (confirm(`هل تريد اعتماد جميع المصاريف المعلقة (${pendingExpenses.length} مصروف)؟`)) {
            pendingExpenses.forEach(expense => {
                this.approveExpense(expense.id, 'تم الاعتماد ضمن الاعتماد الشامل');
            });
            
            this.showNotification(`تم اعتماد ${pendingExpenses.length} مصروف بنجاح`, 'success');
        }
    }

    requestClarificationForAll() {
        const pendingExpenses = this.expenses.filter(e => e.reviewStatus === 'pending');
        
        if (pendingExpenses.length === 0) {
            this.showNotification('لا توجد مصاريف معلقة', 'info');
            return;
        }
        
        const message = prompt('رسالة طلب التوضيح (ستُرسل لجميع المصاريف المعلقة):');
        if (!message) return;
        
        pendingExpenses.forEach(expense => {
            const inquiry = {
                id: `inquiry-${Date.now()}-${expense.id}`,
                expenseId: expense.id,
                type: 'other',
                message: message,
                reviewerId: this.reviewerData.id,
                reviewerName: this.reviewerData.name,
                createdAt: new Date().toISOString(),
                status: 'sent',
                response: null,
                respondedAt: null
            };
            
            this.inquiries.push(inquiry);
            expense.reviewStatus = 'inquiry';
            expense.inquiryReason = message;
        });
        
        this.saveInquiries();
        this.saveExpenses();
        this.renderExpensesList();
        this.updateReviewStats();
        
        this.showNotification(`تم إرسال طلب توضيح لـ ${pendingExpenses.length} مصروف`, 'success');
    }

    generateDetailedReport() {
        // In a real app, this would generate a comprehensive report
        const reportData = {
            tripName: this.tripData.name,
            reviewerName: this.reviewerData.name,
            generatedAt: new Date().toISOString(),
            totalExpenses: this.expenses.length,
            totalAmount: this.expenses.reduce((sum, e) => sum + e.amount, 0),
            reviewedCount: this.expenses.filter(e => e.reviewStatus === 'approved' || e.reviewStatus === 'rejected').length,
            pendingCount: this.expenses.filter(e => e.reviewStatus === 'pending').length,
            inquiryCount: this.expenses.filter(e => e.reviewStatus === 'inquiry').length,
            expenses: this.expenses
        };
        
        // Simulate report generation
        this.showNotification('جاري إنشاء التقرير المفصل...', 'info');
        
        setTimeout(() => {
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
            console.log('Detailed Report:', reportData);
        }, 2000);
    }

    exportReport() {
        // In a real app, this would export data to Excel/PDF
        const csvData = this.generateCSVReport();
        this.downloadCSV(csvData, `trip-expenses-${this.tripData.id}.csv`);
        this.showNotification('تم تصدير التقرير بنجاح', 'success');
    }

    generateCSVReport() {
        const headers = ['الوصف', 'المبلغ', 'الفئة', 'التاريخ', 'المشاركون', 'أضافه', 'حالة المراجعة', 'ملاحظات'];
        const rows = this.expenses.map(expense => [
            expense.description,
            expense.amount,
            expense.category,
            expense.date,
            expense.participants.length,
            this.getParticipantName(expense.addedBy),
            expense.reviewStatus,
            expense.reviewNotes || ''
        ]);
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    downloadCSV(csvData, filename) {
        const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    contactOrganizer() {
        // In a real app, this would open a chat or send a message
        const message = prompt('رسالة للمنظم:');
        if (message) {
            this.showNotification('تم إرسال الرسالة للمنظم', 'success');
            
            // Add notification
            this.addNotification({
                type: 'message_sent',
                title: 'تم إرسال رسالة',
                message: 'تم إرسال رسالة للمنظم',
                icon: 'fas fa-paper-plane',
                color: 'blue'
            });
        }
    }

    getParticipantName(participantId) {
        const names = {
            'organizer-1': 'محمد أحمد (المنظم)',
            'participant-1': 'أحمد محمد',
            'participant-2': 'فاطمة علي',
            'participant-3': 'سارة أحمد',
            'participant-4': 'عبدالله محمد',
            'reviewer-1': 'د. سارة أحمد (المراجع)',
            'me': 'أنت'
        };
        
        return names[participantId] || participantId;
    }

    saveExpenses() {
        const expenseKey = `tripsplit_expenses_${this.tripData.id}`;
        localStorage.setItem(expenseKey, JSON.stringify(this.expenses));
    }

    saveInquiries() {
        const inquiryKey = `tripsplit_inquiries_${this.tripData.id}`;
        localStorage.setItem(inquiryKey, JSON.stringify(this.inquiries));
    }

    addNotification(notification) {
        const newNotification = {
            id: `notif-${Date.now()}`,
            timestamp: new Date().toISOString(),
            read: false,
            ...notification
        };
        
        this.notifications.unshift(newNotification);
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

    markNotificationAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.updateNotificationCount();
            this.renderNotifications();
        }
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
        this.renderRecentActivities();
    }

    renderRecentActivities() {
        const activitiesContainer = document.getElementById('recentActivities');
        if (!activitiesContainer) return;
        
        // Generate recent activities based on reviews
        const recentActivities = [
            {
                type: 'review',
                icon: 'fas fa-check-circle',
                color: 'green',
                title: 'اعتماد مصروف',
                description: 'فندق الحرم - ليلة واحدة',
                timestamp: new Date(Date.now() - 7200000).toISOString()
            },
            {
                type: 'inquiry',
                icon: 'fas fa-question-circle',
                color: 'orange',
                title: 'طلب توضيح',
                description: 'مشتريات من الحرم الشريف',
                timestamp: new Date(Date.now() - 10800000).toISOString()
            },
            {
                type: 'review',
                icon: 'fas fa-check-circle',
                color: 'green',
                title: 'اعتماد مصروف',
                description: 'تاكسي من المطار إلى الفندق',
                timestamp: new Date(Date.now() - 86400000).toISOString()
            }
        ];
        
        activitiesContainer.innerHTML = '';
        
        recentActivities.forEach(activity => {
            const activityDiv = document.createElement('div');
            activityDiv.className = 'flex items-center space-x-3 space-x-reverse';
            
            const timeAgo = this.getTimeAgo(activity.timestamp);
            
            activityDiv.innerHTML = `
                <div class="w-8 h-8 bg-${activity.color}-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <i class="${activity.icon} text-${activity.color}-600 text-xs"></i>
                </div>
                <div class="flex-1">
                    <div class="text-sm font-medium text-gray-900">${activity.title}</div>
                    <div class="text-xs text-gray-600">${activity.description}</div>
                    <div class="text-xs text-gray-400">${timeAgo}</div>
                </div>
            `;
            
            activitiesContainer.appendChild(activityDiv);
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
            return 'الآن';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `منذ ${minutes} دقيقة`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `منذ ${hours} ساعة`;
        } else {
            const days = Math.floor(diffInSeconds / 86400);
            return `منذ ${days} يوم`;
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 left-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 transform translate-x-full`;
        
        const colors = {
            'success': 'bg-green-500 text-white',
            'error': 'bg-red-500 text-white',
            'warning': 'bg-yellow-500 text-white',
            'info': 'bg-blue-500 text-white'
        };
        
        const icons = {
            'success': 'fas fa-check-circle',
            'error': 'fas fa-times-circle',
            'warning': 'fas fa-exclamation-triangle',
            'info': 'fas fa-info-circle'
        };
        
        notification.className += ` ${colors[type] || colors['info']}`;
        
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="${icons[type] || icons['info']} ml-2"></i>
                <span>${message}</span>
                <button class="mr-4 hover:opacity-75" onclick="this.parentElement.parentElement.remove()">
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
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }, 5000);
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ReviewerDashboard();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReviewerDashboard;
}