const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
        unique: true,
        default: () => `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`
    },
    customerName: {
        type: String,
        required: [true, 'Please add customer name'],
        trim: true
    },
    customerEmail: {
        type: String,
        required: [true, 'Please add customer email'],
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    productName: {
        type: String,
        required: [true, 'Please add product name'],
        trim: true
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1']
    },
    orderDate: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending'
    },
    shippingAddress: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, default: 'USA' }
    },
    estimatedDelivery: {
        type: Date,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true,
        min: [0, 'Total amount must be positive']
    },
    trackingNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    notes: {
        type: String,
        maxlength: [500, 'Notes cannot exceed 500 characters']
    }
}, {
    timestamps: true
});

// REMOVE THESE INDEX LINES - CAUSE DUPLICATE
// orderSchema.index({ orderId: 1 });
// orderSchema.index({ customerEmail: 1 });
// orderSchema.index({ status: 1 });
// orderSchema.index({ orderDate: -1 });

module.exports = mongoose.model('Order', orderSchema);