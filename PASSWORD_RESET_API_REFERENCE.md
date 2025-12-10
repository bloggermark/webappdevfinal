# Password Reset API Reference

## Overview
Complete API documentation for the password reset feature. Includes both form-based routes (for server-rendered templates) and JSON API routes (for the React frontend).

---

## Form-Based Routes (Backend Admin Panel)

### 1. Forgot Password Page
**GET** `/forgot-password`

Display the forgot password form.

**Parameters:** None

**Response:** HTML page with form

**Example:**
```
GET http://localhost:3000/forgot-password
```

---

### 2. Request Password Reset
**POST** `/forgot-password`

Send a password reset email to the provided email address.

**Parameters (Form Data):**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| email | string | Yes | User's email address |
| _csrf | string | Yes | CSRF token from form |

**Response:** 
- **Success (200):** HTML page with confirmation message
- **Error (400):** HTML page with error message

**Example:**
```bash
curl -X POST http://localhost:3000/forgot-password \
  -d "email=thomaser@masters.edu&_csrf=token123" \
  -H "Content-Type: application/x-www-form-urlencoded"
```

**Errors:**
- "Email is required" - Email field was empty
- "If an account exists..." - Email not found (security message)

---

### 3. Reset Password Page
**GET** `/reset-password`

Display the reset password form with token validation.

**Parameters (Query String):**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| token | string | Yes | Reset token from email link |

**Response:**
- **Valid (200):** HTML form for entering new password
- **Invalid (400):** Error page with message

**Example:**
```
GET http://localhost:3000/reset-password?token=abc123xyz
```

**Errors:**
- "Invalid reset link" - No token provided
- "Invalid or expired reset token" - Token doesn't exist
- "Reset token has expired" - Token older than 1 hour

---

### 4. Confirm Password Reset
**POST** `/reset-password`

Update user's password with a valid reset token.

**Parameters (Form Data):**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| token | string | Yes | Reset token from email |
| password | string | Yes | New password (min 6 chars) |
| confirmPassword | string | Yes | Password confirmation |
| _csrf | string | Yes | CSRF token |

**Response:**
- **Success (200):** HTML page with success message and login link
- **Error (400):** HTML page with error message

**Example:**
```bash
curl -X POST http://localhost:3000/reset-password \
  -d "token=abc123&password=newpass123&confirmPassword=newpass123&_csrf=token123" \
  -H "Content-Type: application/x-www-form-urlencoded"
```

**Errors:**
- "All fields are required" - Missing fields
- "Passwords do not match" - Password mismatch
- "Password must be at least 6 characters" - Too short
- "Invalid or expired reset link" - Invalid token

---

## JSON API Routes (React Frontend)

### 1. Request Password Reset
**POST** `/api/forgot-password`

Request a password reset email. Returns JSON response.

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (Success - 200):**
```json
{
  "message": "If an account exists with that email, a reset link has been sent."
}
```

**Response (Error - 400):**
```json
{
  "error": "Email is required"
}
```

**Example (JavaScript/Fetch):**
```javascript
fetch('http://localhost:3000/api/forgot-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ email: 'thomaser@masters.edu' })
})
.then(r => r.json())
.then(data => console.log(data))
```

**Security Note:** Email existence is not revealed for security. Same response for valid and invalid emails.

---

### 2. Validate Reset Token
**GET** `/api/reset-password/:token`

Validate that a reset token is valid and not expired.

**Parameters (URL):**
| Name | Type | Description |
|------|------|-------------|
| token | string | Reset token to validate |

**Response (Valid - 200):**
```json
{
  "valid": true
}
```

**Response (Invalid - 400):**
```json
{
  "error": "Invalid or expired reset token"
}
```

**Example (JavaScript/Fetch):**
```javascript
fetch('http://localhost:3000/api/reset-password/abc123xyz', {
  method: 'GET',
  credentials: 'include'
})
.then(r => r.json())
.then(data => console.log(data))
```

---

### 3. Reset Password
**POST** `/api/reset-password`

Update user password with a valid reset token. Returns JSON response.

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "token": "abc123xyz",
  "password": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

**Response (Success - 200):**
```json
{
  "message": "Your password has been reset successfully. You can now log in with your new password."
}
```

**Response (Error - 400):**
```json
{
  "error": "Passwords do not match"
}
```

**Possible Errors:**
- "All fields are required" (400)
- "Passwords do not match" (400)
- "Password must be at least 6 characters" (400)
- "Invalid or expired reset link" (400)
- "An error occurred while resetting your password" (400)

