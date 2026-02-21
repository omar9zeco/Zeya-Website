document.addEventListener('DOMContentLoaded', () => {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalElement = document.getElementById('cartTotal');
    const cartSummaryElement = document.getElementById('cartSummary');
    const checkoutBtn = document.getElementById('checkoutBtn');

    const cartSubtotalElement = document.getElementById('cartSubtotal');

    // Function to render cart items
    function renderCart() {
        const cartKey = window.getCartKey ? window.getCartKey() : 'cart';
        const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-message">YOUR CART IS EMPTY</p>';
            cartSummaryElement.style.display = 'none';
            return;
        }

        cartSummaryElement.style.display = 'block';
        let total = 0;

        cart.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.classList.add('cart-item');
            
            // Clean price string to number
            const priceString = String(item.price).replace(/[^0-9.]/g, '');
            const priceVal = parseFloat(priceString) || 0;
            total += priceVal;

            itemElement.innerHTML = `
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <div class="item-info">
                        <h3>${item.name}</h3>
                        <span class="item-collection">${item.collection || 'ZEYA COLLECTION'}</span>
                    </div>
                    <div class="item-actions">
                        <p class="cart-item-price">${item.price}</p>
                        <button class="remove-btn" data-index="${index}">
                            REMOVE
                        </button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(itemElement);
        });

        const formattedTotal = `$${total.toFixed(2)}`;
        cartTotalElement.textContent = formattedTotal;
        if(cartSubtotalElement) cartSubtotalElement.textContent = formattedTotal;
        
        // Add event listeners for remove buttons
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Find closest button in case icon was clicked
                const target = e.target.closest('.remove-btn');
                const index = parseInt(target.getAttribute('data-index'));
                removeFromCart(index);
            });
        });
    }

    function removeFromCart(index) {
        const cartKey = window.getCartKey ? window.getCartKey() : 'cart';
        let cart = JSON.parse(localStorage.getItem(cartKey)) || [];
        cart.splice(index, 1);
        localStorage.setItem(cartKey, JSON.stringify(cart));
        renderCart();
        if (typeof showNotification === 'function') {
            showNotification('Item removed from cart');
        }
        if (window.updateCartBadge) window.updateCartBadge();
    }

    renderCart();
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            const cartKey = window.getCartKey ? window.getCartKey() : 'cart';
            const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
            if(cart.length > 0) {
                window.location.href = '/checkout.html';
            } else {
                if (typeof showNotification === 'function') {
                    showNotification('Your cart is empty');
                } else {
                    alert('Your cart is empty');
                }
            }
        });
    }
});
