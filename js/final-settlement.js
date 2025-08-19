/**
 * Final Settlement Management System
 * Handles final settlement with local payment options (STC Pay, bank transfer, cash)
 */

class FinalSettlementManager {
    constructor() {
        this.tripData = null;
        this.participants = [];
        this.settlements = [];
        this.paymentMethods = {
            'stc-pay': {
                name: 'STC Pay',
                icon: 'fas fa-mobile-alt',
                color: 'purple',
                processingTime: 'فوري',
                fees: 'مجاني'
            },
            'bank-transfer': {
                name: 'تحويل بنكي',
                icon: 'fas fa-university',
                color: 'green',
                processingTime: '1-2 يوم عمل',
                fees: 'مجاني'
            },
            'cash': {
                name: 'نقدي',
                icon: 'fas fa-money-bill-wave',
                color: 'orange',
                processingTime: 'تسليم مباشر',
                fees: 'مجاني'
            }
        };
        this.selectedPaymentMethod = null;
        this.init();
    }

    init() {
        this.loadTripData();
        this.bindEvents();
        this.renderParticipants();
        this.renderRecentActivity();
        this.updateSummary();
    }

    loadTripData() {
        // Load from localStorage or use mock data
        this.tripData = JSON.parse(localStorage.getItem('currentTrip')) || {
            id: 'trip_001',
            name: 'رحلة العمرة - رمضان 2024',
            totalAmount: 12450,
            currency: 'SAR'
        };

        this.participants = JSON.parse(localStorage.getItem('tripParticipants')) || [
            {
                id: 'p1',
                name: 'أحمد محمد',
                phone: '+966501234567',
                share: 1556.25,
                paid: 1556.25,
                remaining: 0,
                status: 'completed',
                paymentMethod: 'stc-pay',
                lastPayment: '2024-01-15T10:30:00Z'
            },
            {
                id: 'p2',
                name: 'سارة أحمد',
                phone: '+966507654321',
                share: 1556.25,
                paid: 0,
                remaining: 1556.25,
                status: 'pending',
                paymentMethod: null,
                lastPayment: null
            },
            {
                id: 'p3',
                name: 'محمد علي',
                phone: '+966509876543',
                share: 1556.25,
                paid: 1556.25,
                remaining: 0,
                status: 'completed',
                paymentMethod: 'bank-transfer',
                lastPayment: '2024-01-14T15:45:00Z'
            },
            {
                id: 'p4',
                name: 'فاطمة حسن',
                phone: '+966502468135',
                share: 1556.25,
                paid: 800,
                remaining: 756.25,
                status: 'partial',
                paymentMethod: 'cash',
                lastPayment: '2024-01-13T09:20:00Z'
            },
            {
                id: 'p5',
                name: 'عبدالله سالم',
                phone: '+966508642097',
                share: 1556.25,
                paid: 1556.25,
                remaining: 0,
                status: 'completed',
                paymentMethod: 'stc-pay',
                lastPayment: '2024-01-16T12:15:00Z'
            },
            {
                id: 'p6',
                name: 'نورا خالد',
                phone: '+966503691472',
                share: 1556.25,
                paid: 0,
                remaining: 1556.25,
                status: 'pending',
                paymentMethod: null,
                lastPayment: null
            },
            {
                id: 'p7',
                name: 'يوسف عمر',
                phone: '+966505827394',
                share: 1556.25,
                paid: 1556.25,
                remaining: 0,
                status: 'completed',
                paymentMethod: 'bank-transfer',
                lastPayment: '2024-01-15T16:30:00Z'
            },
            {
                id: 'p8',
                name: 'ليلى إبراهيم',
                phone: '+966504738261',
                share: 1556.25,
                paid: 0,
                remaining: 1556.25,
                status: 'pending',
                paymentMethod: null,
                lastPayment: null
            }
        ];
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

        // Payment method selection
        document.querySelectorAll('.payment-method-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.payment-method-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedPaymentMethod = card.dataset.method;
            });
        });

        // Quick actions
        document.getElementById('markAllPaidBtn')?.addEventListener('click', () => this.markAllAsPaid());
        document.getElementById('generateReportBtn')?.addEventListener('click', () => this.generateReport());
        document.getElementById('sendWhatsAppBtn')?.addEventListener('click', () => this.sendWhatsAppReminders());
        document.getElementById('scheduleRemindersBtn')?.addEventListener('click', () => this.scheduleReminders());
        document.getElementById('shareSettlementBtn')?.addEventListener('click', () => this.showShareModal());
        document.getElementById('sendRemindersBtn')?.addEventListener('click', () => this.sendReminders());
        document.getElementById('exportSettlementBtn')?.addEventListener('click', () => this.exportSettlement());

        // Modal events
        this.bindModalEvents();
    }

    bindModalEvents() {
        // Payment modal
        document.getElementById('closePaymentModal')?.addEventListener('click', () => {
            document.getElementById('paymentModal').classList.add('hidden');
        });

        // QR Code modal
        document.getElementById('closeQRModal')?.addEventListener('click', () => {
            document.getElementById('qrCodeModal').classList.add('hidden');
        });

        // Share modal
        document.getElementById('closeShareModal')?.addEventListener('click', () => {
            document.getElementById('shareModal').classList.add('hidden');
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

    renderParticipants() {
        const container = document.getElementById('participantsList');
        if (!container) return;

        container.innerHTML = this.participants.map(participant => {
            const statusConfig = this.getStatusConfig(participant.status);
            const paymentMethodInfo = participant.paymentMethod ? this.paymentMethods[participant.paymentMethod] : null;
            
            return `
                <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div class="flex items-center flex-1">
                        <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center ml-4">
                            <span class="text-blue-600 font-semibold">${participant.name.charAt(0)}</span>
                        </div>
                        <div class="flex-1">
                            <div class="flex items-center">
                                <h3 class="font-medium text-gray-900 ml-2">${participant.name}</h3>
                                <span class="${statusConfig.class} px-2 py-1 rounded-full text-xs font-medium">
                                    ${statusConfig.text}
                                </span>
                            </div>
                            <div class="flex items-center text-sm text-gray-600 mt-1">
                                <span class="ml-4">${participant.phone}</span>
                                ${paymentMethodInfo ? `
                                    <span class="flex items-center ml-4">
                                        <i class="${paymentMethodInfo.icon} ml-1"></i>
                                        ${paymentMethodInfo.name}
                                    </span>
                                ` : ''}
                                ${participant.lastPayment ? `
                                    <span class="ml-4">آخر دفعة: ${this.formatDate(participant.lastPayment)}</span>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                    
                    <div class="text-right ml-4">
                        <div class="text-lg font-semibold text-gray-900">
                            ${participant.share.toLocaleString()} ريال
                        </div>
                        <div class="text-sm text-gray-600">
                            مدفوع: ${participant.paid.toLocaleString()} ريال
                        </div>
                        ${participant.remaining > 0 ? `
                            <div class="text-sm text-red-600 font-medium">
                                متبقي: ${participant.remaining.toLocaleString()} ريال
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="flex items-center space-x-2 space-x-reverse">
                        ${participant.status === 'pending' || participant.status === 'partial' ? `
                            <button onclick="settlementManager.showPaymentModal('${participant.id}')" 
                                    class="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                                <i class="fas fa-credit-card ml-1"></i>دفع
                            </button>
                        ` : ''}
                        
                        <button onclick="settlementManager.sendReminder('${participant.id}')" 
                                class="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors text-sm">
                            <i class="fas fa-bell ml-1"></i>تذكير
                        </button>
                        
                        <div class="relative">
                            <button onclick="settlementManager.toggleParticipantMenu('${participant.id}')" 
                                    class="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                                <i class="fas fa-ellipsis-v"></i>
                            </button>
                            <div id="menu-${participant.id}" class="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 hidden z-10">
                                <button onclick="settlementManager.viewParticipantDetails('${participant.id}')" 
                                        class="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                    عرض التفاصيل
                                </button>
                                <button onclick="settlementManager.editParticipant('${participant.id}')" 
                                        class="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                    تعديل البيانات
                                </button>
                                <button onclick="settlementManager.contactParticipant('${participant.id}')" 
                                        class="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                    التواصل
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderRecentActivity() {
        const container = document.getElementById('recentActivity');
        if (!container) return;

        const activities = [
            {
                type: 'payment',
                user: 'عبدالله سالم',
                action: 'دفع مبلغ 1,556 ريال عبر STC Pay',
                time: '2024-01-16T12:15:00Z',
                icon: 'fas fa-credit-card',
                color: 'green'
            },
            {
                type: 'reminder',
                user: 'سارة أحمد',
                action: 'تم إرسال تذكير دفع',
                time: '2024-01-16T10:30:00Z',
                icon: 'fas fa-bell',
                color: 'yellow'
            },
            {
                type: 'payment',
                user: 'أحمد محمد',
                action: 'دفع مبلغ 1,556 ريال عبر STC Pay',
                time: '2024-01-15T10:30:00Z',
                icon: 'fas fa-credit-card',
                color: 'green'
            },
            {
                type: 'payment',
                user: 'يوسف عمر',
                action: 'دفع مبلغ 1,556 ريال عبر تحويل بنكي',
                time: '2024-01-15T16:30:00Z',
                icon: 'fas fa-university',
                color: 'blue'
            },
            {
                type: 'partial_payment',
                user: 'فاطمة حسن',
                action: 'دفع جزئي 800 ريال نقداً',
                time: '2024-01-13T09:20:00Z',
                icon: 'fas fa-money-bill-wave',
                color: 'orange'
            }
        ];

        container.innerHTML = activities.map(activity => `
            <div class="flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div class="w-8 h-8 bg-${activity.color}-100 rounded-full flex items-center justify-center ml-3">
                    <i class="${activity.icon} text-${activity.color}-600 text-sm"></i>
                </div>
                <div class="flex-1">
                    <div class="text-sm font-medium text-gray-900">${activity.user}</div>
                    <div class="text-xs text-gray-600">${activity.action}</div>
                    <div class="text-xs text-gray-500 mt-1">${this.getRelativeTime(activity.time)}</div>
                </div>
            </div>
        `).join('');
    }

    updateSummary() {
        const totalAmount = this.participants.reduce((sum, p) => sum + p.share, 0);
        const totalPaid = this.participants.reduce((sum, p) => sum + p.paid, 0);
        const totalPending = totalAmount - totalPaid;
        
        const completedPayments = this.participants.filter(p => p.status === 'completed').length;
        const pendingPayments = this.participants.filter(p => p.status === 'pending' || p.status === 'partial').length;
        
        document.getElementById('totalAmount').textContent = totalAmount.toLocaleString();
        document.getElementById('totalParticipants').textContent = this.participants.length;
        document.getElementById('pendingPayments').textContent = pendingPayments;
        document.getElementById('completedPayments').textContent = completedPayments;
    }

    getStatusConfig(status) {
        const configs = {
            completed: {
                text: 'مكتمل',
                class: 'bg-green-100 text-green-800'
            },
            pending: {
                text: 'معلق',
                class: 'bg-yellow-100 text-yellow-800'
            },
            partial: {
                text: 'جزئي',
                class: 'bg-orange-100 text-orange-800'
            },
            failed: {
                text: 'فاشل',
                class: 'bg-red-100 text-red-800'
            }
        };
        return configs[status] || configs.pending;
    }

    showPaymentModal(participantId) {
        const participant = this.participants.find(p => p.id === participantId);
        if (!participant) return;

        const modal = document.getElementById('paymentModal');
        const title = document.getElementById('paymentModalTitle');
        const content = document.getElementById('paymentModalContent');

        title.textContent = `دفع مستحقات ${participant.name}`;
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="bg-gray-50 rounded-lg p-4">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-sm text-gray-600">المبلغ المستحق:</span>
                        <span class="text-lg font-bold text-gray-900">${participant.remaining.toLocaleString()} ريال</span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-gray-600">المبلغ المدفوع:</span>
                        <span class="text-sm text-green-600">${participant.paid.toLocaleString()} ريال</span>
                    </div>
                </div>
                
                <div class="space-y-3">
                    <h4 class="font-medium text-gray-900">اختر طريقة الدفع:</h4>
                    
                    <button onclick="settlementManager.processPayment('${participantId}', 'stc-pay')" 
                            class="w-full p-3 border border-gray-200 rounded-lg hover:bg-purple-50 hover:border-purple-300 transition-colors flex items-center">
                        <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center ml-3">
                            <i class="fas fa-mobile-alt text-purple-600"></i>
                        </div>
                        <div class="text-right flex-1">
                            <div class="font-medium text-gray-900">STC Pay</div>
                            <div class="text-sm text-gray-600">دفع فوري عبر التطبيق</div>
                        </div>
                    </button>
                    
                    <button onclick="settlementManager.processPayment('${participantId}', 'bank-transfer')" 
                            class="w-full p-3 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-colors flex items-center">
                        <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center ml-3">
                            <i class="fas fa-university text-green-600"></i>
                        </div>
                        <div class="text-right flex-1">
                            <div class="font-medium text-gray-900">تحويل بنكي</div>
                            <div class="text-sm text-gray-600">التحويل المباشر للحساب</div>
                        </div>
                    </button>
                    
                    <button onclick="settlementManager.processPayment('${participantId}', 'cash')" 
                            class="w-full p-3 border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 transition-colors flex items-center">
                        <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center ml-3">
                            <i class="fas fa-money-bill-wave text-orange-600"></i>
                        </div>
                        <div class="text-right flex-1">
                            <div class="font-medium text-gray-900">نقدي</div>
                            <div class="text-sm text-gray-600">الدفع النقدي المباشر</div>
                        </div>
                    </button>
                </div>
                
                <div class="flex space-x-3 space-x-reverse pt-4">
                    <button onclick="document.getElementById('paymentModal').classList.add('hidden')" 
                            class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                        إلغاء
                    </button>
                </div>
            </div>
        `;

        modal.classList.remove('hidden');
    }

    processPayment(participantId, paymentMethod) {
        const participant = this.participants.find(p => p.id === participantId);
        if (!participant) return;

        // Close payment modal
        document.getElementById('paymentModal').classList.add('hidden');

        if (paymentMethod === 'stc-pay') {
            this.showSTCPayQR(participant);
        } else if (paymentMethod === 'bank-transfer') {
            this.showBankTransferDetails(participant);
        } else if (paymentMethod === 'cash') {
            this.markCashPayment(participant);
        }
    }

    showSTCPayQR(participant) {
        const modal = document.getElementById('qrCodeModal');
        document.getElementById('qrAmount').textContent = `${participant.remaining.toLocaleString()} ريال`;
        document.getElementById('qrParticipant').textContent = participant.name;
        
        // Generate QR code (mock implementation)
        const qrContainer = document.getElementById('qrCodeContainer');
        qrContainer.innerHTML = `
            <div class="w-full h-full bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center">
                <div class="text-center">
                    <div class="grid grid-cols-8 gap-1 mb-2">
                        ${Array(64).fill(0).map(() => `
                            <div class="w-2 h-2 ${Math.random() > 0.5 ? 'bg-black' : 'bg-white'} rounded-sm"></div>
                        `).join('')}
                    </div>
                    <div class="text-xs text-gray-600">STC Pay QR</div>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
        
        // Simulate payment completion after 10 seconds
        setTimeout(() => {
            this.completePayment(participant.id, 'stc-pay');
            modal.classList.add('hidden');
            this.showNotification('تم الدفع بنجاح عبر STC Pay', 'success');
        }, 10000);
    }

    showBankTransferDetails(participant) {
        const bankDetails = {
            bankName: 'البنك الأهلي السعودي',
            accountNumber: 'SA1234567890123456789012',
            accountName: 'أحمد محمد المنظم',
            swiftCode: 'NCBKSARI'
        };

        this.showNotification(`
            <div class="text-right">
                <div class="font-semibold mb-2">تفاصيل التحويل البنكي:</div>
                <div class="space-y-1 text-sm">
                    <div>البنك: ${bankDetails.bankName}</div>
                    <div>رقم الحساب: ${bankDetails.accountNumber}</div>
                    <div>اسم الحساب: ${bankDetails.accountName}</div>
                    <div>المبلغ: ${participant.remaining.toLocaleString()} ريال</div>
                </div>
            </div>
        `, 'info', 15000);
    }

    markCashPayment(participant) {
        const confirmed = confirm(`هل تأكد من استلام مبلغ ${participant.remaining.toLocaleString()} ريال نقداً من ${participant.name}؟`);
        if (confirmed) {
            this.completePayment(participant.id, 'cash');
            this.showNotification('تم تسجيل الدفع النقدي بنجاح', 'success');
        }
    }

    completePayment(participantId, paymentMethod) {
        const participantIndex = this.participants.findIndex(p => p.id === participantId);
        if (participantIndex === -1) return;

        const participant = this.participants[participantIndex];
        participant.paid += participant.remaining;
        participant.remaining = 0;
        participant.status = 'completed';
        participant.paymentMethod = paymentMethod;
        participant.lastPayment = new Date().toISOString();

        // Save to localStorage
        localStorage.setItem('tripParticipants', JSON.stringify(this.participants));

        // Update UI
        this.renderParticipants();
        this.updateSummary();
        this.renderRecentActivity();
    }

    markAllAsPaid() {
        const confirmed = confirm('هل تريد تمييز جميع المشاركين كمدفوعين؟');
        if (!confirmed) return;

        this.participants.forEach(participant => {
            if (participant.status !== 'completed') {
                participant.paid = participant.share;
                participant.remaining = 0;
                participant.status = 'completed';
                participant.paymentMethod = participant.paymentMethod || 'cash';
                participant.lastPayment = new Date().toISOString();
            }
        });

        localStorage.setItem('tripParticipants', JSON.stringify(this.participants));
        this.renderParticipants();
        this.updateSummary();
        this.showNotification('تم تمييز جميع المشاركين كمدفوعين', 'success');
    }

    generateReport() {
        const reportData = {
            tripName: this.tripData.name,
            totalAmount: this.tripData.totalAmount,
            participants: this.participants,
            generatedAt: new Date().toISOString()
        };

        // Create and download PDF (mock implementation)
        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `settlement-report-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('تم تصدير تقرير التسوية بنجاح', 'success');
    }

    sendWhatsAppReminders() {
        const pendingParticipants = this.participants.filter(p => p.status === 'pending' || p.status === 'partial');
        
        pendingParticipants.forEach(participant => {
            const message = `مرحباً ${participant.name}،\n\nتذكير بدفع مستحقاتك في ${this.tripData.name}:\nالمبلغ المستحق: ${participant.remaining.toLocaleString()} ريال\n\nيمكنك الدفع عبر:\n- STC Pay\n- التحويل البنكي\n- النقد\n\nشكراً لك`;
            const whatsappUrl = `https://wa.me/${participant.phone.replace('+', '')}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        });

        this.showNotification(`تم إرسال ${pendingParticipants.length} تذكير عبر واتساب`, 'success');
    }

    scheduleReminders() {
        this.showNotification('سيتم إرسال تذكيرات تلقائية كل 3 أيام للمشاركين المتأخرين', 'info');
    }

    sendReminders() {
        const pendingCount = this.participants.filter(p => p.status === 'pending' || p.status === 'partial').length;
        this.showNotification(`تم إرسال ${pendingCount} تذكير للمشاركين المتأخرين`, 'success');
    }

    exportSettlement() {
        this.generateReport();
    }

    showShareModal() {
        document.getElementById('shareModal').classList.remove('hidden');
    }

    sendReminder(participantId) {
        const participant = this.participants.find(p => p.id === participantId);
        if (!participant) return;

        const message = `مرحباً ${participant.name}، تذكير بدفع مستحقاتك: ${participant.remaining.toLocaleString()} ريال`;
        const whatsappUrl = `https://wa.me/${participant.phone.replace('+', '')}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
        
        this.showNotification(`تم إرسال تذكير إلى ${participant.name}`, 'success');
    }

    toggleParticipantMenu(participantId) {
        const menu = document.getElementById(`menu-${participantId}`);
        if (!menu) return;

        // Close all other menus
        document.querySelectorAll('[id^="menu-"]').forEach(m => {
            if (m.id !== `menu-${participantId}`) {
                m.classList.add('hidden');
            }
        });

        menu.classList.toggle('hidden');
    }

    viewParticipantDetails(participantId) {
        const participant = this.participants.find(p => p.id === participantId);
        if (!participant) return;

        alert(`تفاصيل ${participant.name}:\nالهاتف: ${participant.phone}\nالمبلغ المستحق: ${participant.share.toLocaleString()} ريال\nالمبلغ المدفوع: ${participant.paid.toLocaleString()} ريال\nالحالة: ${this.getStatusConfig(participant.status).text}`);
        
        this.toggleParticipantMenu(participantId);
    }

    editParticipant(participantId) {
        this.showNotification('ميزة تعديل بيانات المشارك قيد التطوير', 'info');
        this.toggleParticipantMenu(participantId);
    }

    contactParticipant(participantId) {
        const participant = this.participants.find(p => p.id === participantId);
        if (!participant) return;

        const whatsappUrl = `https://wa.me/${participant.phone.replace('+', '')}`;
        window.open(whatsappUrl, '_blank');
        
        this.toggleParticipantMenu(participantId);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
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
}

// Initialize the settlement manager
let settlementManager;

document.addEventListener('DOMContentLoaded', () => {
    settlementManager = new FinalSettlementManager();
});

// Export for module compatibility
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FinalSettlementManager;
}