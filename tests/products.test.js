const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Product = require('../src/models/Product');
const User = require('../src/models/User');

let token;

beforeAll(async () => {
    process.env.JWT_SECRET = 'testsecret';
    process.env.JWT_EXPIRE = '1d';
    await mongoose.connect('mongodb://localhost:27017/ecommerce-test', {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
    
    // Create admin user for creating products
    const admin = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin'
    });
    token = admin.getSignedJwtToken();
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
});

describe('Products API', () => {
    let productId;

    it('should create a new product (Admin)', async () => {
        const res = await request(app)
            .post('/api/products')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Test Product',
                description: 'This is a test product',
                price: 99.99,
                category: 'Electronics',
                stock: 10
            });
        
        expect(res.statusCode).toEqual(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.name).toBe('Test Product');
        
        productId = res.body.data._id;
    });

    it('should fetch all products with pagination format', async () => {
        const res = await request(app)
            .get('/api/products?page=1&limit=10');
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.length).toBeGreaterThan(0);
        expect(res.body).toHaveProperty('pagination');
    });

    it('should fetch a single product by ID', async () => {
        const res = await request(app)
            .get(`/api/products/${productId}`);
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.name).toBe('Test Product');
    });
});
