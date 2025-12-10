import { nanoid } from "nanoid"
const users = [
]
const subscriptions = []

async function getUsers() {
  return users
}

async function addUser(user) {
  user.id = nanoid(5)
  users.push(user)
}

async function removeUser(id) {
  const index = users.findIndex((user) => user.id === id)
  users.splice(index, 1)
}

async function favoriteUser(id) {
  const index = users.findIndex((user) => user.id === id)
  users[index].isFavorite = !users[index].isFavorite
}

async function getSubscriptions() {
  return subscriptions
}

async function addSubscription(email) {
  const subscription = {
    id: nanoid(6),
    email,
    createdAt: new Date().toISOString(),
  }
  subscriptions.push(subscription)
  return subscription
}

export const database = {
  getUsers,
  addUser,
  removeUser,
  favoriteUser,
  getSubscriptions,
  addSubscription,
}
