import { useState, useEffect } from "react"

function ResetPassword({ token, onResetSuccess }) {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState(true)

  useEffect(() => {
    if (token) {
      validateToken()
    } else {
      setError("Invalid reset link")
      setValidating(false)
    }
  }, [token])

  const validateToken = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/reset-password/${token}`)
      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Invalid or expired reset link")
      }
    } catch (err) {
      setError("An error occurred while validating the reset link")
      console.error(err)
    } finally {
      setValidating(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("http://localhost:3000/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token, password, confirmPassword }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to reset password")
        return
      }

      setSuccess(data.message || "Your password has been reset successfully!")
      setPassword("")
      setConfirmPassword("")
      
      // Redirect after success
      if (onResetSuccess) {
        setTimeout(onResetSuccess, 2000)
      }
    } catch (err) {
      setError("An error occurred. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (validating) {
    return (
      <div className="login-form">
        <p>Validating reset link...</p>
      </div>
    )
  }

  if (error && !success) {
    return (
      <div className="login-form">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <p>
          <a href="/">Go back to home</a>
        </p>
      </div>
    )
  }

  return (
    <div className="login-form">
      <h4>Reset Your Password</h4>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="alert">
          {success}
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-control form-control-sm"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength="6"
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              className="form-control form-control-sm"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength="6"
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-sm w-100" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      )}

      <div className="text-center mt-3">
        <a href="/" className="btn btn-link btn-sm">
          Back to Home
        </a>
      </div>
    </div>
  )
}

export default ResetPassword
