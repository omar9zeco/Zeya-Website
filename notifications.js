// Toast & Modal Notification System

// Auto-inject HTML structure if missing
document.addEventListener('DOMContentLoaded', () => {
    // 1. Toast Container
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    // 2. Confirm Modal Template (REMOVED as requested)
    if (document.getElementById('confirm-modal')) {
        document.getElementById('confirm-modal').remove();
    }
});

// Show Toast Notification
window.showToast = function(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return; // Should exist due to auto-inject

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon based on type
    let iconPath = '';
    if (type === 'success') iconPath = '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>';
    else if (type === 'error') iconPath = '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>';
    else iconPath = '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>';

    toast.innerHTML = `
        <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${iconPath}
        </svg>
        <div class="toast-content">
            <div class="toast-title">${type === 'info' ? 'Notification' : type}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    container.appendChild(toast);

    // Click to dismiss
    toast.addEventListener('click', () => {
        toast.style.animation = 'slideOut 0.5s forwards';
        setTimeout(() => toast.remove(), 500);
    });

    // Auto dismiss
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'slideOut 0.5s forwards';
            setTimeout(() => toast.remove(), 500);
        }
    }, 5000);
};

// Show Confirm Modal (Native)
window.showConfirm = function(message) {
    return new Promise((resolve) => {
        const result = confirm(message);
        resolve(result);
    });
};

// --- Cart Key Helper ---
window.getCartKey = function() {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
        try {
            const user = JSON.parse(userStr);
            const userId = user._id || user.id;
            if (userId) {
                return `cart_${userId}`;
            }
        } catch (e) {
            console.error('Error parsing user data', e);
        }
    }
    return 'cart'; // Default/Guest cart
};

// --- Cart Badge Logic ---
window.updateCartBadge = function() {
    const cartKey = window.getCartKey ? window.getCartKey() : 'cart';
    const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    const count = cart.length;
    
    // Find all bag icons
    const bagIcons = document.querySelectorAll('.bag-icon');
    
    bagIcons.forEach(icon => {
        let badge = icon.querySelector('.cart-badge');
        
        if (count > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'cart-badge';
                icon.appendChild(badge);
            }
            
            // Only update text and animate if changed
            if (badge.textContent !== String(count)) {
                badge.textContent = count > 99 ? '99+' : count;
                badge.style.animation = 'none';
                badge.offsetHeight; // trigger reflow
                badge.style.animation = 'badgePop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            }
        } else {
            if (badge) badge.remove();
        }
    });
};

// Initialize cart badge on load
document.addEventListener('DOMContentLoaded', () => {
    // Existing toast container check
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    
    window.updateCartBadge();
});

