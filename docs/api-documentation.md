# CommerceHub API Documentation

## Authentication Endpoints

### Register User
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
      "name": "John Doe",
      "email": "johndoe@example.com",
      "password": "password123"
  }
  ```
- **Responses**:
  - `201 Created`: Returns JWT Token

### Login User
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
      "email": "johndoe@example.com",
      "password": "password123"
  }
  ```
- **Responses**:
  - `200 OK`: Returns JWT Token
  - `401 Unauthorized`: Invalid credentials

### Get Profile
- **URL**: `/api/auth/profile`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token>`
- **Responses**:
  - `200 OK`: Returns User Object

---

## Product Endpoints

### Get All Products
- **URL**: `/api/products`
- **Method**: `GET`
- **Query Params (Optional)**: `page`, `limit`, `category`, `search`, `sort`
- **Responses**:
  - `200 OK`: array of product objects and pagination format

### Create Product
- **URL**: `/api/products`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <admin-token>`
- **Body**: Product fields (name, description, price, category, stock, image)
- **Responses**:
  - `201 Created`: Product object

---

## Cart Endpoints

### View Cart
- **URL**: `/api/cart`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token>`
- **Responses**:
  - `200 OK`: Cart object, items populated

### Add to Cart
- **URL**: `/api/cart`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  { "productId": "647e3...", "quantity": 1 }
  ```
- **Responses**:
  - `200 OK`: Updated Cart object

---

## Order Endpoints

### Checkout
- **URL**: `/api/orders`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: 
  ```json
  {
      "orderItems": [...],
      "shippingAddress": { "address": "123 Main st", "city": "NYC", "postalCode": "10001", "country": "USA" },
      "totalPrice": 45.99
  }
  ```
- **Responses**:
  - `201 Created`: Order details
