# Backend Presentation Guide

## 1. ARCHITECTURE OVERVIEW

### Tech Stack
- **Runtime**: Node.js (JavaScript runtime for server-side execution)
- **Framework**: Express.js (minimal and flexible web framework)
- **Database**: LowDB (lightweight JSON-based database)
- **Port**: 3000 (default, configurable via environment variables)

---

## 2. NODE.JS & EXPRESS.JS ROLES

### Node.js Role
**"Node.js is the JavaScript runtime that allows us to run JavaScript on the server side."**

- Enables JavaScript outside the browser
- Event-driven, non-blocking I/O model
- Perfect for building scalable network applications
- Allows reuse of JavaScript across frontend and backend

### Express.js Role
**"Express.js is the lightweight framework that handles HTTP requests and manages our routing."**

**Key Express Features Used:**
- **Router**: Centralized route management in `route-handlers.js`
- **Middleware**: Stacked for authentication, validation, and cross-cutting concerns
- **View Engine**: Handlebars (.hbs) for server-rendered templates
- **Static Files**: Serving public assets and uploaded files
- **Session Management**: Built-in session handling for user authentication

**Express in Our App:**
```javascript
// Server initialization
app.engine("hbs", engine({ extname: ".hbs" }))
app.set("view engine", "hbs")
app.use(router)  // All routes handled by our custom router
app.listen(PORT) // Server starts on configured port
```

---

## 3. DATABASE SETUP & TECHNOLOGY

### Database Choice: LowDB
**"We chose LowDB for simplicity and rapid development—it's a lightweight JSON database that doesn't require a separate database server."**

### Why LowDB?
✅ **No server setup needed** - Runs locally  
✅ **JSON-based** - Easy to understand and debug  
✅ **Lightweight** - Perfect for learning and prototyping  
✅ **File-based persistence** - Data stored in `db.json`  
⚠️ **Limitations**: Not suitable for large-scale applications (no complex queries, limited concurrency)

### Database Structure
```javascript
{
  "users": [
    {
      id, fname, lname, email, password (bcrypt hashed),
      portrait_img, createdAt, role, isAdmin, isOwner, emailConfirmed
    }
  ],
  "subscriptions": [],
  "resetTokens": [
    { token, userId, email, expiresAt, createdAt }
  ],
  "confirmationTokens": [
    { token, email, expiresAt, createdAt }
  ]
}
```

### Two Database Implementations
**We provide both options in our codebase:**

1. **persistent-database.js** (Primary)
   - Uses `JSONFilePreset` from `lowdb/node`
   - Data persists across server restarts
   - Writes changes to `db.json` file

2. **in-memory-database.js** (Alternative)
   - Data stored in RAM only
   - Faster but lost on server restart
   - Useful for testing scenarios

**Current Setup**: Using persistent database for production-like environment

### Key Database Operations
- **User CRUD**: Create, read, update, delete user accounts
- **Authentication**: Password hashing with bcryptjs
- **Email Confirmation**: Tracking email confirmation tokens
- **Password Reset**: Storing reset tokens with expiration

---

## 4. API DESIGN & SPECIAL ROUTE LOGIC

### API Architecture
**"Our API follows RESTful principles with both traditional routes and AJAX endpoints."**

### Authentication Routes

#### 1. **User Signup** 
```
POST /api/signup
Headers: Content-Type: application/json
Body: { fname, lname, email, password }

Response: 
- User object with email confirmation instructions
- Email sent via SendGrid with confirmation link
```

**Design Decision**: Email confirmation required before account is active (security best practice)

#### 2. **Email Confirmation**
```
GET /api/confirm-email/:token     (Validate token)
POST /api/confirm-email            (Confirm email with token)
```

**Process**:
1. User receives email with confirmation link
2. Token generated using `nanoid`
3. Token expires after 24 hours
4. Only after confirmation can user log in

#### 3. **User Login**
```
POST /api/login
Headers: Content-Type: application/json
Body: { email, password }

Session: Creates secure HTTP-only cookie
```

**Features**:
- Password validation using bcryptjs
- Session-based authentication
- Secure, HTTP-only cookies prevent XSS attacks

