/* ============================================
   MAIN.JS - All the Interactive Stuff (API Version)
   ============================================ */

// ---------- RUN WHEN PAGE LOADS ----------
document.addEventListener('DOMContentLoaded', async function() {
    // Update cart count and navigation
    updateCartCount();
    updateNavigationForUser();
    
    // If we're on the homepage, load featured products
    const featuredContainer = document.getElementById('featured-products');
    if (featuredContainer) {
        await displayFeaturedProducts();
    }
});

// ---------- DISPLAY FUNCTIONS ----------

async function displayFeaturedProducts() {
    const container = document.getElementById('featured-products');
    const featuredProducts = await getFeaturedProducts();
    
    container.innerHTML = '';
    
    featuredProducts.forEach(product => {
        container.innerHTML += createProductCard(product);
    });
}

async function displayAllProducts() {
    const container = document.getElementById('all-products');
    await loadProducts();
    const allProducts = getProducts();
    
    container.innerHTML = '';
    
    allProducts.forEach(product => {
        container.innerHTML += createProductCard(product);
    });
    
    document.getElementById('product-count').textContent = allProducts.length;
}

function createProductCard(product) {
    return `
        <div class="product-card">
            <div class="product-image"></div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">$${parseFloat(product.price).toFixed(2)}</p>
                <p class="product-stock">Stock: ${product.stock_quantity || 0}</p>
                <button class="btn" onclick="handleAddToCart(${product.id})">Add to Cart</button>
            </div>
        </div>
    `;
}

// ---------- FILTER AND SORT FUNCTIONS ----------

async function filterProducts(category) {
    const container = document.getElementById('all-products');
    const filteredProducts = getProductsByCategory(category);
    
    container.innerHTML = '';
    
    filteredProducts.forEach(product => {
        container.innerHTML += createProductCard(product);
    });
    
    document.getElementById('product-count').textContent = filteredProducts.length;
}

async function sortProducts(sortBy) {
    const container = document.getElementById('all-products');
    
    const selectedCategory = document.querySelector('input[name="category"]:checked').value;
    let productsToSort = getProductsByCategory(selectedCategory);
    
    if (sortBy === 'name') {
        productsToSort.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'price-low') {
        productsToSort.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
        productsToSort.sort((a, b) => b.price - a.price);
    }
    
    container.innerHTML = '';
    productsToSort.forEach(product => {
        container.innerHTML += createProductCard(product);
    });
}

// ---------- CART FUNCTIONS ----------

function updateCartCount() {
    const countElements = document.querySelectorAll('#cart-count');
    const count = getCartCount();
    
    countElements.forEach(el => {
        el.textContent = count;
    });
}

function handleAddToCart(productId) {
    addToCart(productId);
    updateCartCount();
    showToast('Item added to cart!');
}

function displayCart() {
    const cart = getCart();
    const cartContainer = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');
    const cartSummary = document.getElementById('cart-summary');
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '';
        cartEmpty.style.display = 'block';
        cartSummary.style.display = 'none';
        return;
    }
    
    cartEmpty.style.display = 'none';
    cartSummary.style.display = 'block';
    
    cartContainer.innerHTML = '';
    
    cart.forEach(item => {
        const product = getProductById(item.productId);
        if (product) {
            cartContainer.innerHTML += `
                <div class="cart-item">
                    <div class="cart-item-image"></div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${product.name}</div>
                        <div class="cart-item-price">$${parseFloat(product.price).toFixed(2)} × ${item.quantity}</div>
                    </div>
                    <button class="cart-item-remove" onclick="handleRemoveFromCart(${product.id})">Remove</button>
                </div>
            `;
        }
    });
    
    const total = getCartTotal();
    document.getElementById('cart-subtotal').textContent = '$' + total.toFixed(2);
    document.getElementById('cart-total').textContent = '$' + total.toFixed(2);
}

function handleRemoveFromCart(productId) {
    removeFromCart(productId);
    updateCartCount();
    displayCart();
    showToast('Item removed from cart');
}

function clearCart() {
    clearCartData();
    updateCartCount();
    displayCart();
    showToast('Cart cleared');
}

function checkout() {
    alert('Thank you for your order! (This is a demo - no real purchase made)');
    clearCart();
}

// ---------- USER LOGIN/REGISTER ----------

async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const result = await checkUserLogin(email, password);
    
    if (result.success) {
        localStorage.setItem('silver_shop_current_user', JSON.stringify(result.user));
        showToast('Login successful!');
        
        setTimeout(() => {
            window.location.href = './index.html';
        }, 1000);
    } else {
        showToast(result.message, true);
    }
}

async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match!', true);
        return;
    }
    
    const result = await addUser(name, email, password);
    
    if (result.success) {
        showToast(result.message);
        
        setTimeout(() => {
            window.location.href = './login.html';
        }, 1000);
    } else {
        showToast(result.message, true);
    }
}

