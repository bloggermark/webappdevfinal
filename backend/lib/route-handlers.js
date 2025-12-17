import express from "express";
import multer from "multer";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import csrf from "csurf";
import cors from "cors";
import dotenv from "dotenv";
import { database } from "./persistent-database.js"; // or use "./in-memory-database.js"
import path from "path";
import sgMail from "@sendgrid/mail";
import session from "express-session";

const router = express.Router(); // Create a router

/**
 * Mount Middleware
 */

// Session middleware for authentication
router.use(
  session({
    secret: process.env.SESSION_SECRET || "your-secret-key-change-in-production",
    resave: false,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: "lax",
    },
  })
);

// Public files, form data, JSON, CSRF protection, and CORS
router.use(express.static("public"));
router.use(express.static("uploads"));
router.use(bodyParser.urlencoded({ extended: false }));
router.use(express.json());
router.use(cookieParser());

// CSRF protection middleware definition - will be applied selectively
const csrfProtection = csrf({ cookie: false });

// Middleware to pass user to all views
router.use((req, res, next) => {
  if (req.session && req.session.user) {
    res.locals.user = req.session.user;
  } else {
    res.locals.user = null;
  }
  next();
});

router.use(
  cors({
    origin: true, // Allows any origin
    credentials: true,
  })
);

// Configure for multi-part, form-based file uploads
const upload = multer({ dest: "uploads/" });

// configure for handling credentials stored in .env
dotenv.config();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * Middleware
 */

// Check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: "Unauthorized - Please login" });
  }
  next();
};

// Check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session || !req.session.user || !req.session.user.isAdmin) {
    return res.status(403).json({ error: "Forbidden - Admin access required" });
  }
  next();
};

/**
 * Route Definitions
 */

