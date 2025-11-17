# 🛍️ E-Commerce Full Stack Application

A complete, fully functional e-commerce application with Spring Boot backend and Next.js frontend, featuring user authentication, product management, shopping cart, order processing, and Stripe payment integration.

## 📁 Project Structure

```
ecomm/
├── backend/           # Spring Boot backend
│   ├── src/
│   │   ├── controller/    # REST API controllers
│   │   ├── model/         # Entity models
│   │   ├── service/       # Business logic
│   │   ├── security/      # JWT authentication
│   │   └── config/        # Configuration
│   └── pom.xml
│
├── frontend/          # Next.js frontend
│   ├── src/
│   │   ├── app/           # Pages (App Router)
│   │   ├── components/    # Reusable components
│   │   ├── lib/           # API client & utilities
│   │   └── styles/        # Global styles
│   ├── package.json
│   └── TESTING_GUIDE.md
│
└── IMPLEMENTATION_SUMMARY.md
```

## 🚀 Quick Start

### Prerequisites
- Java 21 or higher
- Node.js 18 or higher
- PostgreSQL database
- Maven

### 1. Setup Database

```sql
CREATE DATABASE ecommerce_db;
```

Update `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/ecommerce_db
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### 2. Start Backend

Open a terminal and run:

```bash
cd backend
./mvnw clean install    # Install dependencies and build the project
./mvnw spring-boot:run  # Start the Spring Boot server
```

Backend will run on `http://localhost:8080`

**Keep this terminal running!** 🟢

---

### 3. Start Frontend

Open a **new terminal** and run:

```bash
cd frontend
npm install    # Install Node.js dependencies
npm run dev    # Start Next.js development server
```

Frontend will run on `http://localhost:3000`

**Keep this terminal running!** 🟢

---

### 4. Setup Stripe Webhooks (For Local Development)

To test payment webhooks locally, open a **third terminal** and run:

```bash
# Install Stripe CLI (one-time setup)
brew install stripe/stripe-cli/stripe

# Login to Stripe (one-time setup)
stripe login

# Start webhook forwarding (run this every time)
stripe listen --forward-to localhost:8080/api/checkout/webhook
```

**Important:** Copy the webhook signing secret (starts with `whsec_`) and update it in:
`backend/src/main/resources/application.properties`:

```properties
stripe.webhook.secret=whsec_YOUR_SECRET_HERE
```

Then **restart the backend server** (Ctrl+C and run `./mvnw spring-boot:run` again)

**Keep this terminal running!** 🟢

---

**Summary - You should have 3 terminals running:**
1. 🟢 Backend: `./mvnw spring-boot:run` (port 8080)
2. 🟢 Frontend: `npm run dev` (port 3000)
3. 🟢 Stripe: `stripe listen --forward-to localhost:8080/api/checkout/webhook`

## 📋 Available API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get product by ID
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/{id}` - Update product (Admin)
- `DELETE /api/products/{id}` - Delete product (Admin)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove/{itemId}` - Remove cart item
- `DELETE /api/cart/clear` - Clear entire cart

### Orders
- `GET /api/orders` - Get all user orders
- `GET /api/orders/{id}` - Get specific order by ID
- `POST /api/orders` - Create new order from cart
- `GET /api/orders/user/{userId}` - Get orders by user (Admin)
- `PUT /api/orders/{id}/status` - Update order status (Admin)

### Checkout & Payments (Stripe Integration)
- `POST /api/checkout/session` - Create Stripe checkout session
- `GET /api/checkout/verify/{sessionId}` - Verify payment status
- `POST /api/checkout/webhook` - Stripe webhook endpoint (auto payment updates)

## 🎯 Frontend Features

### User Features
- ✅ User registration and login
- ✅ Browse products with details
- ✅ Shopping cart management
- ✅ Checkout process
- ✅ Order history
- ✅ Responsive design

### Admin Features
- ✅ Product CRUD operations
- ✅ View all orders
- ✅ Admin dashboard
- ✅ Role-based access control

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication:

1. User registers or logs in
2. Backend returns JWT token
3. Frontend stores token in localStorage
4. Token is sent in Authorization header for protected routes
5. Backend validates token for each request

## 🧪 Testing Your APIs

### 1. Register a User
- Go to `http://localhost:3000`
- Fill in username, email, and password
- Click "Register"

### 2. Login
- Use registered credentials
- Click "Login"
- You'll be redirected to products page

### 3. Test Product APIs
- View all products at `/products`
- Click on a product for details
- Add products to cart

### 4. Test Cart APIs
- Go to `/cart`
- Update quantities
- Remove items
- Clear cart

### 5. Test Checkout
- Proceed to checkout from cart
- Fill shipping information
- Complete order

### 6. Test Order APIs
- View order history at `/orders`
- Click on order to see details

