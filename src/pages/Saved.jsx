import React, { useState, useEffect } from "react";
import { Bookmark, Eye, Trash2, ArrowRight } from "lucide-react";
import { db } from "../utils/db";
import BookCover from "../components/BookCover";
import { books } from "../data/books";

export default function Saved({ onSelectBook, onFindBook, refreshTrigger }) {
  const [savedBooks, setSavedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedRelations = db.getSavedBooks();
    const savedIds = savedRelations.map(item => item.book_id);
    
    const filtered = books
      .filter(book => savedIds.includes(book.id))
      .map(book => {
        const relation = savedRelations.find(r => r.book_id === book.id);
        const rating = db.getBookRating(book.id);
        return {
          ...book,
          saved_at: relation ? relation.saved_at : null,
          rating: rating
        };
      });

    // Sort by recently saved first
    filtered.sort((a, b) => new Date(b.saved_at) - new Date(a.saved_at));
    
    setSavedBooks(filtered);
    setLoading(false);
  }, [refreshTrigger]);

  const handleRemove = (bookId) => {
    db.removeBook(bookId);
    setSavedBooks(prev => prev.filter(b => b.id !== bookId));
  };

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="book-spinner"></div>
        <div className="loading-text">Opening your bookshelf...</div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "28px" }}>
        <h2 className="title-large" style={{ fontSize: "2.2rem" }}>My Books</h2>
        <p className="subtitle-large" style={{ margin: "0", textAlign: "left" }}>
          Here are the recommendations you've saved to your library shelf.
        </p>
      </div>

      {savedBooks.length > 0 ? (
        <div className="shelf-grid">
          {savedBooks.map((book) => (
            <div key={book.id} className="shelf-item">
              <div style={{ flexShrink: 0, transform: "scale(0.85)", transformOrigin: "top left", width: "100px", height: "150px" }}>
                <BookCover
                  title={book.title}
                  author={book.author}
                  genre={book.genre}
                  coverColor={book.cover_color}
                />
              </div>

              <div className="shelf-info" style={{ marginLeft: "-15px" }}>
                <h4 className="shelf-title font-serif" style={{ fontSize: "1.1rem", lineHeight: "1.2", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {book.title}
                </h4>
                <div className="shelf-author">by {book.author}</div>
                <div className="shelf-genre">{book.genre.split(" / ")[0]}</div>

                {book.rating && (
                  <div style={{ fontSize: "0.8rem", marginTop: "6px", color: "var(--accent-color)", fontWeight: "500" }}>
                    Status: {book.rating === "Loved it" && "Loved It 😍"}
                    {book.rating === "It was okay" && "It was okay 😐"}
                    {book.rating === "Not for me" && "Not for me 👎"}
                  </div>
                )}

                <div className="shelf-actions">
                  <button
                    onClick={() => onSelectBook(book.id)}
                    className="shelf-action-btn"
                    title="View Details"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    onClick={() => handleRemove(book.id)}
                    className="shelf-action-btn delete"
                    title="Remove from Shelf"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Empty State
        <div className="empty-state" style={{ marginTop: "40px" }}>
          <Bookmark className="empty-icon" />
          <h3 className="empty-title">Your shelf is empty.</h3>
          <p className="empty-text">Books you save from your recommendation matches will appear here.</p>
          <button onClick={onFindBook} className="btn btn-primary" style={{ marginTop: "8px" }}>
            <span>Find a Book</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
