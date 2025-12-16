import { useState, useEffect } from "react";

const Newsletter = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });
  const [message, setMessage] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const res = await fetch("/csrf-token", {
          credentials: "include",
        });
        const data = await res.json();
        setCsrfToken(data.csrfToken);
      } catch (error) {
        console.error("Error fetching CSRF token:", error);
      }
    };
    fetchCsrfToken();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return; // prevent double submit
    setIsSubmitting(true);
    console.log(formData);
    try {
      const response = await fetch("/api/journal-signup", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "CSRF-Token": csrfToken,
        },
        body: JSON.stringify(formData),
      });

      // If the server returned an error page (HTML) or non-JSON, attempt to parse JSON safely
      let data;
      try {
        data = await response.json();
      } catch (parseErr) {
        console.error("Failed to parse JSON response:", parseErr);
        data = { message: `Server returned status ${response.status}` };
      }

      if (!response.ok) {
        setMessage(data.message || `Request failed: ${response.status}`);
      } else {
        setMessage(data.message || "Subscription successful!");
        setFormData({ firstName: "", lastName: "", email: "" });
      }
    } catch (err) {
      console.error("Network or fetch error:", err);
      setMessage("Network error: could not reach backend. Is the server running?");
    }
    finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2 style={{ color: "#ffffff", fontSize: "1.5rem", marginBottom: "1.5rem", fontWeight: "600" }}>Newsletter Signup</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", color: "#e0e0e0", fontWeight: "500", marginBottom: "0.5rem" }}>
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            placeholder="John"
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "1rem",
              transition: "all 0.3s ease"
            }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", color: "#e0e0e0", fontWeight: "500", marginBottom: "0.5rem" }}>
            Last Name
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            placeholder="Doe"
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "1rem",
              transition: "all 0.3s ease"
            }}
          />
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ display: "block", color: "#e0e0e0", fontWeight: "500", marginBottom: "0.5rem" }}>
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="you@example.com"
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "1rem",
              transition: "all 0.3s ease"
            }}
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          style={{
            width: "100%",
            background: isSubmitting ? "rgba(77,184,255,0.5)" : "linear-gradient(135deg, #4db8ff 0%, #2a9dd9 100%)",
            color: "#000",
            fontWeight: "600",
            padding: "0.75rem 1rem",
            border: "none",
            borderRadius: "8px",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            transition: "all 0.3s ease"
          }}
        >
          {isSubmitting ? "Signing up..." : "Sign Up"}
        </button>
      </form>
      {message && (
        <p style={{ marginTop: "1rem", textAlign: "center", color: "#a7f3d0", fontSize: "0.9rem" }}>{message}</p>
      )}
    </div>
  );
};
export default Newsletter;
