// Workshop Manager Application
class WorkshopManager {
    constructor() {
        this.works = JSON.parse(localStorage.getItem('workshopWorks')) || [];
        this.nextId = JSON.parse(localStorage.getItem('nextWorkId')) || 1;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderCurrentMonth();
    }

    setupEventListeners() {
        // Tab Navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target));
        });

        // Form Submission
        document.getElementById('workForm').addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Filter Buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e.target));
        });

        // Month Navigation
        document.getElementById('prevMonth').addEventListener('click', () => this.previousMonth());
        document.getElementById('nextMonth').addEventListener('click', () => this.nextMonth());
        document.getElementById('monthPicker').addEventListener('change', () => this.updateRevenueReport());
    }

    switchTab(tabBtn) {
        // Remove active class from all tabs and content
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        // Add active class to clicked tab
        tabBtn.classList.add('active');
        const tabId = tabBtn.getAttribute('data-tab');
        document.getElementById(tabId).classList.add('active');

        // Render content based on tab
        if (tabId === 'work-list') {
            this.renderWorkList('all');
        } else if (tabId === 'customers') {
            this.renderCustomers();
        } else if (tabId === 'revenue') {
            this.renderCurrentMonth();
        }
    }

    handleFormSubmit(e) {
        e.preventDefault();

        const work = {
            id: this.nextId++,
            customerName: document.getElementById('customerName').value,
            customerPhone: document.getElementById('customerPhone').value,
            description: document.getElementById('workDescription').value,
            dateReceived: document.getElementById('workDate').value,
            amount: parseFloat(document.getElementById('amount').value),
            status: document.getElementById('status').value,
            completionDate: document.getElementById('completionDate').value || null,
            createdAt: new Date().toISOString()
        };

        this.works.push(work);
        this.saveData();

        // Show success message
        this.showAlert('Work order added successfully!', 'success');

        // Reset form
        document.getElementById('workForm').reset();
        document.getElementById('workDate').valueAsDate = new Date();
    }

    renderWorkList(filter = 'all') {
        const container = document.getElementById('workListContainer');
        let filtered = this.works;

        if (filter !== 'all') {
            filtered = this.works.filter(work => work.status === filter);
        }

        if (filtered.length === 0) {
            container.innerHTML = '<div class="no-data"><p>No work orders found</p></div>';
            return;
        }

        container.innerHTML = filtered.map(work => `
            <div class="work-card ${work.status}">
                <div class="work-card-header">
                    <div class="work-card-title">${this.escapeHtml(work.customerName)}</div>
                    <span class="work-card-status status-${work.status}">${this.formatStatus(work.status)}</span>
                </div>
                <div class="work-card-details">
                    <div class="work-detail"><strong>Work:</strong> ${this.escapeHtml(work.description)}</div>
                    <div class="work-detail"><strong>Date:</strong> ${this.formatDate(work.dateReceived)}</div>
                    <div class="work-detail"><strong>Amount:</strong> ₹${work.amount.toFixed(2)}</div>
                    ${work.completionDate ? `<div class="work-detail"><strong>Completed:</strong> ${this.formatDate(work.completionDate)}</div>` : ''}
                    ${work.customerPhone ? `<div class="work-detail"><strong>Phone:</strong> ${this.escapeHtml(work.customerPhone)}</div>` : ''}
                </div>
                <div class="work-card-actions">
                    ${work.status !== 'completed' ? `
                        <button class="btn btn-success" onclick="app.updateWorkStatus(${work.id}, 'completed')">Mark Complete</button>
                    ` : ''}
                    ${work.status === 'pending' ? `
                        <button class="btn btn-primary" onclick="app.updateWorkStatus(${work.id}, 'in-progress')">Start Work</button>
                    ` : ''}
                    <button class="btn btn-danger" onclick="app.deleteWork(${work.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }

    handleFilter(btn) {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        this.renderWorkList(filter);
    }

    updateWorkStatus(id, newStatus) {
        const work = this.works.find(w => w.id === id);
        if (work) {
            work.status = newStatus;
            if (newStatus === 'completed') {
                work.completionDate = new Date().toISOString().split('T')[0];
            }
            this.saveData();
            this.renderWorkList('all');
            this.showAlert('Work status updated!', 'success');
        }
    }

    deleteWork(id) {
        if (confirm('Are you sure you want to delete this work order?')) {
            this.works = this.works.filter(w => w.id !== id);
            this.saveData();
            this.renderWorkList('all');
            this.showAlert('Work order deleted!', 'success');
        }
    }

    renderCustomers() {
        const container = document.getElementById('customersContainer');
        const customers = {};

        // Group works by customer
        this.works.forEach(work => {
            if (!customers[work.customerName]) {
                customers[work.customerName] = {
                    name: work.customerName,
                    phone: work.customerPhone,
                    works: [],
                    totalAmount: 0,
                    completedAmount: 0
                };
            }
            customers[work.customerName].works.push(work);
            customers[work.customerName].totalAmount += work.amount;
            if (work.status === 'completed') {
                customers[work.customerName].completedAmount += work.amount;
            }
        });

        if (Object.keys(customers).length === 0) {
            container.innerHTML = '<div class="no-data"><p>No customers found</p></div>';
            return;
        }

        container.innerHTML = Object.values(customers).map(customer => `
            <div class="customer-card">
                <div class="customer-name">${this.escapeHtml(customer.name)}</div>
                ${customer.phone ? `<div class="customer-info">📱 ${this.escapeHtml(customer.phone)}</div>` : ''}
                <div class="customer-info">Total Works: ${customer.works.length}</div>
                <div class="customer-stats">
                    <div class="stat-item">
                        <div class="stat-label">Total Amount</div>
                        <div class="stat-value">₹${customer.totalAmount.toFixed(0)}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Completed</div>
                        <div class="stat-value">₹${customer.completedAmount.toFixed(0)}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderCurrentMonth() {
        const today = new Date();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const year = today.getFullYear();
        document.getElementById('monthPicker').value = `${year}-${month}`;
        this.updateRevenueReport();
    }

    previousMonth() {
        const picker = document.getElementById('monthPicker');
        const [year, month] = picker.value.split('-');
        const date = new Date(year, parseInt(month) - 2);
        const newMonth = String(date.getMonth() + 1).padStart(2, '0');
        const newYear = date.getFullYear();
        picker.value = `${newYear}-${newMonth}`;
        this.updateRevenueReport();
    }

    nextMonth() {
        const picker = document.getElementById('monthPicker');
        const [year, month] = picker.value.split('-');
        const date = new Date(year, parseInt(month));
        const newMonth = String(date.getMonth() + 1).padStart(2, '0');
        const newYear = date.getFullYear();
        picker.value = `${newYear}-${newMonth}`;
        this.updateRevenueReport();
    }

    updateRevenueReport() {
        const container = document.getElementById('revenueReport');
        const monthValue = document.getElementById('monthPicker').value;
        const [year, month] = monthValue.split('-');

        // Filter completed works for the selected month
        const monthWorks = this.works.filter(work => {
            if (work.status !== 'completed' || !work.completionDate) return false;
            const workDate = new Date(work.completionDate);
            return workDate.getFullYear() === parseInt(year) &&
                   workDate.getMonth() + 1 === parseInt(month);
        });

        const totalRevenue = monthWorks.reduce((sum, work) => sum + work.amount, 0);
        const monthName = new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        if (monthWorks.length === 0) {
            container.innerHTML = `
                <div class="no-data">
                    <p>No completed work orders in ${monthName}</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="revenue-summary">
                <div class="revenue-card">
                    <div class="revenue-label">Work Orders Completed</div>
                    <div class="revenue-amount">${monthWorks.length}</div>
                </div>
                <div class="revenue-card">
                    <div class="revenue-label">Average per Work</div>
                    <div class="revenue-amount">₹${(totalRevenue / monthWorks.length).toFixed(0)}</div>
                </div>
                <div class="revenue-card total">
                    <div class="revenue-label">Total Revenue - ${monthName}</div>
                    <div class="revenue-amount">₹${totalRevenue.toFixed(2)}</div>
                </div>
            </div>
            <div class="revenue-details">
                <h3>Detailed Breakdown</h3>
                <table class="revenue-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Description</th>
                            <th>Completion Date</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${monthWorks.map(work => `
                            <tr>
                                <td>${this.escapeHtml(work.customerName)}</td>
                                <td>${this.escapeHtml(work.description)}</td>
                                <td>${this.formatDate(work.completionDate)}</td>
                                <td>₹${work.amount.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    showAlert(message, type) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.textContent = message;
        document.body.insertBefore(alertDiv, document.body.firstChild);

        setTimeout(() => {
            alertDiv.remove();
        }, 3000);
    }

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }

    formatStatus(status) {
        return status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveData() {
        localStorage.setItem('workshopWorks', JSON.stringify(this.works));
        localStorage.setItem('nextWorkId', JSON.stringify(this.nextId));
    }
}

// Initialize the application
const app = new WorkshopManager();