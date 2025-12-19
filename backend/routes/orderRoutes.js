const express = require('express');
const router = express.Router();
const {
    getOrders,
    getOrder,
    createOrder,
    updateOrder,
    deleteOrder,
    getOrderStats
} = require('../controllers/orderController');

// Order routes
router.route('/')
    .get(getOrders)
    .post(createOrder);

router.route('/stats/summary')
    .get(getOrderStats);

router.route('/:id')
    .get(getOrder)
    .put(updateOrder)
    .delete(deleteOrder);

module.exports = router;