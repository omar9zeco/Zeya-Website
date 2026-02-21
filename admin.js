// Authentication Check
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

// State
let currentEditId = null;
let allOrders = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Tab Switching
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section-content');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Update Nav
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            // Update Section
            const target = item.getAttribute('data-target');
            sections.forEach(s => s.classList.remove('active'));
            
            // Handle specific targets
            if (target === 'products') {
                document.getElementById('products-section').classList.add('active');
                loadProducts();
            } else if (target === 'collections') {
                document.getElementById('collections-section').classList.add('active');
                loadCollections();
            } else if (target === 'users') {
                document.getElementById('users-section').classList.add('active');
                loadUsers();
            } else if (target === 'orders') {
                document.getElementById('orders-section').classList.add('active');
                loadOrders();
            } else if (target === 'add-product') {
                document.getElementById('add-product-section').classList.add('active');
                resetForm(); // Reset when manually going to add product
            }
        });
    });

    // Initial Load
    loadProducts();
    loadCollections();
    loadUsers();
    setupFileUpload();

    // Logout Logic
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to terminate session?')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user'); // Clean up user data if any
                window.location.href = '/login.html';
            }
        });
    }
    // Orders Modal
    const orderModal = document.getElementById('order-modal');
    const closeOrderModal = document.querySelector('.close-modal');
    if (closeOrderModal) {
        closeOrderModal.addEventListener('click', () => {
            orderModal.style.display = 'none';
        });
    }
    window.onclick = (event) => {
        if (event.target == orderModal) {
            orderModal.style.display = 'none';
        }
    };
});

// File Upload Preview
function setupFileUpload() {
    // Main Image
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const previewContainer = document.getElementById('preview-container');
    const imagePreview = document.getElementById('image-preview');
    const removeFileBtn = document.getElementById('remove-file');

    if (dropZone && fileInput) {
        dropZone.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'var(--accent-gold)';
        });

        dropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            handleFile(e.dataTransfer.files[0]);
            
            // Sync with input
            const dt = new DataTransfer();
            dt.items.add(e.dataTransfer.files[0]);
            fileInput.files = dt.files;
        });

        function handleFile(file) {
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    imagePreview.src = e.target.result;
                    previewContainer.style.display = 'block';
                    document.querySelector('.upload-content').style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        }

        removeFileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.value = '';
            previewContainer.style.display = 'none';
            document.querySelector('.upload-content').style.display = 'flex';
        });
    }

    // Gallery Images
    const galleryDropZone = document.getElementById('gallery-drop-zone');
    const galleryInput = document.getElementById('gallery-input');
    const galleryPreviewContainer = document.getElementById('gallery-preview-container');
    const galleryUploadContent = document.getElementById('gallery-upload-content');

    if (galleryDropZone && galleryInput) {
        galleryDropZone.addEventListener('click', () => galleryInput.click());
        
        galleryInput.addEventListener('change', (e) => handleGalleryFiles(e.target.files));
        
        galleryDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            galleryDropZone.style.borderColor = 'var(--accent-gold)';
        });

        galleryDropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            galleryDropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        });

        galleryDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            galleryDropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            handleGalleryFiles(e.dataTransfer.files);
            
            // Sync with input
            const dt = new DataTransfer();
            for(let f of e.dataTransfer.files) dt.items.add(f);
            galleryInput.files = dt.files;
        });

        function handleGalleryFiles(files) {
            if (!files || files.length === 0) return;
            
            galleryPreviewContainer.innerHTML = '';
            
            Array.from(files).forEach(file => {
                if (file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const div = document.createElement('div');
                        div.style.cssText = 'width: 80px; height: 80px; position: relative; border-radius: 4px; overflow: hidden; border: 1px solid rgba(255,255,255,0.2);';
                        div.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
                        galleryPreviewContainer.appendChild(div);
                    };
                    reader.readAsDataURL(file);
                }
            });
            
            galleryPreviewContainer.style.display = 'flex';
            galleryUploadContent.style.display = 'none';
        }
    }
}

