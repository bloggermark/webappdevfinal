# Password Reset Feature - Testing Guide

## Overview
This document describes how to test the password reset feature in development and production environments.

## Development Environment Setup

### Without SendGrid (Console Logging)
If you don't set the `SENDGRID_API_KEY` environment variable, reset links will be logged to the backend console.

1. Start the backend server:
```powershell
npm run dev
```

2. Open browser to http://localhost:5173 (frontend)

3. On the login form, click "Forgot your password?"

4. Enter an email address (e.g., `thomaser@masters.edu` or `e.thomas0523@gmail.com`)

5. Check the backend console - you'll see:
```
Reset Link (development mode): http://localhost:3000/reset-password?token=abc123xyz...
```

6. Copy the full link and paste it into your browser

7. Enter your new password (minimum 6 characters) and confirm

8. Click "Reset Password"

9. You should see a success message

10. Go back to login and use your new password

### With SendGrid (Email Delivery)

1. Create a SendGrid account at https://sendgrid.com

2. Generate an API key in SendGrid dashboard

3. Create a `.env` file in the `backend/` directory:
```
SENDGRID_API_KEY=SG.your_api_key_here
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
APP_URL=http://localhost:3000
```

4. Restart backend server

5. Test password reset:
   - Click "Forgot your password?"
   - Enter your email
   - Check your email inbox for reset link
   - Click the link in the email
   - Set your new password

## Testing Different User Types

### Test 1: Regular User Password Reset
- Email: `mark@example.com`
- Password: `password123`
- Should be able to reset password and log in with new password

### Test 2: Admin User Password Reset
- Email: `e.thomas0523@gmail.com`
- Password: `password123`
- Should be able to reset password and log in with new password
- After resetting, should still have admin access

### Test 3: Owner User Password Reset
- Email: `thomaser@masters.edu`
- Password: `password123`
- Should be able to reset password and log in with new password
- After resetting, should still have owner/admin access

## Edge Cases to Test

1. **Invalid Token**: 
   - Manually enter a fake token in URL: `http://localhost:3000/reset-password?token=fake123`
   - Should show "Invalid or expired reset link"

2. **Expired Token**:
   - Wait more than 1 hour after requesting reset (or manually edit `db.json` to set `expiresAt` in the past)
   - Try to use the old reset link
   - Should show "Reset token has expired"

3. **Non-existent Email**:
   - Click "Forgot your password?"
   - Enter an email that doesn't exist: `fakeemail@test.com`
   - Should show "If an account exists with that email, a reset link has been sent." (doesn't reveal whether email exists for security)

4. **Password Mismatch**:
   - Request password reset
   - Enter different passwords in "New Password" and "Confirm Password"
   - Should show "Passwords do not match"

5. **Password Too Short**:
   - Request password reset
   - Enter password less than 6 characters
   - Should show "Password must be at least 6 characters"

## Backend Password Reset Routes

### Form-Based Routes (for admin backend panel)
- `GET /forgot-password` — Display forgot password form
- `POST /forgot-password` — Handle form submission
- `GET /reset-password` — Display reset password form
- `POST /reset-password` — Handle password reset

### API Routes (for React frontend)
- `POST /api/forgot-password` — Request password reset
- `GET /api/reset-password/:token` — Validate reset token
- `POST /api/reset-password` — Confirm password reset

## Database Changes

When you test password reset, you'll see changes in `db.json`:

### New resetTokens Array
```json
{
  "users": [...],
  "subscriptions": [],
  "resetTokens": [
    {
      "token": "abc123...",
      "userId": "owner1",
      "email": "thomaser@masters.edu",
      "expiresAt": 1234567890000,
      "createdAt": "2025-01-09T12:00:00.000Z"
    }
  ]
}
```

**Note**: Tokens are automatically cleaned up when:
- A reset password request is made (old tokens removed)
- A password reset is completed (token consumed)
- Time-based cleanup (expired tokens removed)

## Troubleshooting

### "Invalid or expired reset link"
- Check if token is expired (1 hour timeout)
- Verify the token in URL matches one in `db.json`
- Try requesting a new password reset

### "Passwords do not match"
- Make sure both password fields have identical values
- Check for spaces or extra characters

### Password reset link not working in email
- Check SendGrid API key is correct
- Verify `SENDGRID_FROM_EMAIL` is verified in SendGrid dashboard
- Check email spam folder
- Try the console logging approach (remove `SENDGRID_API_KEY` from `.env`)

### Backend console shows no reset link
- Make sure `SENDGRID_API_KEY` is NOT set in `.env`
- Check backend console output in terminal where you ran `npm run dev`
- Look for line starting with "Reset Link (development mode):"

## Performance Notes

- Reset tokens are stored in JSON file (`db.json`)
- For production with many users, consider migrating to a proper database
- Token cleanup is automatic but happens only during:
  - New password reset requests
  - Login attempts
- Consider adding scheduled cleanup for very old tokens
