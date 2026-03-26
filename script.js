// 图书管理系统

// 从本地存储加载图书数据
function loadBooks() {
    const books = localStorage.getItem('books');
    return books ? JSON.parse(books) : [];
}

// 保存图书数据到本地存储
function saveBooks(books) {
    localStorage.setItem('books', JSON.stringify(books));
}

// 从本地存储加载用户数据
function loadUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

// 保存用户数据到本地存储
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// 从本地存储加载当前登录用户
function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// 保存当前登录用户
function saveCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

// 清除当前登录用户
function clearCurrentUser() {
    localStorage.removeItem('currentUser');
}

// 显示登录表单
function showLoginForm() {
    document.getElementById('register-container').style.display = 'none';
    document.getElementById('auth-container').style.display = 'block';
}

// 显示注册表单
function showRegisterForm() {
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('register-container').style.display = 'block';
}

// 用户注册
function registerUser(e) {
    e.preventDefault();
    
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;
    
    const users = loadUsers();
    
    // 检查用户名是否已存在
    if (users.some(user => user.username === username)) {
        alert('用户名已存在');
        return;
    }
    
    // 添加新用户
    users.push({ username, password, role });
    saveUsers(users);
    
    alert('注册成功，请登录');
    showLoginForm();
    document.getElementById('register-form').reset();
}

// 用户登录
function loginUser(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const users = loadUsers();
    const user = users.find(user => user.username === username && user.password === password);
    
    if (!user) {
        alert('用户名或密码错误');
        return;
    }
    
    // 保存当前登录用户
    saveCurrentUser(user);
    
    // 显示主内容
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('register-container').style.display = 'none';
    document.getElementById('main-content').style.display = 'block';
    
    // 显示用户信息
    const userInfo = document.getElementById('user-info');
    userInfo.innerHTML = `
        <div>
            <strong>当前用户:</strong> ${user.username} (${user.role === 'admin' ? '管理员' : '普通用户'})
        </div>
        <button class="logout-btn" onclick="logoutUser()">登出</button>
    `;
    
    // 渲染图书列表
    renderBooks();
}

// 用户登出
function logoutUser() {
    clearCurrentUser();
    document.getElementById('main-content').style.display = 'none';
    document.getElementById('auth-container').style.display = 'block';
}

// 渲染图书列表
function renderBooks() {
    const booksList = document.getElementById('books-list');
    const books = loadBooks();
    const currentUser = getCurrentUser();
    
    booksList.innerHTML = '';
    
    if (books.length === 0) {
        booksList.innerHTML = '<p>暂无图书</p>';
        return;
    }
    
    books.forEach((book, index) => {
        const bookItem = document.createElement('div');
        bookItem.className = 'book-item';
        
        // 只有管理员可以删除图书
        const deleteButton = currentUser && currentUser.role === 'admin' 
            ? `<button class="delete-btn" onclick="deleteBook(${index})">删除</button>` 
            : '';
        
        bookItem.innerHTML = `
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">作者: ${book.author}</div>
                <div class="book-year">出版年份: ${book.year}</div>
            </div>
            ${deleteButton}
        `;
        booksList.appendChild(bookItem);
    });
}

// 添加图书
function addBook(e) {
    e.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('请先登录');
        return;
    }
    
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const year = document.getElementById('year').value;
    
    const books = loadBooks();
    books.push({ title, author, year });
    saveBooks(books);
    
    // 清空表单
    document.getElementById('book-form').reset();
    
    // 重新渲染图书列表
    renderBooks();
}

// 删除图书
function deleteBook(index) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        alert('只有管理员可以删除图书');
        return;
    }
    
    const books = loadBooks();
    books.splice(index, 1);
    saveBooks(books);
    renderBooks();
}

// 初始化
function init() {
    // 绑定表单提交事件
    document.getElementById('book-form').addEventListener('submit', addBook);
    document.getElementById('login-form').addEventListener('submit', loginUser);
    document.getElementById('register-form').addEventListener('submit', registerUser);
    
    // 检查是否已登录
    const currentUser = getCurrentUser();
    if (currentUser) {
        document.getElementById('auth-container').style.display = 'none';
        document.getElementById('register-container').style.display = 'none';
        document.getElementById('main-content').style.display = 'block';
        
        // 显示用户信息
        const userInfo = document.getElementById('user-info');
        userInfo.innerHTML = `
            <div>
                <strong>当前用户:</strong> ${currentUser.username} (${currentUser.role === 'admin' ? '管理员' : '普通用户'})
            </div>
            <button class="logout-btn" onclick="logoutUser()">登出</button>
        `;
        
        // 渲染图书列表
        renderBooks();
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', init);