// Reset Product Form
function resetForm() {
    const form = document.getElementById('add-product-form');
    if (form) form.reset();
    
    currentEditId = null;
    document.querySelector('.panel-title').textContent = 'ADD NEW PRODUCT';
    document.querySelector('#add-product-form button[type="submit"]').textContent = 'INITIALIZE PRODUCT';
    
    // Reset image preview
    const previewContainer = document.getElementById('preview-container');
    const uploadContent = document.querySelector('.upload-content');
    if (previewContainer) previewContainer.style.display = 'none';
    if (uploadContent) uploadContent.style.display = 'flex';

    // Reset gallery preview
    const galleryPreviewContainer = document.getElementById('gallery-preview-container');
    const galleryUploadContent = document.getElementById('gallery-upload-content');
    if (galleryPreviewContainer) {
        galleryPreviewContainer.innerHTML = '';
        galleryPreviewContainer.style.display = 'none';
    }
    if (galleryUploadContent) galleryUploadContent.style.display = 'flex';
}

// Products Logic
async function loadProducts() {
    try {
        const res = await fetch('/api/products');
        const products = await res.json();
        
        // Update Stats
        document.getElementById('total-products-count').textContent = products.length;
        const totalValue = products.reduce((acc, p) => acc + (parseFloat(String(p.price).replace(/,/g, '')) || 0), 0);
        document.getElementById('total-value-count').textContent = '$' + totalValue.toLocaleString();

        const tbody = document.getElementById('products-table-body');
        if (tbody) {
            tbody.innerHTML = products.map(p => `
                <tr>
                    <td><span style="font-family: monospace; color: var(--text-muted);">#${p.id}</span></td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <div style="width: 40px; height: 40px; background: url('${p.image ? String(p.image).replace(/'/g, "\\'") : ''}') center/cover; border-radius: 4px;"></div>
                            <div style="font-weight: 600; color: #fff;">${p.name}</div>
                        </div>
                    </td>
                    <td>$${p.price}</td>
                    <td>
                        ${(p.count && p.count > 0) 
                            ? `<span class="status-badge active">IN STOCK (${p.count})</span>` 
                            : `<span class="status-badge inactive" style="background: rgba(255, 50, 50, 0.2); color: #ff5555; border: 1px solid rgba(255, 50, 50, 0.3);">OUT OF STOCK</span>`
                        }
                    </td>
                    <td>
                        <button class="action-icon" onclick="editProduct('${p.id}')">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="action-icon" onclick="deleteProduct('${p.id}')">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (err) {
        console.error('Error loading products:', err);
    }
}

// Edit Product
window.editProduct = async (id) => {
    try {
        const res = await fetch(`/api/products/${id}`);
        const product = await res.json();
        
        currentEditId = id;
        
        // Switch to Add Product tab
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
        
        const addTab = document.querySelector('[data-target="add-product"]');
        if (addTab) addTab.classList.add('active');
        document.getElementById('add-product-section').classList.add('active');
        
        // Fill Form
        const form = document.getElementById('add-product-form');
        form.name.value = product.name;
        form.price.value = product.price;
        form.collection.value = product.collection;
        form.description.value = product.description;
        form.color.value = product.color || '';
        form.count.value = product.count || '';
        form.total.value = product.total || '';
        
        // Update UI
        document.querySelector('.panel-title').textContent = 'EDIT PRODUCT';
        document.querySelector('#add-product-form button[type="submit"]').textContent = 'UPDATE PRODUCT';
        
        // Show existing image preview
        if (product.image) {
            const previewContainer = document.getElementById('preview-container');
            const imagePreview = document.getElementById('image-preview');
            imagePreview.src = product.image;
            previewContainer.style.display = 'block';
            document.querySelector('.upload-content').style.display = 'none';
        }

        // Show existing gallery
        const galleryPreviewContainer = document.getElementById('gallery-preview-container');
        const galleryUploadContent = document.getElementById('gallery-upload-content');
        
        if (galleryPreviewContainer && galleryUploadContent) {
            galleryPreviewContainer.innerHTML = '';
            
            if (product.gallery && product.gallery.length > 0) {
                product.gallery.forEach(img => {
                    const div = document.createElement('div');
                    div.style.cssText = 'width: 80px; height: 80px; position: relative; border-radius: 4px; overflow: hidden; border: 1px solid rgba(255,255,255,0.2);';
                    div.innerHTML = `<img src="${img}" style="width: 100%; height: 100%; object-fit: cover;">`;
                    galleryPreviewContainer.appendChild(div);
                });
                
                galleryPreviewContainer.style.display = 'flex';
                galleryUploadContent.style.display = 'none';
            } else {
                galleryPreviewContainer.style.display = 'none';
                galleryUploadContent.style.display = 'flex';
            }
        }
        
    } catch (err) {
        console.error(err);
        showToast('Error loading product details', 'error');
    }
};

// Add/Edit Product Form Handler
const addProductForm = document.getElementById('add-product-form');
if (addProductForm) {
    addProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(addProductForm);
        const url = currentEditId ? `/api/products/${currentEditId}` : '/api/products';
        const method = currentEditId ? 'PUT' : 'POST';
        
        try {
            const res = await fetch(url, {
                method: method,
                headers: {
                    'x-auth-token': token
                },
                body: formData
            });

            if (res.ok) {
                const wasEdit = !!currentEditId;
                showToast(wasEdit ? 'PRODUCT UPDATED SUCCESSFULLY' : 'PRODUCT INITIALIZED SUCCESSFULLY', 'success');
                
                resetForm();
                loadProducts();
                
                if (wasEdit) {
                    // Switch back to Inventory
                    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                    document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
                    
                    const inventoryTab = document.querySelector('[data-target="products"]');
                    if (inventoryTab) inventoryTab.classList.add('active');
                    document.getElementById('products-section').classList.add('active');
                }
            } else {
                const err = await res.json();
                showToast(err.msg || 'Error saving product', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('System Error', 'error');
        }
    });
}

// Delete Product
window.deleteProduct = async (id) => {
    if (!await showConfirm('WARNING: Are you sure you want to delete this artifact? This action cannot be undone.')) return;
    
    try {
        const res = await fetch(`/api/products/${id}`, {
            method: 'DELETE',
            headers: {
                'x-auth-token': token
            }
        });

        if (res.ok) {
            loadProducts();
            showToast('Product deleted successfully', 'success');
        } else {
            showToast('Error deleting product', 'error');
        }
    } catch (err) {
        console.error(err);
        showToast('System Error', 'error');
    }
};

// Users Logic
async function loadUsers() {
    try {
        const res = await fetch('/api/auth/users', {
            headers: {
                'x-auth-token': token
            }
        });
        
        if (!res.ok) throw new Error('Failed to fetch users');
        
        const users = await res.json();
        
        // Update Stats
        document.getElementById('total-users-count').textContent = users.length;
        
        const tbody = document.getElementById('users-table-body');
        
        tbody.innerHTML = users.map(u => {
            const isAdmin = u.role === 'admin';
            const badgeClass = isAdmin ? 'status-badge admin' : 'status-badge user';
            const roleLabel = isAdmin ? 'COMMANDER' : 'MEMBER';
            
            return `
            <tr>
                <td><span style="font-family: monospace; color: var(--text-muted);">#${u.id.substring(0, 8)}...</span></td>
                <td>
                    <div style="font-weight: 600; color: #fff;">${u.name}</div>
                </td>
                <td>${u.email}</td>
                <td><span class="${badgeClass}">${roleLabel}</span></td>
                <td style="color: var(--text-muted); font-size: 0.8rem;">${new Date(u.createdAt).toLocaleDateString()}</td>
            </tr>
        `}).join('');
        
    } catch (err) {
        console.error('Error loading users:', err);
    }
}

// Collections Logic
async function loadCollections() {
    try {
        const res = await fetch('/api/collections');
        const collections = await res.json();
        
        // 1. Populate Table
        const tbody = document.getElementById('collections-table-body');
        if (tbody) {
            // Count items per collection (requires products)
            const prodRes = await fetch('/api/products');
            const products = await prodRes.json();
            
            tbody.innerHTML = collections.map(c => {
                const count = products.filter(p => p.collection === c.name).length;
                
                return `
                <tr>
                    <td>
                        <div style="width: 50px; height: 50px; background: url('${c.image || ''}') center/cover no-repeat; border-radius: 4px; border: 1px solid rgba(255,255,255,0.2);"></div>
                    </td>
                    <td>
                        <div style="font-weight: 600; color: #fff;">${c.name}</div>
                    </td>
                    <td>${count} ITEMS</td>
                    <td style="color: var(--text-muted); font-size: 0.8rem;">${new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>
                        <button class="action-icon" onclick="openEditCollection('${c.id}', '${c.name}', '${c.image ? c.image.replace(/'/g, "\\'") : ''}')" title="Edit Collection">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="action-icon" onclick="deleteCollection('${c.id}')" title="Delete Collection">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2v2"></path>
                            </svg>
                        </button>
                    </td>
                </tr>
                `;
            }).join('');
        }

        // 2. Populate Dropdown in Product Form
        const select = document.getElementById('collection-select');
        if (select) {
            const currentVal = select.value;
            select.innerHTML = '<option value="">Select Collection...</option>' + 
                collections.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
            if (currentVal) select.value = currentVal;
        }

    } catch (err) {
        console.error('Error loading collections:', err);
        showToast('Error loading collections', 'error');
    }
}

// Orders Logic
let currentOrderFilter = 'all';

async function loadOrders() {
    try {
        const res = await fetch('/api/orders', {
            headers: {
                'x-auth-token': token
            }
        });
        
        if (!res.ok) throw new Error('Failed to fetch orders');
        
        allOrders = await res.json();
        renderOrders();

        // Setup Tab Listeners
        const tabs = document.querySelectorAll('.order-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentOrderFilter = tab.getAttribute('data-filter');
                renderOrders();
            });
        });

    } catch (err) {
        console.error('Error loading orders:', err);
        showToast('Error loading orders', 'error');
    }
}

function renderOrders() {
    const tbody = document.getElementById('orders-table-body');
    if (!tbody) return;

    let filteredOrders = allOrders;
    if (currentOrderFilter !== 'all') {
        if (currentOrderFilter === 'shipped') {
            filteredOrders = allOrders.filter(o => o.status === 'shipped' || o.status === 'completed');
        } else if (currentOrderFilter === 'pending') {
            filteredOrders = allOrders.filter(o => o.status === 'pending' || o.status === 'paid' || o.status === 'success');
        } else {
            filteredOrders = allOrders.filter(o => o.status === currentOrderFilter);
        }
    }

    if (filteredOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">NO ORDERS FOUND</td></tr>';
        return;
    }

    tbody.innerHTML = filteredOrders.map(order => {
        let statusClass = 'pending';
        if (order.status === 'success' || order.status === 'paid' || order.status === 'shipped' || order.status === 'completed') statusClass = 'success';
        if (order.status === 'failed' || order.status === 'cancelled') statusClass = 'failed';
        
        const itemCount = order.items ? order.items.reduce((acc, item) => acc + (item.quantity || 1), 0) : 0;

        return `
        <tr>
            <td><span style="font-family: monospace; color: var(--text-muted);">#${order.id}</span></td>
            <td>
                <div style="font-weight: 600; color: #fff;">${order.customer?.fullName || 'Guest'}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${order.customer?.email || ''}</div>
            </td>
            <td>${itemCount}</td>
            <td>EGP ${order.totalAmount}</td>
            <td><span class="status-badge ${statusClass}">${order.status}</span></td>
            <td style="color: var(--text-muted); font-size: 0.8rem;">${new Date(order.createdAt).toLocaleDateString()} ${new Date(order.createdAt).toLocaleTimeString()}</td>
            <td>
                <button class="btn-gold" style="padding: 0.3rem 0.8rem; font-size: 0.7rem;" onclick="viewOrder('${order.id}')">VIEW</button>
            </td>
        </tr>
        `;
    }).join('');
}

window.loadOrders = loadOrders;

window.viewOrder = (orderId) => {
    const order = allOrders.find(o => String(o.id) === String(orderId));
    if (!order) return;
    
    const modal = document.getElementById('order-modal');
    const content = document.getElementById('order-details-content');
    
    let statusClass = 'pending';
    if (order.status === 'success' || order.status === 'paid' || order.status === 'shipped' || order.status === 'completed') statusClass = 'success';
    if (order.status === 'failed' || order.status === 'cancelled') statusClass = 'failed';

    const itemsHtml = order.items.map(item => `
        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
            <div style="display: flex; gap: 1rem;">
                <div style="width: 40px; height: 40px; background: url('${item.image ? item.image.replace(/'/g, "\\'") : ''}') center/cover; border-radius: 4px;"></div>
                <div>
                    <div style="color: #fff; font-size: 0.9rem;">${item.name}</div>
                    <div style="color: var(--text-muted); font-size: 0.8rem;">Qty: ${item.quantity || 1}</div>
                </div>
            </div>
            <div style="color: var(--accent-gold); font-family: monospace;">$${item.price}</div>
        </div>
    `).join('');

    // Actions Buttons based on Status
    let actionsHtml = '';
    if (order.status !== 'shipped' && order.status !== 'completed' && order.status !== 'cancelled' && order.status !== 'failed') {
        actionsHtml += `<button class="btn-gold" onclick="updateOrderStatus('${order.id}', 'shipped')" style="margin-right: 1rem;">MARK AS SHIPPED</button>`;
    }
    if (order.status !== 'cancelled' && order.status !== 'failed' && order.status !== 'shipped' && order.status !== 'completed') {
        actionsHtml += `<button class="btn-gold" onclick="updateOrderStatus('${order.id}', 'cancelled')" style="background: rgba(244, 67, 54, 0.2); border-color: #f44336; color: #f44336;">CANCEL ORDER</button>`;
    }

    content.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
            <div>
                <h4 style="color: var(--accent-gold); margin-bottom: 0.5rem; font-size: 0.8rem;">CUSTOMER INFO</h4>
                <div style="color: #fff; margin-bottom: 0.2rem;">${order.customer?.fullName || 'N/A'}</div>
                <div style="color: var(--text-muted); font-size: 0.9rem;">${order.customer?.email || 'N/A'}</div>
                <div style="color: var(--text-muted); font-size: 0.9rem;">${order.customer?.phone || 'N/A'}</div>
            </div>
            <div style="text-align: right;">
                <h4 style="color: var(--accent-gold); margin-bottom: 0.5rem; font-size: 0.8rem;">ORDER INFO</h4>
                <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.2rem;">ID: #${order.id}</div>
                <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">${new Date(order.createdAt).toLocaleString()}</div>
                <span class="status-badge ${statusClass}">${order.status}</span>
            </div>
        </div>
        
        <div style="margin-bottom: 2rem;">
            <h4 style="color: var(--accent-gold); margin-bottom: 1rem; font-size: 0.8rem;">SHIPPING ADDRESS</h4>
            <div style="background: rgba(255,255,255,0.03); padding: 1rem; border-radius: 8px; color: var(--text-muted); font-size: 0.9rem;">
                ${order.customer?.address || ''}<br>
                ${order.customer?.city || ''}, ${order.customer?.zipCode || ''}
            </div>
        </div>

        <div>
            <h4 style="color: var(--accent-gold); margin-bottom: 1rem; font-size: 0.8rem;">ORDER ITEMS</h4>
            <div style="margin-bottom: 1rem;">
                ${itemsHtml}
            </div>
            <div style="display: flex; justify-content: space-between; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1); font-size: 1.1rem; font-weight: 600;">
                <span>TOTAL</span>
                <span style="color: var(--accent-gold);">EGP ${order.totalAmount}</span>
            </div>
        </div>

        <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1); text-align: right;">
            ${actionsHtml}
        </div>
    `;
    
    modal.style.display = 'flex';
};

window.updateOrderStatus = async (orderId, status) => {
    if (!confirm(`Are you sure you want to mark this order as ${status}?`)) return;

    try {
        const res = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ status })
        });

        if (res.ok) {
            showToast(`Order marked as ${status}`, 'success');
            document.getElementById('order-modal').style.display = 'none';
            loadOrders(); // Reload to update list
        } else {
            const err = await res.json();
            showToast(err.message || 'Failed to update status', 'error');
        }
    } catch (err) {
        console.error(err);
        showToast('System Error', 'error');
    }
};

