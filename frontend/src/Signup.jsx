import { useState } from "react"

function Signup({ onSignupSuccess }) {
  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
<<<<<<< Updated upstream
=======
  const [confirmationSent, setConfirmationSent] = useState(false)
>>>>>>> Stashed changes

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    setSuccess(false)
<<<<<<< Updated upstream
=======
    setConfirmationSent(false)
>>>>>>> Stashed changes

    try {
      const response = await fetch("http://localhost:3000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Signup failed")
        return
      }

      setSuccess(true)
<<<<<<< Updated upstream
      setFormData({ fname: "", lname: "", email: "", password: "" })
      // Auto-login after signup
      setTimeout(() => {
        onSignupSuccess(data.user)
      }, 1500)
=======
      setConfirmationSent(true)
      setFormData({ fname: "", lname: "", email: "", password: "" })
>>>>>>> Stashed changes
    } catch (err) {
      setError("An error occurred during signup")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="signup-form">
      <h4>Create Your Account</h4>

<<<<<<< Updated upstream
      {success && (
        <div className="alert alert-success" role="alert">
          Account created! Logging you in...
=======
      {confirmationSent && (
        <div className="alert alert-info" role="alert">
          <strong>Check your email!</strong> We've sent a confirmation link to your inbox. Please click it to activate your account.
        </div>
      )}

      {success && !confirmationSent && (
        <div className="alert alert-success" role="alert">
          Account created! Please check your email to confirm.
>>>>>>> Stashed changes
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

<<<<<<< Updated upstream
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="First Name"
            name="fname"
            value={formData.fname}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Last Name"
            name="lname"
            value={formData.lname}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <input
            type="email"
            className="form-control form-control-sm"
            placeholder="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <input
            type="password"
            className="form-control form-control-sm"
            placeholder="Password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-sm w-100" disabled={loading}>
          {loading ? "Creating Account..." : "Sign Up"}
        </button>
      </form>
=======
      {!confirmationSent && (
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="First Name"
              name="fname"
              value={formData.fname}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Last Name"
              name="lname"
              value={formData.lname}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <input
              type="email"
              className="form-control form-control-sm"
              placeholder="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <input
              type="password"
              className="form-control form-control-sm"
              placeholder="Password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-sm w-100" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>
      )}
>>>>>>> Stashed changes
    </div>
  )
}

export default Signup
