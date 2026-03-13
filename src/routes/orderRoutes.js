const express = require('express');
const {
    addOrderItems,
    getOrderById,
    getMyOrders
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
    .post(addOrderItems)
    .get(getMyOrders);

router.route('/:id')
    .get(getOrderById);

module.exports = router;
