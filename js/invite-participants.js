// Invite Participants JavaScript Functionality
class InviteManager {
    constructor() {
        this.selectedContacts = new Set();
        this.participants = [];
        this.tripData = null;
        this.contacts = [];
        this.init();
    }

    init() {
        this.loadTripData();
        this.bindEvents();
        this.loadMockContacts();
        this.setupDefaultMessage();
        this.updateParticipantsList();
    }

    loadTripData() {
        // Get trip ID from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const tripId = urlParams.get('trip');
        
        if (tripId) {
            // Load trip data from localStorage (in real app, this would be an API call)
            const trips = JSON.parse(localStorage.getItem('tripsplit_trips') || '[]');
            this.tripData = trips.find(trip => trip.id === tripId);
            
            if (this.tripData) {
                this.updateTripHeader();
            }
        }
    }

    updateTripHeader() {
        if (!this.tripData) return;
        
        document.getElementById('tripName').textContent = this.tripData.name;
        
        const startDate = new Date(this.tripData.startDate).toLocaleDateString('ar-SA');
        const endDate = new Date(this.tripData.endDate).toLocaleDateString('ar-SA');
        document.getElementById('tripDates').textContent = `${startDate} - ${endDate}`;
    }

    bindEvents() {
        // Contact selection
        document.getElementById('contactSearch')?.addEventListener('input', (e) => this.searchContacts(e.target.value));
        document.getElementById('importContacts')?.addEventListener('click', () => this.importContacts());
        
        // Manual contact addition
        document.getElementById('addManualContact')?.addEventListener('click', () => this.addManualContact());
        document.getElementById('manualPhone')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addManualContact();
        });
        
        // Message customization
        document.getElementById('useTemplate')?.addEventListener('click', () => this.useDefaultTemplate());
        
        // Send invitations
        document.getElementById('sendWhatsAppInvites')?.addEventListener('click', () => this.sendWhatsAppInvites());
        
        // Other invitation methods
        document.getElementById('copyLink')?.addEventListener('click', () => this.copyShareLink());
        document.getElementById('generateQR')?.addEventListener('click', () => this.generateQRCode());
        document.getElementById('emailInvite')?.addEventListener('click', () => this.sendEmailInvites());
        document.getElementById('smsInvite')?.addEventListener('click', () => this.sendSMSInvites());
        
        // Quick actions
        document.getElementById('sendReminders')?.addEventListener('click', () => this.sendReminders());
        document.getElementById('viewTripDetails')?.addEventListener('click', () => this.viewTripDetails());
        document.getElementById('startTrip')?.addEventListener('click', () => this.startTrip());
        document.getElementById('refreshStatus')?.addEventListener('click', () => this.refreshParticipantStatus());
        
        // Modal
        document.getElementById('closeSuccessModal')?.addEventListener('click', () => this.closeSuccessModal());
    }

    loadMockContacts() {
        // Mock contacts data (in real app, this would come from device contacts or API)
        this.contacts = [
            { id: '1', name: 'أحمد محمد', phone: '+966501234567', avatar: null },
            { id: '2', name: 'فاطمة علي', phone: '+966507654321', avatar: null },
            { id: '3', name: 'محمد السعيد', phone: '+966512345678', avatar: null },
            { id: '4', name: 'نورا أحمد', phone: '+966598765432', avatar: null },
            { id: '5', name: 'عبدالله خالد', phone: '+966534567890', avatar: null },
            { id: '6', name: 'مريم حسن', phone: '+966556789012', avatar: null },
            { id: '7', name: 'يوسف عبدالرحمن', phone: '+966578901234', avatar: null },
            { id: '8', name: 'عائشة محمود', phone: '+966590123456', avatar: null }
        ];
        
        this.renderContactsList();
    }

    renderContactsList() {
        const contactsList = document.getElementById('contactsList');
        if (!contactsList) return;
        
        contactsList.innerHTML = '';
        
        this.contacts.forEach(contact => {
            const contactElement = document.createElement('div');
            contactElement.className = `contact-item flex items-center p-3 border-b border-gray-100 cursor-pointer ${this.selectedContacts.has(contact.id) ? 'selected' : ''}`;
            contactElement.innerHTML = `
                <div class="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                    <i class="fas fa-user text-purple-600"></i>
                </div>
                <div class="flex-1">
                    <div class="font-medium text-gray-900">${contact.name}</div>
                    <div class="text-sm text-gray-500" dir="ltr">${contact.phone}</div>
                </div>
                <div class="checkbox-container">
                    <input type="checkbox" ${this.selectedContacts.has(contact.id) ? 'checked' : ''} class="rounded border-gray-300 text-purple-600 focus:ring-purple-500">
                </div>
            `;
            
            contactElement.addEventListener('click', () => this.toggleContactSelection(contact.id));
            contactsList.appendChild(contactElement);
        });
    }

    searchContacts(query) {
        const filteredContacts = this.contacts.filter(contact => 
            contact.name.toLowerCase().includes(query.toLowerCase()) ||
            contact.phone.includes(query)
        );
        
        const contactsList = document.getElementById('contactsList');
        contactsList.innerHTML = '';
        
        filteredContacts.forEach(contact => {
            const contactElement = document.createElement('div');
            contactElement.className = `contact-item flex items-center p-3 border-b border-gray-100 cursor-pointer ${this.selectedContacts.has(contact.id) ? 'selected' : ''}`;
            contactElement.innerHTML = `
                <div class="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                    <i class="fas fa-user text-purple-600"></i>
                </div>
                <div class="flex-1">
                    <div class="font-medium text-gray-900">${contact.name}</div>
                    <div class="text-sm text-gray-500" dir="ltr">${contact.phone}</div>
                </div>
                <div class="checkbox-container">
                    <input type="checkbox" ${this.selectedContacts.has(contact.id) ? 'checked' : ''} class="rounded border-gray-300 text-purple-600 focus:ring-purple-500">
                </div>
            `;
            
            contactElement.addEventListener('click', () => this.toggleContactSelection(contact.id));
            contactsList.appendChild(contactElement);
        });
    }

    toggleContactSelection(contactId) {
        if (this.selectedContacts.has(contactId)) {
            this.selectedContacts.delete(contactId);
        } else {
            this.selectedContacts.add(contactId);
        }
        
        this.renderContactsList();
        this.updateSelectedCount();
        this.updateSendButton();
    }

    updateSelectedCount() {
        const count = this.selectedContacts.size;
        document.getElementById('selectedCount').textContent = count;
    }

    updateSendButton() {
        const sendButton = document.getElementById('sendWhatsAppInvites');
        if (sendButton) {
            sendButton.disabled = this.selectedContacts.size === 0;
        }
    }

    addManualContact() {
        const phoneInput = document.getElementById('manualPhone');
        const nameInput = document.getElementById('manualName');
        
        const phone = phoneInput.value.trim();
        const name = nameInput.value.trim();
        
        if (!phone || !name) {
            this.showError('يرجى إدخال الاسم ورقم الهاتف');
            return;
        }
        
        // Validate phone number format
        const phoneRegex = /^\+?[1-9]\d{1,14}$/;
        if (!phoneRegex.test(phone)) {
            this.showError('رقم الهاتف غير صحيح');
            return;
        }
        
        // Check if contact already exists
        const existingContact = this.contacts.find(c => c.phone === phone);
        if (existingContact) {
            this.showError('جهة الاتصال موجودة بالفعل');
            return;
        }
        
        // Add new contact
        const newContact = {
            id: Date.now().toString(),
            name: name,
            phone: phone,
            avatar: null
        };
        
        this.contacts.unshift(newContact);
        this.selectedContacts.add(newContact.id);
        
        // Clear inputs
        phoneInput.value = '';
        nameInput.value = '';
        
        // Update UI
        this.renderContactsList();
        this.updateSelectedCount();
        this.updateSendButton();
        
        this.showSuccess('تم إضافة جهة الاتصال بنجاح');
    }

    setupDefaultMessage() {
        if (!this.tripData) return;
        
        const defaultMessage = `مرحباً! 👋\n\nأدعوك للانضمام إلى رحلتنا "${this.tripData.name}" 🎉\n\n📅 التاريخ: ${new Date(this.tripData.startDate).toLocaleDateString('ar-SA')} - ${new Date(this.tripData.endDate).toLocaleDateString('ar-SA')}\n📍 الوجهة: ${this.tripData.destination}\n\nسنستخدم تطبيق TripSplit لتقسيم المصاريف بسهولة وشفافية.\n\nانضم إلينا الآن! 🚀`;
        
        document.getElementById('invitationMessage').value = defaultMessage;
    }

    useDefaultTemplate() {
        this.setupDefaultMessage();
    }

    async importContacts() {
        try {
            // In a real app, this would request device contacts permission
            this.showInfo('جاري استيراد جهات الاتصال...');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Add more mock contacts
            const additionalContacts = [
                { id: '9', name: 'سارة أحمد', phone: '+966501111111', avatar: null },
                { id: '10', name: 'خالد محمد', phone: '+966502222222', avatar: null },
                { id: '11', name: 'ليلى عبدالله', phone: '+966503333333', avatar: null }
            ];
            
            additionalContacts.forEach(contact => {
                if (!this.contacts.find(c => c.phone === contact.phone)) {
                    this.contacts.push(contact);
                }
            });
            
            this.renderContactsList();
            this.showSuccess('تم استيراد جهات الاتصال بنجاح');
            
        } catch (error) {
            console.error('Error importing contacts:', error);
            this.showError('فشل في استيراد جهات الاتصال');
        }
    }

    async sendWhatsAppInvites() {
        if (this.selectedContacts.size === 0) {
            this.showError('يرجى اختيار جهات اتصال للدعوة');
            return;
        }
        
        try {
            const sendButton = document.getElementById('sendWhatsAppInvites');
            const originalText = sendButton.innerHTML;
            sendButton.innerHTML = '<i class="fas fa-spinner fa-spin ml-2"></i>جاري الإرسال...';
            sendButton.disabled = true;
            
            const message = document.getElementById('invitationMessage').value;
            const shareLink = document.getElementById('shareLink').value;
            const fullMessage = `${message}\n\n🔗 رابط الانضمام: ${shareLink}`;
            
            // Get selected contacts
            const selectedContactsList = Array.from(this.selectedContacts).map(id => 
                this.contacts.find(c => c.id === id)
            ).filter(Boolean);
            
            // Simulate sending invites
            for (let i = 0; i < selectedContactsList.length; i++) {
                const contact = selectedContactsList[i];
                
                // In a real app, this would use WhatsApp Business API or deep linking
                const whatsappUrl = `https://wa.me/${contact.phone.replace('+', '')}?text=${encodeURIComponent(fullMessage)}`;
                
                // Add to participants list
                this.addParticipant({
                    id: contact.id,
                    name: contact.name,
                    phone: contact.phone,
                    status: 'invited',
                    invitedAt: new Date().toISOString(),
                    method: 'whatsapp'
                });
                
                // Simulate delay between sends
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            // Reset button
            sendButton.innerHTML = originalText;
            sendButton.disabled = false;
            
            // Clear selections
            this.selectedContacts.clear();
            this.renderContactsList();
            this.updateSelectedCount();
            this.updateSendButton();
            
            // Show success modal
            document.getElementById('successMessage').textContent = `تم إرسال ${selectedContactsList.length} دعوة عبر واتساب`;
            document.getElementById('successModal').classList.remove('hidden');
            
            // Update participants list
            this.updateParticipantsList();
            
        } catch (error) {
            console.error('Error sending WhatsApp invites:', error);
            this.showError('فشل في إرسال الدعوات');
        }
    }

    addParticipant(participant) {
        // Check if participant already exists
        const existingIndex = this.participants.findIndex(p => p.phone === participant.phone);
        
        if (existingIndex >= 0) {
            // Update existing participant
            this.participants[existingIndex] = { ...this.participants[existingIndex], ...participant };
        } else {
            // Add new participant
            this.participants.push(participant);
        }
        
        // Save to localStorage
        this.saveParticipants();
    }

    saveParticipants() {
        if (!this.tripData) return;
        
        const tripKey = `tripsplit_participants_${this.tripData.id}`;
        localStorage.setItem(tripKey, JSON.stringify(this.participants));
    }

    loadParticipants() {
        if (!this.tripData) return;
        
        const tripKey = `tripsplit_participants_${this.tripData.id}`;
        this.participants = JSON.parse(localStorage.getItem(tripKey) || '[]');
    }

    updateParticipantsList() {
        this.loadParticipants();
        
        const participantsList = document.getElementById('participantsList');
        const emptyState = document.getElementById('emptyParticipants');
        
        if (this.participants.length === 0) {
            participantsList.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }
        
        emptyState.classList.add('hidden');
        participantsList.innerHTML = '';
        
        this.participants.forEach(participant => {
            const participantElement = document.createElement('div');
            participantElement.className = `participant-card p-3 rounded-lg ${participant.status}`;
            
            const statusIcon = this.getStatusIcon(participant.status);
            const statusText = this.getStatusText(participant.status);
            const statusColor = this.getStatusColor(participant.status);
            
            participantElement.innerHTML = `
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                            <i class="fas fa-user text-purple-600 text-sm"></i>
                        </div>
                        <div>
                            <div class="font-medium text-gray-900">${participant.name}</div>
                            <div class="text-xs text-gray-500" dir="ltr">${participant.phone}</div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="flex items-center ${statusColor}">
                            <i class="${statusIcon} text-sm ml-1"></i>
                            <span class="text-xs font-medium">${statusText}</span>
                        </div>
                        <div class="text-xs text-gray-400 mt-1">
                            ${new Date(participant.invitedAt).toLocaleDateString('ar-SA')}
                        </div>
                    </div>
                </div>
            `;
            
            participantsList.appendChild(participantElement);
        });
        
        this.updateParticipantCounts();
    }

    getStatusIcon(status) {
        const icons = {
            'confirmed': 'fas fa-check-circle',
            'pending': 'fas fa-clock',
            'invited': 'fas fa-paper-plane',
            'declined': 'fas fa-times-circle'
        };
        return icons[status] || 'fas fa-question-circle';
    }

    getStatusText(status) {
        const texts = {
            'confirmed': 'مؤكد',
            'pending': 'في الانتظار',
            'invited': 'مدعو',
            'declined': 'رفض'
        };
        return texts[status] || 'غير معروف';
    }

    getStatusColor(status) {
        const colors = {
            'confirmed': 'text-green-600',
            'pending': 'text-yellow-600',
            'invited': 'text-blue-600',
            'declined': 'text-red-600'
        };
        return colors[status] || 'text-gray-600';
    }

    updateParticipantCounts() {
        const confirmed = this.participants.filter(p => p.status === 'confirmed').length;
        const pending = this.participants.filter(p => p.status === 'pending').length;
        const invited = this.participants.filter(p => p.status === 'invited').length;
        
        document.getElementById('confirmedCount').textContent = confirmed;
        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('invitedCount').textContent = invited;
    }

    copyShareLink() {
        const shareLink = document.getElementById('shareLink');
        shareLink.select();
        document.execCommand('copy');
        
        this.showSuccess('تم نسخ الرابط بنجاح');
    }

    generateQRCode() {
        const qrCodeDiv = document.getElementById('qrCode');
        const shareLink = document.getElementById('shareLink').value;
        
        // In a real app, you would use a QR code library like qrcode.js
        qrCodeDiv.innerHTML = `
            <div class="w-full h-full bg-gray-800 rounded-lg flex items-center justify-center">
                <div class="text-white text-xs text-center">
                    <i class="fas fa-qrcode text-2xl mb-2"></i>
                    <div>QR Code</div>
                </div>
            </div>
        `;
        
        this.showSuccess('تم إنشاء رمز QR بنجاح');
    }

    sendEmailInvites() {
        // In a real app, this would open email client or send via API
        const subject = `دعوة للانضمام إلى رحلة: ${this.tripData?.name || 'رحلة جديدة'}`;
        const body = document.getElementById('invitationMessage').value;
        const shareLink = document.getElementById('shareLink').value;
        
        const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body + '\n\n' + shareLink)}`;
        window.open(mailtoLink);
    }

    sendSMSInvites() {
        // In a real app, this would use SMS API
        this.showInfo('سيتم إضافة خدمة الرسائل النصية قريباً');
    }

    sendReminders() {
        const pendingParticipants = this.participants.filter(p => p.status === 'invited' || p.status === 'pending');
        
        if (pendingParticipants.length === 0) {
            this.showInfo('لا توجد دعوات معلقة لإرسال تذكير لها');
            return;
        }
        
        // Simulate sending reminders
        this.showSuccess(`تم إرسال تذكير لـ ${pendingParticipants.length} مشارك`);
    }

    viewTripDetails() {
        if (this.tripData) {
            window.location.href = `trip_dashboard.html?trip=${this.tripData.id}`;
        }
    }

    startTrip() {
        if (this.participants.length === 0) {
            this.showError('يجب دعوة مشاركين قبل بدء الرحلة');
            return;
        }
        
        const confirmed = this.participants.filter(p => p.status === 'confirmed').length;
        if (confirmed === 0) {
            this.showError('يجب أن يؤكد مشارك واحد على الأقل قبل بدء الرحلة');
            return;
        }
        
        // Mark trip as started
        if (this.tripData) {
            this.tripData.status = 'active';
            this.tripData.startedAt = new Date().toISOString();
            
            // Save updated trip data
            const trips = JSON.parse(localStorage.getItem('tripsplit_trips') || '[]');
            const tripIndex = trips.findIndex(t => t.id === this.tripData.id);
            if (tripIndex >= 0) {
                trips[tripIndex] = this.tripData;
                localStorage.setItem('tripsplit_trips', JSON.stringify(trips));
            }
            
            this.showSuccess('تم بدء الرحلة بنجاح!');
            
            // Redirect to trip dashboard
            setTimeout(() => {
                window.location.href = `trip_dashboard.html?trip=${this.tripData.id}`;
            }, 1500);
        }
    }

    refreshParticipantStatus() {
        // Simulate refreshing participant status from server
        this.showInfo('جاري تحديث حالة المشاركين...');
        
        setTimeout(() => {
            // Randomly update some participant statuses for demo
            this.participants.forEach(participant => {
                if (participant.status === 'invited' && Math.random() > 0.7) {
                    participant.status = Math.random() > 0.5 ? 'confirmed' : 'pending';
                }
            });
            
            this.saveParticipants();
            this.updateParticipantsList();
            this.showSuccess('تم تحديث حالة المشاركين');
        }, 1000);
    }

    closeSuccessModal() {
        document.getElementById('successModal').classList.add('hidden');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showInfo(message) {
        this.showNotification(message, 'info');
    }

    showNotification(message, type = 'info') {
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500'
        };
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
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

// WhatsApp Integration Helper
class WhatsAppIntegration {
    static generateInviteLink(tripId, participantId) {
        const baseUrl = window.location.origin;
        return `${baseUrl}/join/${tripId}?participant=${participantId}`;
    }
    
    static formatMessage(template, tripData, shareLink) {
        return template
            .replace('{tripName}', tripData.name)
            .replace('{destination}', tripData.destination)
            .replace('{startDate}', new Date(tripData.startDate).toLocaleDateString('ar-SA'))
            .replace('{endDate}', new Date(tripData.endDate).toLocaleDateString('ar-SA'))
            .replace('{shareLink}', shareLink);
    }
    
    static openWhatsApp(phone, message) {
        const cleanPhone = phone.replace(/[^\d+]/g, '');
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
        
        // Try to open in WhatsApp app, fallback to web
        window.open(whatsappUrl, '_blank');
    }
    
    static validatePhoneNumber(phone) {
        const phoneRegex = /^\+?[1-9]\d{1,14}$/;
        return phoneRegex.test(phone.replace(/[\s-()]/g, ''));
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new InviteManager();
});

// Cultural considerations for invitations
class CulturalInvitations {
    static getGreetingByTime() {
        const hour = new Date().getHours();
        if (hour < 12) return 'صباح الخير';
        if (hour < 17) return 'مساء الخير';
        return 'مساء الخير';
    }
    
    static getFormalInvitationTemplate(tripData) {
        return `${this.getGreetingByTime()} وبركاته 🌹\n\nيسعدني أن أدعوكم للانضمام إلى رحلتنا المباركة:\n\n🎯 "${tripData.name}"\n📅 من ${new Date(tripData.startDate).toLocaleDateString('ar-SA')} إلى ${new Date(tripData.endDate).toLocaleDateString('ar-SA')}\n📍 ${tripData.destination}\n\nسنقوم بتقسيم المصاريف بعدالة وشفافية باستخدام تطبيق TripSplit.\n\nنتطلع لمشاركتكم هذه التجربة الجميلة 🤝\n\nبارك الله فيكم`;
    }
    
    static getCasualInvitationTemplate(tripData) {
        return `هلا والله! 👋\n\nوش رايك تنضم لرحلتنا؟ 🎉\n\n📍 ${tripData.destination}\n📅 ${new Date(tripData.startDate).toLocaleDateString('ar-SA')} - ${new Date(tripData.endDate).toLocaleDateString('ar-SA')}\n\nراح نستخدم TripSplit عشان نقسم المصاريف بسهولة\n\nيلا انضم لنا! 🚀`;
    }
    
    static getFamilyInvitationTemplate(tripData) {
        return `السلام عليكم ورحمة الله وبركاته 🌸\n\nأهلاً وسهلاً بالعائلة الكريمة\n\nندعوكم للانضمام إلى رحلتنا العائلية:\n"${tripData.name}"\n\n📅 التاريخ: ${new Date(tripData.startDate).toLocaleDateString('ar-SA')} - ${new Date(tripData.endDate).toLocaleDateString('ar-SA')}\n📍 الوجهة: ${tripData.destination}\n\nسنهتم بجميع التفاصيل وتقسيم المصاريف بعدالة\n\nننتظر تشريفكم 🏡❤️`;
    }
}