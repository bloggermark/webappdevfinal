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

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    setSuccess(false)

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
      setFormData({ fname: "", lname: "", email: "", password: "" })
      // Auto-login after signup
      setTimeout(() => {
        onSignupSuccess(data.user)
      }, 1500)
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

      {success && (
        <div className="alert alert-success" role="alert">
          Account created! Logging you in...
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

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
    </div>
  )
}

export default Signup
