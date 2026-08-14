import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, BookOpen, Bookmark, BookmarkCheck, Check, ChevronLeft, RefreshCw, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { getRecommendations } from "../utils/recommend";
import { db } from "../utils/db";
import BookCover from "../components/BookCover";

const MOODS = [
  { id: "Happy", emoji: "☀️", label: "Happy", desc: "Joyful & light" },
  { id: "Sad", emoji: "🌧️", label: "Reflective", desc: "Tender & thoughtful" },
  { id: "Bored", emoji: "🌪️", label: "Restless", desc: "In need of a spark" },
  { id: "Stressed", emoji: "🍃", label: "Stressed", desc: "Looking for an escape" },
  { id: "Tired", emoji: "🌙", label: "Tired", desc: "Soft & unhurried" },
  { id: "Curious", emoji: "🔍", label: "Curious", desc: "Hungry for an idea" },
  { id: "Excited", emoji: "⚡", label: "Excited", desc: "Ready for momentum" },
  { id: "Calm", emoji: "🌊", label: "Calm", desc: "Quiet & peaceful" }
];

const EXPERIENCES = [
  { id: "Relaxing", label: "Relaxing", desc: "Calm, soothing pacing" },
  { id: "Exciting", label: "Exciting", desc: "Thrilling and fast" },
  { id: "Funny", label: "Funny", desc: "Witty and lighthearted" },
  { id: "Inspiring", label: "Inspiring", desc: "Uplifting and motivating" },
  { id: "Emotional", label: "Emotional", desc: "Tender and deeply felt" },
  { id: "Mysterious", label: "Mysterious", desc: "Intriguing and suspenseful" },
  { id: "Thought-provoking", label: "Thought-provoking", desc: "Big ideas to sit with" },
  { id: "Adventurous", label: "Adventurous", desc: "Epic quests and journeys" }
];

const LEVELS = [
  { id: "Beginner", label: "Easy flow", desc: "Clear, approachable, and quick to settle into." },
  { id: "Casual Reader", label: "Middle pace", desc: "Moderate length with room to wander." },
  { id: "Experienced Reader", label: "Deep dive", desc: "Dense, layered, or richly immersive." }
];

const TYPES = [
  { id: "Fiction", label: "Fiction", desc: "Stories, novels, and imagined worlds." },
  { id: "Non-fiction", label: "Non-fiction", desc: "Ideas, histories, memoirs, and real life." },
  { id: "Surprise Me", label: "Surprise me", desc: "Let the mood decide everything." }
];

const STEP_COPY = {
  1: ["How are you feeling?", "Tap once and we’ll move with you."],
  2: ["What should the book give you?", "Choose the energy you want from your next read."],
  3: ["How deep should we go?", "Pick the reading pace that feels right today."],
  4: ["One final instinct.", "Choose a path—or leave it to the shelf."]
};

function ChoiceGrid({ items, selected, onChoose, compact = false }) {
  return (
    <div className={compact ? "level-grid" : "cards-grid"}>
      {items.map((item, index) => (
        <motion.button
          type="button"
          key={item.id}
          onClick={() => onChoose(item.id)}
          className={`card-select ${compact ? "card-level" : ""} ${selected === item.id ? "selected" : ""}`}
          aria-pressed={selected === item.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.035 }}
          whileHover={{ y: -5, scale: 1.015 }}
          whileTap={{ scale: 0.96 }}
        >
          {item.emoji && <span className="choice-emoji">{item.emoji}</span>}
          <span className="card-select-title">{item.label}</span>
          <span className="card-select-desc">{item.desc}</span>
          {selected === item.id && <motion.span layoutId="choice-check" className="choice-check"><Check size={15} /></motion.span>}
        </motion.button>
      ))}
    </div>
  );
}

