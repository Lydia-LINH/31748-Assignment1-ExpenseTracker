/**
 * 1. Global variable definition
 */
let currentCategory = 'ALL'; 
let catChartInstance = null;
let trendChartInstance = null;

// --- Add three new variables to ensure that all functions can read them. ---
let filteredData = []; 
let currentPage = 1;
const pageSize = 25;

/**
 * 2. DOMContentLoaded
 */
document.addEventListener('DOMContentLoaded', () => {
    // --- Step 1: Get all DOM elements ---
    const typeBtn = document.getElementById('type-btn');
    const sidebar = document.getElementById('category-sidebar');
    const overlay = document.getElementById('overlay');
    const categoryItems = document.querySelectorAll('.category-item');
    const addModal = document.getElementById('modal');
    const addBtn = document.getElementById('table-plus');
    const transactionForm = document.getElementById('transaction-form');
    
    // Filtering and searching control elements
    const refreshBtn = document.getElementById('table-refresh');
    const searchBtn = document.getElementById('table-search');
    const searchInput = document.getElementById('filter-search');
    const filterType = document.getElementById('filter-type');
    const filterStart = document.getElementById('filter-start-date');
    const filterEnd = document.getElementById('filter-end-date');

    // --- Step 2: Define the executeSearch function first ---
    const executeSearch = () => {
        const typeValue = filterType ? filterType.value : 'all';
        const startDate = filterStart ? filterStart.value : '';
        const endDate = filterEnd ? filterEnd.value : '';
        const keyword = searchInput ? searchInput.value : '';

        console.log("执行综合刷新:", { currentCategory, typeValue, startDate, endDate, keyword });
        
        // Call the loadTransactions function
        if (typeof loadTransactions === 'function') {
            loadTransactions(typeValue, startDate, endDate, keyword);
        }
    };

    // --- Step 3: Bind the sidebar logic ---
    if (typeBtn && sidebar && overlay) {
        typeBtn.onclick = () => {
            sidebar.classList.add('show');
            overlay.classList.add('show');
        };
        overlay.onclick = () => {
            sidebar.classList.remove('show');
            overlay.classList.remove('show');
        };
    }

    // Sidebar Category Click Logic
    categoryItems.forEach((item) => {
        item.addEventListener('click', (e) => {
            const selected = e.currentTarget.getAttribute('data-category');
            if (!selected) return;
            currentCategory = selected;
            
            sidebar.classList.remove('show');
            overlay.classList.remove('show');
            categoryItems.forEach(el => el.classList.remove('active'));
            e.currentTarget.classList.add('active');

            executeSearch(); // Automatic refresh after switching categories
        });
    });

    // --- Step 4: Bind the search box pop out logic ---
    if (searchBtn && searchInput) {
        searchBtn.onclick = (e) => {
            e.stopPropagation(); // Prevent clicking the button from triggering the document's click-to-hide logic.
            const isActive = searchInput.classList.contains('active');

            if (!isActive) {
                // 1. If it doesn't appear, pop it up and focus.
                searchInput.classList.add('active');
                searchInput.focus(); 
            } else {
                // 2. If it's already visible, clicking will trigger the search
                executeSearch();
            }
        };

        // Press Enter to search directly
        searchInput.onkeydown = (e) => { 
            if (e.key === 'Enter') executeSearch(); 
        };

        // Clicking elsewhere on the page, if the search box is empty, collapse it
        document.addEventListener('click', (e) => {
            if (!searchBtn.contains(e.target) && !searchInput.contains(e.target)) {
                if (searchInput.value.trim() === "") {
                    searchInput.classList.remove('active');
                }
            }
        });
    }

    // --- Step 5: Bind other buttons ---
    if (refreshBtn) refreshBtn.onclick = executeSearch;

    if (addBtn && addModal) {
        addBtn.onclick = () => {
            if (transactionForm) transactionForm.reset();
            document.getElementById('modal-id').value = ""; 
            document.getElementById('modal-title').value = ""; 
            addModal.querySelector('h2').innerText = "Add New Transaction";
            window.setType('EXPENSE'); 
            addModal.style.display = "block";
        };
    }

    // --- Step 6: Execute initial load (at this point, executeSearch is defined) ---
    executeSearch();

    // --- Form submission logic (add & edit) ---
    if (transactionForm) {
        transactionForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const editId = document.getElementById('modal-id').value;
            const isEdit = !!editId;

            const transactionData = {
                date: document.getElementById('modal-date').value,
                title: document.getElementById('modal-title').value,
                amount: parseFloat(document.getElementById('modal-amount').value) || 0, 
                category: document.getElementById('modal-category').value,
                type: document.getElementById('modal-type').value,
                note: document.getElementById('modal-note').value || ''
            };

            const url = isEdit 
                ? `http://localhost:3000/api/update-transaction/${editId}` 
                : 'http://localhost:3000/api/add-transaction';
            
            try {
                const response = await fetch(url, {
                    method: isEdit ? 'PUT' : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(transactionData)
                });
                const result = await response.json();
                if (result.success) {
                    alert("Success!");
                    window.closeModal();
                    executeSearch(); 
                }
            } catch (error) { console.error('Submit Error:', error); }
        });
    }

    // --- Initial Load ---
    executeSearch(); 
});

