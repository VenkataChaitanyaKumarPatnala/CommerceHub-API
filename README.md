# E-commerce Backend API

## Project Overview
I built a complete backend for an e-commerce store with the following features:
- User registration and authentication
- Product catalog management
- Shopping cart functionality
- Order processing system
- Secure API endpoints

## Core Tech
- Node.js & Express.js
- MongoDB & Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Jest & Supertest

## Setup Instructions
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Setup the `.env` file based on `.env.example`. Make sure to provide a valid `MONGO_URI`.
4. Run `npm run dev` to start the server.
5. Use Postman or curl to test endpoints.

## API Documentation
Please read the [API Documentation](docs/api-documentation.md) for endpoint details.

## Code Structure
- **src/models**: Mongoose schemas and models.
- **src/controllers**: Endpoint logic for auth, products, cart, and orders.
- **src/routes**: Express routers connecting endpoint paths to controllers.
- **src/middleware**: Reusable functions across routes.
- **tests**: Test suites using Jest.
