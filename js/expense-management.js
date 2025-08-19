// Expense Management JavaScript with Arabic Voice Input and Enhanced OCR
class ExpenseManager {
    constructor() {
        this.tripData = null;
        this.participants = [];
        this.expenses = [];
        this.voiceRecognition = null;
        this.isRecording = false;
        this.currentExpenseData = {};
        this.init();
    }

    init() {
        this.loadTripData();
        this.loadParticipants();
        this.loadExpenses();
        this.bindEvents();
        this.setupVoiceRecognition();
        this.updateUI();
        this.setupReceiptScanner();
    }

    loadTripData() {
        const urlParams = new URLSearchParams(window.location.search);
        const tripId = urlParams.get('trip');
        
        if (tripId) {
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

    loadParticipants() {
        if (!this.tripData) return;
        
        const tripKey = `tripsplit_participants_${this.tripData.id}`;
        this.participants = JSON.parse(localStorage.getItem(tripKey) || '[]');
        this.renderParticipantsList();
    }

    loadExpenses() {
        if (!this.tripData) return;
        
        const expenseKey = `tripsplit_expenses_${this.tripData.id}`;
        this.expenses = JSON.parse(localStorage.getItem(expenseKey) || '[]');
        this.renderExpensesList();
        this.updateSummary();
    }

    saveExpenses() {
        if (!this.tripData) return;
        
        const expenseKey = `tripsplit_expenses_${this.tripData.id}`;
        localStorage.setItem(expenseKey, JSON.stringify(this.expenses));
    }

    bindEvents() {
        // Quick add buttons
        document.querySelectorAll('.quick-add-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.currentTarget.dataset.category;
                this.quickAddExpense(category);
            });
        });

        // Voice input
        document.getElementById('voiceInputBtn')?.addEventListener('click', () => this.openVoiceInput());
        document.getElementById('startVoiceInput')?.addEventListener('click', () => this.startVoiceRecording());
        document.getElementById('cancelVoiceInput')?.addEventListener('click', () => this.closeVoiceInput());
        document.getElementById('confirmVoiceExpense')?.addEventListener('click', () => this.confirmVoiceExpense());
        document.getElementById('retryVoiceInput')?.addEventListener('click', () => this.retryVoiceInput());

        // Receipt scanner
        document.getElementById('receiptScanBtn')?.addEventListener('click', () => this.openReceiptScanner());
        document.getElementById('closeReceiptModal')?.addEventListener('click', () => this.closeReceiptScanner());
        document.getElementById('selectReceiptFile')?.addEventListener('click', () => document.getElementById('receiptFileInput').click());
        document.getElementById('receiptFileInput')?.addEventListener('change', (e) => this.handleReceiptUpload(e));
        document.getElementById('confirmReceiptExpense')?.addEventListener('click', () => this.confirmReceiptExpense());
        document.getElementById('editReceiptData')?.addEventListener('click', () => this.editReceiptData());

        // Manual form
        document.getElementById('expenseForm')?.addEventListener('submit', (e) => this.handleManualExpense(e));

        // Filters and actions
        document.getElementById('filterCategory')?.addEventListener('change', (e) => this.filterExpenses(e.target.value));
        document.getElementById('exportExpenses')?.addEventListener('click', () => this.exportExpenses());
        document.getElementById('viewSettlement')?.addEventListener('click', () => this.viewSettlement());
        document.getElementById('sendSummary')?.addEventListener('click', () => this.sendSummary());
        document.getElementById('backupData')?.addEventListener('click', () => this.backupData());
        document.getElementById('backToTrip')?.addEventListener('click', () => this.backToTrip());

        // Modal close
        document.getElementById('closeSuccessModal')?.addEventListener('click', () => this.closeSuccessModal());

