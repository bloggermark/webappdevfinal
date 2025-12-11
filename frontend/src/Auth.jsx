import { useState, useEffect } from "react"

function Auth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch current user from backend
    fetch("http://localhost:3000/api/current-user", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user)
        setLoading(false)
      })
      .catch((err) => {
        console.error("Error fetching current user:", err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <div className="text-center text-gray-500">Loading...</div>
  }

  return (
    <div className="auth-section mb-6 p-4 bg-white rounded-lg shadow">
      {user ? (
        <div>
          <p className="text-lg">
            Welcome, <strong>{user.fname} {user.lname}</strong>!
          </p>
          <p className="text-sm text-gray-600">{user.email}</p>
          <div className="mt-3">
            <a href="http://localhost:3000/users" className="btn btn-primary mr-2">
              View All Users
            </a>
            <a href="http://localhost:3000/logout" className="btn btn-secondary">
              Logout
            </a>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-lg mb-3">Not logged in</p>
          <a href="http://localhost:3000/login" className="btn btn-primary mr-2">
            Login
          </a>
          <a href="http://localhost:3000/signup" className="btn btn-secondary">
            Sign Up
          </a>
        </div>
      )}
    </div>
  )
}

export default Auth
