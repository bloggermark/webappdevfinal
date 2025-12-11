import { JSONFilePreset } from "lowdb/node"
import { nanoid } from "nanoid"
import bcrypt from "bcryptjs"

const initialData = {
  users: [

    {
      fname: "Ethan",
      lname: "Thomas",
      portrait_img: null,
      id: "owner1",
      isFavorite: false,
      email: "thomaser@masters.edu",
      password: "$2a$10$YIjlrJZnpBtP6FKb1l4tCOdAVjbqQWZV6YyWp1nR8Z7hXzL.X.EjW", // hashed "password123"
      createdAt: new Date().toISOString(),
      role: "owner",
      isAdmin: true,
      isOwner: true,
<<<<<<< Updated upstream
=======
      emailConfirmed: true,
>>>>>>> Stashed changes
    },
    {
      fname: "Edward",
      lname: "Thomas",
      portrait_img: null,
      id: "admin1",
      isFavorite: false,
      email: "e.thomas0523@gmail.com",
      password: "$2a$10$YIjlrJZnpBtP6FKb1l4tCOdAVjbqQWZV6YyWp1nR8Z7hXzL.X.EjW", // hashed "password123"
      createdAt: new Date().toISOString(),
      role: "admin",
      isAdmin: true,
      isOwner: false,
<<<<<<< Updated upstream
=======
      emailConfirmed: true,
>>>>>>> Stashed changes
    },
  ],
  subscriptions: [],
  resetTokens: [],
<<<<<<< Updated upstream
=======
  confirmationTokens: [],
>>>>>>> Stashed changes
}

// Initialize the database
let db = await JSONFilePreset("db.json", initialData)

// Ensure users array exists
if (!db.data.users) {
  db.data.users = initialData.users
  await db.write()
}

// Ensure subscriptions array exists
if (!db.data.subscriptions) {
  db.data.subscriptions = initialData.subscriptions
  await db.write()
}

// Ensure resetTokens array exists
if (!db.data.resetTokens) {
  db.data.resetTokens = []
  await db.write()
}

<<<<<<< Updated upstream
=======
// Ensure confirmationTokens array exists
if (!db.data.confirmationTokens) {
  db.data.confirmationTokens = []
  await db.write()
}

>>>>>>> Stashed changes
async function getUsers() {
  await db.read()
  return db.data.users
}

async function getSubscriptions() {
  await db.read()
  return db.data.subscriptions || []
}

async function addSubscription(email) {
  await db.read()
  db.data.subscriptions = db.data.subscriptions || []
  const subscription = {
    id: nanoid(6),
    email,
    createdAt: new Date().toISOString(),
  }
  db.data.subscriptions.push(subscription)
  await db.write()
  return subscription
}

async function addUser(user) {
  await db.read()
  user.id = nanoid(5)
  db.data.users.push(user)
  await db.write()
}

async function removeUser(id) {
  await db.read()
  const index = db.data.users.findIndex((user) => user.id === id)
  db.data.users.splice(index, 1)
  await db.write()
}

async function favoriteUser(id) {
  await db.read()
  const index = db.data.users.findIndex((user) => user.id === id)
  db.data.users[index].isFavorite = !db.data.users[index].isFavorite
  await db.write()
}

async function getUserByEmail(email) {
  await db.read()
  return db.data.users.find((user) => user.email === email)
}

async function getUserById(id) {
  await db.read()
  return db.data.users.find((user) => user.id === id)
}

async function verifyPassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword)
}

async function hashPassword(plainPassword) {
  return await bcrypt.hash(plainPassword, 10)
}

async function updateUserPassword(id, newPassword) {
  await db.read()
  const hashedPassword = await hashPassword(newPassword)
  const user = db.data.users.find((u) => u.id === id)
  if (user) {
    user.password = hashedPassword
    await db.write()
    return user
  }
  return null
}

async function addUserWithEmail(fname, lname, email, password, portrait_img = null) {
  await db.read()
  // Check if email already exists
  const existingUser = db.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  if (existingUser) {
    throw new Error("Email already exists")
  }
  
  const hashedPassword = await hashPassword(password)
  const user = {
    id: nanoid(5),
    fname,
    lname,
    email: email.toLowerCase(),
    password: hashedPassword,
    portrait_img: portrait_img || null,
    createdAt: new Date().toISOString(),
    isFavorite: false,
    role: "user",
    isAdmin: false,
    isOwner: false,
<<<<<<< Updated upstream
=======
    emailConfirmed: false,
>>>>>>> Stashed changes
  }
  db.data.users.push(user)
  await db.write()
  return user
}

