# CornerGO API

> Production-tested REST API for retail management & analytics built with Node.js and Express

[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18.2-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.2.2-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-Private-red?style=flat-square)](LICENSE)

## 📋 Overview

CornerGO API is a comprehensive REST API backend for retail management systems, designed to handle inventory operations, point-of-sale transactions, electronic invoicing, and real-time analytics. The system powered a Chilean supermarket's operations for **8+ years**, processing **400+ daily transactions** and managing **12,000+ monthly transactions** with **99.9% uptime**.

**Production Results:**

- ✅ **87.5% reduction** in operational workload (8 hours → 1 hour daily)
- ✅ **60% decrease** in inventory errors through real-time tracking
- ✅ **8+ years** of production uptime with zero major incidents
- ✅ Real-time multi-user synchronization via WebSockets
- ✅ Full fiscal compliance with Chilean tax authority (SII)
- ✅ Automated predictive ordering using MongoDB aggregations

## ✨ Key Features

### 📦 Inventory Management API

- Real-time stock tracking with automatic reconciliation
- Multi-provider product catalog management
- Automated reorder point calculations
- Product rotation analysis with MongoDB aggregations
- Batch operations for bulk updates
- Stock history and audit trails

### 📊 Sales & Analytics

- Transaction processing with multiple payment methods
- Real-time sales tracking and aggregations
- Hourly/daily/weekly sales trends
- Margin analysis and profitability reports
- Product performance metrics
- Customer purchase history

### 🛒 Automated Ordering System

- Predictive ordering algorithms based on sales history
- MongoDB aggregation pipelines for product rotation analysis
- Weekly sales averages and mode calculations
- Minimum/maximum stock rule enforcement
- Supplier management and order tracking
- Automatic order generation based on inventory levels

### 💰 Electronic Invoicing (Chilean SII Integration)

- Full Chilean DTE (Electronic Tax Document) support
- Boletas Electrónicas (receipts) - Type 39
- Facturas Electrónicas (invoices) - Type 33
- CAF (Folio Authorization Code) management
- TED (Electronic Tax Stamp) generation with RSA signatures
- Special tax handling (tobacco, alcohol, sugar taxes)
- Automatic invoice synchronization with tax authority

### 👥 Authentication & Authorization

- JWT token-based authentication
- Role-based access control (Admin/Standard users)
- Secure password hashing with bcrypt
- Token expiration and refresh
- User activity tracking
- Session management

### 🔄 Real-Time Features

- WebSocket integration (Socket.IO)
- Live inventory updates across multiple clients
- Real-time order notifications
- Multi-user synchronization
- Event-driven architecture
- Automatic reconnection handling

## 🛠️ Tech Stack

### Backend Core

- **Runtime:** Node.js 20.x
- **Framework:** Express 4.18.2
- **Database:** MongoDB 7.2.2 with Mongoose ODM
- **Real-time:** Socket.IO 4.6.2
- **Authentication:** JWT (jsonwebtoken 9.0.0)

### Data Processing

- **Date Handling:** Moment.js 2.29.4
- **File Processing:** XLSX 0.18.5, Multer 1.4.5
- **Encryption:** bcryptjs 2.4.3, node-rsa 1.1.1
- **HTTP Client:** Axios 1.4.0

### Security & Monitoring

- **Security:** Helmet 7.0.0, CORS 2.8.5
- **Monitoring:** Sentry 7.54.0
- **Error Handling:** pretty-error 4.0.0
- **Logging:** Morgan 1.10.0

### Development Tools

- **Package Manager:** Yarn 3.2.0
- **Environment:** dotenv 16.1.3
- **Code Quality:** Prettier 2.8.8
- **Module System:** ES Modules (type: "module")

## 📁 Project Structure

```
cornergo-api/
├── src/
│   ├── base/                # Base patterns for controllers/services
│   │   ├── controller.js    # Base CRUD controller operations
│   │   └── service.js       # Base CRUD service operations
│   ├── collections/         # API resources (auto-routed)
│   │   ├── auth/           # Authentication (login/logout)
│   │   ├── products/       # Product catalog management
│   │   ├── sales/          # Sales transactions
│   │   ├── orders/         # Supplier orders with predictive algorithms
│   │   ├── emitteddtes/    # Emitted electronic invoices
│   │   ├── receiveddtes/   # Received supplier invoices
│   │   ├── clients/        # Customer management
│   │   ├── providers/      # Supplier management
│   │   ├── supplies/       # Supply chain items
│   │   ├── users/          # User management
│   │   ├── payments/       # Payment records
│   │   ├── cashmoves/      # Cash register operations
│   │   ├── cafs/           # Tax authority authorization codes
│   │   ├── transfers/      # Bank transfer reconciliation
│   │   └── vouchers/       # Payment terminal vouchers
│   ├── config/             # Application configuration
│   │   ├── database.js     # MongoDB connection
│   │   ├── autoroutes.js   # Automatic route generation
│   │   ├── sentry.js       # Error monitoring
│   │   └── prettyerrors.js # Error formatting
│   ├── middlewares/        # Express middlewares
│   │   ├── authentication.js  # JWT verification
│   │   ├── administration.js  # Admin role check
│   │   ├── upload.js          # File upload handling
│   │   └── error.js           # Error handling
│   ├── tools/              # Utility functions
│   │   ├── auth.js         # JWT token operations
│   │   ├── bcrypt.js       # Password hashing
│   │   ├── moment.js       # Date utilities
│   │   ├── sii.js          # Chilean tax authority integration
│   │   └── statistic.js    # Statistical calculations
│   ├── uploads/            # Temporary file uploads
│   └── index.js           # Application entry point
├── mongodb/                # MongoDB queries and scripts
├── package.json           # Dependencies and scripts
├── Procfile              # Heroku deployment config
├── .env                  # Environment variables (not in repo)
├── .gitignore            # Git ignore rules
├── .prettierrc           # Code formatting rules
└── README.md             # This file
```