// Home route
router.get("/", async (req, res) => {
  try {
    const users = await database.getUsers();
    res.render("home", { users });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// Users route - ADMIN ONLY
router.get("/users", csrfProtection, requireAdmin, async (req, res) => {
  try {
    const users = await database.getUsers();
    res.render("users", { users, csrfToken: req.csrfToken() });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// Toggle user admin status - Form handler for backend
router.post("/users/:id/admin", requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await database.getUserById(userId);
    
    if (!user) {
      return res.status(404).send("User not found");
    }
    
    // Toggle admin status (user cannot revoke owner's admin status)
    const newAdminStatus = !user.isAdmin;
    await database.setUserAdmin(userId, newAdminStatus, req.session.user.id);
    
    res.redirect("/users");
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// Create new user - Form handler for backend
router.post("/users/create", csrfProtection, requireAdmin, async (req, res) => {
  const { fname, lname, email, password, isAdmin } = req.body;
  const users = await database.getUsers();
  
  // Validate required fields
  if (!fname || !lname || !email || !password) {
    return res.render("users", {
      users,
      error: "All fields are required",
      csrfToken: req.csrfToken()
    });
  }
  
  // Validate password length
  if (password.length < 6) {
    return res.render("users", {
      users,
      error: "Password must be at least 6 characters",
      csrfToken: req.csrfToken()
    });
  }
  
  try {
    const newUser = await database.addUserWithEmail(fname, lname, email, password, null);
    
    // Set admin status if requested
    if (isAdmin === "true" || isAdmin === true) {
      await database.setUserAdmin(newUser.id, true, req.session.user.id);
    }
    
    // Fetch updated users list
    const updatedUsers = await database.getUsers();
    
    return res.render("users", {
      users: updatedUsers,
      success: `User ${fname} ${lname} created successfully`,
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error(error);
    const errorMsg = error.message || "Error creating user";
    return res.render("users", {
      users,
      error: errorMsg,
      csrfToken: req.csrfToken()
    });
  }
});

// NOTE: Signup and Login are now handled via frontend only
// Backend provides API endpoints instead

// Login route (GET) - for backend login form
router.get("/login", csrfProtection, (req, res) => {
  const csrfToken = req.csrfToken();
  res.render("login", { csrfToken });
});

// Login route (POST) - backend form submission
router.post("/login", csrfProtection, async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).render("login", { 
      error: "Email and password are required",
      csrfToken: req.csrfToken()
    });
  }

  try {
    const user = await database.getUserByEmail(email);
    
    if (!user) {
      return res.status(401).render("login", { 
        error: "Invalid email or password",
        csrfToken: req.csrfToken()
      });
    }

    const passwordMatch = await database.verifyPassword(password, user.password);
    
    if (!passwordMatch) {
      return res.status(401).render("login", { 
        error: "Invalid email or password",
        csrfToken: req.csrfToken()
      });
    }

    // Only admins can login to backend
    if (!user.isAdmin) {
      return res.status(403).render("login", { 
        error: "Admin access required",
        csrfToken: req.csrfToken()
      });
    }

    // Set session
    req.session.userId = user.id;
    req.session.user = {
      id: user.id,
      fname: user.fname,
      lname: user.lname,
      email: user.email,
      portrait_img: user.portrait_img,
      isAdmin: user.isAdmin,
      isOwner: user.isOwner,
    };

    res.redirect("/users");
  } catch (error) {
    console.error(error);
    res.status(500).render("login", { 
      error: "An error occurred during login",
      csrfToken: req.csrfToken()
    });
  }
});

// Password reset request page (GET) - public form
router.get("/forgot-password", csrfProtection, (req, res) => {
  const csrfToken = req.csrfToken();
  res.render("forgot-password", { csrfToken });
});

// Password reset request (POST) - sends email with reset link
router.post("/forgot-password", csrfProtection, async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).render("forgot-password", { 
      error: "Email is required",
      csrfToken: req.csrfToken()
    });
  }

  try {
    const resetData = await database.createPasswordResetToken(email);
    
    // Send email with reset link - point to frontend
    const resetLink = `${process.env.APP_URL || 'https://webappdevfinal.napkinberner.com'}/reset-password?token=${resetData.token}`;
    
    const mailOptions = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      subject: 'Password Reset Request',
      html: `
        <h1>Password Reset Request</h1>
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <p>This link will expire in 1 hour.</p>
        <p>If you did not request this, please ignore this email.</p>
      `,
    };

    // Send email using SendGrid if configured
    if (process.env.SENDGRID_API_KEY) {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      await sgMail.send(mailOptions);
    } else {
      // Development mode: log the reset link
      console.log('Reset Link (development mode):', resetLink);
    }
    
    res.render("forgot-password", { 
      success: "If an account exists with that email, a reset link has been sent.",
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error(error);
    // Don't reveal if email exists or not for security
    res.render("forgot-password", { 
      success: "If an account exists with that email, a reset link has been sent.",
      csrfToken: req.csrfToken()
    });
  }
});

// Password reset page (GET) - user enters new password
router.get("/reset-password", csrfProtection, async (req, res) => {
  const { token } = req.query;
  
  if (!token) {
    return res.status(400).render("reset-password", { 
      error: "Invalid reset link",
      csrfToken: req.csrfToken()
    });
  }

  try {
    await database.validatePasswordResetToken(token);
    res.render("reset-password", { token, csrfToken: req.csrfToken() });
  } catch (error) {
    console.error(error);
    res.status(400).render("reset-password", { 
      error: error.message || "Invalid or expired reset link",
      csrfToken: req.csrfToken()
    });
  }
});

// Password reset confirmation (POST) - updates password
router.post("/reset-password", csrfProtection, async (req, res) => {
  const { token, password, confirmPassword } = req.body;
  
  if (!token || !password || !confirmPassword) {
    return res.status(400).render("reset-password", { 
      error: "All fields are required",
      token,
      csrfToken: req.csrfToken()
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).render("reset-password", { 
      error: "Passwords do not match",
      token,
      csrfToken: req.csrfToken()
    });
  }

  if (password.length < 6) {
    return res.status(400).render("reset-password", { 
      error: "Password must be at least 6 characters",
      token,
      csrfToken: req.csrfToken()
    });
  }

  try {
    await database.resetUserPassword(token, password);
    // Redirect to frontend instead of showing success page
    res.redirect(`${process.env.APP_URL || 'https://webappdevfinal.napkinberner.com'}/app?reset=success`);
  } catch (error) {
    console.error(error);
    res.status(400).render("reset-password", { 
      error: error.message || "An error occurred while resetting your password",
      token,
      csrfToken: req.csrfToken()
    });
  }
});

// Signup route (GET) - redirects to home
router.get("/signup", (req, res) => {
  res.redirect("/");
});

// Logout route
router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
    }
    res.redirect("/");
  });
});

// API endpoint to get current user (for frontend)
router.get("/api/current-user", (req, res) => {
  if (req.session && req.session.user) {
    res.json({ user: req.session.user });
  } else {
    res.json({ user: null });
  }
});

// Serve frontend SPA built into public/app
import fs from "fs";
const frontendIndexPath = path.join(process.cwd(), "public", "app", "index.html");

