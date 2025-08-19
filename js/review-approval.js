/**
 * Review and Approval Management System
 * Handles expense review, approval, inquiries, and direct communication
 */

class ReviewApprovalManager {
    constructor() {
        this.tripData = null;
        this.expenses = [];
        this.filteredExpenses = [];
        this.communications = [];
        this.currentExpense = null;
        this.filters = {
            status: '',
            category: '',
            amount: '',
            priority: '',
            search: ''
        };
        this.init();
    }

    init() {
        this.loadTripData();
        this.bindEvents();
        this.renderExpenses();
        this.renderCommunications();
        this.updateStats();
    }

    loadTripData() {
        // Load from localStorage or use mock data
        this.tripData = JSON.parse(localStorage.getItem('currentTrip')) || {
            id: 'trip_001',
            name: 'رحلة العمرة - رمضان 2024',
            organizer: 'أحمد محمد'
        };

        this.expenses = JSON.parse(localStorage.getItem('tripExpenses')) || [
            {
                id: 'exp_001',
                title: 'تذاكر الطيران',
                amount: 2500,
                currency: 'SAR',
                category: 'transport',
                date: '2024-01-15',
                submittedBy: 'أحمد محمد',
                submittedAt: '2024-01-15T10:30:00Z',
                status: 'pending',
                priority: 'high',
                description: 'تذاكر الطيران من الرياض إلى جدة',
                receipt: 'receipt_001.jpg',
                participants: ['أحمد محمد', 'سارة أحمد', 'محمد علي'],
                reviewNotes: '',
                inquiries: []
            },
            {
                id: 'exp_002',
                title: 'إفطار في المطار',
                amount: 150,
                currency: 'SAR',
                category: 'food',
                date: '2024-01-15',
                submittedBy: 'سارة أحمد',
                submittedAt: '2024-01-15T08:45:00Z',
                status: 'approved',
                priority: 'low',
                description: 'وجبة إفطار جماعية في مطار الملك عبدالعزيز',
                receipt: 'receipt_002.jpg',
                participants: ['أحمد محمد', 'سارة أحمد', 'محمد علي', 'فاطمة حسن'],
                reviewNotes: 'معتمد - مصروف معقول',
                approvedAt: '2024-01-15T12:00:00Z',
                approvedBy: 'د. خالد المراجع',
                inquiries: []
            },
            {
                id: 'exp_003',
                title: 'فندق في مكة',
                amount: 1800,
                currency: 'SAR',
                category: 'accommodation',
                date: '2024-01-16',
                submittedBy: 'محمد علي',
                submittedAt: '2024-01-16T14:20:00Z',
                status: 'inquiry',
                priority: 'high',
                description: 'حجز فندق قريب من الحرم لليلتين',
                receipt: 'receipt_003.jpg',
                participants: ['أحمد محمد', 'سارة أحمد', 'محمد علي', 'فاطمة حسن', 'عبدالله سالم'],
                reviewNotes: '',
                inquiries: [
                    {
                        id: 'inq_001',
                        type: 'details',
                        message: 'هل يشمل السعر الإفطار؟ وما هو تصنيف الفندق؟',
                        createdAt: '2024-01-16T16:30:00Z',
                        createdBy: 'د. خالد المراجع',
                        urgent: true,
                        response: null
                    }
                ]
            },
            {
                id: 'exp_004',
                title: 'تسوق من الحرم',
                amount: 450,
                currency: 'SAR',
                category: 'shopping',
                date: '2024-01-17',
                submittedBy: 'فاطمة حسن',
                submittedAt: '2024-01-17T19:15:00Z',
                status: 'pending',
                priority: 'medium',
                description: 'مشتريات متنوعة من محلات الحرم',
                receipt: 'receipt_004.jpg',
                participants: ['فاطمة حسن', 'نورا خالد'],
                reviewNotes: '',
                inquiries: []
            },
            {
                id: 'exp_005',
                title: 'وجبة عشاء',
                amount: 320,
                currency: 'SAR',
                category: 'food',
                date: '2024-01-17',
                submittedBy: 'عبدالله سالم',
                submittedAt: '2024-01-17T21:30:00Z',
                status: 'approved',
                priority: 'low',
                description: 'عشاء جماعي في مطعم قريب من الفندق',
                receipt: 'receipt_005.jpg',
                participants: ['أحمد محمد', 'سارة أحمد', 'محمد علي', 'فاطمة حسن', 'عبدالله سالم', 'نورا خالد'],
                reviewNotes: 'معتمد - مصروف جماعي',
                approvedAt: '2024-01-18T09:00:00Z',
                approvedBy: 'د. خالد المراجع',
                inquiries: []
            }
        ];

        this.communications = [
            {
                id: 'comm_001',
                type: 'inquiry_response',
                expenseId: 'exp_003',
                message: 'تم الرد على استفسار حجز الفندق',
                timestamp: '2024-01-18T10:15:00Z',
                from: 'محمد علي'
            },
            {
                id: 'comm_002',
                type: 'approval',
                expenseId: 'exp_005',
                message: 'تم اعتماد مصروف وجبة العشاء',
                timestamp: '2024-01-18T09:00:00Z',
                from: 'د. خالد المراجع'
            },
            {
                id: 'comm_003',
                type: 'new_expense',
                expenseId: 'exp_004',
                message: 'مصروف جديد يحتاج مراجعة',
                timestamp: '2024-01-17T19:15:00Z',
                from: 'فاطمة حسن'
            }
        ];

        this.filteredExpenses = [...this.expenses];
    }

