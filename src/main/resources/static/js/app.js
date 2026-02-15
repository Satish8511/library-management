const API_BASE_URL = 'http://localhost:8080/api';

// --- Navigation ---
function showView(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    // Show selected view
    document.getElementById(`${viewId}-view`).classList.add('active');

    // Update nav active state
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
    });

    // Find key to match standard nav items (case insensitive usually good but IDs are specific)
    // Simple logic based on onclick in HTML matching viewId
    const navItems = document.querySelectorAll('.nav-links li');
    if (viewId === 'dashboard') navItems[0].classList.add('active');
    if (viewId === 'books') {
        navItems[1].classList.add('active');
        fetchBooks();
    }
    if (viewId === 'members') {
        navItems[2].classList.add('active');
        fetchMembers();
    }
    if (viewId === 'transactions') {
        navItems[3].classList.add('active');
        fetchActiveLoans();
    }

    if (viewId === 'dashboard') loadDashboardStats();
}

// --- Utils ---
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.className = "toast show";
    setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
}

function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function (event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = "none";
    }
}

// --- API Calls & Logic ---

// 1. Dashboard
async function loadDashboardStats() {
    try {
        const booksRes = await fetch(`${API_BASE_URL}/books`);
        const books = await booksRes.json();
        document.getElementById('total-books-count').textContent = books.length;

        const membersRes = await fetch(`${API_BASE_URL}/members`);
        const members = await membersRes.json();
        const activeMembers = members.filter(m => m.active).length;
        document.getElementById('active-members-count').textContent = activeMembers;

        const loansRes = await fetch(`${API_BASE_URL}/transactions/active`);
        const loans = await loansRes.json();
        document.getElementById('active-loans-count').textContent = loans.length;

        // Populate recent transactions (just taking last 5 of active for demo purposes or fetch all)
        // ideally we need an endpoint for all transactions sorted by date
        // For now, let's use active loans as recent activity
        const recentTable = document.getElementById('recent-transactions-table');
        recentTable.innerHTML = '';
        loans.slice(0, 5).forEach(loan => {
            const row = `
                <tr>
                    <td>${loan.id}</td>
                    <td>${loan.book.title}</td>
                    <td>${loan.member.name}</td>
                    <td>${loan.borrowDate}</td>
                    <td><span class="status-badge status-borrowed">${loan.status}</span></td>
                </tr>
            `;
            recentTable.innerHTML += row;
        });

    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// 2. Books
let allBooks = [];

async function fetchBooks() {
    try {
        const res = await fetch(`${API_BASE_URL}/books`);
        allBooks = await res.json();
        renderBooksTable(allBooks);
    } catch (error) {
        console.error('Error fetching books:', error);
    }
}

function renderBooksTable(books) {
    const tbody = document.getElementById('books-table-body');
    tbody.innerHTML = '';
    books.forEach(book => {
        const row = `
            <tr>
                <td>${book.isbn}</td>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td><span class="status-badge ${book.availableCopies > 0 ? 'status-active' : 'status-inactive'}">
                    ${book.availableCopies} / ${book.totalCopies}</span></td>
                <td>
                    <button class="btn-icon delete" onclick="deleteBook(${book.id})"><ion-icon name="trash-outline"></ion-icon></button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

async function handleAddBook(e) {
    e.preventDefault();
    const newBook = {
        isbn: document.getElementById('new-book-isbn').value,
        title: document.getElementById('new-book-title').value,
        author: document.getElementById('new-book-author').value,
        publisher: document.getElementById('new-book-publisher').value,
        totalCopies: parseInt(document.getElementById('new-book-copies').value)
    };

    try {
        const res = await fetch(`${API_BASE_URL}/books`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newBook)
        });

        if (res.ok) {
            showToast('Book added successfully');
            closeModal('add-book-modal');
            document.getElementById('add-book-form').reset();
            fetchBooks();
        } else {
            showToast('Failed to add book');
        }
    } catch (error) {
        console.error('Error adding book:', error);
    }
}

function filterBooks() {
    const query = document.getElementById('search-books').value.toLowerCase();
    const filtered = allBooks.filter(book =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.isbn.includes(query)
    );
    renderBooksTable(filtered);
}

async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    try {
        await fetch(`${API_BASE_URL}/books/${id}`, { method: 'DELETE' });
        showToast('Book deleted');
        fetchBooks();
    } catch (error) {
        console.error('Error deleting book:', error);
    }
}

// 3. Members
async function fetchMembers() {
    try {
        const res = await fetch(`${API_BASE_URL}/members`);
        const members = await res.json();
        const tbody = document.getElementById('members-table-body');
        tbody.innerHTML = '';
        members.forEach(member => {
            const row = `
                <tr>
                    <td>${member.id}</td>
                    <td>${member.name}</td>
                    <td>${member.email}</td>
                    <td>${member.phone || '-'}</td>
                    <td><span class="status-badge ${member.active ? 'status-active' : 'status-inactive'}">${member.active ? 'Active' : 'Inactive'}</span></td>
                    <td>
                        <button class="btn-icon delete" onclick="deleteMember(${member.id})"><ion-icon name="trash-outline"></ion-icon></button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } catch (error) {
        console.error('Error fetching members:', error);
    }
}

async function handleAddMember(e) {
    e.preventDefault();
    const newMember = {
        name: document.getElementById('new-member-name').value,
        email: document.getElementById('new-member-email').value,
        phone: document.getElementById('new-member-phone').value
    };

    try {
        const res = await fetch(`${API_BASE_URL}/members`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newMember)
        });

        if (res.ok) {
            showToast('Member registered successfully');
            closeModal('add-member-modal');
            document.getElementById('add-member-form').reset();
            fetchMembers();
        } else {
            showToast('Failed to register member (Email might exist)');
        }
    } catch (error) {
        console.error('Error adding member:', error);
    }
}

async function deleteMember(id) {
    if (!confirm('Deactivate member?')) return;
    try {
        await fetch(`${API_BASE_URL}/members/${id}`, { method: 'DELETE' });
        showToast('Member deactivated');
        fetchMembers();
    } catch (error) {
        console.error('Error deleting member:', error);
    }
}

// 4. Circulation
async function fetchActiveLoans() {
    try {
        const res = await fetch(`${API_BASE_URL}/transactions/active`);
        const loans = await res.json();
        const tbody = document.getElementById('active-loans-table');
        tbody.innerHTML = '';
        loans.forEach(loan => {
            const row = `
                <tr>
                    <td>${loan.id}</td>
                    <td>${loan.book.title} (ID: ${loan.book.id})</td>
                    <td>${loan.member.name} (ID: ${loan.member.id})</td>
                    <td>${loan.dueDate}</td>
                    <td>
                        <button class="btn-secondary" onclick="autoReturn(${loan.id})">Return</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } catch (error) {
        console.error('Error fetching loans:', error);
    }
}

async function handleBorrow(e) {
    e.preventDefault();
    const data = {
        memberId: parseInt(document.getElementById('borrow-member-id').value),
        bookId: parseInt(document.getElementById('borrow-book-id').value)
    };

    try {
        const res = await fetch(`${API_BASE_URL}/transactions/borrow`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await res.json();
        if (res.ok) {
            showToast('Book borrowed successfully');
            document.getElementById('borrow-form').reset();
            fetchActiveLoans();
        } else {
            showToast(`Error: ${result.message || 'Unknown error'}`); // Handle backend error messages if propagated
            // Note: In controller, we return badRequest().body(message), so result will be the message string or json depending on impl.
            // Adjusting controller slightly to ensure consistent JSON not done, assuming string:
            if (typeof result === 'string') showToast(`Error: ${result}`);
        }
    } catch (error) {
        // If response is text (e.getMessage()), .json() might fail if controller returns pure string
        // We might need to handle that, but for now assuming JSON or simple text
        console.error('Error borrowing:', error);
        showToast('Error processing borrow request');
    }
}

async function handleReturn(e) {
    e.preventDefault();
    const transactionId = document.getElementById('return-transaction-id').value;
    await processReturn(transactionId);
    document.getElementById('return-form').reset();
}

async function autoReturn(id) {
    if (confirm(`Process return for transaction #${id}?`)) {
        await processReturn(id);
    }
}

async function processReturn(id) {
    try {
        const res = await fetch(`${API_BASE_URL}/transactions/return/${id}`, {
            method: 'POST'
        });

        if (res.ok) {
            showToast('Book returned successfully');
            fetchActiveLoans();
        } else {
            showToast('Error returning book');
        }
    } catch (error) {
        console.error('Error returning:', error);
    }
}

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardStats();
});