// Use regex to match /app and all nested routes for SPA routing
router.get(/^\/app(?:\/.*)?$/, (req, res) => {
  try {
    if (fs.existsSync(frontendIndexPath)) {
      return res.sendFile(frontendIndexPath);
    }
    return res.status(404).send("Frontend not found");
  } catch (err) {
    console.error(err);
    return res.status(500).send("Error serving frontend");
  }
});

// Serve frontend SPA for /confirm-email route
router.get(/^\/confirm-email(?:\?.*)?$/, (req, res) => {
  try {
    if (fs.existsSync(frontendIndexPath)) {
      return res.sendFile(frontendIndexPath);
    }
    return res.status(404).send("Frontend not found");
  } catch (err) {
    console.error(err);
    return res.status(500).send("Error serving frontend");
  }
});

// Serve frontend SPA for /reset-password route
router.get(/^\/reset-password(?:\?.*)?$/, (req, res) => {
  try {
    if (fs.existsSync(frontendIndexPath)) {
      return res.sendFile(frontendIndexPath);
    }
    return res.status(404).send("Frontend not found");
  } catch (err) {
    console.error(err);
    return res.status(500).send("Error serving frontend");
  }
});

// API endpoint to logout (for frontend)
router.post("/api/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
      return res.status(500).json({ error: "Error logging out" });
    }
    res.json({ message: "Logged out successfully" });
  });
});

// Create user route
router.post(
  "/users/create",
  upload.single("avatar"),
  csrfProtection,
  async (req, res) => {
    const { fname, lname, email, password } = req.body;

    // Validation
    if (!fname || !lname || !email || !password) {
      return res.status(400).render("signup", {
        error: "All fields (first name, last name, email, password) are required",
        csrfToken: req.csrfToken(),
      });
    }

    let fileName = null;
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      fileName = `${req.file.filename}${ext}`;
      const fs = await import("fs/promises");
      await fs.rename(req.file.path, path.join(req.file.destination, fileName));
    }

    try {
      await database.addUserWithEmail(fname, lname, email, password, fileName);
      res.redirect("/login");
    } catch (error) {
      console.error(error);
      const errorMessage = error.message || "An error occurred during signup";
      res.status(400).render("signup", {
        error: errorMessage,
        csrfToken: req.csrfToken(),
      });
    }
  }
);

