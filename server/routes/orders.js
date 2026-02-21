const express = require('express');
const router = express.Router();
const { getOrders, updateOrderStatus } = require('../utils/storage');
const { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, TextRun, HeadingLevel, AlignmentType, BorderStyle } = require('docx');

// GET /api/orders
// Returns all orders
router.get('/', (req, res) => {
    try {
        const orders = getOrders();
        // Sort by createdAt desc
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Failed to fetch orders' });
    }
});

// POST /api/orders/status
// Update order status (called from success page or webhook)
router.post('/status', (req, res) => {
    try {
        const { orderId, status, transactionId } = req.body;
        
        if (!orderId || !status) {
            return res.status(400).json({ message: 'Missing orderId or status' });
        }

        const updatedOrder = updateOrderStatus(orderId, status, transactionId);
        
        if (updatedOrder) {
            res.json({ success: true, order: updatedOrder });
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ message: 'Failed to update order status' });
    }
});

// PUT /api/orders/:id/status
// Update order status (Admin)
router.put('/:id/status', (req, res) => {
    try {
        const orderId = req.params.id;
        const { status } = req.body;
        
        if (!status) {
            return res.status(400).json({ message: 'Missing status' });
        }

        const updatedOrder = updateOrderStatus(orderId, status);
        
        if (updatedOrder) {
            res.json({ success: true, order: updatedOrder });
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ message: 'Failed to update order status' });
    }
});

// GET /api/orders/export/word
// Generate Word document with all orders
router.get('/export/word', async (req, res) => {
    try {
        const orders = getOrders();
        // Sort by createdAt desc
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        text: "Orders Report",
                        heading: HeadingLevel.HEADING_1,
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 300 }
                    }),
                    new Paragraph({
                        text: `Generated on: ${new Date().toLocaleString()}`,
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 500 }
                    }),
                    ...orders.flatMap(order => [
                        new Paragraph({
                            children: [
                                new TextRun({ text: `Order #${order.id}`, bold: true, size: 28 }),
                                new TextRun({ text: `  (${order.status.toUpperCase()})`, size: 24, color: order.status === 'success' || order.status === 'paid' || order.status === 'shipped' || order.status === 'completed' ? "008000" : "FF0000" })
                            ],
                            spacing: { before: 400, after: 100 }
                        }),
                        new Paragraph({
                            text: `Date: ${new Date(order.createdAt).toLocaleString()}`,
                            spacing: { after: 50 }
                        }),
                        new Paragraph({
                            text: `Customer: ${order.customer?.fullName || 'Guest'} (${order.customer?.email || 'No Email'})`,
                            spacing: { after: 50 }
                        }),
                        new Paragraph({
                            text: `Address: ${order.shippingAddress?.address || 'N/A'}, ${order.shippingAddress?.city || ''}`,
                            spacing: { after: 50 }
                        }),
                        new Paragraph({
                            text: `Phone: ${order.shippingAddress?.phone || 'N/A'}`,
                            spacing: { after: 50 }
                        }),
                        new Paragraph({
                            text: `Total Amount: EGP ${order.totalAmount}`,
                            bold: true,
                            spacing: { after: 200 }
                        }),
                        new Table({
                            width: { size: 100, type: WidthType.PERCENTAGE },
                            rows: [
                                new TableRow({
                                    children: [
                                        new TableCell({ children: [new Paragraph({ text: "Item", bold: true })] }),
                                        new TableCell({ children: [new Paragraph({ text: "Qty", bold: true })] }),
                                        new TableCell({ children: [new Paragraph({ text: "Price", bold: true })] }),
                                        new TableCell({ children: [new Paragraph({ text: "Subtotal", bold: true })] }),
                                    ],
                                }),
                                ...(order.items || []).map(item => 
                                    new TableRow({
                                        children: [
                                            new TableCell({ children: [new Paragraph(item.name || 'Unknown Item')] }),
                                            new TableCell({ children: [new Paragraph(String(item.quantity || 1))] }),
                                            new TableCell({ children: [new Paragraph(`EGP ${item.price}`)] }),
                                            new TableCell({ children: [new Paragraph(`EGP ${(item.price * (item.quantity || 1)).toFixed(2)}`)] }),
                                        ],
                                    })
                                )
                            ]
                        }),
                        new Paragraph({ text: "", spacing: { after: 400 } }), // Spacer
                        new Paragraph({ 
                            text: "--------------------------------------------------------------------------------", 
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 400 } 
                        })
                    ])
                ],
            }],
        });

        const buffer = await Packer.toBuffer(doc);
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', 'attachment; filename=orders-report.docx');
        res.send(buffer);

    } catch (error) {
        console.error('Error generating Word document:', error);
        res.status(500).json({ message: 'Failed to generate document' });
    }
});

module.exports = router;