/**
 * 3. Core functions
 */

async function loadTransactions(typeFilter = 'all', start = '', end = '', keyword = '') {
    try {
        const response = await fetch('http://localhost:3000/api/transactions');
        const allData = await response.json();
        
        let displayData = allData.filter(item => {
            // 1. Classification filtering
            const matchCategory = (currentCategory === 'ALL') || 
                (item.category && item.category.toUpperCase() === currentCategory.toUpperCase());

            // 2. Type filtering
            const matchType = (typeFilter === 'all') || 
                (item.type && item.type.toUpperCase() === typeFilter.toUpperCase());

            // 3. Date filtering
            let matchDate = true;
            if (item.date) {
                const itemDate = item.date.split('T')[0]; 
                if (start && itemDate < start) matchDate = false;
                if (end && itemDate > end) matchDate = false;
            }

            // 4. Keyword filtering (fuzzy matching on title)
            let matchKeyword = true;
            if (keyword) {
                const searchStr = keyword.toLowerCase();
                matchKeyword = item.title ? item.title.toLowerCase().includes(searchStr) : false;
            }

            return matchCategory && matchType && matchDate && matchKeyword;
        });

        // --- Forced sorting by date in descending order] ---
        // the newest records will always be at the top of the table
        displayData.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Store the processed data globally
        filteredData = displayData; 
        currentPage = 1;           // Reset to the first page after each operation
        
        // Perform pagination display (internally calls renderTable)
        updateDisplay();           
        
        updateSummaryAll(displayData); // Statistics are still based on the full dataset after search/filtering

        // Control the display of charts
        const isFiltering = currentCategory !== 'ALL' || typeFilter !== 'all' || start || end || keyword;
        const chartsSection = document.querySelector('.charts-section');
        if (chartsSection) {
            chartsSection.style.display = isFiltering ? 'none' : 'flex';
        }
        
        // Only redraw charts when not filtering, to maintain full dataset statistics
        if (!isFiltering) {
            renderCharts(allData);
        }

    } catch (error) {
        console.error("Load Error:", error);
    }
}

