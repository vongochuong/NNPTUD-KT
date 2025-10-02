// Global variables
let currentEditingRoleId = null;
let currentEditingUserId = null;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    loadRoles();
    loadUsers();
    loadRoleOptions();
    
    // Setup form event listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Role form
    document.getElementById('roleForm').addEventListener('submit', handleRoleSubmit);
    document.getElementById('editRoleForm').addEventListener('submit', handleEditRoleSubmit);
    
    // User form
    document.getElementById('userForm').addEventListener('submit', handleUserSubmit);
    document.getElementById('editUserForm').addEventListener('submit', handleEditUserSubmit);
    
    // Activate form
    document.getElementById('activateForm').addEventListener('submit', handleActivateSubmit);
    
    // Search
    document.getElementById('searchUsers').addEventListener('input', debounce(searchUsers, 300));
}

// Tab switching
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Reload data when switching tabs
    if (tabName === 'roles') {
        loadRoles();
    } else if (tabName === 'users') {
        loadUsers();
        loadRoleOptions();
    }
}

// Toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// API calls
async function apiCall(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Có lỗi xảy ra');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        showToast(error.message, 'error');
        throw error;
    }
}

// ROLE FUNCTIONS
async function loadRoles() {
    try {
        const result = await apiCall('/api/roles');
        displayRoles(result.data);
    } catch (error) {
        document.getElementById('rolesList').innerHTML = '<p class="error">Không thể tải danh sách role</p>';
    }
}

function displayRoles(roles) {
    const container = document.getElementById('rolesList');
    
    if (roles.length === 0) {
        container.innerHTML = '<p>Chưa có role nào</p>';
        return;
    }
    
    const table = `
        <table class="table">
            <thead>
                <tr>
                    <th>Tên Role</th>
                    <th>Mô tả</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${roles.map(role => `
                    <tr>
                        <td><strong>${role.name}</strong></td>
                        <td>${role.description || 'Không có mô tả'}</td>
                        <td>${new Date(role.createdAt).toLocaleDateString('vi-VN')}</td>
                        <td>
                            <div class="action-buttons">
                                <button onclick="editRole('${role._id}')" class="btn btn-warning btn-sm">
                                    <i class="fas fa-edit"></i> Sửa
                                </button>
                                <button onclick="deleteRole('${role._id}')" class="btn btn-danger btn-sm">
                                    <i class="fas fa-trash"></i> Xóa
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = table;
}

async function handleRoleSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('roleName').value,
        description: document.getElementById('roleDescription').value
    };
    
    try {
        await apiCall('/api/roles', {
            method: 'POST',
            body: JSON.stringify(formData)
        });
        
        showToast('Tạo role thành công!', 'success');
        document.getElementById('roleForm').reset();
        loadRoles();
        loadRoleOptions(); // Reload role options for user form
    } catch (error) {
        // Error already handled in apiCall
    }
}

async function editRole(roleId) {
    try {
        const result = await apiCall(`/api/roles/${roleId}`);
        const role = result.data;
        
        document.getElementById('editRoleId').value = role._id;
        document.getElementById('editRoleName').value = role.name;
        document.getElementById('editRoleDescription').value = role.description;
        
        document.getElementById('editRoleModal').style.display = 'block';
    } catch (error) {
        // Error already handled in apiCall
    }
}

async function handleEditRoleSubmit(e) {
    e.preventDefault();
    
    const roleId = document.getElementById('editRoleId').value;
    const formData = {
        name: document.getElementById('editRoleName').value,
        description: document.getElementById('editRoleDescription').value
    };
    
    try {
        await apiCall(`/api/roles/${roleId}`, {
            method: 'PUT',
            body: JSON.stringify(formData)
        });
        
        showToast('Cập nhật role thành công!', 'success');
        closeModal('editRoleModal');
        loadRoles();
        loadRoleOptions();
    } catch (error) {
        // Error already handled in apiCall
    }
}

async function deleteRole(roleId) {
    if (!confirm('Bạn có chắc chắn muốn xóa role này?')) {
        return;
    }
    
    try {
        await apiCall(`/api/roles/${roleId}`, {
            method: 'DELETE'
        });
        
        showToast('Xóa role thành công!', 'success');
        loadRoles();
        loadRoleOptions();
    } catch (error) {
        // Error already handled in apiCall
    }
}

// USER FUNCTIONS
async function loadUsers(searchTerm = '') {
    try {
        const url = searchTerm ? `/api/users?search=${encodeURIComponent(searchTerm)}` : '/api/users';
        const result = await apiCall(url);
        displayUsers(result.data);
    } catch (error) {
        document.getElementById('usersList').innerHTML = '<p class="error">Không thể tải danh sách user</p>';
    }
}

