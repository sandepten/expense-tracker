# Expense Tracker

A full-stack MERN application for tracking personal expenses with CSV export functionality using Node.js streams.

## Problem Statement

Personal finance management is challenging without proper tracking. This application helps users:
- Record and categorize daily expenses
- View expense history with pagination
- Export all expense data as CSV without memory issues (streaming)

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Node.js, Express.js, MongoDB, TypeScript |
| Module System | ECMAScript Modules (`"type": "module"`) |
| Frontend | React.js (TypeScript), Vite |
| Authentication | JWT (JSON Web Tokens) |
| Database | MongoDB (Docker) |

## Folder Structure

```
.
├── compose.yml              # Docker compose for MongoDB
├── backend/
│   ├── src/
│   │   ├── config.ts        # Environment configuration
│   │   ├── db.ts            # Database connection
│   │   ├── index.ts         # Express app entry point
│   │   ├── controllers/     # Request handlers
│   │   │   ├── auth.controller.ts
│   │   │   └── expense.controller.ts
│   │   ├── middleware/      # Express middleware
│   │   │   ├── auth.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   └── logger.middleware.ts
│   │   ├── models/          # Mongoose schemas
│   │   │   ├── user.model.ts
│   │   │   └── expense.model.ts
│   │   ├── routes/          # API routes
│   │   │   ├── auth.routes.ts
│   │   │   └── expense.routes.ts
│   │   └── services/        # Business logic
│   │       ├── auth.service.ts
│   │       └── expense.service.ts
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── api/             # API client functions
    │   ├── components/      # Reusable components
    │   ├── context/         # React context (Auth)
    │   ├── pages/           # Page components
    │   ├── types/           # TypeScript types
    │   └── App.tsx          # Main app with routing
    ├── package.json
    └── vite.config.ts
```

## Authentication Flow

1. **Signup**: User provides name, email, and password. Password is hashed with bcrypt before storing.
2. **Login**: User provides email and password. Server validates credentials and returns a JWT token.
3. **Protected Routes**: Frontend stores JWT in localStorage. Each API request includes the token in the `Authorization: Bearer <token>` header.
4. **Token Verification**: Backend middleware extracts and verifies the JWT. Invalid/expired tokens return 401.
5. **Data Isolation**: All expense queries filter by `userId` from the verified token, ensuring users only access their own data.

## Streaming Use Case

The CSV export feature uses Node.js Readable Streams to handle large datasets efficiently:

**Problem**: Loading all expenses into memory for export could crash the server with large datasets.

**Solution**: 
- Backend uses MongoDB cursor to iterate documents one at a time
- Custom Readable stream emits CSV lines as chunks
- Response is piped directly to the HTTP response with `Transfer-Encoding: chunked`
- Frontend uses `ReadableStream` API to progressively receive chunks

```typescript
// Backend: Creates a stream from MongoDB cursor
getExportStream(userId: string): Readable {
  const cursor = Expense.find({ userId }).cursor();
  return new Readable({
    async read() {
      const doc = await cursor.next();
      if (doc) this.push(csvLine);
      else this.push(null); // End stream
    }
  });
}
```

This approach:
- Never loads full dataset into memory
- Supports exports of any size
- Provides progress feedback to users

## Getting Started

### Prerequisites
- Node.js 18+
- Docker

### Setup

1. Start MongoDB:
```bash
docker compose up -d
```

2. Setup Backend:
```bash
cd backend
cp .env.example .env  # or create .env with required variables
npm install
npm run dev
```

3. Setup Frontend:
```bash
cd frontend
npm install
npm run dev
```

4. Open http://localhost:5173

### Environment Variables (Backend)

```
PORT=5000
MONGODB_URI=mongodb://admin:password123@localhost:27017/expense-tracker?authSource=admin
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

## API Endpoints

### Auth
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Expenses (all protected)
- `GET /api/expenses` - List expenses (paginated)
- `POST /api/expenses` - Create expense
- `GET /api/expenses/:id` - Get single expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/export` - Export as CSV (streaming)