// Delete user route - ADMIN ONLY, with authorization checks
router.post("/users/:id/delete", requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const requestingUser = req.session.user;

    // Get the user to delete
    const userToDelete = await database.getUserById(userId);
    
    if (!userToDelete) {
      return res.redirect("/users");
    }

    // Prevent deleting owner
    if (userToDelete.isOwner) {
      const users = await database.getUsers();
      return res.render("users", {
        users,
        error: "Cannot delete owner",
        csrfToken: req.csrfToken()
      });
    }

    // Prevent self-deletion
    if (userId === requestingUser.id) {
      const users = await database.getUsers();
      return res.render("users", {
        users,
        error: "Cannot delete yourself",
        csrfToken: req.csrfToken()
      });
    }

    await database.removeUser(userId);
    res.redirect("/users");
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// Favorite user route
router.post("/users/favorite/:id", async (req, res) => {
  try {
    await database.favoriteUser(req.params.id);
    res.redirect("/users");
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// Route for CSRF token (when needed) - NOT protected since we need it to get a token
router.get("/csrf-token", (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// API endpoint to get all users (admin only)
router.get("/api/users", requireAdmin, async (req, res) => {
  try {
    const users = await database.getUsers();
    res.json({ users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// API endpoint to set user admin status
router.post("/api/users/:id/admin", requireAdmin, async (req, res) => {
  try {
    const { isAdmin } = req.body;
    const userId = req.params.id;
    const requestingUserId = req.session.user.id;

    if (userId === requestingUserId) {
      return res.status(400).json({ error: "Cannot change your own admin status" });
    }

    const updatedUser = await database.setUserAdmin(userId, isAdmin, requestingUserId);
    res.json({ user: updatedUser });
  } catch (error) {
    console.error(error);
    res.status(error.message.includes("owner") ? 400 : 500).json({ error: error.message });
  }
});

// API endpoint for frontend login
router.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await database.getUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const passwordMatch = await database.verifyPassword(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Set session
    req.session.userId = user.id;
    req.session.user = {
      id: user.id,
      fname: user.fname,
      lname: user.lname,
      email: user.email,
      portrait_img: user.portrait_img,
      isAdmin: user.isAdmin,
      isOwner: user.isOwner,
    };

    res.json({ user: req.session.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "An error occurred during login" });
  }
});

// API endpoint for frontend signup
router.post("/api/signup", async (req, res) => {
  const { fname, lname, email, password } = req.body;

  if (!fname || !lname || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const newUser = await database.addUserWithEmail(fname, lname, email, password, null);

    // Create confirmation token
    const confirmationData = await database.createEmailConfirmationToken(email);
    
    // Send confirmation email Test
    const confirmationLink = `${process.env.APP_URL || 'https://webappdevfinal.napkinberner.com'}/confirm-email?token=${confirmationData.token}`;
    
    const mailOptions = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      subject: 'Confirm Your Email Address',
      html: `
        <h1>Welcome to Our App!</h1>
        <p>Hi ${fname},</p>
        <p>Thank you for signing up! Please confirm your email address by clicking the link below:</p>
        <p><a href="${confirmationLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Confirm Email</a></p>
        <p>Or copy this link: <a href="${confirmationLink}">${confirmationLink}</a></p>
        <p>This link will expire in 24 hours.</p>
        <p>If you did not create this account, please ignore this email.</p>
      `,
    };

    // Send email using SendGrid if configured
    if (process.env.SENDGRID_API_KEY) {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      await sgMail.send(mailOptions);
    } else {
      // Development mode: log the confirmation link
      console.log('Confirmation Link (development mode):', confirmationLink);
    }
    
    res.json({ 
      message: "Signup successful! Please check your email to confirm your account.",
      user: {
        id: newUser.id,
        fname: newUser.fname,
        lname: newUser.lname,
        email: newUser.email,
        emailConfirmed: newUser.emailConfirmed,
      }
    });
  } catch (error) {
    console.error(error);
    const statusCode = error.message.includes("already exists") ? 400 : 500;
    res.status(statusCode).json({ error: error.message });
  }
});

// API endpoint for admins to create users
router.post("/api/users/create", requireAdmin, async (req, res) => {
  try {
    const { fname, lname, email, password } = req.body;

    if (!fname || !lname || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newUser = await database.addUserWithEmail(fname, lname, email, password, null);
    res.json({ user: newUser });
  } catch (error) {
    console.error(error);
    const statusCode = error.message.includes("already exists") ? 400 : 500;
    res.status(statusCode).json({ error: error.message });
  }
});

// API endpoint for admins to delete users
router.delete("/api/users/:id", requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const requestingUser = req.session.user;

    // Prevent deleting owner
    const userToDelete = (await database.getUsers()).find((u) => u.id === userId);
    if (userToDelete && userToDelete.isOwner) {
      return res.status(400).json({ error: "Cannot delete owner" });
    }

    // Prevent self-deletion
    if (userId === requestingUser.id) {
      return res.status(400).json({ error: "Cannot delete yourself" });
    }

    await database.removeUser(userId);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// API endpoint to get all users (admin only)
router.post("/api/journal-signup", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Please provide an email address." });
  }

  // Normalize email for comparison
  const normalized = String(email).trim().toLowerCase();

  // Check for an existing subscription (case-insensitive)
  try {
    const existing = (await database.getSubscriptions()) || [];
    const found = existing.find((s) => String(s.email).trim().toLowerCase() === normalized);
    if (found) {
      // Inform the user they are already subscribed and do not re-save/send
      return res.status(200).json({ message: "You are already subscribed." });
    }
  } catch (err) {
    console.error("Failed to check existing subscriptions:", err);
    // If checking fails, continue to attempt to add subscription below
  }

  // Persist the subscription locally (so it's visible in db.json)
  try {
    await database.addSubscription(email);
  } catch (err) {
    console.error("Failed to save subscription locally:", err);
    // proceed to attempt SendGrid send even if local save fails
  }

  const msg = {
    to: email,
    from: "thomaser@masters.edu", // your verified SendGrid sender email
    subject: "Thanks for subscribing!",
    text: "Thank you for signing up for our newsletter!",
    html: "<strong>Thank you for signing up for our newsletter!</strong>",
  };
  try {
    await sgMail.send(msg);
    res.json({ message: "Subscription successful!" });
  } catch (error) {
    console.error("SendGrid error (journal-signup):", error);
    // Try to extract friendly message from SendGrid response
    let userMessage = "Error subscribing. Please try again later.";
    if (error && error.response && error.response.body) {
      const body = error.response.body;
      if (body.errors && Array.isArray(body.errors)) {
        userMessage = body.errors.map((e) => e.message).join("; ");
      } else if (body.message) {
        userMessage = body.message;
      }
    } else if (error && error.code === 401) {
      userMessage = "SendGrid authorization failed. Check your SENDGRID_API_KEY.";
    }
    res.status(502).json({ message: userMessage });
  }
});

// Return current subscriptions (JSON)
router.get("/api/subscriptions", async (req, res) => {
  try {
    const subs = await database.getSubscriptions();
    res.json({ subscriptions: subs });
  } catch (err) {
    console.error("Error fetching subscriptions:", err);
    res.status(500).json({ message: "Error fetching subscriptions." });
  }
});

// Contact form route (CSRF protected)
router.post("/api/contact", csrfProtection, async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: "Please provide name, email and message." });
  }

  const toEmail = process.env.SENDGRID_RECEIVER || "thomaser@masters.edu";
  const fromEmail = process.env.SENDGRID_SENDER || "no-reply@example.com";

  const msg = {
    to: toEmail,
    from: fromEmail,
    subject: `Website contact from ${name}`,
    text: `${message}\n\nFrom: ${name} <${email}>`,
    html: `<p>${message.replace(/\n/g, "<br />")}</p><p>From: <strong>${name}</strong> &lt;${email}&gt;</p>`,
  };

  try {
    await sgMail.send(msg);
    res.status(200).json({ message: "Your message has been sent. Thank you!" });
  } catch (error) {
    console.error("SendGrid error:", error);
    res.status(500).json({ message: "Error sending message. Please try again later." });
  }
});

// API endpoint for password reset request
router.post("/api/forgot-password", async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const resetData = await database.createPasswordResetToken(email);
    
    // Send email with reset link
    const resetLink = `${process.env.APP_URL || 'https://webappdevfinal.napkinberner.com'}/reset-password?token=${resetData.token}`;
    
    const mailOptions = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      subject: 'Password Reset Request',
      html: `
        <h1>Password Reset Request</h1>
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <p>This link will expire in 1 hour.</p>
        <p>If you did not request this, please ignore this email.</p>
      `,
    };

    // Send email using SendGrid if configured
    if (process.env.SENDGRID_API_KEY) {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      await sgMail.send(mailOptions);
    } else {
      // Development mode: log the reset link
      console.log('Reset Link (development mode):', resetLink);
    }
    
    // Don't reveal if email exists or not for security
    res.json({ message: "If an account exists with that email, a reset link has been sent." });
  } catch (error) {
    console.error(error);
    // Don't reveal if email exists or not for security
    res.json({ message: "If an account exists with that email, a reset link has been sent." });
  }
});

// API endpoint for password reset validation
router.get("/api/reset-password/:token", async (req, res) => {
  const { token } = req.params;
  
  try {
    await database.validatePasswordResetToken(token);
    res.json({ valid: true });
  } catch (error) {
    res.status(400).json({ error: error.message || "Invalid or expired reset link" });
  }
});

// API endpoint to validate email confirmation token
router.get("/api/confirm-email/:token", async (req, res) => {
  const { token } = req.params;
  
  try {
    await database.validateEmailConfirmationToken(token);
    res.json({ valid: true });
  } catch (error) {
    res.status(400).json({ error: error.message || "Invalid or expired confirmation link" });
  }
});

// API endpoint for email confirmation
router.post("/api/confirm-email", async (req, res) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({ error: "Confirmation token is required" });
  }

  try {
    const user = await database.confirmUserEmail(token);
    
    // Set session
    req.session.userId = user.id;
    req.session.user = {
      id: user.id,
      fname: user.fname,
      lname: user.lname,
      email: user.email,
      portrait_img: user.portrait_img,
      isAdmin: user.isAdmin,
      isOwner: user.isOwner,
      emailConfirmed: user.emailConfirmed,
    };

    res.json({ 
      message: "Email confirmed successfully! You can now log in.",
      user: req.session.user 
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message || "An error occurred while confirming your email" });
  }
});

// API endpoint for password reset confirmation
router.post("/api/reset-password", async (req, res) => {
  const { token, password, confirmPassword } = req.body;
  
  if (!token || !password || !confirmPassword) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Passwords do not match" });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  try {
    await database.resetUserPassword(token, password);
    res.json({ message: "Your password has been reset successfully. You can now log in with your new password." });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message || "An error occurred while resetting your password" });
  }
});

export default router;