window.exportOrdersToWord = async () => {
    try {
        showToast('Generating report...', 'info');
        const res = await fetch('/api/orders/export/word', {
            headers: {
                'x-auth-token': token
            }
        });

        if (res.ok) {
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `orders-report-${new Date().toISOString().split('T')[0]}.docx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showToast('Report downloaded', 'success');
        } else {
            const err = await res.json();
            showToast(err.message || 'Failed to generate report', 'error');
        }
    } catch (err) {
        console.error('Error exporting orders:', err);
        showToast('System Error', 'error');
    }
};

const addCollectionForm = document.getElementById('add-collection-form');
if (addCollectionForm) {
    addCollectionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(addCollectionForm);
        // formData now contains 'name' and 'image' file

        try {
            const res = await fetch('/api/collections', {
                method: 'POST',
                headers: {
                    // Content-Type is automatically set with boundary for multipart/form-data
                    'x-auth-token': token
                },
                body: formData
            });

            if (res.ok) {
                showToast('COLLECTION CREATED', 'success');
                addCollectionForm.reset();
                loadCollections();
            } else {
                const err = await res.json();
                showToast(err.msg || 'Error creating collection', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('System Error', 'error');
        }
    });
}

window.deleteCollection = async (id) => {
    if (!await showConfirm('WARNING: Deleting a collection will NOT delete its products, but they will be unassigned. Continue?')) return;
    
    try {
        const res = await fetch(`/api/collections/${id}`, {
            method: 'DELETE',
            headers: {
                'x-auth-token': token
            }
        });

        if (res.ok) {
            loadCollections();
            showToast('Collection deleted successfully', 'success');
        } else {
            showToast('Error deleting collection', 'error');
        }
    } catch (err) {
        console.error(err);
        showToast('System Error', 'error');
    }
};

// Edit Collection Logic
window.openEditCollection = (id, name, image) => {
    document.getElementById('edit-collection-modal').style.display = 'flex';
    document.getElementById('edit-collection-id').value = id;
    document.getElementById('edit-collection-name').value = name;
    
    const imgPreview = document.getElementById('current-collection-image');
    if (image) {
        imgPreview.style.backgroundImage = `url('${image}')`;
        imgPreview.style.display = 'block';
    } else {
        imgPreview.style.display = 'none';
    }
};

window.closeEditCollectionModal = () => {
    document.getElementById('edit-collection-modal').style.display = 'none';
    document.getElementById('edit-collection-form').reset();
};

const editCollectionForm = document.getElementById('edit-collection-form');
if (editCollectionForm) {
    editCollectionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-collection-id').value;
        const formData = new FormData(editCollectionForm);

        try {
            const res = await fetch(`/api/collections/${id}`, {
                method: 'PUT',
                headers: {
                    'x-auth-token': token
                },
                body: formData
            });

            if (res.ok) {
                showToast('COLLECTION UPDATED', 'success');
                closeEditCollectionModal();
                loadCollections();
            } else {
                const err = await res.json();
                showToast(err.msg || 'Error updating collection', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('System Error', 'error');
        }
    });
}
