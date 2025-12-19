const Order = require('../models/Order');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Public
exports.getOrders = async (req, res) => {
    try {
        const { status, customerEmail, sort } = req.query;
        
        // Build query
        const query = {};
        if (status) query.status = status;
        if (customerEmail) query.customerEmail = customerEmail;
        
        // Build sort
        let sortBy = '-createdAt';
        if (sort === 'oldest') sortBy = 'createdAt';
        if (sort === 'amount-asc') sortBy = 'totalAmount';
        if (sort === 'amount-desc') sortBy = '-totalAmount';
        
        const orders = await Order.find(query).sort(sortBy);
        
        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Public
exports.getOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.id });
        
        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res) => {
    try {
        // Generate tracking number if not provided
        if (!req.body.trackingNumber) {
            req.body.trackingNumber = `TRK${Date.now()}${Math.floor(Math.random() * 1000)}`;
        }
        
        const order = await Order.create(req.body);
        
        res.status(201).json({
            success: true,
            data: order
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                error: messages
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Server Error'
            });
        }
    }
};

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Public
exports.updateOrder = async (req, res) => {
    try {
        let order = await Order.findOne({ orderId: req.params.id });
        
        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }
        
        order = await Order.findOneAndUpdate(
            { orderId: req.params.id },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );
        
        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Public
exports.deleteOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.id });
        
        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }
        
        await order.remove();
        
        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats/summary
// @access  Public
exports.getOrderStats = async (req, res) => {
    try {
        const stats = await Order.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$totalAmount' }
                }
            },
            {
                $group: {
                    _id: null,
                    totalOrders: { $sum: '$count' },
                    totalRevenue: { $sum: '$totalAmount' },
                    statusCounts: {
                        $push: {
                            status: '$_id',
                            count: '$count'
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalOrders: 1,
                    totalRevenue: 1,
                    statusCounts: 1
                }
            }
        ]);
        
        // Get recent orders
        const recentOrders = await Order.find()
            .sort('-createdAt')
            .limit(5)
            .select('orderId customerName productName status orderDate');
        
        const result = {
            summary: stats[0] || { totalOrders: 0, totalRevenue: 0, statusCounts: [] },
            recentOrders
        };
        
        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};