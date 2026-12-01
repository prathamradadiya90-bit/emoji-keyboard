# Emoji Keyword App (Node.js API)

A clean, modular, DRY, and production-ready Node.js REST API template built with Express, modern ES modules, centralized error handling, and robust separation of concerns.

---

## 📁 Project Structure

```text
.
├── .editorconfig          # Consistent editor formatting rules
├── .env.example           # Example environment variables template
├── .env                   # Local environment variables
├── .gitignore             # Standard Git ignore rules
├── package.json           # Node.js project manifest & scripts
├── README.md              # Project documentation
├── src/
│   ├── config/            # Centralized environment configuration
│   │   └── env.js
│   ├── constants/         # Constant enumerations (HTTP status codes, etc.)
│   │   └── httpStatusCodes.js
│   ├── controllers/       # HTTP request handlers
│   │   ├── emoji.controller.js
│   │   └── health.controller.js
│   ├── middlewares/       # Express middlewares
│   │   ├── errorHandler.js      # Global centralized error handler
│   │   └── notFoundHandler.js   # 404 Not Found handler
│   ├── routes/            # Express route declarations
│   │   ├── emoji.routes.js
│   │   ├── health.routes.js
│   │   └── index.js             # Root API router (/api/v1)
│   ├── services/          # Business logic layer (isolated from req/res)
│   │   ├── emoji.service.js
│   │   └── health.service.js
│   ├── utils/             # Reusable helper functions & classes
│   │   ├── apiError.js          # Custom operational error class
│   │   ├── apiResponse.js       # Standardized response wrapper
│   │   ├── asyncHandler.js      # DRY async controller wrapper
│   │   └── logger.js            # Structured console logger
│   ├── app.js             # Express app setup, middlewares, and routes
│   └── server.js          # Application entrypoint & graceful shutdown
└── tests/
    └── app.test.js        # Native Node.js test suite
```

---

## 🚀 Key Architectural Principles

1. **DRY & Standardized Responses**:
   - `ApiResponse` ensures all successful JSON responses share a standard contract:
     ```json
     { "success": true, "statusCode": 200, "message": "...", "data": ... }
     ```
   - `ApiError` & `errorHandler` ensure all error responses share an identical contract:
     ```json
     { "success": false, "statusCode": 404, "message": "...", "errors": [] }
     ```
2. **No Repetitive Try-Catch**:
   - `asyncHandler` wraps asynchronous controllers to catch rejected promises and forward them directly to the centralized error handler.
3. **Decoupled Layers (Controller-Service-Route)**:
   - **Routes**: Define URL endpoints and attach controllers.
   - **Controllers**: Handle HTTP parameter extraction and response dispatching.
   - **Services**: Pure business logic, independent of Express `req` and `res`.
4. **Resilient Server Lifecycle**:
   - `server.js` handles `SIGTERM`, `SIGINT`, unhandled rejections, and uncaught exceptions with graceful shutdown timeouts.
5. **Decoupled App and Server**:
   - `app.js` is exported without listening on a port, allowing tests to run against ephemeral ports without conflicts.

---

## 🛠️ Scripts & Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server with live reload (`--watch` mode) |
| `npm start` | Start server in production mode |
| `npm test` | Run automated test suite with Node's native test runner |

---

## 📡 API Endpoints

### Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API status and endpoint directory |
| `GET` | `/api/v1/health` | Service health status, uptime, and memory usage |
| `GET` | `/api/v1/emojis` | Get all emojis |
| `GET` | `/api/v1/emojis?q={query}` | Search emojis by keyword or name |
| `GET` | `/api/v1/emojis/:id` | Get emoji by ID |
| `POST` | `/api/v1/emojis` | Add a new emoji keyword mapping |

#### Sample Request to create emoji:
```bash
curl -X POST http://localhost:3000/api/v1/emojis \
  -H "Content-Type: application/json" \
  -d '{"emoji": "🎯", "name": "Target", "keywords": ["goal", "focus", "bullseye"]}'
```

---

## ⚙️ Environment Variables

Defined in `.env` (refer to `.env.example`):

- `NODE_ENV`: Runtime environment (`development`, `production`, `test`)
- `PORT`: HTTP port to bind (default: `3000`)
- `HOST`: Host interface (default: `0.0.0.0`)
- `API_PREFIX`: Base route for API (default: `/api/v1`)
- `CORS_ORIGIN`: Allowed origins for CORS (default: `*`)
