import { useState, useEffect } from "react"

function ConfirmEmail({ onConfirmSuccess }) {
  const [status, setStatus] = useState("loading") // loading, success, error
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const confirmEmail = async () => {
      const params = new URLSearchParams(window.location.search)
      const token = params.get("token")

      if (!token) {
        setStatus("error")
        setError("No confirmation token provided")
        return
      }

      try {
        const response = await fetch("http://localhost:3000/api/confirm-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ token }),
        })

        const data = await response.json()

        if (!response.ok) {
          setStatus("error")
          setError(data.error || "Failed to confirm email")
          return
        }

        setStatus("success")
        setMessage("Email confirmed successfully! Redirecting...")
        
        // Auto-login after confirmation
        setTimeout(() => {
          onConfirmSuccess(data.user)
        }, 2000)
      } catch (err) {
        setStatus("error")
        setError("An error occurred during email confirmation")
        console.error(err)
      }
    }

    confirmEmail()
  }, [onConfirmSuccess])

  return (
    <div className="confirm-email">
      <div className="mx-auto p-4 bg-gray-50 min-h-screen">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2>Email Confirmation</h2>

              {status === "loading" && (
                <div className="alert alert-info" role="alert">
                  <div className="spinner-border spinner-border-sm me-2" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  Confirming your email...
                </div>
              )}

              {status === "success" && (
                <div className="alert alert-success" role="alert">
                  <strong>Success!</strong> {message}
                </div>
              )}

              {status === "error" && (
                <div className="alert alert-danger" role="alert">
                  <strong>Error:</strong> {error}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfirmEmail
