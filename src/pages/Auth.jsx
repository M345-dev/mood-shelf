import React, { useState } from "react";
import { db } from "../utils/db";

export default function Auth({ onAuthSuccess, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    try {
      if (mode === "signup") {
        if (!name.trim() || !email.trim() || !password.trim()) {
          throw new Error("All fields are required.");
        }
        const user = db.register(name, email, password);
        onAuthSuccess(user);
      } else {
        if (!email.trim() || !password.trim()) {
          throw new Error("All fields are required.");
        }
        const user = db.login(email, password);
        onAuthSuccess(user);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container text-center animate-fade-in">
      <h2 className="font-serif" style={{ fontSize: "2rem", marginBottom: "10px" }}>
        {mode === "login" ? "Welcome Back" : "Create Account"}
      </h2>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px", fontSize: "0.95rem" }}>
        {mode === "login" 
          ? "Sign in to permanently save your book shelf and history." 
          : "Join MoodShelf to save your personalized recommendations."}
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
              onChange={(e) => setName(e.target.value)}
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
            onChange={(e) => setEmail(e.target.value)}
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
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "10px" }}>
          {mode === "login" ? "Sign In" : "Register"}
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
