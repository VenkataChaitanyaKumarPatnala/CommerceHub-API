const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');

let token;
let user;
let product1;
let product2;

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

  // Setup Products
  product1 = await Product.create({
    name: 'Test Product 1',
    description: 'Description 1',
    price: 100,
    category: 'Electronics',
    stock: 10
  });

  product2 = await Product.create({
    name: 'Test Product 2',
    description: 'Description 2',
    price: 200,
    category: 'Electronics',
    stock: 5
  });
});

describe('Cart API Endpoints', () => {
  it('should get empty cart if not created', async () => {
    const res = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toHaveLength(0);
    expect(res.body.data.totalPrice).toBe(0);
  });

  it('should add item to cart', async () => {
    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 2
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].product._id.toString()).toEqual(product1._id.toString());
    expect(res.body.data.items[0].quantity).toBe(2);
    expect(res.body.data.totalPrice).toBe(200);
  });

  it('should increment quantity if same product added again', async () => {
    // Initial add
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 1
      });

    // Add again
    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 2
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].quantity).toBe(3);
    expect(res.body.data.totalPrice).toBe(300);
  });

  it('should fail to add more than stock allows', async () => {
    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 15 // Stock is only 10
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('should remove item from cart', async () => {
    // First, add item
    const cartRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: product1._id,
        quantity: 2
      });

    const itemObjId = cartRes.body.data.items[0].product._id;

    // Then, remove item
    const res = await request(app)
      .delete(`/api/cart/${itemObjId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toHaveLength(0);
    expect(res.body.data.totalPrice).toBe(0);
  });
});