#### 4. **Password Reset Flow**
```
POST /api/forgot-password          (Request reset)
GET /api/reset-password/:token     (Validate token)
POST /api/reset-password           (Complete reset)
```

#### 5. **User Management**
```
GET  /users                        (Display all users - Admin only)
POST /users/:id/admin              (Toggle admin status)
POST /users/:id/delete             (Delete user - Admin only)
```

---

## 5. MIDDLEWARE ARCHITECTURE

### Core Middleware Stack (Order Matters!)

```javascript
// 1. Session Management
router.use(session({
  secret: process.env.SESSION_SECRET,
  httpOnly: true,
  maxAge: 24 * 60 * 60 * 1000  // 24 hours
}))

// 2. Static File Serving
router.use(express.static("public"))
router.use(express.static("uploads"))

// 3. Body Parsing
router.use(bodyParser.urlencoded({ extended: false }))
router.use(express.json())

// 4. Cookie Parsing
router.use(cookieParser())

// 5. User Context
router.use((req, res, next) => {
  res.locals.user = req.session?.user || null
  next()
})

// 6. CORS
router.use(cors({
  origin: true,
  credentials: true
}))
```

### Custom Authentication Middleware

```javascript
// Verify user is logged in
const requireAuth = (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({ error: "Unauthorized" })
  }
  next()
}

// Verify user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session?.user?.isAdmin) {
    return res.status(403).json({ error: "Forbidden" })
  }
  next()
}
```

**Usage**: Applied selectively to protected routes
```javascript
router.get("/api/admin/data", requireAuth, requireAdmin, handler)
```

---

## 6. SECURITY & API KEYS

### Environment Variables (.env file)
```
PORT=3000
SESSION_SECRET=your-secret-key-change-in-production
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@example.com
APP_URL=http://localhost:5173
```

**Why use .env?**
- Never hardcode secrets in source code
- Different environments (dev, staging, prod) have different keys
- Prevents accidental credential exposure in git

### Key Security Libraries

#### 1. **bcryptjs** (Password Hashing)
```javascript
import bcrypt from "bcryptjs"

// Hashing password during signup
const hashedPassword = await bcrypt.hash(password, 10)

// Validating password during login
const isValid = await bcrypt.compare(inputPassword, storedHash)
```

**Why bcryptjs?**
- One-way hashing (cannot reverse)
- Salted (random data added before hashing)
- Slowed down intentionally to prevent brute force
- Industry standard for password security

#### 2. **csurf** (CSRF Protection)
```javascript
const csrfProtection = csrf({ cookie: false })

// Can be applied to specific routes to prevent 
// Cross-Site Request Forgery attacks
router.post("/form", csrfProtection, handler)
```

#### 3. **SendGrid API** (Email Service)
```javascript
import sgMail from "@sendgrid/mail"

sgMail.setApiKey(process.env.SENDGRID_API_KEY)

// Sending confirmation emails
await sgMail.send({
  to: email,
  from: process.env.SENDGRID_FROM_EMAIL,
  subject: "Confirm Your Email",
  html: confirmationLinkHTML
})
```

**Why SendGrid?**
- Third-party email delivery (avoids spam folder)
- Transactional emails (sign-ups, password resets)
- Reliability and tracking
- Free tier available for development

#### 4. **nanoid** (Token Generation)
```javascript
import { nanoid } from "nanoid"

const token = nanoid()  // Generates unique 21-char string
```

**Why nanoid?**
- URL-safe random IDs
- Smaller than UUID but collision-resistant
- Used for reset tokens and confirmation tokens

#### 5. **express-session** (Session Management)
```javascript
session({
  secret: process.env.SESSION_SECRET,
  cookie: {
    httpOnly: true,        // JavaScript cannot access (XSS protection)
    sameSite: "lax",       // CSRF protection
    maxAge: 24 * 60 * 60 * 1000
  }
})
```

---

## 7. DESIGN CHOICES EXPLAINED

### Choice 1: Modular Structure

**Files**:
- `server.js` - Express app initialization (minimal)
- `route-handlers.js` - All routes and middleware (904 lines)
- `persistent-database.js` - Database operations
- `in-memory-database.js` - Alternative implementation

**Rationale**: 
- Separation of concerns
- Easier to test and maintain
- Could easily swap database implementations

### Choice 2: Router-Based Architecture

