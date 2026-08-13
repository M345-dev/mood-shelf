import React from "react";

export default function BookCover({ title, author, genre, coverColor }) {
  // Use coverColor or a fallback elegant charcoal
  const bgStyle = {
    backgroundColor: coverColor || "#2C3539",
  };

  return (
    <div className="book-cover-container" style={bgStyle}>
      <div className="book-cover-spine"></div>
      <div className="book-cover-content">
        <div className="book-cover-title">{title}</div>
        <div>
          <div className="book-cover-author">{author}</div>
          <div className="book-cover-footer">{genre?.split(" / ")[0] || "Literature"}</div>
        </div>
      </div>
    </div>
  );
}
