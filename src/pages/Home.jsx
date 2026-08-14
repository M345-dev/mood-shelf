import React, { useEffect, useState } from "react";
import { Bookmark, Clock3, Compass, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import BookCover from "../components/BookCover";
import { db } from "../utils/db";
import { getAutomaticRecommendations } from "../utils/recommend";

export default function Home({ onFindBook, onViewSaved, onSelectBook, refreshTrigger }) {
  const [suggestions, setSuggestions] = useState([]);
  const [insights, setInsights] = useState(db.getRoutineInsights());

  useEffect(() => {
    const nextInsights = db.getRoutineInsights();
    setInsights(nextInsights);
    setSuggestions(getAutomaticRecommendations({
      history: db.getHistory(),
      ratings: db.getRatings(),
      savedBookIds: db.getSavedBooks().map(item => item.book_id),
      limit: 3
    }));
  }, [refreshTrigger]);

  return (
    <div className="home-page">
      <motion.section
        className="home-hero glass-panel"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="hero-orbit"
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          aria-hidden="true"
        >
          <Sparkles />
        </motion.div>
        <span className="eyebrow"><Sparkles size={15} /> Your next chapter is waiting</span>
        <h1 className="title-large">Books for the mood you’re in.</h1>
        <p className="subtitle-large">
          Tap through four quick choices, or let MoodShelf learn your rhythm and choose for you.
        </p>
        <div className="hero-actions">
          <motion.button whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} onClick={onFindBook} className="btn btn-primary btn-large">
            <Compass size={20} />
            <span>Match my mood</span>
          </motion.button>
          <button onClick={onViewSaved} className="btn btn-secondary btn-large">
            <Bookmark size={18} />
            <span>Open my shelf</span>
          </button>
        </div>
        <div className="privacy-note">
          <ShieldCheck size={15} /> Routine learning stays private on this device.
        </div>
      </motion.section>

      <section className="auto-picks-section glass-panel">
        <div className="section-heading-row">
          <div>
            <span className="eyebrow"><Clock3 size={14} /> Reading rhythm</span>
            <h2 className="section-title">Picked for this {insights.activePeriod}</h2>
            <p>Automatic suggestions adapt as you explore, save, and rate books.</p>
          </div>
          <span className={`learning-badge confidence-${insights.confidence}`}>
            {insights.confidence === "new" ? "Learning your taste" : `${insights.confidence} signal`}
          </span>
        </div>

        <div className="auto-picks-grid">
          {suggestions.map((book, index) => (
            <motion.button
              key={book.id}
              className="auto-pick-card"
              onClick={() => onSelectBook(book.id)}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.08 }}
              whileHover={{ y: -7, rotate: index === 1 ? 0.5 : -0.5 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="auto-pick-cover">
                <BookCover {...book} coverColor={book.cover_color} />
              </div>
              <div className="auto-pick-copy">
                <span>{book.genre.split(" / ")[0]}</span>
                <strong>{book.title}</strong>
                <small>{book.author}</small>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
}