export default function Discover({ onSelectBook, onSavedChanged, onSceneChange }) {
  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState("");
  const [selectedExperience, setSelectedExperience] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [results, setResults] = useState([]);
  const [savedStatus, setSavedStatus] = useState({});
  const timerRef = useRef(null);

  useEffect(() => {
    onSceneChange?.("discover");
    return () => clearTimeout(timerRef.current);
  }, [onSceneChange]);

  const moveNext = (nextStep) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStep(nextStep), 280);
  };

  const generateMatches = (bookType) => {
    setStep(5);
    onSceneChange?.("results");
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const preferences = {
        mood: selectedMood,
        experience: selectedExperience,
        reading_level: selectedLevel,
        book_type: bookType
      };
      const matches = getRecommendations(preferences, {
        ratings: db.getRatings(),
        savedBookIds: db.getSavedBooks().map(item => item.book_id)
      });
      setResults(matches);
      db.addHistoryEntry(selectedMood, selectedExperience, selectedLevel, bookType);
      setSavedStatus(Object.fromEntries(matches.map(book => [book.id, db.isBookSaved(book.id)])));
      setStep(6);
    }, 760);
  };

  const chooseMood = (value) => { setSelectedMood(value); moveNext(2); };
  const chooseExperience = (value) => { setSelectedExperience(value); moveNext(3); };
  const chooseLevel = (value) => { setSelectedLevel(value); moveNext(4); };
  const chooseType = (value) => { setSelectedType(value); generateMatches(value); };

  const handleToggleSave = (bookId) => {
    const isSaved = savedStatus[bookId];
    if (isSaved) db.removeBook(bookId);
    else db.saveBook(bookId);
    setSavedStatus(current => ({ ...current, [bookId]: !isSaved }));
    onSavedChanged?.();
  };

  const reset = () => {
    clearTimeout(timerRef.current);
    setSelectedMood(""); setSelectedExperience(""); setSelectedLevel(""); setSelectedType("");
    setResults([]); setStep(1); onSceneChange?.("discover");
  };

  const goBack = () => {
    if (step > 1 && step <= 4) setStep(current => current - 1);
  };

  const renderQuestion = () => {
    const [title, subtitle] = STEP_COPY[step];
    const options = step === 1 ? MOODS : step === 2 ? EXPERIENCES : step === 3 ? LEVELS : TYPES;
    const value = step === 1 ? selectedMood : step === 2 ? selectedExperience : step === 3 ? selectedLevel : selectedType;
    const chooser = step === 1 ? chooseMood : step === 2 ? chooseExperience : step === 3 ? chooseLevel : chooseType;
    return (
      <motion.section
        key={step}
        className="quiz-stage glass-panel"
        initial={{ opacity: 0, x: 42 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -42 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="quiz-topline">
          <button className={`quiz-back ${step === 1 ? "invisible" : ""}`} onClick={goBack} aria-label="Go to previous question"><ChevronLeft /></button>
          <div className="wizard-progress-bar"><motion.div className="wizard-progress-fill" animate={{ width: `${step * 25}%` }} /></div>
          <span>{step}/4</span>
        </div>
        <div className="text-center quiz-copy">
          <span className="eyebrow"><Sparkles size={14} /> One tap to continue</span>
          <h1 className="title-large">{title}</h1>
          <p className="subtitle-large">{subtitle}</p>
        </div>
        <ChoiceGrid items={options} selected={value} onChoose={chooser} compact={step >= 3} />
      </motion.section>
    );
  };

  return (
    <div className="discover-page">
      <AnimatePresence mode="wait">
        {step <= 4 && renderQuestion()}

        {step === 5 && (
          <motion.div key="matching" className="loading-wrapper glass-panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="book-spinner"><span /></div>
            <div className="loading-text">The shelf is listening…</div>
            <p>Balancing your mood, pace, and reading history.</p>
          </motion.div>
        )}

        {step === 6 && (
          <motion.section key="results" className="results-stage" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            {results.length ? (
              <>
                <div className="results-heading glass-panel">
                  <span className="eyebrow"><Sparkles size={14} /> Tailored for you</span>
                  <h1 className="title-large">Three books. One current mood.</h1>
                  <p className="subtitle-large">These are ranked from your choices and everything MoodShelf has learned locally.</p>
                </div>
                <div className="recommendations-container">
                  {results.map((book, index) => (
                    <motion.article
                      key={book.id}
                      className="rec-card glass-panel"
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.12 }}
                      whileHover={{ y: -5 }}
                    >
                      <div className="rec-cover-wrapper"><BookCover {...book} coverColor={book.cover_color} /></div>
                      <div className="rec-info-wrapper">
                        <div className="rec-genre">{book.genre}</div>
                        <h2 className="rec-title">{book.title}</h2>
                        <div className="rec-author">by {book.author}</div>
                        <p className="rec-desc">{book.description}</p>
                        <div className="why-matches-box">
                          <div className="why-matches-title">Why it matches</div>
                          <p className="why-matches-text">{book.why_it_matches}</p>
                        </div>
                        <div className="rec-actions">
                          <button onClick={() => handleToggleSave(book.id)} className={`btn ${savedStatus[book.id] ? "btn-secondary" : "btn-primary"}`}>
                            {savedStatus[book.id] ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                            {savedStatus[book.id] ? "On your shelf" : "Save book"}
                          </button>
                          <button onClick={() => onSelectBook(book.id)} className="btn btn-secondary"><BookOpen size={16} /> Details</button>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
                <div className="results-reset"><button onClick={reset} className="btn btn-secondary"><RefreshCw size={16} /> Try another mood</button></div>
              </>
            ) : (
              <div className="empty-state glass-panel"><AlertCircle className="empty-icon" /><h2>No close match yet</h2><button onClick={reset} className="btn btn-primary">Try again</button></div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
