const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/orders.json');

// Ensure directory exists
if (!fs.existsSync(path.dirname(DATA_FILE))) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}

// Ensure file exists
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]');
}

function getOrders() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading orders file:', err);
        return [];
    }
}

function saveOrder(order) {
    const orders = getOrders();
    // Check if order exists (by id)
    const existingIndex = orders.findIndex(o => o.id === order.id);
    if (existingIndex >= 0) {
        orders[existingIndex] = { ...orders[existingIndex], ...order };
    } else {
        orders.unshift(order); // Add new orders to the top
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2));
    return order;
}

function updateOrderStatus(orderId, status, transactionId = null) {
    const orders = getOrders();
    const order = orders.find(o => o.id == orderId); // Loose equality for string/number mismatch
    if (order) {
        order.status = status;
        if (transactionId) order.transactionId = transactionId;
        order.updatedAt = new Date().toISOString();
        fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2));
        return order;
    }
    return null;
}

module.exports = {
    getOrders,
    saveOrder,
    updateOrderStatus
};