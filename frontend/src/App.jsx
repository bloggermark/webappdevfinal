import "./App.css"
import { useState, useEffect } from "react"
import Newsletter from "./Newsletter"
import Contact from "./Contact"
import Login from "./Login"
import Signup from "./Signup"
import ConfirmEmail from "./ConfirmEmail"
import Users from "./Users"
import ForgotPassword from "./ForgotPassword"
import ResetPassword from "./ResetPassword"

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState("home")
  const [resetToken, setResetToken] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get("token")
    const fullUrl = window.location.href

    if (token) {
      if (fullUrl.includes("confirm-email")) {
        setCurrentPage("confirm-email")
      } else if (fullUrl.includes("reset-password")) {
        setResetToken(token)
        setCurrentPage("reset-password")
      } else {
        setResetToken(token)
        setCurrentPage("reset-password")
      }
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
    setUser(userData)
    setCurrentPage("home")
  }

  const handleConfirmEmailSuccess = (userData) => {
    setUser(userData)
    setCurrentPage("home")
  }

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:3000/api/logout", {
        method: "POST",
        credentials: "include",
      })
      setUser(null)
      setCurrentPage("home")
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

  // NAVBAR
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
                  onClick={(e) => {
                    e.preventDefault()
                    handleLogout()
                  }}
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

  // PAGE CONTENT
  let pageContent

  if (!user) {
    // RESET PASSWORD
    if (currentPage === "reset-password") {
      pageContent = (
        <div className="mx-auto p-4 min-h-screen">
          <div className="row justify-content-center">
            <div className="col-md-6 glass-card">
              <ResetPassword token={resetToken} onResetSuccess={() => setCurrentPage("home")} />
            </div>
          </div>
        </div>
      )
    }

    // CONFIRM EMAIL
    else if (currentPage === "confirm-email") {
      pageContent = (
        <div className="mx-auto p-4 min-h-screen">
          <div className="row justify-content-center">
            <div className="col-md-6 glass-card">
              <ConfirmEmail onConfirmSuccess={handleConfirmEmailSuccess} />
            </div>
          </div>
        </div>
      )
    }

    // FORGOT PASSWORD
    else if (currentPage === "forgot-password") {
      pageContent = (
        <div className="mx-auto p-4 min-h-screen">
          <div className="row justify-content-center">
            <div className="col-md-6 glass-card">
              <ForgotPassword onBackClick={() => setCurrentPage("home")} />
            </div>
          </div>
        </div>
      )
    }

    // SIGNUP PAGE
    else if (currentPage === "signup") {
      pageContent = (
        <div className="mx-auto p-4 min-h-screen">
          <h1 className="text-4xl font-bold text-white mb-4">Create an Account</h1>

          <div className="row justify-content-center">
            <div className="col-md-6 glass-card">
              <Signup />

              <div className="text-center mt-3">
                <p>
                  Already have an account?{" "}
                  <a href="#login" onClick={() => setCurrentPage("home")}>
                    Login here
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* SIDE-BY-SIDE NEWSLETTER + CONTACT */}
          <div className="forms-wrapper">
            <div className="glass-card">
              <Newsletter />
            </div>
            <div className="glass-card">
              <Contact />
            </div>
          </div>
        </div>
      )
    }

    // HOME (not logged in)
    else {
      pageContent = (
        <div className="mx-auto p-4 min-h-screen">
          <h1 className="text-4xl font-bold text-white mb-4">Welcome</h1>

          <div className="row justify-content-center">
            <div className="col-md-6 glass-card">
              <Login
                onLoginSuccess={handleLoginSuccess}
                onForgotPasswordClick={() => setCurrentPage("forgot-password")}
              />

              <div className="text-center mt-3">
                <p>
                  Don't have an account?{" "}
                  <a href="#signup" onClick={() => setCurrentPage("signup")}>
                    Sign up here
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* SIDE-BY-SIDE NEWSLETTER + CONTACT */}
          <div className="forms-wrapper">
            <div className="glass-card">
              <Newsletter />
            </div>
            <div className="glass-card">
              <Contact />
            </div>
          </div>
        </div>
      )
    }
  }

  // LOGGED IN PAGE
  else if (currentPage === "users" && user?.isAdmin) {
    pageContent = <Users user={user} />
  }

  else {
    pageContent = (
      <div className="mx-auto p-4 min-h-screen">
        <div className="row justify-content-center mb-6">
          <div className="col-md-8 glass-card">
            <h1 className="text-4xl font-bold text-white mb-4">Welcome!</h1>
            <p className="text-xl mb-4">
              You are logged in as <strong>{user.email}</strong>.
            </p>

            {user.isAdmin && (
              <p className="text-lg text-green-300 mb-4">
                <strong>✓ Admin privileges enabled</strong>
              </p>
            )}

            <p>
              Use the navigation above to manage your account or access other features.
            </p>
          </div>
        </div>

        {/* SIDE-BY-SIDE NEWSLETTER + CONTACT */}
        <div className="forms-wrapper">
          <div className="glass-card">
            <Newsletter />
          </div>
          <div className="glass-card">
            <Contact />
          </div>
        </div>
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
