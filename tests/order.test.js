const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const Order = require('../src/models/Order');

let token;
let user;
let product1;

beforeAll(async () => {
  process.env.JWT_SECRET = 'testsecret';
  process.env.JWT_EXPIRE = '1d';
  await mongoose.connect('mongodb://localhost:27017/ecommerce-test', {
      useNewUrlParser: true,
      useUnifiedTopology: true
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

beforeEach(async () => {
  // Clear collections
  await User.deleteMany({});
  await Product.deleteMany({});
  await Cart.deleteMany({});
  await Order.deleteMany({});

  // Setup User
  user = await User.create({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  });

  // Login User
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'test@example.com',
      password: 'password123'
    });
  
  token = loginRes.body.token;

  // Setup Product
  product1 = await Product.create({
    name: 'Test Product 1',
    description: 'Description 1',
    price: 100,
    category: 'Electronics',
    stock: 10
  });
});

describe('Order API Endpoints', () => {
  it('should create an order from cart', async () => {
    // 1. Add item to cart
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 2
      });

    // 2. Create order
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shippingAddress: {
          address: '123 Test St',
          city: 'Test City',
          postalCode: '12345',
          country: 'Test Country'
        },
        paymentMethod: 'PayPal'
      });

    // Validations
    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.orderItems).toHaveLength(1);
    expect(res.body.data.totalPrice).toBe(200);

    // 3. Verify cart is empty
    const cartRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${token}`);
    
    expect(cartRes.body.data.items).toHaveLength(0);

    // 4. Verify product stock was reduced
    const prodRes = await request(app)
      .get(`/api/products/${product1._id}`);
      
    expect(prodRes.body.data.stock).toBe(8); // Started 10, ordered 2
  });

  it('should fail to create order with empty cart', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shippingAddress: {
          address: '123 Test St',
          city: 'Test City',
          postalCode: '12345',
          country: 'Test Country'
        },
        paymentMethod: 'PayPal'
      });

    expect(res.statusCode).toEqual(400); // Bad Request
    expect(res.body.success).toBe(false);
  });

  it('should get order history for user', async () => {
    // 1. Add item to cart
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 1
      });

    // 2. Create order
    await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shippingAddress: {
          address: '123 Test St',
          city: 'Test City',
          postalCode: '12345',
          country: 'Test Country'
        },
        paymentMethod: 'PayPal'
      });

    // 3. Get history
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
  });

  it('should get specific order details', async () => {
    // 1. Add item to cart
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 1
      });

    // 2. Create order
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shippingAddress: {
          address: '123 Test St',
          city: 'Test City',
          postalCode: '12345',
          country: 'Test Country'
        },
        paymentMethod: 'PayPal'
      });

    const orderId = orderRes.body.data._id;

    // 3. Get specific order
    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id.toString()).toEqual(orderId.toString());
  });
});