function displayUsers(users) {
    const container = document.getElementById('usersList');
    
    if (users.length === 0) {
        container.innerHTML = '<p>Chưa có user nào</p>';
        return;
    }
    
    const table = `
        <table class="table">
            <thead>
                <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Họ tên</th>
                    <th>Role</th>
                    <th>Trạng thái</th>
                    <th>Login Count</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td><strong>${user.username}</strong></td>
                        <td>${user.email}</td>
                        <td>${user.fullName || 'Chưa có'}</td>
                        <td>${user.role?.name || 'Chưa có role'}</td>
                        <td>
                            <span class="status-badge ${user.status ? 'status-active' : 'status-inactive'}">
                                ${user.status ? 'Hoạt động' : 'Chưa kích hoạt'}
                            </span>
                        </td>
                        <td>${user.loginCount}</td>
                        <td>${new Date(user.createdAt).toLocaleDateString('vi-VN')}</td>
                        <td>
                            <div class="action-buttons">
                                <button onclick="editUser('${user._id}')" class="btn btn-warning btn-sm">
                                    <i class="fas fa-edit"></i> Sửa
                                </button>
                                <button onclick="deleteUser('${user._id}')" class="btn btn-danger btn-sm">
                                    <i class="fas fa-trash"></i> Xóa
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = table;
}

async function loadRoleOptions() {
    try {
        const result = await apiCall('/api/roles');
        const roles = result.data;
        
        const selects = ['userRole', 'editUserRole'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            select.innerHTML = '<option value="">Chọn Role</option>';
            
            roles.forEach(role => {
                const option = document.createElement('option');
                option.value = role._id;
                option.textContent = role.name;
                select.appendChild(option);
            });
        });
    } catch (error) {
        console.error('Error loading roles:', error);
    }
}

async function handleUserSubmit(e) {
    e.preventDefault();
    
    const formData = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value,
        email: document.getElementById('email').value,
        fullName: document.getElementById('fullName').value,
        avatarUrl: document.getElementById('avatarUrl').value,
        role: document.getElementById('userRole').value
    };
    
    try {
        await apiCall('/api/users', {
            method: 'POST',
            body: JSON.stringify(formData)
        });
        
        showToast('Tạo user thành công!', 'success');
        document.getElementById('userForm').reset();
        loadUsers();
    } catch (error) {
        // Error already handled in apiCall
    }
}

async function editUser(userId) {
    try {
        const result = await apiCall(`/api/users/${userId}`);
        const user = result.data;
        
        document.getElementById('editUserId').value = user._id;
        document.getElementById('editUserUsername').value = user.username;
        document.getElementById('editUserEmail').value = user.email;
        document.getElementById('editUserFullName').value = user.fullName;
        document.getElementById('editUserAvatarUrl').value = user.avatarUrl;
        document.getElementById('editUserRole').value = user.role._id;
        document.getElementById('editUserStatus').value = user.status.toString();
        
        document.getElementById('editUserModal').style.display = 'block';
    } catch (error) {
        // Error already handled in apiCall
    }
}

async function handleEditUserSubmit(e) {
    e.preventDefault();
    
    const userId = document.getElementById('editUserId').value;
    const formData = {
        username: document.getElementById('editUserUsername').value,
        email: document.getElementById('editUserEmail').value,
        fullName: document.getElementById('editUserFullName').value,
        avatarUrl: document.getElementById('editUserAvatarUrl').value,
        role: document.getElementById('editUserRole').value,
        status: document.getElementById('editUserStatus').value === 'true'
    };
    
    try {
        await apiCall(`/api/users/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(formData)
        });
        
        showToast('Cập nhật user thành công!', 'success');
        closeModal('editUserModal');
        loadUsers();
    } catch (error) {
        // Error already handled in apiCall
    }
}

async function deleteUser(userId) {
    if (!confirm('Bạn có chắc chắn muốn xóa user này?')) {
        return;
    }
    
    try {
        await apiCall(`/api/users/${userId}`, {
            method: 'DELETE'
        });
        
        showToast('Xóa user thành công!', 'success');
        loadUsers();
    } catch (error) {
        // Error already handled in apiCall
    }
}

// SEARCH FUNCTION
function searchUsers() {
    const searchTerm = document.getElementById('searchUsers').value;
    loadUsers(searchTerm);
}

// ACTIVATION FUNCTIONS
async function verifyUser() {
    const email = document.getElementById('activateEmail').value;
    const username = document.getElementById('activateUsername').value;
    
    if (!email || !username) {
        showToast('Vui lòng nhập đầy đủ email và username', 'error');
        return;
    }
    
    try {
        const result = await apiCall('/api/auth/verify', {
            method: 'POST',
            body: JSON.stringify({ email, username })
        });
        
        const resultBox = document.getElementById('verifyResult');
        
        if (result.exists) {
            resultBox.className = 'result-box success';
            resultBox.innerHTML = `
                <h4><i class="fas fa-check-circle"></i> Thông tin hợp lệ</h4>
                <p><strong>Username:</strong> ${result.user.username}</p>
                <p><strong>Email:</strong> ${result.user.email}</p>
                <p><strong>Họ tên:</strong> ${result.user.fullName || 'Chưa có'}</p>
                <p><strong>Trạng thái:</strong> ${result.user.status ? 'Đã kích hoạt' : 'Chưa kích hoạt'}</p>
            `;
        } else {
            resultBox.className = 'result-box error';
            resultBox.innerHTML = `
                <h4><i class="fas fa-times-circle"></i> Thông tin không hợp lệ</h4>
                <p>${result.message}</p>
            `;
        }
    } catch (error) {
        const resultBox = document.getElementById('verifyResult');
        resultBox.className = 'result-box error';
        resultBox.innerHTML = `
            <h4><i class="fas fa-times-circle"></i> Lỗi</h4>
            <p>${error.message}</p>
        `;
    }
}

async function handleActivateSubmit(e) {
    e.preventDefault();
    
    const email = document.getElementById('activateEmail').value;
    const username = document.getElementById('activateUsername').value;
    
    try {
        const result = await apiCall('/api/auth/activate', {
            method: 'POST',
            body: JSON.stringify({ email, username })
        });
        
        showToast(result.message, 'success');
        document.getElementById('activateForm').reset();
        document.getElementById('verifyResult').style.display = 'none';
        
        // Reload users if we're on users tab
        if (document.getElementById('users').classList.contains('active')) {
            loadUsers();
        }
    } catch (error) {
        // Error already handled in apiCall
    }
}

// MODAL FUNCTIONS
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// UTILITY FUNCTIONS
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}