async function setUserAdmin(userId, isAdmin, byUserId) {
  await db.read()
  const targetUser = db.data.users.find((u) => u.id === userId)
  const requestingUser = db.data.users.find((u) => u.id === byUserId)
  
  if (!targetUser) {
    throw new Error("User not found")
  }
  
  if (!requestingUser || !requestingUser.isAdmin) {
    throw new Error("Only admins can manage user roles")
  }
  
  // Prevent removing owner status
  if (targetUser.isOwner && !isAdmin) {
    throw new Error("Cannot remove admin status from owner")
  }
  
  targetUser.isAdmin = isAdmin
  targetUser.role = isAdmin ? "admin" : "user"
  await db.write()
  return targetUser
}

async function createPasswordResetToken(email) {
  await db.read()
  const user = db.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  
  if (!user) {
    throw new Error("User not found")
  }
  
  // Generate a random token
  const token = nanoid(32)
  const expiresAt = Date.now() + 3600000 // 1 hour expiration
  
  // Store the reset token
  db.data.resetTokens = db.data.resetTokens || []
  db.data.resetTokens.push({
    token,
    userId: user.id,
    email: user.email,
    expiresAt,
    createdAt: new Date().toISOString(),
  })
  
  // Remove expired tokens
  db.data.resetTokens = db.data.resetTokens.filter((rt) => rt.expiresAt > Date.now())
  
  await db.write()
  return { token, userId: user.id, email: user.email }
}

async function validatePasswordResetToken(token) {
  await db.read()
  const resetToken = db.data.resetTokens.find((rt) => rt.token === token)
  
  if (!resetToken) {
    throw new Error("Invalid or expired reset token")
  }
  
  if (resetToken.expiresAt < Date.now()) {
    // Remove expired token
    db.data.resetTokens = db.data.resetTokens.filter((rt) => rt.token !== token)
    await db.write()
    throw new Error("Reset token has expired")
  }
  
  return resetToken
}

async function resetUserPassword(token, newPassword) {
  await db.read()
  const resetToken = await validatePasswordResetToken(token)
  
  const user = db.data.users.find((u) => u.id === resetToken.userId)
  if (!user) {
    throw new Error("User not found")
  }
  
  // Hash the new password
  const hashedPassword = await hashPassword(newPassword)
  user.password = hashedPassword
  
  // Remove the used token
  db.data.resetTokens = db.data.resetTokens.filter((rt) => rt.token !== token)
  
  await db.write()
  return user
}

<<<<<<< Updated upstream
=======
async function createEmailConfirmationToken(email) {
  await db.read()
  const user = db.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  
  if (!user) {
    throw new Error("User not found")
  }
  
  // Generate a random token
  const token = nanoid(32)
  const expiresAt = Date.now() + 24 * 3600000 // 24 hours expiration
  
  // Store the confirmation token
  db.data.confirmationTokens = db.data.confirmationTokens || []
  db.data.confirmationTokens.push({
    token,
    userId: user.id,
    email: user.email,
    expiresAt,
    createdAt: new Date().toISOString(),
  })
  
  // Remove expired tokens
  db.data.confirmationTokens = db.data.confirmationTokens.filter((ct) => ct.expiresAt > Date.now())
  
  await db.write()
  return { token, userId: user.id, email: user.email }
}

async function validateEmailConfirmationToken(token) {
  await db.read()
  const confirmationToken = db.data.confirmationTokens.find((ct) => ct.token === token)
  
  if (!confirmationToken) {
    throw new Error("Invalid or expired confirmation token")
  }
  
  if (confirmationToken.expiresAt < Date.now()) {
    // Remove expired token
    db.data.confirmationTokens = db.data.confirmationTokens.filter((ct) => ct.token !== token)
    await db.write()
    throw new Error("Confirmation token has expired")
  }
  
  return confirmationToken
}

async function confirmUserEmail(token) {
  await db.read()
  const confirmationToken = await validateEmailConfirmationToken(token)
  
  const user = db.data.users.find((u) => u.id === confirmationToken.userId)
  if (!user) {
    throw new Error("User not found")
  }
  
  // Mark email as confirmed
  user.emailConfirmed = true
  
  // Remove the used token
  db.data.confirmationTokens = db.data.confirmationTokens.filter((ct) => ct.token !== token)
  
  await db.write()
  return user
}

>>>>>>> Stashed changes
export const database = {
  getUsers,
  addUser,
  removeUser,
  favoriteUser,
  getSubscriptions,
  addSubscription,
  getUserByEmail,
  getUserById,
  verifyPassword,
  hashPassword,
  updateUserPassword,
  addUserWithEmail,
  setUserAdmin,
  createPasswordResetToken,
  validatePasswordResetToken,
  resetUserPassword,
<<<<<<< Updated upstream
=======
  createEmailConfirmationToken,
  validateEmailConfirmationToken,
  confirmUserEmail,
>>>>>>> Stashed changes
}
