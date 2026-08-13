import React, { useState, useEffect } from "react";
import { LogOut, User, Compass, History, Key, CheckCircle, ShieldAlert } from "lucide-react";
import { db } from "../utils/db";

export default function Profile({ user, onLogout, onAuthRedirect, refreshTrigger }) {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ savedCount: 0, ratedCount: 0 });

  useEffect(() => {
    // Fetch user stats & history
    const saved = db.getSavedBooks();
    const rated = db.getRatings();
    const hist = db.getHistory();
    
    // Sort history by date descending
    hist.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    setStats({
      savedCount: saved.length,
      ratedCount: rated.length
    });
    setHistory(hist.slice(0, 5)); // Show last 5 searches
  }, [user, refreshTrigger]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  };

  const formatRelativeTime = (dateStr) => {
    const now = new Date();
    const past = new Date(dateStr);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMins / 6000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return formatDate(dateStr);
  };

  return (
    <div className="animate-fade-in">
      {user ? (
        // Authenticated Profile View
        <div>
          <div className="profile-card">
            <div className="profile-avatar flex-center">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="font-serif" style={{ fontSize: "1.8rem", marginBottom: "4px" }}>{user.name}</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: "20px" }}>{user.email}</p>
            
            <div style={{ display: "flex", justifyContent: "center", gap: "24px", margin: "16px 0", borderTop: "1px solid var(--border-color)", borderBottom: "1px solid var(--border-color)", padding: "16px 0" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "700", color: "var(--accent-color)" }}>{stats.savedCount}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: "600" }}>Saved</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "700", color: "var(--accent-color)" }}>{stats.ratedCount}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: "600" }}>Feedback</div>
              </div>
            </div>

            <p style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", marginBottom: "24px" }}>
              Reading lounge companion since {formatDate(user.created_at)}
            </p>

            <button onClick={onLogout} className="btn btn-secondary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
              <LogOut size={16} />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      ) : (
        // Anonymous/Guest Profile View
        <div className="profile-card" style={{ padding: "36px 24px" }}>
          <div className="profile-avatar flex-center" style={{ backgroundColor: "#FAF0E6", color: "#D2B48C" }}>
            ?
          </div>
          <h2 className="font-serif" style={{ fontSize: "1.8rem", marginBottom: "8px" }}>Guest Shelf</h2>
          
          <div className="why-matches-box flex-center" style={{ borderLeft: "3px solid #D2B48C", backgroundColor: "var(--bg-input)", padding: "16px 20px", textAlign: "left", gap: "12px", marginBottom: "24px" }}>
            <ShieldAlert size={28} style={{ color: "#D2B48C", flexShrink: 0 }} />
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
              <strong>Guest browsing mode.</strong> Your saved books and recommendation history are saved locally on this browser. Sign in or register to sync your library across devices.
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "24px", marginBottom: "28px" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem", fontWeight: "700", color: "var(--text-secondary)" }}>{stats.savedCount}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>Saved</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem", fontWeight: "700", color: "var(--text-secondary)" }}>{stats.ratedCount}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>Feedback</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
            <button onClick={() => onAuthRedirect("login")} className="btn btn-primary" style={{ padding: "10px 20px", fontSize: "0.9rem" }}>
              <Key size={16} />
              <span>Log In</span>
            </button>
            <button onClick={() => onAuthRedirect("signup")} className="btn btn-secondary" style={{ padding: "10px 20px", fontSize: "0.9rem" }}>
              <span>Register</span>
            </button>
          </div>
        </div>
      )}

      {/* History List */}
      <div>
        <div className="flex-center" style={{ justifyContent: "flex-start", gap: "8px", marginBottom: "20px", borderBottom: "1px solid var(--border-color)", paddingBottom: "8px" }}>
          <History size={18} style={{ color: "var(--accent-color)" }} />
          <h3 className="font-serif" style={{ fontSize: "1.3rem" }}>Recent Discoveries</h3>
        </div>

        {history.length > 0 ? (
          <div className="history-list">
            {history.map((entry) => (
              <div key={entry.id} className="history-item">
                <div>
                  <div style={{ fontWeight: "600", fontSize: "0.95rem" }}>
                    Recommendation Path
                  </div>
                  <div className="history-tags">
                    <span className="tag">{entry.mood}</span>
                    <span className="tag accent">{entry.experience}</span>
                    <span className="tag">{entry.reading_level}</span>
                    <span className="tag">{entry.book_type}</span>
                  </div>
                </div>
                <div className="history-date">
                  {formatRelativeTime(entry.created_at)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center" style={{ padding: "30px 20px", color: "var(--text-tertiary)" }}>
            <p style={{ fontSize: "0.95rem" }}>No search history recorded yet.</p>
            <button onClick={() => onAuthRedirect("discover")} className="btn-text" style={{ color: "var(--accent-color)", marginTop: "8px", fontWeight: "600" }}>
              Take the mood quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
