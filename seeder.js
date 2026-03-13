const mongoose = require('mongoose');
const Product = require('./src/models/Product');

mongoose.connect('mongodb://localhost:27017/ecommerce-backend', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(async () => {
    console.log('MongoDB Connected.');

    // Remove all previous products
    await Product.deleteMany();
    console.log('Cleared existing products.');

    // Seed 5 unique products
    const products = [
        {
            name: "MacBook Pro M2",
            description: "A very powerful 16-inch laptop for professional development.",
            price: 2499.99,
            category: "Electronics",
            stock: 8
        },
        {
            name: "Wireless ANC Headphones",
            description: "Noise cancelling over-ear headphones with 40h battery.",
            price: 299.99,
            category: "Electronics",
            stock: 25
        },
        {
            name: "Clean Code",
            description: "A Handbook of Agile Software Craftsmanship by Robert C. Martin.",
            price: 34.50,
            category: "Books",
            stock: 100
        },
        {
            name: "Ergonomic Office Chair",
            description: "Mesh back chair with lumbar support.",
            price: 159.00,
            category: "Home",
            stock: 12
        },
        {
            name: "Yoga Mat",
            description: "Non-slip texture, 6mm thickness for comfortable workouts.",
            price: 28.00,
            category: "Sports",
            stock: 50
        }
    ];

    await Product.insertMany(products);
    console.log('Inserted 5 unique products!');
    
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