**Example (JavaScript/Fetch):**
```javascript
const data = {
  token: 'abc123xyz',
  password: 'newpassword123',
  confirmPassword: 'newpassword123'
};

fetch('http://localhost:3000/api/reset-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify(data)
})
.then(r => r.json())
.then(result => {
  if (result.error) {
    console.error('Error:', result.error);
  } else {
    console.log('Success:', result.message);
  }
})
```

---

## Database Functions

### createPasswordResetToken(email)
Generate a new reset token for an email address.

```javascript
import { database } from './persistent-database.js';

const result = await database.createPasswordResetToken('user@example.com');
// Returns: { token: 'abc123...', userId: 'user1', email: 'user@example.com' }
```

**Throws:**
- "User not found" - Email doesn't exist

---

### validatePasswordResetToken(token)
Validate that a token exists and hasn't expired.

```javascript
const resetToken = await database.validatePasswordResetToken('abc123xyz');
// Returns: { token: 'abc123xyz', userId: 'user1', email: '...', expiresAt: 1234567890 }
```

**Throws:**
- "Invalid or expired reset token" - Token not found
- "Reset token has expired" - Token older than 1 hour

---

### resetUserPassword(token, newPassword)
Update a user's password using a valid reset token.

```javascript
const user = await database.resetUserPassword('abc123xyz', 'newpassword123');
// Returns: User object with updated password (hashed)
```

**Throws:**
- "Invalid or expired reset token" - Token validation failed
- "User not found" - User for token not found

---

## Response Examples

### Successful Password Reset Flow

**1. Request Reset:**
```bash
POST /api/forgot-password
{
  "email": "thomaser@masters.edu"
}
```
Response:
```json
{
  "message": "If an account exists with that email, a reset link has been sent."
}
```

**2. Validate Token:**
```bash
GET /api/reset-password/abc123xyz
```
Response:
```json
{
  "valid": true
}
```

**3. Reset Password:**
```bash
POST /api/reset-password
{
  "token": "abc123xyz",
  "password": "newpass123",
  "confirmPassword": "newpass123"
}
```
Response:
```json
{
  "message": "Your password has been reset successfully. You can now log in with your new password."
}
```

### Error Response Example

**Invalid Token:**
```bash
GET /api/reset-password/invalid_token
```
Response (400):
```json
{
  "error": "Invalid or expired reset token"
}
```

---

## Token Format & Expiration

### Token Format
- Random 32-character string
- Generated with nanoid library
- URL-safe characters

### Token Expiration
- **Lifetime:** 1 hour (3600 seconds)
- **Validation:** Checked on every request
- **Cleanup:** Expired tokens removed during new reset requests

### Example Token in db.json
```json
{
  "token": "abcdefghijklmnopqrstuvwxyz123456",
  "userId": "user123",
  "email": "user@example.com",
  "expiresAt": 1704816000000,
  "createdAt": "2025-01-09T12:00:00.000Z"
}
```

---

## CORS & Credentials

All API endpoints support:
- CORS with credentials
- Cross-origin requests from frontend
- Session cookies with `credentials: 'include'`

**Required Headers for Frontend:**
```javascript
fetch('http://localhost:3000/api/...', {
  credentials: 'include',  // Required for session
  headers: { 'Content-Type': 'application/json' }
})
```

---

## Rate Limiting

Currently **NOT implemented**. For production, consider:
- Limit password reset requests per email (e.g., 3 per hour)
- Limit failed reset attempts (e.g., 5 per token)
- Implement exponential backoff
- Log suspicious activity

---

## Email Configuration

### SendGrid Integration

If configured, emails are sent via SendGrid:

```
Email Subject: "Password Reset Request"
From: (configured SENDGRID_FROM_EMAIL)
To: (user's email)
```

**Email Content:**
```
Password Reset Request

You requested a password reset. Click the link below to reset your password:
[RESET_LINK]

This link will expire in 1 hour.
If you did not request this, please ignore this email.
```

### Development Mode

If `SENDGRID_API_KEY` not set:
```
Reset Link (development mode): http://localhost:3000/reset-password?token=abc123...
```

Link appears in backend console for testing.

---

## Testing Examples

### cURL Commands

**Request Reset:**
```bash
curl -X POST http://localhost:3000/api/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"thomaser@masters.edu"}'
```

**Validate Token:**
```bash
curl http://localhost:3000/api/reset-password/abc123xyz
```

**Reset Password:**
```bash
curl -X POST http://localhost:3000/api/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token":"abc123xyz",
    "password":"newpass123",
    "confirmPassword":"newpass123"
  }'
```

### JavaScript Examples

See examples throughout this document for Fetch API usage.

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-01-09 | Initial implementation |

---

## Support

For issues or questions, refer to:
- `PASSWORD_RESET_TESTING.md` - Testing guide
- `PASSWORD_RESET_IMPLEMENTATION.md` - Implementation details
- `backend/README.md` - Backend documentation
