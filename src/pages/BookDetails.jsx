import React, { useState, useEffect } from "react";
import { ChevronLeft, Bookmark, BookmarkCheck, Heart } from "lucide-react";
import { db } from "../utils/db";
import BookCover from "../components/BookCover";
import { books } from "../data/books";

export default function BookDetails({ bookId, onBack, onSavedChanged }) {
  // Find the book in our database
  const [book, setBook] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [rating, setRating] = useState(null); // 'Loved it' | 'It was okay' | 'Not for me' | null

  useEffect(() => {
    const match = books.find(b => b.id === bookId);
    if (match) {
      setBook(match);
      setIsSaved(db.isBookSaved(match.id));
      setRating(db.getBookRating(match.id));
      db.recordRoutineEvent("book_open", { book_id: match.id });
    }
  }, [bookId]);

  const handleToggleSave = () => {
    if (!book) return;
    if (isSaved) {
      db.removeBook(book.id);
      setIsSaved(false);
    } else {
      db.saveBook(book.id);
      setIsSaved(true);
    }
    if (onSavedChanged) {
      onSavedChanged();
    }
  };

  const handleRate = (value) => {
    if (!book) return;
    db.rateBook(book.id, value);
    setRating(value);
    if (onSavedChanged) {
      onSavedChanged();
    }
  };

  if (!book) {
    return (
      <div className="loading-wrapper">
        <div className="book-spinner"></div>
        <div className="loading-text">Loading book details...</div>
      </div>
    );
  }

  // Get generic reason if opened directly from shelf
  const mockMatches = {
    mood: book.mood_tags[0],
    experience: book.experience_tags[0],
    reading_level: book.reading_level === "Casual" ? "Casual Reader" : book.reading_level + " Reader"
  };
  const genericWhyMatches = `This book is on your shelf! It perfectly pairs with a ${mockMatches.mood.toLowerCase()} mood and offers an ${mockMatches.experience.toLowerCase()} experience for a ${mockMatches.reading_level.toLowerCase()}.`;

  return (
    <div className="animate-fade-in">
      <button onClick={onBack} className="btn-text" style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "24px" }}>
        <ChevronLeft size={16} />
        <span>Back to previous screen</span>
      </button>

      <div className="details-container glass-panel">
        <div className="details-cover-column">
          <BookCover
            title={book.title}
            author={book.author}
            genre={book.genre}
            coverColor={book.cover_color}
          />
          
          <button
            onClick={handleToggleSave}
            className={`btn ${isSaved ? "btn-secondary" : "btn-primary"}`}
            style={{ width: "100%", maxWidth: "180px", padding: "10px 16px", fontSize: "0.9rem" }}
          >
            {isSaved ? (
              <>
                <BookmarkCheck size={16} />
                <span>Saved on Shelf</span>
              </>
            ) : (
              <>
                <Bookmark size={16} />
                <span>Save to Shelf</span>
              </>
            )}
          </button>
        </div>

        <div className="details-info-column">
          <span style={{ fontSize: "0.8rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1.5px", color: "var(--accent-color)" }}>
            {book.genre}
          </span>
          <h2 className="font-serif" style={{ fontSize: "2.2rem", marginTop: "4px", marginBottom: "2px", color: "var(--text-primary)" }}>
            {book.title}
          </h2>
          <div style={{ fontSize: "1.1rem", fontWeight: "500", color: "var(--text-secondary)", marginBottom: "20px" }}>
            by {book.author}
          </div>

          <p style={{ fontSize: "1rem", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            {book.description}
          </p>

          <div className="details-meta-grid">
            <div>
              <div className="meta-item-label">Reading Level</div>
              <div className="meta-item-value">
                {book.reading_level === "Beginner" && "Beginner (Easy)"}
                {book.reading_level === "Casual" && "Casual (Moderate)"}
                {book.reading_level === "Experienced" && "Experienced (Longer/Complex)"}
              </div>
            </div>
            <div>
              <div className="meta-item-label">Length</div>
              <div className="meta-item-value">~{book.page_count} pages</div>
            </div>
            <div>
              <div className="meta-item-label">Mood Tags</div>
              <div className="meta-item-value" style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "4px" }}>
                {book.mood_tags.map(m => <span key={m} className="tag">{m}</span>)}
              </div>
            </div>
            <div>
              <div className="meta-item-label">Vibe Tags</div>
              <div className="meta-item-value" style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "4px" }}>
                {book.experience_tags.map(e => <span key={e} className="tag accent">{e}</span>)}
              </div>
            </div>
          </div>

          <div className="why-matches-box" style={{ marginTop: "10px" }}>
            <div className="why-matches-title">Recommendation Insight</div>
            <p className="why-matches-text">{genericWhyMatches}</p>
          </div>

          {/* Rating Feature (Only if saved, or keep it open) */}
          <div className="rating-section">
            <div className="rating-title flex-center" style={{ justifyContent: "flex-start", gap: "8px" }}>
              <Heart size={16} style={{ color: "var(--accent-color)" }} />
              <span>Did you enjoy this recommendation?</span>
            </div>
            <div className="rating-buttons-row">
              <button
                onClick={() => handleRate("Loved it")}
                className={`rating-btn ${rating === "Loved it" ? "active" : ""}`}
              >
                😍 Loved it
              </button>
              <button
                onClick={() => handleRate("It was okay")}
                className={`rating-btn ${rating === "It was okay" ? "active" : ""}`}
              >
                😐 It was okay
              </button>
              <button
                onClick={() => handleRate("Not for me")}
                className={`rating-btn ${rating === "Not for me" ? "active" : ""}`}
              >
                👎 Not for me
              </button>
            </div>
            {rating && (
              <p style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", marginTop: "10px", fontStyle: "italic" }}>
                Thank you! Your feedback is stored in this browser and will shape future recommendations.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