## 🏗️ Architecture

### Auto-routing System

Automatic REST endpoint generation from collections directory. Each collection automatically gets:

```javascript
GET    /:collection          // List all documents
GET    /:collection/:id      // Get single document
POST   /:collection          // Create document
POST   /:collection/query    // Query with filters
POST   /:collection/find     // Find one document
PATCH  /:collection/:id      // Update document
PUT    /:collection/:id      // Replace document
DELETE /:collection/:id      // Delete document
```

### Authentication Flow

```
Client Request → JWT Middleware → Verify Token → User Context → Protected Route
                      ↓
                 Invalid Token → 401 Unauthorized
```

### Data Flow

```
API Request → Express Route → Controller → Service → MongoDB
                                                        ↓
Socket.IO Event ← Controller Update ← Service Result ← Mongoose Model
     ↓
All Connected Clients Receive Real-time Update
```

### Service Layer Pattern

Base service operations mapped to all collections:

```javascript
{
  getQueryDocs,     // Advanced querying with filters
  getDocs,          // Get all documents
  getDoc,           // Get by ID
  findDoc,          // Find one by criteria
  createDoc,        // Create new document
  updateDoc,        // Partial update with audit trail
  replaceDoc,       // Full document replacement
  addItem,          // Add to embedded array
  removeItem,       // Remove from embedded array
  deleteDoc         // Delete document
}
```

### Chilean Tax Integration (SII)

```
Sale Transaction → Generate DTE → Get CAF → Create TED → Sign with RSA
                                                              ↓
                                                    Save to Database
                                                              ↓
                                            Increment Folio Number
                                                              ↓
                                              Return to POS Client
```

### MongoDB Aggregation Pipeline

Complex queries for sales analytics and ordering:

```javascript
Sales by Hour → $match (date range)
              → $project (extract hour)
              → $group (sum by hour)
              → $sort (chronological)
              → Results
```

## 🔐 Security Features

- ✅ JWT token-based authentication with 15-day expiration
- ✅ Bcrypt password hashing with salt rounds
- ✅ Role-based access control (Admin/Standard users)
- ✅ Helmet.js security headers
- ✅ CORS with configurable origin whitelist
- ✅ Protected routes with authentication middleware
- ✅ Admin-only endpoints for sensitive operations
- ✅ Input validation and sanitization
- ✅ Secure file upload handling
- ✅ Environment variable configuration
- ✅ Audit trail for all document updates

## 📊 Performance Optimizations

- ⚡ MongoDB aggregation pipelines for complex analytics
- ⚡ Indexed collections (products by code, DTEs by number+RUT)
- ⚡ Lean queries for read-heavy operations (.lean())
- ⚡ Efficient date range queries with moment.js
- ⚡ Asynchronous processing for invoice generation
- ⚡ Connection pooling for database operations
- ⚡ Selective field projection to reduce payload size
- ⚡ Real-time updates without polling (Socket.IO)
- ⚡ Pagination support for large datasets
- ⚡ Caching strategies for frequently accessed data

## 📄 License

Private and Proprietary - All rights reserved.

## 👨‍💻 Author

**Franco Hormazabal**

- Email: francohormazabal@gmail.com
- GitHub: [@francohs](https://github.com/francohs)
- LinkedIn: [franco-hormazabal](https://linkedin.com/in/franco-hormazabal)

## 🙏 Acknowledgments

Built with:

- [Node.js](https://nodejs.org/) - JavaScript runtime
- [Express](https://expressjs.com/) - Fast, unopinionated web framework
- [MongoDB](https://www.mongodb.com/) - NoSQL database
- [Mongoose](https://mongoosejs.com/) - Elegant MongoDB object modeling
- [Socket.IO](https://socket.io/) - Real-time bidirectional event-based communication
- [JWT](https://jwt.io/) - JSON Web Tokens for secure authentication

---

<div align="center">

**Built with ❤️ by Franco Hormazabal**

_Production-proven system with 8+ years of uptime processing 400+ daily transactions_

</div>