// ---------- PROFILE PAGE FUNCTIONS ----------

function updateNavigationForUser() {
    const currentUser = getCurrentUser();
    const navLoginBtn = document.getElementById('nav-login-btn');
    const navLogoutBtn = document.getElementById('nav-logout-btn');
    const navProfileLink = document.getElementById('nav-profile-link');
    const navUserName = document.getElementById('nav-user-name');
    
    if (currentUser) {
        if (navLoginBtn) navLoginBtn.style.display = 'none';
        if (navLogoutBtn) navLogoutBtn.style.display = 'inline-block';
        if (navProfileLink) {
            navProfileLink.style.display = 'inline-block';
            if (navUserName) navUserName.textContent = currentUser.name.split(' ')[0];
        }
    } else {
        if (navLoginBtn) navLoginBtn.style.display = 'inline-block';
        if (navLogoutBtn) navLogoutBtn.style.display = 'none';
        if (navProfileLink) navProfileLink.style.display = 'none';
    }
}

function checkLoginAndLoadProfile() {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        window.location.href = './login.html';
        return;
    }
    
    updateNavigationForUser();
    loadProfileData(currentUser);
}

function loadProfileData(user) {
    const avatarText = document.getElementById('profile-avatar-text');
    if (avatarText) avatarText.textContent = user.name.charAt(0).toUpperCase();
    
    const nameDisplay = document.getElementById('profile-name-display');
    if (nameDisplay) nameDisplay.textContent = user.name;
    
    const emailDisplay = document.getElementById('profile-email-display');
    if (emailDisplay) emailDisplay.textContent = user.email;
    
    document.getElementById('profile-name').value = user.name || '';
    document.getElementById('profile-email').value = user.email || '';
    document.getElementById('profile-phone').value = user.phone || '';
    document.getElementById('profile-birthday').value = user.birthday || '';
    
    if (user.address) {
        document.getElementById('address-street').value = user.address.street || '';
        document.getElementById('address-city').value = user.address.city || '';
        document.getElementById('address-state').value = user.address.state || '';
        document.getElementById('address-zip').value = user.address.zip || '';
        document.getElementById('address-country').value = user.address.country || '';
    }
    
    const memberSince = document.getElementById('member-since');
    if (memberSince) memberSince.textContent = user.registered_date || 'N/A';
}

async function handleProfileUpdate(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const profileData = {
        name: document.getElementById('profile-name').value,
        phone: document.getElementById('profile-phone').value,
        birthday: document.getElementById('profile-birthday').value
    };
    
    const result = await updateUserProfile(currentUser.id, profileData);
    
    if (result.success) {
        showToast('Profile updated successfully!');
        loadProfileData(result.user);
        updateNavigationForUser();
    } else {
        showToast(result.message, true);
    }
}

async function handleAddressUpdate(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const addressData = {
        street: document.getElementById('address-street').value,
        city: document.getElementById('address-city').value,
        state: document.getElementById('address-state').value,
        zip: document.getElementById('address-zip').value,
        country: document.getElementById('address-country').value
    };
    
    const result = await updateUserAddress(currentUser.id, addressData);
    
    if (result.success) {
        showToast('Address updated successfully!');
    } else {
        showToast(result.message, true);
    }
}

async function handlePasswordChange(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-new-password').value;
    
    if (newPassword !== confirmPassword) {
        showToast('New passwords do not match!', true);
        return;
    }
    
    const result = await updateUserPassword(currentUser.id, currentPassword, newPassword);
    
    if (result.success) {
        showToast(result.message);
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('confirm-new-password').value = '';
    } else {
        showToast(result.message, true);
    }
}

function handleLogout() {
    localStorage.removeItem('silver_shop_current_user');
    showToast('Logged out successfully!');
    setTimeout(() => {
        window.location.href = './index.html';
    }, 1000);
}

// ---------- ADMIN FUNCTIONS ----------

function checkIfAdminLoggedIn() {
    const isAdmin = localStorage.getItem('silver_shop_admin');
    
    if (isAdmin === 'true') {
        showAdminDashboard();
    }
}

function handleAdminLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;
    
    if (checkAdminLogin(username, password)) {
        localStorage.setItem('silver_shop_admin', 'true');
        showToast('Admin login successful!');
        showAdminDashboard();
    } else {
        showToast('Invalid admin credentials!', true);
    }
}

