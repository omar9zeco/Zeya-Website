import './style.css';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Load Cart & User Data
    const cartKey = window.getCartKey ? window.getCartKey() : 'cart';
    const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    const user = JSON.parse(localStorage.getItem('user')) || {};

    // 2. Pre-fill Form if user data exists
    if (user.name) document.getElementById('fullName').value = user.name;
    if (user.email) document.getElementById('email').value = user.email;
    if (user.phone) document.getElementById('phone').value = user.phone;
    if (user.address) document.getElementById('address').value = user.address;

    // 3. Render Order Summary
    const orderItemsList = document.getElementById('order-items-list');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryTotal = document.getElementById('summary-total');
    
    if (cart.length === 0) {
        window.location.href = '/cart.html'; // Redirect if empty
        return;
    }

    let total = 0;
    cart.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.style.display = 'flex';
        itemDiv.style.justifyContent = 'space-between';
        itemDiv.style.marginBottom = '0.5rem';
        itemDiv.style.fontSize = '0.8rem';
        itemDiv.style.color = 'rgba(255,255,255,0.6)';
        
        const priceVal = parseFloat(String(item.price).replace(/[^0-9.]/g, '')) || 0;
        total += priceVal;

        itemDiv.innerHTML = `
            <span>${item.name}</span>
            <span>$${priceVal.toFixed(2)}</span>
        `;
        orderItemsList.appendChild(itemDiv);
    });

    summarySubtotal.textContent = `$${total.toFixed(2)}`;
    summaryTotal.textContent = `$${total.toFixed(2)}`;

    // 4. Handle Payment
    const payBtn = document.getElementById('pay-btn');
    payBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        // Validate Form
        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;
        const city = document.getElementById('city').value;
        const zipCode = document.getElementById('zipCode').value;

        if (!fullName || !email || !phone || !address || !city) {
            showToast('Please fill in all required fields.', 'error');
            return;
        }

        // Prepare Order Data
        const orderData = {
            cart,
            total,
            shipping: {
                fullName,
                email,
                phone,
                address,
                city,
                zipCode,
                notes: document.getElementById('notes').value
            }
        };

        // Call Backend
        try {
            payBtn.disabled = true;
            payBtn.innerHTML = 'PROCESSING...';

            const res = await fetch('/api/payment/paymob', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });

            const data = await res.json();

            if (res.ok && data.payment_url) {
                // Redirect to Paymob
                window.location.href = data.payment_url;
            } else {
                throw new Error(data.message || 'Payment initiation failed');
            }

        } catch (err) {
            console.error('Payment Error:', err);
            showToast(err.message || 'Failed to initiate payment. Please try again.', 'error');
            payBtn.disabled = false;
            payBtn.innerHTML = `
                <span>PAY WITH PAYMOB</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                    <line x1="1" y1="10" x2="23" y2="10"></line>
                </svg>
            `;
        }
    });
});