function renderTable(transactions) {
    const tableBody = document.getElementById('bill-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = ''; 

    transactions.forEach(item => {
        const formattedDate = new Date(item.date).toLocaleDateString('en-AU');
        const color = item.type === 'EXPENSE' ? 'red' : 'green';
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>${formattedDate}</td>
            <td style="font-weight: 500;">${item.title || '-'}</td>
            <td><span class="tag">${item.category}</span></td>
            <td>${item.type}</td>
            <td style="color: ${color}">$${Number(item.amount).toFixed(2)}</td>
            <td>${item.note || '-'}</td>
            <td>
                <button class="edit-btn" onclick="openEditModal(${item.id})">Edit</button>
                <button class="del-btn" onclick="deleteTransaction(${item.id})">Delete</button>
            </td>`;
        tableBody.appendChild(tr);
    });
}

/**
 * Pagination control logic: Calculate which 25 data items should be displayed on the current page.
 */
function updateDisplay() {
    // Check if the global variable exists
    if (typeof filteredData === 'undefined') {
        console.error("filteredData is not defined. Make sure it's declared at the top of home.js");
        return;
    }

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredData.slice(start, end);

    // Call the rendering function to display the current page
    renderTable(pageData); 
    
    // Update the page number and total count on the page
    const pageNumEl = document.getElementById('current-page');
    const totalCountEl = document.getElementById('total-count');
    
    if (pageNumEl) pageNumEl.innerText = currentPage;
    if (totalCountEl) totalCountEl.innerText = filteredData.length;
}

/**
 * Binding function for the pagination buttons in HTML
 */
window.nextPage = () => {
    if (currentPage * pageSize < filteredData.length) {
        currentPage++;
        updateDisplay();
    }
};

window.prevPage = () => {
    if (currentPage > 1) {
        currentPage--;
        updateDisplay();
    }
};

function updateSummaryAll(transactions) {
    let income = 0, expense = 0;
    transactions.forEach(item => {
        const amt = parseFloat(item.amount) || 0;
        const type = item.type ? item.type.toUpperCase() : '';
        if (type === 'INCOME') income += amt;
        else if (type === 'EXPENSE') expense += amt;
    });

    const incomeEl = document.getElementById('total-income');
    const expenseEl = document.getElementById('total-expense');
    const balanceEl = document.getElementById('total-balance');
    const countEl = document.getElementById('total-count');

    if (incomeEl) incomeEl.innerText = `$${income.toFixed(2)}`;
    if (expenseEl) expenseEl.innerText = `$${expense.toFixed(2)}`;
    if (balanceEl) balanceEl.innerText = `$${(income - expense).toFixed(2)}`;
    if (countEl) countEl.innerText = transactions.length;
}

function renderCharts(transactions) {
    const catCanvas = document.getElementById('categoryChart');
    const trendCanvas = document.getElementById('trendChart');
    if (!catCanvas || !trendCanvas) return;

    const categoryMap = {};
    transactions.filter(t => t.type === 'EXPENSE').forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + parseFloat(t.amount);
    });

    const ctxCat = catCanvas.getContext('2d');
    if (catChartInstance) catChartInstance.destroy();
    catChartInstance = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categoryMap),
            datasets: [{
                data: Object.values(categoryMap),
                backgroundColor: ['#4672f5', '#7997f0', '#afd4f8', '#0a39c5', '#175adf']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    const trendMap = {};
    // Trend analysis is performed using only the expenditure (EXPENSE) data.
    transactions.filter(t => t.type === 'EXPENSE').forEach(t => {
        const monthLabel = t.date.substring(0, 7); 
        trendMap[monthLabel] = (trendMap[monthLabel] || 0) + parseFloat(t.amount);
    });
    
    const sortedMonths = Object.keys(trendMap).sort();

    const ctxTrend = trendCanvas.getContext('2d');
    if (trendChartInstance) trendChartInstance.destroy();
    trendChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: sortedMonths,
            datasets: [{
                label: 'Monthly Expenditure',
                data: sortedMonths.map(m => trendMap[m]),
                borderColor: '#4672f5',      
                backgroundColor: 'rgba(70, 114, 245, 0.1)',
                fill: true,                  // Turn on filling
                tension: 0.3                 // Slightly increase the smoothness of the curve
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => '$' + value // The Y-axis value displays $
                    }
                }
            }
        }
    });
}

/**
 * 4. global utility functions
 */
window.setType = function(type) {
    const typeInput = document.getElementById('modal-type');
    if (typeInput) typeInput.value = type;
    const btnExpense = document.getElementById('btn-expense');
    const btnIncome = document.getElementById('btn-income');
    if (btnExpense && btnIncome) {
        btnExpense.classList.toggle('active', type === 'EXPENSE');
        btnIncome.classList.toggle('active', type === 'INCOME');
    }
};

window.closeModal = function() {
    const modal = document.getElementById('modal');
    if (modal) modal.style.display = "none";
};

window.openEditModal = async function(id) {
    try {
        const response = await fetch(`http://localhost:3000/api/transaction/${id}`);
        const data = await response.json();
        if (data) {
            document.getElementById('modal-id').value = id; 
            document.getElementById('modal-title').value = data.title || ''; 
            document.getElementById('modal-amount').value = data.amount;
            document.getElementById('modal-category').value = data.category;
            document.getElementById('modal-note').value = data.note || '';
            if (data.date) document.getElementById('modal-date').value = data.date.split('T')[0];
            window.setType(data.type);
            document.getElementById('modal').style.display = "block";
        }
    } catch (e) { console.error(e); }
};

window.deleteTransaction = async function(id) {
    if (!confirm('Are you sure you want to delete this?')) return;
    try {
        const response = await fetch(`http://localhost:3000/api/delete-transaction/${id}`, { method: 'DELETE' });
        const result = await response.json();
        if (result.success) loadTransactions(); // REFRESH the list after deletion
    } catch (e) { console.error(e); }
};