async function showAdminDashboard() {
    document.getElementById('admin-login-section').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    
    // Load stats
    const stats = await getAdminStats();
    if (stats) {
        document.getElementById('stat-products').textContent = stats.totalProducts;
        document.getElementById('stat-users').textContent = stats.totalUsers;
        document.getElementById('stat-orders').textContent = stats.totalOrders;
        document.getElementById('stat-revenue').textContent = '$' + parseFloat(stats.totalRevenue).toFixed(2);
        document.getElementById('stat-messages').textContent = stats.newMessages;
    }
    
    // Load all data
    await loadProductsTable();
    await loadUsersTable();
    await loadOrdersTable();
    await loadContactMessagesTable();
    await loadActivityLogTable();
}

async function loadProductsTable() {
    const tbody = document.getElementById('products-table-body');
    await loadProducts();
    const products = getProducts();
    
    tbody.innerHTML = '';
    
    products.forEach(product => {
        tbody.innerHTML += `
            <tr>
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>$${parseFloat(product.price).toFixed(2)}</td>
                <td>${product.stock_quantity}</td>
                <td>
                    <button class="btn-delete" onclick="handleDeleteProduct(${product.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

async function loadUsersTable() {
    const tbody = document.getElementById('users-table-body');
    const users = await getAllUsers();
    
    tbody.innerHTML = '';
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No registered users yet</td></tr>';
        return;
    }
    
    users.forEach(user => {
        tbody.innerHTML += `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.phone || 'N/A'}</td>
                <td>${user.registered_date}</td>
            </tr>
        `;
    });
}

async function loadOrdersTable() {
    const tbody = document.getElementById('orders-table-body');
    const orders = await getAllOrders();
    
    tbody.innerHTML = '';
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No orders yet</td></tr>';
        return;
    }
    
    orders.forEach(order => {
        const orderDate = new Date(order.order_date).toLocaleDateString();
        tbody.innerHTML += `
            <tr>
                <td>${order.id}</td>
                <td>${order.user_name}</td>
                <td>$${parseFloat(order.total_amount).toFixed(2)}</td>
                <td><span class="status-badge status-${order.status}">${order.status}</span></td>
                <td>${orderDate}</td>
            </tr>
        `;
    });
}

async function loadContactMessagesTable() {
    const tbody = document.getElementById('messages-table-body');
    const messages = await getContactMessages();
    
    tbody.innerHTML = '';
    
    if (messages.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No messages yet</td></tr>';
        return;
    }
    
    messages.forEach(message => {
        const messageDate = new Date(message.created_at).toLocaleDateString();
        tbody.innerHTML += `
            <tr>
                <td>${message.id}</td>
                <td>${message.name}</td>
                <td>${message.email}</td>
                <td>${message.subject}</td>
                <td>${messageDate}</td>
            </tr>
        `;
    });
}

async function loadActivityLogTable() {
    const tbody = document.getElementById('activity-table-body');
    const activities = await getActivityLog();
    
    tbody.innerHTML = '';
    
    if (activities.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No activity yet</td></tr>';
        return;
    }
    
    activities.forEach(activity => {
        const activityDate = new Date(activity.created_at).toLocaleString();
        tbody.innerHTML += `
            <tr>
                <td>${activity.user_name || 'System'}</td>
                <td>${activity.action}</td>
                <td>${activity.details || ''}</td>
                <td>${activityDate}</td>
            </tr>
        `;
    });
}

async function addProduct(event) {
    event.preventDefault();
    
    const name = document.getElementById('product-name').value;
    const category = document.getElementById('product-category').value;
    const price = document.getElementById('product-price').value;
    const weight = document.getElementById('product-weight').value;
    const description = document.getElementById('product-description').value;
    const stockQuantity = document.getElementById('product-stock').value;
    
    const result = await addNewProduct(name, category, price, weight, description, stockQuantity);
    
    if (result.success) {
        event.target.reset();
        await loadProductsTable();
        
        const stats = await getAdminStats();
        if (stats) {
            document.getElementById('stat-products').textContent = stats.totalProducts;
        }
        
        showToast('Product added successfully!');
    } else {
        showToast('Error adding product', true);
    }
}

async function handleDeleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        const success = await deleteProduct(productId);
        if (success) {
            await loadProductsTable();
            
            const stats = await getAdminStats();
            if (stats) {
                document.getElementById('stat-products').textContent = stats.totalProducts;
            }
            
            showToast('Product deleted');
        } else {
            showToast('Error deleting product', true);
        }
    }
}

function adminLogout() {
    localStorage.removeItem('silver_shop_admin');
    window.location.reload();
}

// ---------- CONTACT FORM ----------

async function handleContact(event) {
    event.preventDefault();
    
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value;
    
    const result = await submitContactMessage(name, email, subject, message);
    
    if (result.success) {
        showToast('Message sent successfully!');
        event.target.reset();
    } else {
        showToast('Error sending message', true);
    }
}

// ---------- TOAST NOTIFICATION ----------

function showToast(message, isError = false) {
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = 'toast' + (isError ? ' error' : '');
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}
