const express = require('express');
const { getCart, addToCart, removeFromCart } = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getCart)
    .post(addToCart);

router.route('/:itemId')
    .delete(removeFromCart);

module.exports = router;
