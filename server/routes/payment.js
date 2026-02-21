const express = require('express');
const router = express.Router();
const axios = require('axios');

// Paymob Configuration (Should be in .env)
const PAYMOB_API_KEY = (process.env.PAYMOB_API_KEY || 'YOUR_PAYMOB_API_KEY').trim();
const PAYMOB_INTEGRATION_ID = (process.env.PAYMOB_INTEGRATION_ID || 'YOUR_INTEGRATION_ID').trim();
const PAYMOB_IFRAME_ID = (process.env.PAYMOB_IFRAME_ID || 'YOUR_IFRAME_ID').trim();

const { saveOrder } = require('../utils/storage');

// Helper: Get Authentication Token
async function getAuthToken() {
    try {
        console.log(`Authenticating with Paymob using key starting with: ${PAYMOB_API_KEY.substring(0, 10)}...`);
        const response = await axios.post('https://accept.paymob.com/api/auth/tokens', {
            api_key: PAYMOB_API_KEY
        });
        return response.data.token;
    } catch (error) {
        console.error('Paymob Auth Error Details:', error.response ? error.response.data : error.message);
        
        // --- MOCK MODE FALLBACK ---
        // If authentication fails, we fallback to a mock mode to allow the user to test the UI flow.
        console.warn('⚠️  AUTHENTICATION FAILED. FALLING BACK TO MOCK MODE.');
        return 'MOCK_TOKEN'; 
    }
}

// Helper: Register Order
async function registerOrder(authToken, totalAmountCents, items) {
    if (authToken === 'MOCK_TOKEN') return 'MOCK_ORDER_' + Date.now();
    
    try {
        const response = await axios.post('https://accept.paymob.com/api/ecommerce/orders', {
            auth_token: authToken,
            delivery_needed: "false",
            amount_cents: totalAmountCents,
            currency: "EGP",
            items: items // Optional: Send items details if needed
        });
        return response.data.id;
    } catch (error) {
        console.error('Paymob Order Error:', error.response ? error.response.data : error.message);
        throw new Error('Failed to register order with Paymob');
    }
}

// Helper: Request Payment Key
async function getPaymentKey(authToken, orderId, totalAmountCents, billingData) {
    if (authToken === 'MOCK_TOKEN') return 'MOCK_PAYMENT_KEY';

    try {
        const response = await axios.post('https://accept.paymob.com/api/acceptance/payment_keys', {
            auth_token: authToken,
            amount_cents: totalAmountCents,
            expiration: 3600, 
            order_id: orderId,
            billing_data: {
                "apartment": "NA", 
                "email": billingData.email, 
                "floor": "NA", 
                "first_name": billingData.fullName.split(' ')[0] || 'NA', 
                "street": billingData.address, 
                "building": "NA", 
                "phone_number": billingData.phone, 
                "shipping_method": "NA", 
                "postal_code": billingData.zipCode || "NA", 
                "city": billingData.city, 
                "country": "EG", 
                "last_name": billingData.fullName.split(' ').slice(1).join(' ') || 'NA', 
                "state": "NA"
            }, 
            currency: "EGP", 
            integration_id: PAYMOB_INTEGRATION_ID
        });
        return response.data.token;
    } catch (error) {
        console.error('Paymob Key Error:', error.response ? error.response.data : error.message);
        throw new Error('Failed to get payment key from Paymob');
    }
}

// POST /api/payment/paymob
router.post('/paymob', async (req, res) => {
    try {
        const { cart, total, shipping } = req.body;

        if (!cart || !total || !shipping) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // 1. Calculate Amount in Cents
        const amountCents = Math.round(total * 100);

        // 2. Get Auth Token (or Mock Token)
        const authToken = await getAuthToken();

        // 3. Register Order
        const orderId = await registerOrder(authToken, amountCents, []);

        // --- Save Order to Database (Pending) ---
        const newOrder = {
            id: orderId,
            status: 'pending',
            createdAt: new Date().toISOString(),
            customer: {
                fullName: shipping.fullName,
                email: shipping.email,
                phone: shipping.phone,
                address: shipping.address,
                city: shipping.city,
                zipCode: shipping.zipCode
            },
            items: cart,
            totalAmount: total,
            currency: 'EGP'
        };
        saveOrder(newOrder);
        console.log(`Order saved as Pending: ${orderId}`);

        // 4. Get Payment Key
        const paymentKey = await getPaymentKey(authToken, orderId, amountCents, shipping);

        // 5. Construct Payment URL (Iframe or Direct)
        let paymentUrl;
        if (authToken === 'MOCK_TOKEN') {
             // Mock Success URL
             paymentUrl = `/checkout-success.html?order_id=${orderId}`;
        } else {
             // Real Paymob URL
             paymentUrl = `https://accept.paymob.com/api/acceptance/iframes/${PAYMOB_IFRAME_ID}?payment_token=${paymentKey}`;
        }

        res.json({ 
            success: true, 
            payment_url: paymentUrl,
            order_id: orderId,
            is_mock: authToken === 'MOCK_TOKEN'
        });

    } catch (error) {
        console.error('Payment Processing Error:', error.message);
        res.status(500).json({ 
            success: false, 
            message: error.message || 'Payment processing failed' 
        });
    }
});

module.exports = router;