        // Set default date
        document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
    }

    renderParticipantsList() {
        const participantsList = document.getElementById('participantsList');
        if (!participantsList) return;
        
        participantsList.innerHTML = '';
        
        // Add "Me" as the first option (trip organizer)
        const meCheckbox = document.createElement('label');
        meCheckbox.className = 'flex items-center p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50';
        meCheckbox.innerHTML = `
            <input type="checkbox" value="me" class="ml-2 rounded border-gray-300 text-purple-600 focus:ring-purple-500" checked>
            <span class="text-sm font-medium text-gray-900">أنا (المنظم)</span>
        `;
        participantsList.appendChild(meCheckbox);
        
        // Add confirmed participants
        const confirmedParticipants = this.participants.filter(p => p.status === 'confirmed');
        confirmedParticipants.forEach(participant => {
            const participantCheckbox = document.createElement('label');
            participantCheckbox.className = 'flex items-center p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50';
            participantCheckbox.innerHTML = `
                <input type="checkbox" value="${participant.id}" class="ml-2 rounded border-gray-300 text-purple-600 focus:ring-purple-500" checked>
                <span class="text-sm font-medium text-gray-900">${participant.name}</span>
            `;
            participantsList.appendChild(participantCheckbox);
        });
    }

    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.voiceRecognition = new SpeechRecognition();
            
            this.voiceRecognition.lang = 'ar-SA'; // Arabic (Saudi Arabia)
            this.voiceRecognition.continuous = false;
            this.voiceRecognition.interimResults = false;
            this.voiceRecognition.maxAlternatives = 1;
            
            this.voiceRecognition.onstart = () => {
                this.isRecording = true;
                this.updateVoiceUI('recording');
            };
            
            this.voiceRecognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.processVoiceInput(transcript);
            };
            
            this.voiceRecognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.showError('حدث خطأ في التعرف على الصوت');
                this.updateVoiceUI('error');
            };
            
            this.voiceRecognition.onend = () => {
                this.isRecording = false;
            };
        } else {
            console.warn('Speech recognition not supported');
        }
    }

    openVoiceInput() {
        document.getElementById('voiceInputModal').classList.remove('hidden');
        this.resetVoiceUI();
    }

    closeVoiceInput() {
        document.getElementById('voiceInputModal').classList.add('hidden');
        if (this.isRecording) {
            this.voiceRecognition.stop();
        }
        this.resetVoiceUI();
    }

    startVoiceRecording() {
        if (!this.voiceRecognition) {
            this.showError('التعرف على الصوت غير مدعوم في هذا المتصفح');
            return;
        }
        
        try {
            this.voiceRecognition.start();
        } catch (error) {
            console.error('Error starting voice recognition:', error);
            this.showError('فشل في بدء التسجيل الصوتي');
        }
    }

    updateVoiceUI(state) {
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceWaves = document.getElementById('voiceWaves');
        const voiceResult = document.getElementById('voiceResult');
        const startBtn = document.getElementById('startVoiceInput');
        const voiceActions = document.getElementById('voiceActions');
        
        switch (state) {
            case 'recording':
                voiceStatus.classList.add('hidden');
                voiceWaves.classList.remove('hidden');
                voiceResult.classList.add('hidden');
                startBtn.disabled = true;
                voiceActions.classList.add('hidden');
                break;
                
            case 'processing':
                voiceStatus.classList.add('hidden');
                voiceWaves.classList.add('hidden');
                voiceResult.classList.remove('hidden');
                startBtn.disabled = false;
                voiceActions.classList.remove('hidden');
                break;
                
            case 'error':
            case 'idle':
            default:
                voiceStatus.classList.remove('hidden');
                voiceWaves.classList.add('hidden');
                voiceResult.classList.add('hidden');
                startBtn.disabled = false;
                voiceActions.classList.add('hidden');
                break;
        }
    }

    resetVoiceUI() {
        this.updateVoiceUI('idle');
        document.getElementById('voiceText').textContent = '';
        document.getElementById('voiceParsedData').innerHTML = '';
        this.currentExpenseData = {};
    }

    processVoiceInput(transcript) {
        document.getElementById('voiceText').textContent = transcript;
        
        // Parse Arabic voice input using NLP patterns
        const parsedData = this.parseArabicExpense(transcript);
        this.currentExpenseData = parsedData;
        
        // Display parsed data
        const parsedDataDiv = document.getElementById('voiceParsedData');
        parsedDataDiv.innerHTML = '';
        
        if (parsedData.amount) {
            const amountDiv = document.createElement('div');
            amountDiv.innerHTML = `<strong>المبلغ:</strong> ${parsedData.amount} ريال`;
            parsedDataDiv.appendChild(amountDiv);
        }
        
        if (parsedData.description) {
            const descDiv = document.createElement('div');
            descDiv.innerHTML = `<strong>الوصف:</strong> ${parsedData.description}`;
            parsedDataDiv.appendChild(descDiv);
        }
        
        if (parsedData.category) {
            const catDiv = document.createElement('div');
            catDiv.innerHTML = `<strong>الفئة:</strong> ${this.getCategoryName(parsedData.category)}`;
            parsedDataDiv.appendChild(catDiv);
        }
        
        this.updateVoiceUI('processing');
    }

    parseArabicExpense(text) {
        const result = {
            amount: null,
            description: null,
            category: null,
            confidence: 0
        };
        
        // Extract amount (Arabic and English numbers)
        const amountPatterns = [
            /(?:دفعت|صرفت|اشتريت|كلف|كلفة|سعر|ثمن|مبلغ)\s*([\d٠-٩]+(?:[.,][\d٠-٩]+)?)\s*(?:ريال|رياल|ر\.س|SR)?/gi,
            /([\d٠-٩]+(?:[.,][\d٠-٩]+)?)\s*(?:ريال|رياल|ر\.س|SR)/gi,
            /\b([\d٠-٩]+(?:[.,][\d٠-٩]+)?)\b/g
        ];
        
        for (const pattern of amountPatterns) {
            const match = text.match(pattern);
            if (match) {
                let amount = match[0].replace(/[^\d٠-٩.,]/g, '');
                // Convert Arabic numerals to English
                amount = this.convertArabicNumerals(amount);
                result.amount = parseFloat(amount.replace(',', '.'));
                break;
            }
        }
        
        // Extract description and category
        const categoryKeywords = {
            'food': ['طعام', 'غداء', 'عشاء', 'فطار', 'مطعم', 'وجبة', 'أكل', 'شرب', 'قهوة', 'شاي', 'عصير', 'ماء', 'بيك', 'ماكدونالدز', 'كنتاكي', 'بيتزا'],
            'transport': ['مواصلات', 'تاكسي', 'أوبر', 'كريم', 'باص', 'حافلة', 'قطار', 'طيران', 'تذكرة', 'وقود', 'بنزين', 'سيارة', 'ركوب'],
            'accommodation': ['فندق', 'إقامة', 'سكن', 'شقة', 'غرفة', 'منتجع', 'حجز', 'ليلة', 'نوم'],
            'shopping': ['تسوق', 'شراء', 'متجر', 'سوق', 'مول', 'دكان', 'محل', 'ملابس', 'حذاء', 'هدية'],
            'religious': ['عمرة', 'حج', 'مسجد', 'صدقة', 'زكاة', 'دعاء', 'قرآن', 'مصحف', 'سجادة'],
            'entertainment': ['ترفيه', 'سينما', 'لعب', 'حديقة', 'متحف', 'معرض', 'مدينة ملاهي'],
            'medical': ['طبي', 'دواء', 'صيدلية', 'طبيب', 'مستشفى', 'علاج', 'فحص']
        };
        
        const textLower = text.toLowerCase();
        let bestCategory = null;
        let maxMatches = 0;
        
        for (const [category, keywords] of Object.entries(categoryKeywords)) {
            const matches = keywords.filter(keyword => textLower.includes(keyword)).length;
            if (matches > maxMatches) {
                maxMatches = matches;
                bestCategory = category;
            }
        }
        
        result.category = bestCategory;
        
        // Extract description (clean up the text)
        let description = text
            .replace(/(?:دفعت|صرفت|اشتريت|كلف|كلفة|سعر|ثمن|مبلغ)\s*[\d٠-٩]+(?:[.,][\d٠-٩]+)?\s*(?:ريال|رياल|ر\.س|SR)?/gi, '')
            .replace(/[\d٠-٩]+(?:[.,][\d٠-٩]+)?\s*(?:ريال|ريال|ر\.س|SR)/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
        
        if (description.length > 3) {
            result.description = description;
        }
        
        // Set confidence based on extracted data
        result.confidence = (result.amount ? 0.4 : 0) + (result.description ? 0.3 : 0) + (result.category ? 0.3 : 0);
        
        return result;
    }

    convertArabicNumerals(text) {
        const arabicNumerals = '٠١٢٣٤٥٦٧٨٩';
        const englishNumerals = '0123456789';
        
        return text.replace(/[٠-٩]/g, (match) => {
            return englishNumerals[arabicNumerals.indexOf(match)];
        });
    }

    confirmVoiceExpense() {
        if (!this.currentExpenseData.amount) {
            this.showError('لم يتم التعرف على المبلغ');
            return;
        }
        
        const expense = {
            id: Date.now().toString(),
            description: this.currentExpenseData.description || 'مصروف صوتي',
            amount: this.currentExpenseData.amount,
            category: this.currentExpenseData.category || 'other',
            date: new Date().toISOString().split('T')[0],
            participants: ['me'], // Default to organizer
            addedBy: 'me',
            addedAt: new Date().toISOString(),
            method: 'voice',
            notes: `تم إضافته بالصوت: "${document.getElementById('voiceText').textContent}"`
        };
        
        this.addExpense(expense);
        this.closeVoiceInput();
        this.showSuccess('تم إضافة المصروف بالصوت بنجاح');
    }

    retryVoiceInput() {
        this.resetVoiceUI();
        this.startVoiceRecording();
    }

    setupReceiptScanner() {
        const uploadArea = document.getElementById('receiptUploadArea');
        
        // Drag and drop functionality
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('image/')) {
                this.processReceiptImage(files[0]);
            }
        });
    }

    openReceiptScanner() {
        document.getElementById('receiptScanModal').classList.remove('hidden');
        this.resetReceiptScanner();
    }

    closeReceiptScanner() {
        document.getElementById('receiptScanModal').classList.add('hidden');
    }

    resetReceiptScanner() {
        document.getElementById('receiptPreview').classList.add('hidden');
        document.getElementById('receiptUploadArea').classList.remove('hidden');
        document.getElementById('receiptFileInput').value = '';
    }

    handleReceiptUpload(event) {
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            this.processReceiptImage(file);
        }
    }

    processReceiptImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = document.getElementById('receiptImage');
            img.src = e.target.result;
            
            document.getElementById('receiptUploadArea').classList.add('hidden');
            document.getElementById('receiptPreview').classList.remove('hidden');
            
            // Start OCR processing
            this.performOCR(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    async performOCR(imageData) {
        const processingOverlay = document.getElementById('ocrProcessing');
        processingOverlay.classList.remove('hidden');
        
        try {
            // Simulate OCR processing (in real app, use Tesseract.js or cloud OCR service)
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Mock OCR results with Arabic text recognition
            const mockOCRResult = this.generateMockOCRResult();
            this.displayOCRResults(mockOCRResult);
            
        } catch (error) {
            console.error('OCR Error:', error);
            this.showError('فشل في تحليل الإيصال');
        } finally {
            processingOverlay.classList.add('hidden');
        }
    }

    generateMockOCRResult() {
        // Mock OCR results for demonstration
        const mockResults = [
            {
                storeName: 'مطعم البيك',
                totalAmount: 45.50,
                date: new Date().toISOString().split('T')[0],
                category: 'food',
                items: [
                    { name: 'وجبة دجاج', price: 25.00 },
                    { name: 'بطاطس', price: 8.50 },
                    { name: 'مشروب غازي', price: 7.00 },
                    { name: 'ضريبة القيمة المضافة', price: 5.00 }
                ]
            },
            {
                storeName: 'كارفور',
                totalAmount: 127.80,
                date: new Date().toISOString().split('T')[0],
                category: 'shopping',
                items: [
                    { name: 'مواد غذائية', price: 85.30 },
                    { name: 'مستلزمات شخصية', price: 23.50 },
                    { name: 'ضريبة القيمة المضافة', price: 19.00 }
                ]
            },
            {
                storeName: 'محطة وقود أرامكو',
                totalAmount: 89.00,
                date: new Date().toISOString().split('T')[0],
                category: 'transport',
                items: [
                    { name: 'بنزين 95', price: 89.00 }
                ]
            }
        ];
        
        return mockResults[Math.floor(Math.random() * mockResults.length)];
    }

    displayOCRResults(ocrResult) {
        document.getElementById('ocrStoreName').value = ocrResult.storeName || '';
        document.getElementById('ocrTotalAmount').value = ocrResult.totalAmount || '';
        document.getElementById('ocrDate').value = ocrResult.date || new Date().toISOString().split('T')[0];
        document.getElementById('ocrCategory').value = ocrResult.category || '';
        
        if (ocrResult.items && ocrResult.items.length > 0) {
            const itemsList = document.getElementById('ocrItems');
            const itemsContainer = document.getElementById('ocrItemsList');
            
            itemsList.innerHTML = '';
            ocrResult.items.forEach(item => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'flex justify-between items-center text-sm';
                itemDiv.innerHTML = `
                    <span class="text-gray-700">${item.name}</span>
                    <span class="font-medium">${item.price.toFixed(2)} ريال</span>
                `;
                itemsList.appendChild(itemDiv);
            });
            
            itemsContainer.classList.remove('hidden');
        }
    }

    confirmReceiptExpense() {
        const storeName = document.getElementById('ocrStoreName').value;
        const amount = parseFloat(document.getElementById('ocrTotalAmount').value);
        const date = document.getElementById('ocrDate').value;
        const category = document.getElementById('ocrCategory').value;
        
        if (!amount || amount <= 0) {
            this.showError('يرجى إدخال مبلغ صحيح');
            return;
        }
        
        const expense = {
            id: Date.now().toString(),
            description: storeName || 'مصروف من الإيصال',
            amount: amount,
            category: category || 'other',
            date: date,
            participants: ['me'], // Default to organizer
            addedBy: 'me',
            addedAt: new Date().toISOString(),
            method: 'receipt',
            notes: 'تم إضافته من مسح الإيصال',
            receiptData: {
                storeName: storeName,
                items: this.extractReceiptItems()
            }
        };
        
        this.addExpense(expense);
        this.closeReceiptScanner();
        this.showSuccess('تم إضافة المصروف من الإيصال بنجاح');
    }

    extractReceiptItems() {
        const items = [];
        const itemElements = document.querySelectorAll('#ocrItems > div');
        
        itemElements.forEach(element => {
            const nameElement = element.querySelector('.text-gray-700');
            const priceElement = element.querySelector('.font-medium');
            
            if (nameElement && priceElement) {
                items.push({
                    name: nameElement.textContent,
                    price: parseFloat(priceElement.textContent.replace(/[^\d.]/g, ''))
                });
            }
        });
        
        return items;
    }

    editReceiptData() {
        // Allow user to edit OCR results
        this.showInfo('يمكنك تعديل البيانات المستخرجة قبل التأكيد');
    }

    quickAddExpense(category) {
        // Pre-fill form with category
        document.getElementById('expenseCategory').value = category;
        
        // Scroll to form
        document.getElementById('expenseForm').scrollIntoView({ behavior: 'smooth' });
        
        // Focus on description field
        document.getElementById('expenseDescription').focus();
    }

    handleManualExpense(event) {
        event.preventDefault();
        
        const description = document.getElementById('expenseDescription').value.trim();
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        const date = document.getElementById('expenseDate').value;
        const notes = document.getElementById('expenseNotes').value.trim();
        
        if (!description) {
            this.showError('يرجى إدخال وصف المصروف');
            return;
        }
        
        if (!amount || amount <= 0) {
            this.showError('يرجى إدخال مبلغ صحيح');
            return;
        }
        
        if (!category) {
            this.showError('يرجى اختيار فئة المصروف');
            return;
        }
        
        // Get selected participants
        const selectedParticipants = [];
        document.querySelectorAll('#participantsList input[type="checkbox"]:checked').forEach(checkbox => {
            selectedParticipants.push(checkbox.value);
        });
        
        if (selectedParticipants.length === 0) {
            this.showError('يرجى اختيار مشارك واحد على الأقل');
            return;
        }
        
        const expense = {
            id: Date.now().toString(),
            description: description,
            amount: amount,
            category: category,
            date: date,
            participants: selectedParticipants,
            addedBy: 'me',
            addedAt: new Date().toISOString(),
            method: 'manual',
            notes: notes
        };
        
        this.addExpense(expense);
        this.resetExpenseForm();
        this.showSuccess('تم إضافة المصروف بنجاح');
    }

    addExpense(expense) {
        this.expenses.unshift(expense); // Add to beginning of array
        this.saveExpenses();
        this.renderExpensesList();
        this.updateSummary();
    }

    resetExpenseForm() {
        document.getElementById('expenseForm').reset();
        document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
        
        // Reset participant checkboxes to default (all checked)
        document.querySelectorAll('#participantsList input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = true;
        });
    }

    renderExpensesList() {
        const expensesList = document.getElementById('expensesList');
        const emptyState = document.getElementById('emptyExpenses');
        
        if (this.expenses.length === 0) {
            expensesList.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }
        
        emptyState.classList.add('hidden');
        expensesList.innerHTML = '';
        
        this.expenses.forEach(expense => {
            const expenseCard = this.createExpenseCard(expense);
            expensesList.appendChild(expenseCard);
        });
    }

    createExpenseCard(expense) {
        const card = document.createElement('div');
        card.className = 'expense-card bg-white border border-gray-200 rounded-lg p-4';
        
        const categoryInfo = this.getCategoryInfo(expense.category);
        const participantNames = this.getParticipantNames(expense.participants);
        const methodIcon = this.getMethodIcon(expense.method);
        
        card.innerHTML = `
            <div class="flex items-start justify-between">
                <div class="flex items-start">
                    <div class="category-icon ${categoryInfo.bgColor} ${categoryInfo.textColor} ml-3">
                        <i class="${categoryInfo.icon}"></i>
                    </div>
                    <div class="flex-1">
                        <div class="flex items-center mb-1">
                            <h4 class="font-medium text-gray-900">${expense.description}</h4>
                            <i class="${methodIcon} text-gray-400 text-xs mr-2" title="${this.getMethodName(expense.method)}"></i>
                        </div>
                        <p class="text-sm text-gray-600 mb-2">${categoryInfo.name} • ${new Date(expense.date).toLocaleDateString('ar-SA')}</p>
                        <div class="text-xs text-gray-500">
                            <span>المشاركون: ${participantNames}</span>
                            ${expense.notes ? `<br><span>ملاحظة: ${expense.notes}</span>` : ''}
                        </div>
                    </div>
                </div>
                <div class="text-left">
                    <div class="text-lg font-semibold text-gray-900">${expense.amount.toFixed(2)} ريال</div>
                    <div class="text-xs text-gray-500">${this.calculatePerPersonAmount(expense)} ريال/فرد</div>
                </div>
            </div>
            <div class="mt-3 flex items-center justify-between">
                <div class="text-xs text-gray-400">
                    أضيف في ${new Date(expense.addedAt).toLocaleDateString('ar-SA')} ${new Date(expense.addedAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div class="flex space-x-2 space-x-reverse">
                    <button class="text-blue-600 hover:text-blue-700 text-xs" onclick="expenseManager.editExpense('${expense.id}')">
                        <i class="fas fa-edit ml-1"></i>تعديل
                    </button>
                    <button class="text-red-600 hover:text-red-700 text-xs" onclick="expenseManager.deleteExpense('${expense.id}')">
                        <i class="fas fa-trash ml-1"></i>حذف
                    </button>
                </div>
            </div>
        `;
        
        return card;
    }

    getCategoryInfo(category) {
        const categories = {
            'transport': { name: 'مواصلات', icon: 'fas fa-car', bgColor: 'bg-blue-100', textColor: 'text-blue-600' },
            'food': { name: 'طعام وشراب', icon: 'fas fa-utensils', bgColor: 'bg-green-100', textColor: 'text-green-600' },
            'accommodation': { name: 'إقامة', icon: 'fas fa-bed', bgColor: 'bg-yellow-100', textColor: 'text-yellow-600' },
            'shopping': { name: 'تسوق', icon: 'fas fa-shopping-bag', bgColor: 'bg-pink-100', textColor: 'text-pink-600' },
            'entertainment': { name: 'ترفيه', icon: 'fas fa-gamepad', bgColor: 'bg-purple-100', textColor: 'text-purple-600' },
            'religious': { name: 'أنشطة دينية', icon: 'fas fa-mosque', bgColor: 'bg-indigo-100', textColor: 'text-indigo-600' },
            'medical': { name: 'طبي', icon: 'fas fa-medkit', bgColor: 'bg-red-100', textColor: 'text-red-600' },
            'other': { name: 'أخرى', icon: 'fas fa-ellipsis-h', bgColor: 'bg-gray-100', textColor: 'text-gray-600' }
        };
        
        return categories[category] || categories['other'];
    }

    getCategoryName(category) {
        return this.getCategoryInfo(category).name;
    }

    getParticipantNames(participantIds) {
        const names = participantIds.map(id => {
            if (id === 'me') return 'أنا';
            const participant = this.participants.find(p => p.id === id);
            return participant ? participant.name : 'غير معروف';
        });
        
        return names.join('، ');
    }

    getMethodIcon(method) {
        const icons = {
            'manual': 'fas fa-keyboard',
            'voice': 'fas fa-microphone',
            'receipt': 'fas fa-camera'
        };
        return icons[method] || 'fas fa-plus';
    }

    getMethodName(method) {
        const names = {
            'manual': 'إدخال يدوي',
            'voice': 'إدخال صوتي',
            'receipt': 'مسح إيصال'
        };
        return names[method] || 'غير محدد';
    }

    calculatePerPersonAmount(expense) {
        return (expense.amount / expense.participants.length).toFixed(2);
    }

    updateSummary() {
        const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const totalParticipants = this.getTotalParticipants();
        const perPersonAmount = totalParticipants > 0 ? totalExpenses / totalParticipants : 0;
        
        document.getElementById('totalExpenses').textContent = `${totalExpenses.toFixed(2)} ريال`;
        document.getElementById('summaryTotal').textContent = `${totalExpenses.toFixed(2)} ريال`;
        document.getElementById('summaryParticipants').textContent = totalParticipants;
        document.getElementById('summaryPerPerson').textContent = `${perPersonAmount.toFixed(2)} ريال`;
        
        this.updateCategoryBreakdown();
    }

    getTotalParticipants() {
        const allParticipants = new Set();
        this.expenses.forEach(expense => {
            expense.participants.forEach(participantId => {
                allParticipants.add(participantId);
            });
        });
        return allParticipants.size;
    }

    updateCategoryBreakdown() {
        const categoryTotals = {};
        const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        
        this.expenses.forEach(expense => {
            if (!categoryTotals[expense.category]) {
                categoryTotals[expense.category] = 0;
            }
            categoryTotals[expense.category] += expense.amount;
        });
        
        const breakdownDiv = document.getElementById('categoryBreakdown');
        breakdownDiv.innerHTML = '';
        
        if (totalExpenses === 0) {
            breakdownDiv.innerHTML = '<p class="text-gray-500 text-sm">لا توجد مصاريف بعد</p>';
            return;
        }
        
        Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b - a)
            .forEach(([category, amount]) => {
                const percentage = ((amount / totalExpenses) * 100).toFixed(1);
                const categoryInfo = this.getCategoryInfo(category);
                
                const categoryDiv = document.createElement('div');
                categoryDiv.className = 'flex items-center justify-between py-2';
                categoryDiv.innerHTML = `
                    <div class="flex items-center">
                        <div class="w-3 h-3 ${categoryInfo.bgColor} rounded-full ml-2"></div>
                        <span class="text-sm text-gray-700">${categoryInfo.name}</span>
                    </div>
                    <div class="text-left">
                        <div class="text-sm font-medium text-gray-900">${amount.toFixed(2)} ريال</div>
                        <div class="text-xs text-gray-500">${percentage}%</div>
                    </div>
                `;
                
                breakdownDiv.appendChild(categoryDiv);
            });
    }

    filterExpenses(category) {
        const filteredExpenses = category ? this.expenses.filter(expense => expense.category === category) : this.expenses;
        
        const expensesList = document.getElementById('expensesList');
        expensesList.innerHTML = '';
        
        filteredExpenses.forEach(expense => {
            const expenseCard = this.createExpenseCard(expense);
            expensesList.appendChild(expenseCard);
        });
    }

    editExpense(expenseId) {
        const expense = this.expenses.find(e => e.id === expenseId);
        if (!expense) return;
        
        // Fill form with expense data
        document.getElementById('expenseDescription').value = expense.description;
        document.getElementById('expenseAmount').value = expense.amount;
        document.getElementById('expenseCategory').value = expense.category;
        document.getElementById('expenseDate').value = expense.date;
        document.getElementById('expenseNotes').value = expense.notes || '';
        
        // Update participants selection
        document.querySelectorAll('#participantsList input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = expense.participants.includes(checkbox.value);
        });
        
        // Remove the expense (will be re-added when form is submitted)
        this.deleteExpense(expenseId, false);
        
        // Scroll to form
        document.getElementById('expenseForm').scrollIntoView({ behavior: 'smooth' });
        
        this.showInfo('تم تحميل بيانات المصروف للتعديل');
    }

    deleteExpense(expenseId, showConfirm = true) {
        if (showConfirm && !confirm('هل أنت متأكد من حذف هذا المصروف؟')) {
            return;
        }
        
        this.expenses = this.expenses.filter(expense => expense.id !== expenseId);
        this.saveExpenses();
        this.renderExpensesList();
        this.updateSummary();
        
        if (showConfirm) {
            this.showSuccess('تم حذف المصروف بنجاح');
        }
    }

    exportExpenses() {
        const csvContent = this.generateCSV();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `expenses_${this.tripData?.name || 'trip'}_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        
        this.showSuccess('تم تصدير المصاريف بنجاح');
    }

    generateCSV() {
        const headers = ['التاريخ', 'الوصف', 'المبلغ', 'الفئة', 'المشاركون', 'الطريقة', 'ملاحظات'];
        const rows = this.expenses.map(expense => [
            expense.date,
            expense.description,
            expense.amount,
            this.getCategoryName(expense.category),
            this.getParticipantNames(expense.participants),
            this.getMethodName(expense.method),
            expense.notes || ''
        ]);
        
        const csvContent = [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
        
        return '\uFEFF' + csvContent; // Add BOM for proper Arabic display in Excel
    }

    viewSettlement() {
        if (this.tripData) {
            window.location.href = `settlement.html?trip=${this.tripData.id}`;
        }
    }

    sendSummary() {
        const summary = this.generateSummaryText();
        
        if (navigator.share) {
            navigator.share({
                title: `ملخص مصاريف ${this.tripData?.name || 'الرحلة'}`,
                text: summary
            });
        } else {
            // Fallback to copying to clipboard
            navigator.clipboard.writeText(summary).then(() => {
                this.showSuccess('تم نسخ الملخص إلى الحافظة');
            });
        }
    }

    generateSummaryText() {
        const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const totalParticipants = this.getTotalParticipants();
        const perPersonAmount = totalParticipants > 0 ? totalExpenses / totalParticipants : 0;
        
        let summary = `📊 ملخص مصاريف ${this.tripData?.name || 'الرحلة'}\n\n`;
        summary += `💰 إجمالي المصاريف: ${totalExpenses.toFixed(2)} ريال\n`;
        summary += `👥 عدد المشاركين: ${totalParticipants}\n`;
        summary += `💳 نصيب الفرد: ${perPersonAmount.toFixed(2)} ريال\n\n`;
        
        summary += `📋 تفصيل الفئات:\n`;
        const categoryTotals = {};
        this.expenses.forEach(expense => {
            if (!categoryTotals[expense.category]) {
                categoryTotals[expense.category] = 0;
            }
            categoryTotals[expense.category] += expense.amount;
        });
        
        Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b - a)
            .forEach(([category, amount]) => {
                const percentage = ((amount / totalExpenses) * 100).toFixed(1);
                summary += `• ${this.getCategoryName(category)}: ${amount.toFixed(2)} ريال (${percentage}%)\n`;
            });
        
        summary += `\n🚀 تم إنشاؤه بواسطة TripSplit`;
        
        return summary;
    }

    backupData() {
        const backupData = {
            tripData: this.tripData,
            participants: this.participants,
            expenses: this.expenses,
            timestamp: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(backupData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `tripsplit_backup_${this.tripData?.name || 'trip'}_${new Date().toISOString().split('T')[0]}.json`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        
        this.showSuccess('تم إنشاء النسخة الاحتياطية بنجاح');
    }

    backToTrip() {
        if (this.tripData) {
            window.location.href = `trip_dashboard.html?trip=${this.tripData.id}`;
        } else {
            window.location.href = '../index.html';
        }
    }

    updateUI() {
        // Update any UI elements that depend on loaded data
        this.updateSummary();
    }

    closeSuccessModal() {
        document.getElementById('successModal').classList.add('hidden');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
        document.getElementById('successMessage').textContent = message;
        document.getElementById('successModal').classList.remove('hidden');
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

// Arabic Voice Recognition Helper
class ArabicVoiceHelper {
    static getCommonPhrases() {
        return {
            amounts: [
                'دفعت', 'صرفت', 'اشتريت', 'كلف', 'كلفة', 'سعر', 'ثمن', 'مبلغ',
                'ريال', 'رياल', 'ر.س', 'SR'
            ],
            categories: {
                food: ['طعام', 'غداء', 'عشاء', 'فطار', 'مطعم', 'وجبة', 'أكل', 'شرب'],
                transport: ['مواصلات', 'تاكسي', 'أوبر', 'كريم', 'باص', 'حافلة', 'وقود', 'بنزين'],
                accommodation: ['فندق', 'إقامة', 'سكن', 'شقة', 'غرفة', 'منتجع', 'حجز'],
                shopping: ['تسوق', 'شراء', 'متجر', 'سوق', 'مول', 'دكان', 'محل'],
                religious: ['عمرة', 'حج', 'مسجد', 'صدقة', 'زكاة']
            }
        };
    }
    
    static normalizeArabicText(text) {
        return text
            .replace(/[أإآ]/g, 'ا')
            .replace(/[ة]/g, 'ه')
            .replace(/[ى]/g, 'ي')
            .replace(/[ؤ]/g, 'و')
            .replace(/[ئ]/g, 'ي');
    }
}

// Enhanced OCR for Arabic Text
class ArabicOCR {
    static async processImage(imageData) {
        // In a real implementation, this would use:
        // - Tesseract.js with Arabic language pack
        // - Google Cloud Vision API
        // - Azure Computer Vision
        // - AWS Textract
        
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    text: 'نص عربي مستخرج من الصورة',
                    confidence: 0.85,
                    words: [],
                    lines: []
                });
            }, 2000);
        });
    }
    
    static extractReceiptData(ocrText) {
        const result = {
            storeName: null,
            totalAmount: null,
            date: null,
            items: [],
            category: null
        };
        
        // Extract store name (usually at the top)
        const storePatterns = [
            /^([\u0600-\u06FF\s]+)$/m,
            /(مطعم|متجر|محل|شركة|مؤسسة)\s+([\u0600-\u06FF\s]+)/
        ];
        
        // Extract amounts
        const amountPatterns = [
            /(\d+\.\d{2})\s*(?:ريال|رياल|ر\.س|SR)/g,
            /(?:المجموع|الإجمالي|المبلغ)\s*:?\s*(\d+\.\d{2})/
        ];
        
        // Extract date
        const datePatterns = [
            /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,
            /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/
        ];
        
        return result;
    }
}

// Initialize when DOM is loaded
let expenseManager;
document.addEventListener('DOMContentLoaded', () => {
    expenseManager = new ExpenseManager();
});