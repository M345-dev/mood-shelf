import React, { useState } from "react";
import { db } from "../utils/db";

export default function Auth({ onAuthSuccess, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (mode === "signup") {
        if (!name.trim() || !email.trim() || !password.trim()) {
          throw new Error("All fields are required.");
        }
        const user = await db.register(name, email, password);
        onAuthSuccess(user);
      } else {
        if (!email.trim() || !password.trim()) {
          throw new Error("All fields are required.");
        }
        const user = await db.login(email, password);
        onAuthSuccess(user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container glass-panel text-center animate-fade-in">
      <h2 className="font-serif" style={{ fontSize: "2rem", marginBottom: "10px" }}>
        {mode === "login" ? "Welcome Back" : "Create Account"}
      </h2>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px", fontSize: "0.95rem" }}>
        {mode === "login"
          ? "Sign in to your local profile on this device."
          : "Create a local profile to keep your shelf and recommendations together."}
      </p>

      {error && (
        <div style={{
          backgroundColor: "#FCE8E6",
          color: "#D93025",
          padding: "10px 14px",
          borderRadius: "var(--radius-sm)",
          fontSize: "0.9rem",
          marginBottom: "20px",
          textAlign: "left"
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {mode === "signup" && (
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Eleanor Vance"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            className="form-input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="e.g. eleanor@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
            minLength={8}
            required
          />
          {mode === "signup" && (
            <small style={{ color: "var(--text-tertiary)", display: "block", marginTop: "6px", textAlign: "left" }}>
              Use at least 8 characters. Your password is hashed before it is stored in this browser.
            </small>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: "100%", marginTop: "10px" }}>
          {isSubmitting ? "Please wait..." : mode === "login" ? "Sign In" : "Register"}
        </button>
      </form>

      <div style={{ marginTop: "24px", borderTop: "1px solid var(--border-color)", paddingTop: "20px" }}>
        <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
          {mode === "login" ? "New to MoodShelf?" : "Already have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError("");
            }}
            className="btn-text"
            style={{ fontWeight: "600", color: "var(--accent-color)", padding: "0", background: "none" }}
          >
            {mode === "login" ? "Create an account" : "Sign in instead"}
          </button>
        </p>
      </div>
    </div>
  );
}