    bindEvents() {
        // Back button
        document.getElementById('backBtn')?.addEventListener('click', () => {
            window.history.back();
        });

        // User menu toggle
        document.getElementById('userMenuBtn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            const menu = document.getElementById('userMenu');
            menu.classList.toggle('hidden');
        });

        // Close user menu when clicking outside
        document.addEventListener('click', () => {
            document.getElementById('userMenu')?.classList.add('hidden');
        });

        // Filter events
        document.getElementById('statusFilter')?.addEventListener('change', (e) => {
            this.filters.status = e.target.value;
            this.applyFilters();
        });

        document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
            this.filters.category = e.target.value;
            this.applyFilters();
        });

        document.getElementById('amountFilter')?.addEventListener('change', (e) => {
            this.filters.amount = e.target.value;
            this.applyFilters();
        });

        document.getElementById('priorityFilter')?.addEventListener('change', (e) => {
            this.filters.priority = e.target.value;
            this.applyFilters();
        });

        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.filters.search = e.target.value;
            this.applyFilters();
        });

        document.getElementById('clearFiltersBtn')?.addEventListener('click', () => {
            this.clearFilters();
        });

        // Quick actions
        document.getElementById('bulkApproveBtn')?.addEventListener('click', () => this.bulkApprove());
        document.getElementById('exportReviewBtn')?.addEventListener('click', () => this.exportReview());
        document.getElementById('approveAllPendingBtn')?.addEventListener('click', () => this.approveAllPending());
        document.getElementById('generateReviewReportBtn')?.addEventListener('click', () => this.generateReviewReport());
        document.getElementById('contactOrganizerBtn')?.addEventListener('click', () => this.showCommunicationModal());
        document.getElementById('scheduleReviewBtn')?.addEventListener('click', () => this.scheduleReview());

        // Modal events
        this.bindModalEvents();
    }

    bindModalEvents() {
        // Review modal
        document.getElementById('closeReviewModal')?.addEventListener('click', () => {
            document.getElementById('expenseReviewModal').classList.add('hidden');
        });

        // Inquiry modal
        document.getElementById('closeInquiryModal')?.addEventListener('click', () => {
            document.getElementById('inquiryModal').classList.add('hidden');
        });

        document.getElementById('sendInquiryBtn')?.addEventListener('click', () => {
            this.sendInquiry();
        });

        // Communication modal
        document.getElementById('closeCommunicationModal')?.addEventListener('click', () => {
            document.getElementById('communicationModal').classList.add('hidden');
        });

        document.getElementById('sendMessageBtn')?.addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('messageInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Close modals when clicking overlay
        document.getElementById('overlay')?.addEventListener('click', () => {
            document.querySelectorAll('.fixed.inset-0').forEach(modal => {
                if (!modal.classList.contains('hidden')) {
                    modal.classList.add('hidden');
                }
            });
        });
    }

    renderExpenses() {
        const container = document.getElementById('expensesList');
        if (!container) return;

        if (this.filteredExpenses.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-search text-4xl text-gray-300 mb-4"></i>
                    <p class="text-gray-500">لا توجد مصاريف تطابق معايير البحث</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.filteredExpenses.map(expense => {
            const statusConfig = this.getStatusConfig(expense.status);
            const priorityClass = this.getPriorityClass(expense.priority);
            const categoryInfo = this.getCategoryInfo(expense.category);
            
            return `
                <div class="review-card bg-white rounded-xl shadow-sm border border-gray-200 p-6 ${priorityClass}">
                    <div class="flex items-start justify-between mb-4">
                        <div class="flex-1">
                            <div class="flex items-center mb-2">
                                <h3 class="text-lg font-semibold text-gray-900 ml-3">${expense.title}</h3>
                                <span class="${statusConfig.class} px-3 py-1 rounded-full text-xs font-medium">
                                    ${statusConfig.text}
                                </span>
                                ${expense.priority === 'high' ? '<span class="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium mr-2">عاجل</span>' : ''}
                            </div>
                            
                            <div class="flex items-center text-sm text-gray-600 mb-3">
                                <div class="flex items-center ml-6">
                                    <i class="${categoryInfo.icon} text-${categoryInfo.color}-500 ml-1"></i>
                                    <span>${categoryInfo.name}</span>
                                </div>
                                <div class="flex items-center ml-6">
                                    <i class="fas fa-user text-gray-400 ml-1"></i>
                                    <span>${expense.submittedBy}</span>
                                </div>
                                <div class="flex items-center ml-6">
                                    <i class="fas fa-calendar text-gray-400 ml-1"></i>
                                    <span>${this.formatDate(expense.date)}</span>
                                </div>
                                ${expense.inquiries.length > 0 ? `
                                    <div class="flex items-center ml-6">
                                        <i class="fas fa-question-circle text-purple-500 ml-1"></i>
                                        <span>${expense.inquiries.length} استفسار</span>
                                    </div>
                                ` : ''}
                            </div>
                            
                            <p class="text-gray-700 mb-3">${expense.description}</p>
                            
                            <div class="flex items-center text-sm text-gray-600">
                                <span class="ml-4">المشاركون: ${expense.participants.length}</span>
                                <span class="ml-4">تاريخ الإرسال: ${this.getRelativeTime(expense.submittedAt)}</span>
                            </div>
                        </div>
                        
                        <div class="text-right ml-4">
                            <div class="text-2xl font-bold text-gray-900 mb-1">
                                ${expense.amount.toLocaleString()} ${expense.currency}
                            </div>
                            <div class="text-sm text-gray-600">
                                ${(expense.amount / expense.participants.length).toFixed(2)} ${expense.currency} للفرد
                            </div>
                        </div>
                    </div>
                    
                    ${expense.reviewNotes ? `
                        <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                            <div class="flex items-start">
                                <i class="fas fa-sticky-note text-blue-500 ml-2 mt-0.5"></i>
                                <div>
                                    <div class="text-sm font-medium text-blue-900">ملاحظات المراجعة:</div>
                                    <div class="text-sm text-blue-800">${expense.reviewNotes}</div>
                                </div>
                            </div>
                        </div>
                    ` : ''}
                    
                    ${expense.inquiries.length > 0 ? `
                        <div class="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-4">
                            <div class="text-sm font-medium text-purple-900 mb-2">الاستفسارات:</div>
                            ${expense.inquiries.map(inquiry => `
                                <div class="text-sm text-purple-800 mb-1">
                                    <i class="fas fa-question-circle ml-1"></i>
                                    ${inquiry.message}
                                    ${inquiry.urgent ? '<span class="bg-red-100 text-red-800 px-2 py-1 rounded text-xs mr-2">عاجل</span>' : ''}
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                    
                    <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                        <div class="flex items-center space-x-2 space-x-reverse">
                            ${expense.status === 'pending' || expense.status === 'inquiry' ? `
                                <button onclick="reviewManager.approveExpense('${expense.id}')" 
                                        class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm">
                                    <i class="fas fa-check ml-1"></i>اعتماد
                                </button>
                                
                                <button onclick="reviewManager.rejectExpense('${expense.id}')" 
                                        class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm">
                                    <i class="fas fa-times ml-1"></i>رفض
                                </button>
                                
                                <button onclick="reviewManager.showInquiryModal('${expense.id}')" 
                                        class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm">
                                    <i class="fas fa-question ml-1"></i>استفسار
                                </button>
                            ` : ''}
                            
                            <button onclick="reviewManager.showExpenseDetails('${expense.id}')" 
                                    class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                                <i class="fas fa-eye ml-1"></i>التفاصيل
                            </button>
                        </div>
                        
                        <div class="flex items-center space-x-2 space-x-reverse">
                            ${expense.receipt ? `
                                <button onclick="reviewManager.viewReceipt('${expense.receipt}')" 
                                        class="p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100 transition-colors">
                                    <i class="fas fa-receipt"></i>
                                </button>
                            ` : ''}
                            
                            <button onclick="reviewManager.downloadExpense('${expense.id}')" 
                                    class="p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100 transition-colors">
                                <i class="fas fa-download"></i>
                            </button>
                            
                            <div class="relative">
                                <button onclick="reviewManager.toggleExpenseMenu('${expense.id}')" 
                                        class="p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100 transition-colors">
                                    <i class="fas fa-ellipsis-v"></i>
                                </button>
                                <div id="menu-${expense.id}" class="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 hidden z-10">
                                    <button onclick="reviewManager.editExpense('${expense.id}')" 
                                            class="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                        تعديل المصروف
                                    </button>
                                    <button onclick="reviewManager.duplicateExpense('${expense.id}')" 
                                            class="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                        نسخ المصروف
                                    </button>
                                    <button onclick="reviewManager.flagExpense('${expense.id}')" 
                                            class="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                        وضع علامة
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderCommunications() {
        const container = document.getElementById('recentCommunications');
        if (!container) return;

        const recentComms = this.communications.slice(0, 5);
        
        container.innerHTML = recentComms.map(comm => {
            const typeConfig = this.getCommunicationTypeConfig(comm.type);
            
            return `
                <div class="flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer" 
                     onclick="reviewManager.viewCommunication('${comm.id}')">
                    <div class="w-8 h-8 bg-${typeConfig.color}-100 rounded-full flex items-center justify-center ml-3">
                        <i class="${typeConfig.icon} text-${typeConfig.color}-600 text-sm"></i>
                    </div>
                    <div class="flex-1">
                        <div class="text-sm font-medium text-gray-900">${comm.from}</div>
                        <div class="text-xs text-gray-600">${comm.message}</div>
                        <div class="text-xs text-gray-500 mt-1">${this.getRelativeTime(comm.timestamp)}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateStats() {
        const totalExpenses = this.expenses.length;
        const approvedExpenses = this.expenses.filter(e => e.status === 'approved').length;
        const pendingExpenses = this.expenses.filter(e => e.status === 'pending').length;
        const inquiryExpenses = this.expenses.filter(e => e.status === 'inquiry').length;
        
        const progressPercentage = totalExpenses > 0 ? Math.round((approvedExpenses / totalExpenses) * 100) : 0;
        
        document.getElementById('totalExpenses').textContent = totalExpenses;
        document.getElementById('approvedExpenses').textContent = approvedExpenses;
        document.getElementById('pendingExpenses').textContent = pendingExpenses;
        document.getElementById('inquiryExpenses').textContent = inquiryExpenses;
        document.getElementById('progressPercentage').textContent = `${progressPercentage}%`;
        document.getElementById('progressBar').style.width = `${progressPercentage}%`;
    }

    applyFilters() {
        this.filteredExpenses = this.expenses.filter(expense => {
            // Status filter
            if (this.filters.status && expense.status !== this.filters.status) {
                return false;
            }
            
            // Category filter
            if (this.filters.category && expense.category !== this.filters.category) {
                return false;
            }
            
            // Amount filter
            if (this.filters.amount) {
                const [min, max] = this.filters.amount.split('-').map(v => v === '+' ? Infinity : parseInt(v));
                if (expense.amount < min || (max && expense.amount > max)) {
                    return false;
                }
            }
            
            // Priority filter
            if (this.filters.priority && expense.priority !== this.filters.priority) {
                return false;
            }
            
            // Search filter
            if (this.filters.search) {
                const searchTerm = this.filters.search.toLowerCase();
                const searchableText = `${expense.title} ${expense.description} ${expense.submittedBy}`.toLowerCase();
                if (!searchableText.includes(searchTerm)) {
                    return false;
                }
            }
            
            return true;
        });
        
        this.renderExpenses();
    }

    clearFilters() {
        this.filters = {
            status: '',
            category: '',
            amount: '',
            priority: '',
            search: ''
        };
        
        // Reset form elements
        document.getElementById('statusFilter').value = '';
        document.getElementById('categoryFilter').value = '';
        document.getElementById('amountFilter').value = '';
        document.getElementById('priorityFilter').value = '';
        document.getElementById('searchInput').value = '';
        
        this.filteredExpenses = [...this.expenses];
        this.renderExpenses();
    }

    approveExpense(expenseId) {
        const expenseIndex = this.expenses.findIndex(e => e.id === expenseId);
        if (expenseIndex === -1) return;

        this.expenses[expenseIndex].status = 'approved';
        this.expenses[expenseIndex].approvedAt = new Date().toISOString();
        this.expenses[expenseIndex].approvedBy = 'د. خالد المراجع';
        this.expenses[expenseIndex].reviewNotes = 'معتمد';

        // Save to localStorage
        localStorage.setItem('tripExpenses', JSON.stringify(this.expenses));

        // Update UI
        this.applyFilters();
        this.updateStats();
        
        this.showNotification(`تم اعتماد مصروف "${this.expenses[expenseIndex].title}" بنجاح`, 'success');
    }

    rejectExpense(expenseId) {
        const expense = this.expenses.find(e => e.id === expenseId);
        if (!expense) return;

        const reason = prompt(`سبب رفض مصروف "${expense.title}":`);
        if (!reason) return;

        const expenseIndex = this.expenses.findIndex(e => e.id === expenseId);
        this.expenses[expenseIndex].status = 'rejected';
        this.expenses[expenseIndex].rejectedAt = new Date().toISOString();
        this.expenses[expenseIndex].rejectedBy = 'د. خالد المراجع';
        this.expenses[expenseIndex].reviewNotes = `مرفوض: ${reason}`;

        // Save to localStorage
        localStorage.setItem('tripExpenses', JSON.stringify(this.expenses));

        // Update UI
        this.applyFilters();
        this.updateStats();
        
        this.showNotification(`تم رفض مصروف "${expense.title}"`, 'error');
    }

    showInquiryModal(expenseId) {
        this.currentExpense = this.expenses.find(e => e.id === expenseId);
        if (!this.currentExpense) return;

        document.getElementById('inquiryModal').classList.remove('hidden');
        document.getElementById('inquiryMessage').value = '';
        document.getElementById('urgentInquiry').checked = false;
    }

    sendInquiry() {
        if (!this.currentExpense) return;

        const type = document.getElementById('inquiryType').value;
        const message = document.getElementById('inquiryMessage').value.trim();
        const urgent = document.getElementById('urgentInquiry').checked;

        if (!message) {
            this.showNotification('يرجى كتابة رسالة الاستفسار', 'warning');
            return;
        }

        const inquiry = {
            id: `inq_${Date.now()}`,
            type,
            message,
            createdAt: new Date().toISOString(),
            createdBy: 'د. خالد المراجع',
            urgent,
            response: null
        };

        // Add inquiry to expense
        const expenseIndex = this.expenses.findIndex(e => e.id === this.currentExpense.id);
        this.expenses[expenseIndex].inquiries.push(inquiry);
        this.expenses[expenseIndex].status = 'inquiry';

        // Save to localStorage
        localStorage.setItem('tripExpenses', JSON.stringify(this.expenses));

        // Update UI
        this.applyFilters();
        this.updateStats();
        
        // Close modal
        document.getElementById('inquiryModal').classList.add('hidden');
        
        this.showNotification('تم إرسال الاستفسار بنجاح', 'success');
    }

    showExpenseDetails(expenseId) {
        const expense = this.expenses.find(e => e.id === expenseId);
        if (!expense) return;

        const modal = document.getElementById('expenseReviewModal');
        const title = document.getElementById('reviewModalTitle');
        const content = document.getElementById('reviewModalContent');

        title.textContent = `تفاصيل: ${expense.title}`;
        
        const statusConfig = this.getStatusConfig(expense.status);
        const categoryInfo = this.getCategoryInfo(expense.category);
        
        content.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="space-y-4">
                    <div class="bg-gray-50 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3">معلومات أساسية</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span class="text-gray-600">العنوان:</span>
                                <span class="font-medium">${expense.title}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">المبلغ:</span>
                                <span class="font-medium">${expense.amount.toLocaleString()} ${expense.currency}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">الفئة:</span>
                                <span class="font-medium">
                                    <i class="${categoryInfo.icon} text-${categoryInfo.color}-500 ml-1"></i>
                                    ${categoryInfo.name}
                                </span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">التاريخ:</span>
                                <span class="font-medium">${this.formatDate(expense.date)}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">الحالة:</span>
                                <span class="${statusConfig.class} px-2 py-1 rounded-full text-xs font-medium">
                                    ${statusConfig.text}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-gray-50 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3">الوصف</h4>
                        <p class="text-sm text-gray-700">${expense.description}</p>
                    </div>
                    
                    <div class="bg-gray-50 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3">المشاركون (${expense.participants.length})</h4>
                        <div class="flex flex-wrap gap-2">
                            ${expense.participants.map(participant => `
                                <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                    ${participant}
                                </span>
                            `).join('')}
                        </div>
                        <div class="mt-2 text-sm text-gray-600">
                            التكلفة للفرد: ${(expense.amount / expense.participants.length).toFixed(2)} ${expense.currency}
                        </div>
                    </div>
                </div>
                
                <div class="space-y-4">
                    ${expense.receipt ? `
                        <div class="bg-gray-50 rounded-lg p-4">
                            <h4 class="font-semibold text-gray-900 mb-3">الإيصال</h4>
                            <div class="bg-white border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                                <i class="fas fa-receipt text-4xl text-gray-400 mb-2"></i>
                                <p class="text-sm text-gray-600 mb-2">${expense.receipt}</p>
                                <button onclick="reviewManager.viewReceipt('${expense.receipt}')" 
                                        class="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700">
                                    عرض الإيصال
                                </button>
                            </div>
                        </div>
                    ` : ''}
                    
                    ${expense.inquiries.length > 0 ? `
                        <div class="bg-purple-50 rounded-lg p-4">
                            <h4 class="font-semibold text-gray-900 mb-3">الاستفسارات</h4>
                            <div class="space-y-3">
                                ${expense.inquiries.map(inquiry => `
                                    <div class="bg-white rounded-lg p-3 border border-purple-200">
                                        <div class="flex items-start justify-between mb-2">
                                            <span class="text-sm font-medium text-purple-900">${this.getInquiryTypeText(inquiry.type)}</span>
                                            ${inquiry.urgent ? '<span class="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">عاجل</span>' : ''}
                                        </div>
                                        <p class="text-sm text-gray-700 mb-2">${inquiry.message}</p>
                                        <div class="text-xs text-gray-500">
                                            ${inquiry.createdBy} - ${this.getRelativeTime(inquiry.createdAt)}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${expense.reviewNotes ? `
                        <div class="bg-blue-50 rounded-lg p-4">
                            <h4 class="font-semibold text-gray-900 mb-3">ملاحظات المراجعة</h4>
                            <p class="text-sm text-gray-700">${expense.reviewNotes}</p>
                            ${expense.approvedBy ? `
                                <div class="text-xs text-gray-500 mt-2">
                                    ${expense.approvedBy} - ${expense.approvedAt ? this.getRelativeTime(expense.approvedAt) : ''}
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}
                    
                    <div class="bg-gray-50 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3">معلومات الإرسال</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span class="text-gray-600">أرسل بواسطة:</span>
                                <span class="font-medium">${expense.submittedBy}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">تاريخ الإرسال:</span>
                                <span class="font-medium">${this.formatDate(expense.submittedAt)}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">الأولوية:</span>
                                <span class="font-medium">${this.getPriorityText(expense.priority)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="flex justify-end space-x-3 space-x-reverse pt-6 border-t border-gray-200">
                ${expense.status === 'pending' || expense.status === 'inquiry' ? `
                    <button onclick="reviewManager.approveExpense('${expense.id}'); document.getElementById('expenseReviewModal').classList.add('hidden');" 
                            class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                        <i class="fas fa-check ml-1"></i>اعتماد
                    </button>
                    
                    <button onclick="reviewManager.rejectExpense('${expense.id}'); document.getElementById('expenseReviewModal').classList.add('hidden');" 
                            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                        <i class="fas fa-times ml-1"></i>رفض
                    </button>
                    
                    <button onclick="document.getElementById('expenseReviewModal').classList.add('hidden'); reviewManager.showInquiryModal('${expense.id}');" 
                            class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                        <i class="fas fa-question ml-1"></i>استفسار
                    </button>
                ` : ''}
                
                <button onclick="document.getElementById('expenseReviewModal').classList.add('hidden')" 
                        class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    إغلاق
                </button>
            </div>
        `;

        modal.classList.remove('hidden');
    }

    showCommunicationModal() {
        const modal = document.getElementById('communicationModal');
        const chatMessages = document.getElementById('chatMessages');
        
        // Mock chat messages
        const messages = [
            {
                id: 1,
                text: 'مرحباً، لدي بعض الاستفسارات حول مصاريف الرحلة',
                sender: 'reviewer',
                timestamp: '2024-01-18T10:00:00Z'
            },
            {
                id: 2,
                text: 'أهلاً وسهلاً، أنا في الخدمة. ما هي استفساراتك؟',
                sender: 'organizer',
                timestamp: '2024-01-18T10:05:00Z'
            },
            {
                id: 3,
                text: 'بخصوص مصروف الفندق، هل يشمل السعر وجبة الإفطار؟',
                sender: 'reviewer',
                timestamp: '2024-01-18T10:10:00Z'
            },
            {
                id: 4,
                text: 'نعم، السعر شامل الإفطار والواي فاي المجاني',
                sender: 'organizer',
                timestamp: '2024-01-18T10:15:00Z'
            }
        ];
        
        chatMessages.innerHTML = messages.map(message => `
            <div class="flex ${message.sender === 'reviewer' ? 'justify-end' : 'justify-start'} mb-3">
                <div class="chat-bubble ${message.sender === 'reviewer' ? 'sent text-white' : 'received text-gray-900'} px-4 py-2 rounded-lg">
                    <p class="text-sm">${message.text}</p>
                    <div class="text-xs ${message.sender === 'reviewer' ? 'text-blue-100' : 'text-gray-500'} mt-1">
                        ${this.getRelativeTime(message.timestamp)}
                    </div>
                </div>
            </div>
        `).join('');
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        modal.classList.remove('hidden');
    }

    sendMessage() {
        const input = document.getElementById('messageInput');
        const message = input.value.trim();
        
        if (!message) return;
        
        const chatMessages = document.getElementById('chatMessages');
        const messageElement = document.createElement('div');
        messageElement.className = 'flex justify-end mb-3';
        messageElement.innerHTML = `
            <div class="chat-bubble sent text-white px-4 py-2 rounded-lg">
                <p class="text-sm">${message}</p>
                <div class="text-xs text-blue-100 mt-1">الآن</div>
            </div>
        `;
        
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        input.value = '';
        
        // Simulate response after 2 seconds
        setTimeout(() => {
            const responseElement = document.createElement('div');
            responseElement.className = 'flex justify-start mb-3';
            responseElement.innerHTML = `
                <div class="chat-bubble received text-gray-900 px-4 py-2 rounded-lg">
                    <p class="text-sm">شكراً لك، سأراجع هذا الأمر وأرد عليك قريباً</p>
                    <div class="text-xs text-gray-500 mt-1">الآن</div>
                </div>
            `;
            
            chatMessages.appendChild(responseElement);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 2000);
    }

    bulkApprove() {
        const pendingExpenses = this.expenses.filter(e => e.status === 'pending' || e.status === 'inquiry');
        
        if (pendingExpenses.length === 0) {
            this.showNotification('لا توجد مصاريف معلقة للاعتماد', 'info');
            return;
        }
        
        const confirmed = confirm(`هل تريد اعتماد جميع المصاريف المعلقة (${pendingExpenses.length} مصروف)؟`);
        if (!confirmed) return;
        
        pendingExpenses.forEach(expense => {
            const expenseIndex = this.expenses.findIndex(e => e.id === expense.id);
            this.expenses[expenseIndex].status = 'approved';
            this.expenses[expenseIndex].approvedAt = new Date().toISOString();
            this.expenses[expenseIndex].approvedBy = 'د. خالد المراجع';
            this.expenses[expenseIndex].reviewNotes = 'معتمد - اعتماد جماعي';
        });
        
        localStorage.setItem('tripExpenses', JSON.stringify(this.expenses));
        this.applyFilters();
        this.updateStats();
        
        this.showNotification(`تم اعتماد ${pendingExpenses.length} مصروف بنجاح`, 'success');
    }

    approveAllPending() {
        this.bulkApprove();
    }

    exportReview() {
        const reviewData = {
            tripName: this.tripData.name,
            reviewer: 'د. خالد المراجع',
            expenses: this.expenses,
            exportedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(reviewData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `review-report-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('تم تصدير تقرير المراجعة بنجاح', 'success');
    }

    generateReviewReport() {
        this.exportReview();
    }

    scheduleReview() {
        this.showNotification('سيتم جدولة مراجعة دورية كل أسبوع', 'info');
    }

    // Helper methods
    getStatusConfig(status) {
        const configs = {
            pending: { text: 'قيد المراجعة', class: 'bg-yellow-100 text-yellow-800' },
            approved: { text: 'معتمد', class: 'bg-green-100 text-green-800' },
            rejected: { text: 'مرفوض', class: 'bg-red-100 text-red-800' },
            inquiry: { text: 'يحتاج استفسار', class: 'bg-purple-100 text-purple-800' }
        };
        return configs[status] || configs.pending;
    }

    getPriorityClass(priority) {
        const classes = {
            high: 'priority-high',
            medium: 'priority-medium',
            low: 'priority-low'
        };
        return classes[priority] || '';
    }

    getPriorityText(priority) {
        const texts = {
            high: 'عالية',
            medium: 'متوسطة',
            low: 'منخفضة'
        };
        return texts[priority] || 'غير محدد';
    }

    getCategoryInfo(category) {
        const categories = {
            transport: { name: 'النقل', icon: 'fas fa-car', color: 'blue' },
            accommodation: { name: 'الإقامة', icon: 'fas fa-bed', color: 'green' },
            food: { name: 'الطعام', icon: 'fas fa-utensils', color: 'orange' },
            activities: { name: 'الأنشطة', icon: 'fas fa-ticket-alt', color: 'purple' },
            shopping: { name: 'التسوق', icon: 'fas fa-shopping-bag', color: 'pink' },
            other: { name: 'أخرى', icon: 'fas fa-ellipsis-h', color: 'gray' }
        };
        return categories[category] || categories.other;
    }

    getCommunicationTypeConfig(type) {
        const configs = {
            inquiry_response: { icon: 'fas fa-reply', color: 'blue' },
            approval: { icon: 'fas fa-check', color: 'green' },
            new_expense: { icon: 'fas fa-plus', color: 'purple' },
            rejection: { icon: 'fas fa-times', color: 'red' }
        };
        return configs[type] || { icon: 'fas fa-comment', color: 'gray' };
    }

    getInquiryTypeText(type) {
        const types = {
            receipt: 'طلب إيصال إضافي',
            amount: 'استفسار عن المبلغ',
            category: 'تصنيف المصروف',
            details: 'تفاصيل إضافية',
            other: 'أخرى'
        };
        return types[type] || 'استفسار عام';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    getRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'الآن';
        if (diffInSeconds < 3600) return `منذ ${Math.floor(diffInSeconds / 60)} دقيقة`;
        if (diffInSeconds < 86400) return `منذ ${Math.floor(diffInSeconds / 3600)} ساعة`;
        return `منذ ${Math.floor(diffInSeconds / 86400)} يوم`;
    }

    showNotification(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        const typeConfig = {
            success: { icon: 'fas fa-check-circle', color: 'green' },
            error: { icon: 'fas fa-exclamation-circle', color: 'red' },
            warning: { icon: 'fas fa-exclamation-triangle', color: 'yellow' },
            info: { icon: 'fas fa-info-circle', color: 'blue' }
        };
        
        const config = typeConfig[type] || typeConfig.info;
        
        notification.className = `fixed top-4 left-4 bg-white border-r-4 border-${config.color}-500 rounded-lg shadow-lg p-4 max-w-md z-50 animate-fade-in`;
        notification.innerHTML = `
            <div class="flex items-start">
                <div class="flex-shrink-0">
                    <i class="${config.icon} text-${config.color}-500 text-lg"></i>
                </div>
                <div class="mr-3 flex-1">
                    <div class="text-sm text-gray-900">${message}</div>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" class="flex-shrink-0 text-gray-400 hover:text-gray-600">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, duration);
    }

    // Additional methods for menu actions
    toggleExpenseMenu(expenseId) {
        const menu = document.getElementById(`menu-${expenseId}`);
        if (!menu) return;

        // Close all other menus
        document.querySelectorAll('[id^="menu-"]').forEach(m => {
            if (m.id !== `menu-${expenseId}`) {
                m.classList.add('hidden');
            }
        });

        menu.classList.toggle('hidden');
    }

    viewReceipt(receiptId) {
        this.showNotification(`عرض الإيصال: ${receiptId}`, 'info');
    }

    downloadExpense(expenseId) {
        const expense = this.expenses.find(e => e.id === expenseId);
        if (!expense) return;

        const expenseData = JSON.stringify(expense, null, 2);
        const blob = new Blob([expenseData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expense-${expense.id}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification(`تم تحميل مصروف "${expense.title}"`, 'success');
    }

    editExpense(expenseId) {
        this.showNotification('ميزة تعديل المصروف قيد التطوير', 'info');
        this.toggleExpenseMenu(expenseId);
    }

    duplicateExpense(expenseId) {
        this.showNotification('ميزة نسخ المصروف قيد التطوير', 'info');
        this.toggleExpenseMenu(expenseId);
    }

    flagExpense(expenseId) {
        this.showNotification('تم وضع علامة على المصروف', 'info');
        this.toggleExpenseMenu(expenseId);
    }

    viewCommunication(commId) {
        const comm = this.communications.find(c => c.id === commId);
        if (!comm) return;

        this.showNotification(`عرض التواصل: ${comm.message}`, 'info');
    }
}

// Initialize the review manager
let reviewManager;

document.addEventListener('DOMContentLoaded', () => {
    reviewManager = new ReviewApprovalManager();
});

// Export for module compatibility
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReviewApprovalManager;
}