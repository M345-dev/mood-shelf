import React from "react";
import { Compass, Bookmark } from "lucide-react";

export default function Home({ onFindBook, onViewSaved }) {
  return (
    <div className="text-center animate-fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", padding: "20px 0", position: "relative" }}>
      {/* Decorative Floating Book Stack SVG */}
      <div style={{ marginBottom: "32px", width: "160px", height: "160px", color: "var(--accent-color)" }} className="flex-center floating-element">
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 12px 24px rgba(44, 94, 59, 0.25))" }}>
          {/* Bottom Book */}
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" fill="var(--accent-light)" stroke="currentColor" strokeWidth="1.5" />
          {/* Middle Book overlapping */}
          <path d="M6 18h14v3H6.5c-.3 0-.6 0-.9-.1" />
          {/* Opened details */}
          <path d="M8 6h8" strokeWidth="1.2" />
          <path d="M8 10h8" strokeWidth="1.2" />
          <path d="M8 14h5" strokeWidth="1.2" />
          {/* Floating leaf/sparkle for magical vibe */}
          <path d="M18 2a3 3 0 0 0-3 3c0 2 3 5 3 5s3-3 3-5a3 3 0 0 0-3-3Z" fill="currentColor" opacity="0.85" />
        </svg>
      </div>

      <h1 className="title-large" style={{ maxWidth: "650px" }}>
        Find a book that matches your mood.
      </h1>
      
      <p className="subtitle-large">
        Tell us how you feel and what kind of reading experience you want. We'll scour our shelf to match you with your next favorite read.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%", maxWidth: "280px" }}>
        <button onClick={onFindBook} className="btn btn-primary" style={{ padding: "14px 32px", fontSize: "1.1rem" }}>
          <Compass size={20} />
          <span>Find My Book</span>
        </button>

        <button onClick={onViewSaved} className="btn btn-secondary" style={{ padding: "12px 28px" }}>
          <Bookmark size={18} />
          <span>View Saved Books</span>
        </button>
      </div>
    </div>
  );
}
