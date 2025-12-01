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

const router = express.Router(); // Create a router

/**
 * Mount Middleware
 */

// Public files, form data, JSON, CSRF protection, and CORS
router.use(express.static("public"));
router.use(express.static("uploads"));
router.use(bodyParser.urlencoded({ extended: false }));
router.use(express.json());
router.use(cookieParser());
const csrfProtection = csrf({ cookie: true });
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

// Users route
router.get("/users", async (req, res) => {
  try {
    const users = await database.getUsers();
    res.render("users", { users });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// Signup route
router.get("/signup", csrfProtection, async (req, res) => {
  const csrfToken = req.csrfToken();
  try {
    const users = await database.getUsers();
    res.render("signup", { csrfToken, users });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// Create user route
router.post(
  "/users/create",
  upload.single("avatar"),
  csrfProtection,
  async (req, res) => {
    let fileName = null;
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      fileName = `${req.file.filename}${ext}`;
      const fs = await import("fs/promises");
      await fs.rename(req.file.path, path.join(req.file.destination, fileName));
    }
    const userData = {
      ...req.body,
      portrait_img: fileName,
    };
    try {
      await database.addUser(userData);
      res.redirect("/users");
    } catch (error) {
      console.error(error);
      res.status(500).send("Internal Server Error");
    }
  }
);

// Delete user route
router.post("/users/delete/:id", async (req, res) => {
  try {
    await database.removeUser(req.params.id);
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

// Route for CSRF token (when needed)
router.get("/csrf-token", csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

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

export default router;
