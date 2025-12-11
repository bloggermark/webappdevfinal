import "./App.css"
import { useState, useEffect } from "react"
import Newsletter from "./Newsletter"
import Contact from "./Contact"
import Login from "./Login"
import Signup from "./Signup"
<<<<<<< Updated upstream
=======
import ConfirmEmail from "./ConfirmEmail"
>>>>>>> Stashed changes
import Users from "./Users"
import ForgotPassword from "./ForgotPassword"
import ResetPassword from "./ResetPassword"

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState("home")
  const [resetToken, setResetToken] = useState(null)

  useEffect(() => {
<<<<<<< Updated upstream
    // Check if we're on a reset password page
    const params = new URLSearchParams(window.location.search)
    const token = params.get("token")
    if (token) {
      setResetToken(token)
      setCurrentPage("reset-password")
=======
    // Check if we're on a reset password or confirm email page
    const params = new URLSearchParams(window.location.search)
    const token = params.get("token")
    const fullUrl = window.location.href
    
    if (token) {
      // Check which page we're trying to access by looking at the full URL
      if (fullUrl.includes("confirm-email")) {
        setCurrentPage("confirm-email")
      } else if (fullUrl.includes("reset-password")) {
        setResetToken(token)
        setCurrentPage("reset-password")
      } else {
        // Default to reset-password if token exists but page is unclear
        setResetToken(token)
        setCurrentPage("reset-password")
      }
>>>>>>> Stashed changes
    }
    
    checkAuthStatus()
  }, [])

  const checkAuthStatus = () => {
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
  }

  const handleLoginSuccess = (userData) => {
    console.log("Login successful, user:", userData)
    setUser(userData)
    setCurrentPage("home")
  }

  const handleSignupSuccess = (userData) => {
    console.log("Signup successful, user:", userData)
    setUser(userData)
    setCurrentPage("home")
  }

<<<<<<< Updated upstream
=======
  const handleConfirmEmailSuccess = (userData) => {
    console.log("Email confirmed, user:", userData)
    setUser(userData)
    setCurrentPage("home")
  }

>>>>>>> Stashed changes
  const handleLogout = async () => {
    try {
      console.log("Logging out...")
      await fetch("http://localhost:3000/api/logout", {
        method: "POST",
        credentials: "include",
      })
      setUser(null)
      setCurrentPage("home")
      console.log("Logout successful")
    } catch (err) {
      console.error("Logout error:", err)
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  // Render navbar
  const navbar = (
    <nav className="navbar navbar-dark bg-dark" style={{ padding: "1rem" }}>
      <div className="container-fluid" style={{ display: "flex", justifyContent: "flex-end" }}>
        <ul className="navbar-nav" style={{ display: "flex", flexDirection: "row", gap: "2rem", margin: 0 }}>
          {user ? (
            <>
              <li className="nav-item">
                <span className="nav-link" style={{ padding: 0, margin: 0, color: "white" }}>
                  Welcome, <strong>{user.fname}</strong>
                </span>
              </li>
              {user.isAdmin && (
                <li className="nav-item">
                  <a 
                    className="nav-link" 
                    href="http://localhost:3000/users"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ padding: 0, margin: 0, color: "white", textDecoration: "none" }}
                  >
                    Manage Users
                  </a>
                </li>
              )}
              <li className="nav-item">
                <a 
                  className="nav-link" 
                  href="#logout" 
                  onClick={(e) => { e.preventDefault(); handleLogout(); }}
                  style={{ padding: 0, margin: 0, color: "white", cursor: "pointer", textDecoration: "none" }}
                >
                  Logout
                </a>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <a
                  className="nav-link"
                  href="#login"
                  onClick={() => setCurrentPage("login")}
                  style={{ padding: 0, margin: 0, color: "white", textDecoration: "none" }}
                >
                  Login
                </a>
              </li>
              <li className="nav-item">
                <a
                  className="nav-link"
                  href="#signup"
                  onClick={() => setCurrentPage("signup")}
                  style={{ padding: 0, margin: 0, color: "white", textDecoration: "none" }}
                >
                  Sign Up
                </a>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  )

  // Render current page
  let pageContent
  if (!user) {
    // Show login and signup options on home when not logged in
    if (currentPage === "reset-password") {
      pageContent = (
        <div className="mx-auto p-4 bg-gray-50 min-h-screen">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <ResetPassword token={resetToken} onResetSuccess={() => setCurrentPage("home")} />
            </div>
          </div>
        </div>
      )
<<<<<<< Updated upstream
=======
    } else if (currentPage === "confirm-email") {
      pageContent = (
        <div className="mx-auto p-4 bg-gray-50 min-h-screen">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <ConfirmEmail onConfirmSuccess={handleConfirmEmailSuccess} />
            </div>
          </div>
        </div>
      )
>>>>>>> Stashed changes
    } else if (currentPage === "forgot-password") {
      pageContent = (
        <div className="mx-auto p-4 bg-gray-50 min-h-screen">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <ForgotPassword onBackClick={() => setCurrentPage("home")} />
            </div>
          </div>
        </div>
      )
    } else if (currentPage === "signup") {
      pageContent = (
        <div className="mx-auto p-4 bg-gray-50 min-h-screen">
          <h1 className="text-4xl font-bold text-blue-500 mb-4">Create an Account</h1>
          
          <div className="row justify-content-center">
            <div className="col-md-6">
              <Signup onSignupSuccess={handleSignupSuccess} />
              
              <div className="text-center mt-3">
                <p>Already have an account? <a href="#login" onClick={() => setCurrentPage("home")}>Login here</a></p>
              </div>
            </div>
          </div>
          
          <hr className="my-6" />
          <Newsletter />
          <Contact />
        </div>
      )
    } else {
      pageContent = (
        <div className="mx-auto p-4 bg-gray-50 min-h-screen">
          <h1 className="text-4xl font-bold text-blue-500 mb-4">Welcome</h1>
          
          <div className="row justify-content-center">
            <div className="col-md-6">
              <Login 
                onLoginSuccess={handleLoginSuccess}
                onForgotPasswordClick={() => setCurrentPage("forgot-password")}
              />
              
              <div className="text-center mt-3">
                <p>Don't have an account? <a href="#signup" onClick={() => setCurrentPage("signup")}>Sign up here</a></p>
              </div>
            </div>
          </div>

          <hr className="my-6" />
          <Newsletter />
          <Contact />
        </div>
      )
    }
  } else if (currentPage === "users" && user?.isAdmin) {
    pageContent = <Users user={user} />
  } else {
    // User is logged in - show welcome page
    pageContent = (
      <div className="mx-auto p-4 bg-gray-50 min-h-screen">
        <div className="row justify-content-center mb-6">
          <div className="col-md-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h1 className="text-4xl font-bold text-blue-500 mb-4">Welcome!</h1>
              <p className="text-xl text-gray-700 mb-4">
                You have logged in successfully as <strong>{user.email}</strong>.
              </p>
              {user.isAdmin && (
                <p className="text-lg text-green-600 mb-4">
                  <strong>✓ You have admin privileges</strong>
                </p>
              )}
              <p className="text-gray-600">
                Use the navigation above to manage your account or access other features.
              </p>
            </div>
          </div>
        </div>

        <hr className="my-6" />
        <Newsletter />
        <Contact />
      </div>
    )
  }

  return (
    <>
      {navbar}
      {pageContent}
    </>
  )
}

export default App
