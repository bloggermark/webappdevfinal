import { useState, useEffect, useRef } from "react";

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const liveRef = useRef(null);
  const firstInvalidRef = useRef(null);

  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const res = await fetch("/csrf-token", { credentials: "include" });
        const data = await res.json();
        setCsrfToken(data.csrfToken || "");
      } catch (err) {
        console.error("Could not fetch CSRF token:", err);
      }
    };
    fetchCsrfToken();
  }, []);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Name is required.";
    if (!formData.email.trim()) errs.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errs.email = "Please enter a valid email address.";
    if (!formData.message.trim()) errs.message = "Message is required.";
    setErrors(errs);
    return errs;
  };

  useEffect(() => {
    // Focus first invalid field when errors change
    if (Object.keys(errors).length > 0 && firstInvalidRef.current) {
      firstInvalidRef.current.focus();
    }
  }, [errors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage("");
    const errs = validate();
    if (Object.keys(errs).length > 0) return;
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "CSRF-Token": csrfToken,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unknown error");
      setStatusMessage(data.message || "Message sent!");
      setFormData({ name: "", email: "", message: "" });
      setErrors({});
      // announce to screen readers
      if (liveRef.current) liveRef.current.textContent = data.message || "Message sent!";
    } catch (err) {
      console.error(err);
      const msg = err.message || "Error sending message.";
      setStatusMessage(msg);
      if (liveRef.current) liveRef.current.textContent = msg;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      <h2 style={{ color: "#ffffff", fontSize: "1.5rem", marginBottom: "1.5rem", fontWeight: "600" }}>Contact Us</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: "1rem" }}>
          <label htmlFor="name" style={{ display: "block", color: "#e0e0e0", fontSize: "0.9rem", fontWeight: "500", marginBottom: "0.5rem" }}>
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Your name"
            value={formData.name}
            onChange={handleChange}
            ref={errors.name ? firstInvalidRef : null}
            aria-invalid={errors.name ? "true" : "false"}
            aria-describedby={errors.name ? "name-error" : undefined}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              background: "rgba(255,255,255,0.08)",
              border: errors.name ? "1px solid #ef4444" : "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "1rem",
              transition: "all 0.3s ease"
            }}
          />
          {errors.name && (
            <p id="name-error" style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "#fca5a5" }} role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label htmlFor="email" style={{ display: "block", color: "#e0e0e0", fontSize: "0.9rem", fontWeight: "500", marginBottom: "0.5rem" }}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            ref={!errors.name && errors.email ? firstInvalidRef : null}
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? "email-error" : undefined}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              background: "rgba(255,255,255,0.08)",
              border: errors.email ? "1px solid #ef4444" : "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "1rem",
              transition: "all 0.3s ease"
            }}
          />
          {errors.email && (
            <p id="email-error" style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "#fca5a5" }} role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <label htmlFor="message" style={{ display: "block", color: "#e0e0e0", fontSize: "0.9rem", fontWeight: "500", marginBottom: "0.5rem" }}>
            Message
          </label>
          <textarea
            id="message"
            name="message"
            placeholder="Your message..."
            value={formData.message}
            onChange={handleChange}
            ref={!errors.name && !errors.email && errors.message ? firstInvalidRef : null}
            aria-invalid={errors.message ? "true" : "false"}
            aria-describedby={errors.message ? "message-error" : undefined}
            rows={4}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              background: "rgba(255,255,255,0.08)",
              border: errors.message ? "1px solid #ef4444" : "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "1rem",
              fontFamily: "inherit",
              resize: "vertical",
              transition: "all 0.3s ease"
            }}
          />
          {errors.message && (
            <p id="message-error" style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "#fca5a5" }} role="alert">
              {errors.message}
            </p>
          )}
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
            fontSize: "1rem",
            transition: "all 0.3s ease"
          }}
        >
          {isSubmitting ? "Sending..." : "Send Message"}
        </button>
      </form>

      <div aria-live="polite" aria-atomic="true" className="sr-only" ref={liveRef}></div>

      {statusMessage && (
        <div style={{ marginTop: "1rem", padding: "0.75rem", borderRadius: "8px", background: "rgba(52, 211, 153, 0.1)", border: "1px solid #34d399", color: "#a7f3d0", fontSize: "0.9rem" }} role="status">
          {statusMessage}
        </div>
      )}
    </section>
  );
}