### 7. Test Admin APIs (if you have admin user)
- Login with admin credentials
- Go to `/admin/products`
- Create, edit, delete products
- View all orders

## 📝 Backend Implementation Checklist

Your backend needs to implement:

### Models
- [ ] User (with roles: USER, ADMIN)
- [ ] Product (name, description, price, stock, etc.)
- [ ] Cart & CartItem
- [ ] Order & OrderItem
- [ ] Role

### Controllers
- [ ] AuthController
- [ ] ProductController
- [ ] CartController
- [ ] OrderController
- [ ] CheckoutController

### Services
- [ ] UserService
- [ ] ProductService
- [ ] CartService
- [ ] OrderService
- [ ] PaymentService

### Security
- [ ] JWT token generation
- [ ] JWT token validation
- [ ] Password encryption (BCrypt)
- [ ] Role-based authorization
- [ ] CORS configuration

### Repositories
- [ ] UserRepository
- [ ] ProductRepository
- [ ] CartRepository
- [ ] OrderRepository
- [ ] RoleRepository

## 🔧 Configuration

### Backend (application.properties)
```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/ecommerce_db
spring.datasource.username=postgres
spring.datasource.password=password

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# JWT
jwt.secret=your-secret-key-here
jwt.expiration=86400000
```

### Frontend (src/lib/api.js)
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

## 🎨 Tech Stack

### Backend
- Spring Boot 3.5.7
- Spring Security
- Spring Data JPA
- PostgreSQL
- JWT (jsonwebtoken)
- Lombok
- Maven

### Frontend
- Next.js 15.5.4
- React 19
- Tailwind CSS 4
- Modern JavaScript (ES6+)

## 📚 Documentation

- **TESTING_GUIDE.md** - Detailed guide for testing APIs
- **IMPLEMENTATION_SUMMARY.md** - Complete implementation overview
- API endpoint documentation on each page (at the bottom)

## 🐛 Troubleshooting

### Backend Issues

**Database connection error:**
- Check PostgreSQL is running
- Verify database credentials
- Ensure database exists

**Port 8080 already in use:**
- Change port in application.properties
- Update API_BASE_URL in frontend

**JWT errors:**
- Check jwt.secret is properly set
- Verify token expiration time

### Frontend Issues

**CORS errors:**
- Add CORS configuration in backend
- Allow origin: http://localhost:3000

**API not found (404):**
- Verify backend is running
- Check API_BASE_URL
- Verify controller mappings

**Authentication issues:**
- Clear localStorage
- Check JWT token format
- Verify authorization header

## 🔍 Development Tips

1. **Check browser console** for frontend errors
2. **Check backend logs** for API errors
3. **Use Postman** to test backend APIs independently
4. **Check Network tab** to see actual API requests
5. **Verify database** state using psql or pgAdmin

## 📦 Dependencies

### Backend Dependencies (pom.xml)
- spring-boot-starter-data-jpa
- spring-boot-starter-security
- spring-boot-starter-validation
- spring-boot-starter-web
- postgresql
- lombok
- jjwt (JWT library)

### Frontend Dependencies (package.json)
- react
- react-dom
- next
- tailwindcss

## 🎯 Next Steps

1. ✅ Frontend is complete and ready for testing
2. ⏳ Implement backend controllers
3. ⏳ Implement backend services
4. ⏳ Set up database models
5. ⏳ Configure Spring Security
6. ⏳ Test all API endpoints
7. ⏳ Deploy application

## 🤝 Contributing

This is a testing framework. Customize it according to your needs:
- Modify API endpoints
- Add new features
- Customize UI/UX
- Add validations
- Implement payment gateway

## 📄 License

This project is for educational/testing purposes.

## 🚀 Quick Start Commands Reference

### Starting the Application

**Terminal 1 - Backend:**
```bash
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

**Terminal 3 - Stripe (Optional, for payments):**
```bash
stripe listen --forward-to localhost:8080/api/checkout/webhook
# Copy the whsec_... key to application.properties
```

### Stopping the Application

- Press **Ctrl + C** in each terminal to stop the servers

### Common Commands

**Backend:**
```bash
./mvnw clean install     # Clean and rebuild
./mvnw test              # Run tests
./mvnw clean package     # Build JAR file
```

**Frontend:**
```bash
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Run linter
```

**Database:**
```bash
# Connect to PostgreSQL
PGPASSWORD=password psql -U postgres -d ecommerce_db

# View tables
\dt

# View orders
SELECT * FROM orders;

# Clear all orders (for testing)
DELETE FROM order_items;
DELETE FROM orders;
```

---

## 🎉 Happy Testing!

Your frontend is ready to test all your backend APIs. Start implementing your backend controllers and test them immediately with this UI!

For detailed testing instructions, see `frontend/TESTING_GUIDE.md`
