// Silver Road Data Layer - PHP / XAMPP Version
// All API calls go to PHP files in the /api/ folder
// No Node.js needed — runs directly inside XAMPP

const API = {
    users    : './api/users.php',
    products : './api/products.php',
    orders   : './api/orders.php',
    contact  : './api/contact.php',
    admin    : './api/admin.php'
};

// ══════════════════════════════════════════════════════════════════════════════
//  USER FUNCTIONS
// ══════════════════════════════════════════════════════════════════════════════

async function addUser(name, email, password) {
    try {
        const res  = await fetch(`${API.users}?action=register`, {
            method  : 'POST',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify({ name, email, password })
        });
        return await res.json();
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

async function checkUserLogin(email, password) {
    try {
        const res = await fetch(`${API.users}?action=login`, {
            method  : 'POST',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify({ email, password })
        });
        return await res.json();
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

async function updateUserProfile(userId, profileData) {
    try {
        const res = await fetch(`${API.users}?id=${userId}&action=update`, {
            method  : 'PUT',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify(profileData)
        });
        const data = await res.json();

        if (data.success) {
            const current = getCurrentUser();
            if (current && current.id == userId) {
                localStorage.setItem('silver_shop_current_user', JSON.stringify(data.user));
            }
        }
        return data;
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

async function updateUserAddress(userId, addressData) {
    try {
        const res = await fetch(`${API.users}?id=${userId}&action=address`, {
            method  : 'PUT',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify(addressData)
        });
        return await res.json();
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

async function updateUserPassword(userId, currentPassword, newPassword) {
    try {
        const res = await fetch(`${API.users}?id=${userId}&action=password`, {
            method  : 'PUT',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify({ currentPassword, newPassword })
        });
        return await res.json();
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

function getCurrentUser() {
    const user = localStorage.getItem('silver_shop_current_user');
    return user ? JSON.parse(user) : null;
}

// ══════════════════════════════════════════════════════════════════════════════
//  PRODUCT FUNCTIONS
// ══════════════════════════════════════════════════════════════════════════════

let productsCache = [];

async function loadProducts() {
    try {
        const res  = await fetch(API.products);
        const data = await res.json();
        if (data.success) productsCache = data.products;
        return productsCache;
    } catch (e) {
        console.error('Load products error:', e);
        return [];
    }
}

function getProducts() {
    return productsCache;
}

async function getFeaturedProducts() {
    try {
        const res  = await fetch(`${API.products}?featured=1`);
        const data = await res.json();
        return data.success ? data.products : [];
    } catch (e) {
        return productsCache.filter(p => p.featured);
    }
}

function getProductsByCategory(category) {
    if (category === 'all') return productsCache;
    return productsCache.filter(p => p.category === category);
}

function getProductById(id) {
    return productsCache.find(p => p.id == id);
}

async function addNewProduct(name, category, price, weight, description, stockQuantity) {
    try {
        const res  = await fetch(API.products, {
            method  : 'POST',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify({ name, category, price, weight, description, stockQuantity })
        });
        const data = await res.json();
        if (data.success) await loadProducts();
        return data;
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

async function deleteProduct(productId) {
    try {
        const res  = await fetch(`${API.products}?id=${productId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) await loadProducts();
        return data.success;
    } catch (e) {
        return false;
    }
}

// ══════════════════════════════════════════════════════════════════════════════
//  CART FUNCTIONS  (stays in localStorage — no DB needed)
// ══════════════════════════════════════════════════════════════════════════════

function getCart() {
    const cart = localStorage.getItem('silver_shop_cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('silver_shop_cart', JSON.stringify(cart));
}

function addToCart(productId) {
    const cart = getCart();
    const item = cart.find(i => i.productId == productId);
    if (item) {
        item.quantity += 1;
    } else {
        cart.push({ productId: productId, quantity: 1 });
    }
    saveCart(cart);
    return cart;
}

function removeFromCart(productId) {
    const cart = getCart().filter(i => i.productId != productId);
    saveCart(cart);
    return cart;
}

function clearCartData() {
    localStorage.removeItem('silver_shop_cart');
}

function getCartTotal() {
    return getCart().reduce((total, item) => {
        const product = getProductById(item.productId);
        return total + (product ? product.price * item.quantity : 0);
    }, 0);
}

function getCartCount() {
    return getCart().reduce((total, item) => total + item.quantity, 0);
}

// ══════════════════════════════════════════════════════════════════════════════
//  ORDER FUNCTIONS
// ══════════════════════════════════════════════════════════════════════════════

async function createOrder(userId, items, totalAmount, shippingAddressId) {
    try {
        const res = await fetch(API.orders, {
            method  : 'POST',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify({ userId, items, totalAmount, shippingAddressId })
        });
        return await res.json();
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

// ══════════════════════════════════════════════════════════════════════════════
//  CONTACT FUNCTIONS
// ══════════════════════════════════════════════════════════════════════════════

async function submitContactMessage(name, email, subject, message) {
    try {
        const res = await fetch(API.contact, {
            method  : 'POST',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify({ name, email, subject, message })
        });
        return await res.json();
    } catch (e) {
        return { success: false, message: 'Connection error' };
    }
}

// ══════════════════════════════════════════════════════════════════════════════
//  ADMIN FUNCTIONS
// ══════════════════════════════════════════════════════════════════════════════

const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

function checkAdminLogin(username, password) {
    return username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

async function getAllUsers() {
    try {
        const res  = await fetch(`${API.admin}?type=users`);
        const data = await res.json();
        return data.success ? data.users : [];
    } catch (e) { return []; }
}

async function getAllOrders() {
    try {
        const res  = await fetch(API.orders);
        const data = await res.json();
        return data.success ? data.orders : [];
    } catch (e) { return []; }
}

async function getAdminStats() {
    try {
        const res  = await fetch(`${API.admin}?type=stats`);
        const data = await res.json();
        return data.success ? data.stats : null;
    } catch (e) { return null; }
}

async function getContactMessages() {
    try {
        const res  = await fetch(`${API.admin}?type=contact`);
        const data = await res.json();
        return data.success ? data.messages : [];
    } catch (e) { return []; }
}

async function getActivityLog() {
    try {
        const res  = await fetch(`${API.admin}?type=activity`);
        const data = await res.json();
        return data.success ? data.activities : [];
    } catch (e) { return []; }
}

// Load products immediately when the script is included
loadProducts();
