import React, { useEffect, useState } from "react";
import { BarChart3, Edit3, History, Key, LogOut, MoonStar, ShieldCheck, Sparkles, Target } from "lucide-react";
import { db } from "../utils/db";

const AVATARS = ["🌙", "📚", "🦉", "✨", "☕", "🌿"];

export default function Profile({ user, onLogout, onAuthRedirect, refreshTrigger, onProfileChanged }) {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ savedCount: 0, ratedCount: 0 });
  const [profile, setProfile] = useState(db.getReaderProfile());
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [insights, setInsights] = useState(db.getRoutineInsights());

  useEffect(() => {
    const hist = [...db.getHistory()].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const nextProfile = db.getReaderProfile();
    setStats({ savedCount: db.getSavedBooks().length, ratedCount: db.getRatings().length });
    setHistory(hist.slice(0, 5));
    setProfile(nextProfile);
    setDraft(nextProfile);
    setInsights(db.getRoutineInsights());
  }, [user, refreshTrigger]);

  const saveProfile = (event) => {
    event.preventDefault();
    const saved = db.updateReaderProfile({
      display_name: draft.display_name.trim() || "Guest Reader",
      avatar_emoji: draft.avatar_emoji,
      reading_goal: Math.max(1, Number(draft.reading_goal) || 1),
      preferred_session: draft.preferred_session
    });
    setProfile(saved);
    setDraft(saved);
    setEditing(false);
    onProfileChanged?.();
  };

  const relativeTime = (dateStr) => {
    const minutes = Math.floor((Date.now() - new Date(dateStr)) / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };

  return (
    <div className="profile-page">
      <section className="profile-hero glass-panel">
        <div className="profile-avatar-large" aria-hidden="true">{profile.avatar_emoji}</div>
        <div className="profile-identity">
          <span className="eyebrow"><Sparkles size={14} /> Reader profile</span>
          <h1>{profile.display_name}</h1>
          <p>{user?.email || "Private guest profile on this device"}</p>
        </div>
        <button className="btn btn-secondary profile-edit-button" onClick={() => setEditing(value => !value)}>
          <Edit3 size={16} /> {editing ? "Close" : "Edit profile"}
        </button>
      </section>

      {editing && (
        <form className="profile-editor glass-panel" onSubmit={saveProfile}>
          <div className="avatar-picker" aria-label="Choose an avatar">
            {AVATARS.map(emoji => (
              <button
                type="button"
                key={emoji}
                className={draft.avatar_emoji === emoji ? "active" : ""}
                onClick={() => setDraft(current => ({ ...current, avatar_emoji: emoji }))}
                aria-label={`Use ${emoji} avatar`}
              >{emoji}</button>
            ))}
          </div>
          <label className="form-group">
            <span className="form-label">Display name</span>
            <input className="form-input" value={draft.display_name} onChange={event => setDraft(current => ({ ...current, display_name: event.target.value }))} />
          </label>
          <label className="form-group">
            <span className="form-label">Books per month</span>
            <input className="form-input" type="number" min="1" max="30" value={draft.reading_goal} onChange={event => setDraft(current => ({ ...current, reading_goal: event.target.value }))} />
          </label>
          <label className="form-group">
            <span className="form-label">Preferred reading time</span>
            <select className="form-input" value={draft.preferred_session} onChange={event => setDraft(current => ({ ...current, preferred_session: event.target.value }))}>
              <option>Morning</option><option>Afternoon</option><option>Evening</option><option>Night</option>
            </select>
          </label>
          <button className="btn btn-primary" type="submit">Save profile</button>
        </form>
      )}

      <section className="profile-stat-grid">
        <div className="insight-card glass-panel"><Target /><strong>{profile.reading_goal}</strong><span>books / month</span></div>
        <div className="insight-card glass-panel"><MoonStar /><strong>{profile.preferred_session}</strong><span>preferred session</span></div>
        <div className="insight-card glass-panel"><BarChart3 /><strong>{stats.savedCount}</strong><span>books saved</span></div>
        <div className="insight-card glass-panel"><Sparkles /><strong>{stats.ratedCount}</strong><span>taste signals</span></div>
      </section>

      <section className="taste-panel glass-panel">
        <div className="section-heading-row">
          <div>
            <span className="eyebrow"><ShieldCheck size={14} /> Private learning</span>
            <h2 className="section-title">Your reading rhythm</h2>
          </div>
          <span className="learning-badge">{insights.confidence} confidence</span>
        </div>
        <div className="taste-sentence">
          You tend to browse in the <strong>{insights.activePeriod}</strong>, reach for <strong>{insights.favoriteMood.toLowerCase()}</strong> moods,
          and respond to <strong>{insights.favoriteExperience.toLowerCase()}</strong> experiences.
        </div>
        <p className="privacy-note"><ShieldCheck size={15} /> Built from {insights.eventCount} on-device interactions. Nothing is uploaded.</p>
      </section>

      <section className="history-panel glass-panel">
        <div className="section-heading-row compact">
          <div className="history-title"><History size={18} /><h2>Recent discoveries</h2></div>
          <span>{insights.activeDays} active day{insights.activeDays === 1 ? "" : "s"}</span>
        </div>
        {history.length ? (
          <div className="history-list">
            {history.map(entry => (
              <div key={entry.id} className="history-item">
                <div className="history-tags">
                  <span className="tag">{entry.mood}</span>
                  <span className="tag accent">{entry.experience}</span>
                  <span className="tag">{entry.book_type}</span>
                </div>
                <time>{relativeTime(entry.created_at)}</time>
              </div>
            ))}
          </div>
        ) : <p className="empty-inline">Your mood paths will appear here after your first match.</p>}
      </section>

      <section className="account-panel glass-panel">
        {user ? (
          <button onClick={onLogout} className="btn btn-secondary"><LogOut size={16} /> Log out</button>
        ) : (
          <>
            <p>Create a local account to separate profiles for readers who share this device.</p>
            <div className="account-actions">
              <button onClick={() => onAuthRedirect("login")} className="btn btn-primary"><Key size={16} /> Log in</button>
              <button onClick={() => onAuthRedirect("signup")} className="btn btn-secondary">Create account</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
