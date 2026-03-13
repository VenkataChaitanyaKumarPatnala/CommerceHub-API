const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Create new order (Checkout)
// @route   POST /api/orders
// @access  Private
exports.addOrderItems = async (req, res, next) => {
    try {
        let {
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice
        } = req.body;

        if (!orderItems || orderItems.length === 0) {
            // Try fetching from cart
            const cart = await Cart.findOne({ user: req.user.id }).populate('items.product', 'name image');
            if (cart && cart.items && cart.items.length > 0) {
                orderItems = cart.items.map(item => ({
                    product: item.product._id,
                    name: item.product.name,
                    image: item.product.image || 'no-photo.jpg',
                    qty: item.quantity,
                    price: item.price
                }));
            }
        }

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ success: false, message: 'No order items' });
        }

        if (!totalPrice) {
            totalPrice = orderItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
        }

        const order = new Order({
            user: req.user.id,
            orderItems,
            shippingAddress,
            paymentMethod,
            taxPrice,
            shippingPrice,
            totalPrice,
            isPaid: true, // payment simulation
            paidAt: Date.now()
        });

        const createdOrder = await order.save();

        // Reduce stock for products
        for (const item of orderItems) {
            const product = await Product.findById(item.product);
            if (product) {
                product.stock -= item.qty;
                await product.save();
            }
        }

        // Optionally clear user cart after order
        await Cart.findOneAndUpdate({ user: req.user.id }, { items: [], totalPrice: 0 });

        res.status(201).json({
            success: true,
            data: createdOrder
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Make sure user owns the order, or is admin
        if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, message: 'Not authorized to view this order' });
        }

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: orders
        });
    } catch (err) {
        next(err);
    }
};