```javascript
// Instead of app.post() in server.js
const router = express.Router()
router.post("/api/signup", handler)
app.use(router)
```

**Benefits**:
- Cleaner main file
- Grouped related routes
- Reusable middleware stack
- Scalable as more routes added

### Choice 3: Email Confirmation Over Auto-Login

**Flow**:
1. User signs up → email confirmation sent
2. User clicks email link → account activated
3. User logs in with credentials

**Why not auto-login after signup?**
- ✅ Verifies valid email address
- ✅ Reduces spam/fake accounts
- ✅ Improves email list quality
- ✅ Industry standard practice

### Choice 4: Dual Authentication Methods

**Session-Based** (Traditional):
- Used for server-rendered Handlebars pages
- Session stored server-side, ID sent as cookie

**API-Based** (Modern):
- JSON responses for frontend framework
- User data returned to React app
- Frontend manages user state

**Why both?**
- Backend can serve both templates and API endpoints
- Flexibility for different client types

### Choice 5: Flexible Database (Two Implementations)

**In-Memory** (Development/Testing):
```javascript
// Fast, no I/O, perfect for unit tests
const db = { users: [], sessions: [] }
```

**Persistent** (Production-like):
```javascript
// Survives restarts, single source of truth
const db = await JSONFilePreset("db.json", initialData)
```

**Benefit**: Switch with one line: `import { database } from "./persistent-database.js"`

### Choice 6: Error Handling Strategy

```javascript
try {
  const user = await database.addUser(...)
  res.json({ success: true, user })
} catch (error) {
  const statusCode = error.message.includes("already exists") ? 400 : 500
  res.status(statusCode).json({ error: error.message })
}
```

**Pattern**:
- Custom error messages from database layer
- Appropriate HTTP status codes (400=client error, 500=server error)
- User-friendly error messages

---

## 8. PRESENTATION TALKING POINTS

### Key Strengths
1. **Security First**: Password hashing, CSRF protection, secure cookies
2. **Real-World Features**: Email verification, password reset, user management
3. **Clean Architecture**: Separation of concerns, modular design
4. **Flexibility**: Two database options, dual authentication methods
5. **Production Ready**: Environment variables, error handling, middleware stack

### Challenges Addressed
- Email delivery (SendGrid)
- Token expiration and validation
- Password security (bcryptjs)
- Session management
- Role-based access control (admin checks)

### What We Learned
- Express.js is powerful but requires careful middleware ordering
- Authentication is complex (sessions vs tokens vs email verification)
- Third-party services (SendGrid) simplify email handling
- Environment variables are essential for security
- Testing different implementations is valuable

---

## 9. FUTURE IMPROVEMENTS

**From LowDB to Production:**
- Migrate to PostgreSQL or MongoDB for scalability
- Add request validation with Joi or Zod
- Implement rate limiting for API endpoints
- Add comprehensive logging
- Use JWT tokens for API authentication
- Docker containerization for deployment

**Enhanced Features:**
- Email templates with better HTML/CSS
- Two-factor authentication (2FA)
- OAuth integration (Google, GitHub login)
- API documentation (Swagger/OpenAPI)
- Database migrations system

---

## 10. RUNNING THE BACKEND

```bash
# Install dependencies
npm install

# Development (with auto-reload)
npm run dev

# Production
npm start

# Server runs on: http://localhost:3000
```

### Environment Setup
1. Create `.env` file in backend root
2. Add SendGrid API key
3. Set SESSION_SECRET to a random string
4. Set APP_URL to your frontend URL

---

## Summary Table

| Aspect | Technology | Why Chosen |
|--------|-----------|-----------|
| **Runtime** | Node.js | Server-side JavaScript execution |
| **Framework** | Express.js | Lightweight, flexible, widely used |
| **Database** | LowDB | Simple, no setup, JSON-based |
| **Password Security** | bcryptjs | Industry standard hashing |
| **Sessions** | express-session | Secure, HTTP-only cookies |
| **Email** | SendGrid | Reliable transactional delivery |
| **Tokens** | nanoid | Short, collision-resistant IDs |
| **CORS** | cors middleware | Cross-origin request handling |

---

**Good luck with your presentation! Focus on the why behind each choice—that's what impresses.**
