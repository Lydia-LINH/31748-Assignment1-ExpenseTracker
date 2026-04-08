# Expense Tracker - Full Stack SPA

## 1. Project Overview
**Expense Tracker** is a comprehensive financial management tool developed as a **Single-Page Application (SPA)** for UTS Assignment 1. It enables users to monitor and categorize their daily income and expenses in a seamless, real-time environment. The project focuses on data persistence, dynamic UI updates, and visual analytics.

---

## 2. Technical Architecture (The Stack)
* **Frontend:**
    * **HTML5/CSS3:** Responsive UI with professional transitions and Flexbox layouts.
    * **Vanilla JavaScript (ES6+):** Core logic for DOM manipulation, state management, and Fetch API.
    * **Chart.js:** Interactive data visualization for expenditure trends.
* **Backend:**
    * **Node.js & Express.js:** RESTful API routing and static file serving.
* **Database:**
    * **MySQL:** Relational database for persistent storage of transaction records.

---

## 3. Key Features
### Full CRUD Operations
* **Create:** Add records with Title, Amount, Category, Date, and Notes.
* **Read:** Real-time data retrieval with an automated table view.
* **Update:** Edit existing entries via an interactive Modal window.
* **Delete:** Permanent record removal with a confirmation safety check.

### Advanced Data Management
* **Smart Search:** Real-time fuzzy matching **Titles**.
* **Custom Pagination:** Efficiently limits display to **25 records per page** for optimized performance.
* **Data Sorting:** Automatic sorting logic ensures the latest transactions always appear at the top.
* **Dynamic Filtering:** Sidebar category filtering, type and date-range selection.

###  Visual Analytics
* **Expense Trend:** A line chart specifically tracking **Monthly Expenditure** patterns.
* **Category Breakdown:** A doughnut chart showing the distribution of expenses.

---

## 4. Directory Structure
```text
/31748-Assignment1-LinHang
│
├── /backend               # Server-side logic
│   ├── db.js              # MySQL connection pool configuration
│   ├── server.js          # Express API routes and server setup
│   └── /node_modules      # Backend dependencies
│
├── /frontend              # Client-side assets
│   ├── home.html          # Main SPA entry point
│   ├── home.js            # Frontend logic & API fetch calls
│   ├── home.css           # UI Styling & Layout
│   └── *.png              # UI Icons (salary, food, plus, etc.)
│
├── expense_tracker.sql    # Database schema & 25+ seed records
├── package.json           # Node.js dependencies
├── package-lock.json      # Dependency lock file
└── README.md              # Project documentation
```
---


## 5. API Endpoints
The backend (`server.js`) facilitates data exchange between the frontend and the MySQL database via the following RESTful routes:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/transactions` | Retrieves all financial records from the database. |
| **GET** | `/api/transaction/:id` | Fetches details of a specific transaction for editing. |
| **POST** | `/api/add-transaction` | Submits and saves a new transaction entry. |
| **PUT** | `/api/update-transaction/:id` | Updates an existing record's details based on user input. |
| **DELETE** | `/api/delete-transaction/:id` | Permanently removes a specific record from the database. |

---

## 6. Challenges & Solutions
During the development of this SPA, several technical hurdles were encountered and resolved:


* **Challenge 1: DOM Selector Mismatch in Category Filtering**
    * **Problem:** Initially, clicking the sidebar categories failed to trigger any filtering logic. Upon debugging via the browser console, I discovered a mismatch between the HTML IDs used in the sidebar and the selectors referenced in `home.js`.
    * **Solution:** I standardized the naming convention across the project and implemented a centralized event listener. This ensured that the `currentCategory` state is correctly updated and synchronized with the filtering engine every time a sidebar icon is clicked.

* **Challenge 2: Data Persistence - "Update" vs. "Insert" Conflict**
    * **Problem:** While developing the "Edit" feature, modifying a transaction would mistakenly generate a brand-new record in the database instead of overwriting the existing one. This was due to a logic flaw in the submit handler where it couldn't distinguish between "Add" and "Edit" modes.
    * **Solution:** I implemented a hidden input field (`modal-id`) within the modal. On submission, the script now checks for the presence of an ID. If an ID exists, it triggers a `PUT` request to update the specific record; otherwise, it defaults to a `POST` request for new entries.

* **Challenge 3: Chronological Integrity After Date Modification**
    * **Problem:** A critical issue arose where changing the date of a transaction caused it to "float" out of order, as the UI relied on the database's default retrieval sequence.
    * **Solution:** To ensure the ledger remains professional and organized, I implemented a mandatory sorting layer: `displayData.sort((a, b) => new Date(b.date) - new Date(a.date))`. This logic executes immediately after every data fetch or edit, guaranteeing that transactions are always presented in descending order (newest first).

---

## 7. Setup & Installation
Follow these steps to deploy the application locally:

1.  **Database Configuration:**
    * Open your MySQL environment.
    * Import the provided `expense_tracker.sql` file to recreate the schema and populate the **25+ sample records**.

2.  **Server Setup:**
    * Navigate to the project root directory in your terminal.
    * Install necessary dependencies (Express, MySQL, etc.):
        ```bash
        npm install
        ```

3.  **Launching the App:**
    * Navigate to the backend directory:
        ```bash
       cd backend
        ```

    * Start the Node.js server:
        ```bash
        node server.js
        ```
    * Open your web browser and navigate to: `http://localhost:3000`

---

