import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Check, RefreshCw, Bookmark, BookmarkCheck, BookOpen, AlertCircle } from "lucide-react";
import { getRecommendations } from "../utils/recommend";
import { db } from "../utils/db";
import BookCover from "../components/BookCover";

const MOODS = [
  { id: "Happy", emoji: "☀️", label: "Happy", desc: "Joyful & light" },
  { id: "Sad", emoji: "🌧️", label: "Sad", desc: "Tender & reflective" },
  { id: "Bored", emoji: "🌪️", label: "Bored", desc: "Need a spark" },
  { id: "Stressed", emoji: "🍃", label: "Stressed", desc: "Seeking escape" },
  { id: "Tired", emoji: "🌙", label: "Tired", desc: "Soft & slow" },
  { id: "Curious", emoji: "🔍", label: "Curious", desc: "Hungry for knowledge" },
  { id: "Excited", emoji: "⚡", label: "Excited", desc: "High energy" },
  { id: "Calm", emoji: "🌊", label: "Calm", desc: "Quiet & peaceful" }
];

const EXPERIENCES = [
  { id: "Relaxing", label: "Relaxing", desc: "Calm & soothing paces" },
  { id: "Exciting", label: "Exciting", desc: "Thrilling & fast-paced" },
  { id: "Funny", label: "Funny", desc: "Witty & lighthearted" },
  { id: "Inspiring", label: "Inspiring", desc: "Uplifting & motivational" },
  { id: "Emotional", label: "Emotional", desc: "Deep feels & touching" },
  { id: "Mysterious", label: "Mysterious", desc: "Intriguing & suspenseful" },
  { id: "Thought-provoking", label: "Thought-provoking", desc: "Deep ideas & philosophy" },
  { id: "Adventurous", label: "Adventurous", desc: "Epic quests & journeys" }
];

const LEVELS = [
  { id: "Beginner", label: "Beginner", desc: "I prefer easy and straightforward books." },
  { id: "Casual Reader", label: "Casual Reader", desc: "I read sometimes and enjoy moderate-length books." },
  { id: "Experienced Reader", label: "Experienced Reader", desc: "I’m comfortable with longer or more complex books." }
];

const TYPES = [
  { id: "Fiction", label: "Fiction", desc: "Imagined stories, novels & fantasies" },
  { id: "Non-fiction", label: "Non-fiction", desc: "Real-world facts, histories & memoirs" },
  { id: "Surprise Me", label: "Surprise Me", desc: "Open to any reading pathway" }
];

const LOADING_PHRASES = [
  "Finding your matches...",
  "Looking through the shelf...",
  "Matching books to your mood...",
  "Picking your best reads..."
];

export default function Discover({ onSelectBook, onSavedChanged }) {
  const [step, setStep] = useState(1); // 1 to 4: quiz, 5: loading, 6: results
  const [selectedMood, setSelectedMood] = useState("");
  const [selectedExperience, setSelectedExperience] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedType, setSelectedType] = useState("");
  
  const [loadingTextIdx, setLoadingTextIdx] = useState(0);
  const [results, setResults] = useState([]);
  const [savedStatus, setSavedStatus] = useState({});

  // Cycle loading phrases
  useEffect(() => {
    let interval;
    if (step === 5) {
      interval = setInterval(() => {
        setLoadingTextIdx((prev) => (prev + 1) % LOADING_PHRASES.length);
      }, 700);
    }
    return () => clearInterval(interval);
  }, [step]);

  // Handle recommendation generation and loading transition
  const generateMatches = () => {
    setStep(5);
    setLoadingTextIdx(0);
    
    // Simulate warm reading lounge thinking time
    setTimeout(() => {
      const preferences = {
        mood: selectedMood,
        experience: selectedExperience,
        reading_level: selectedLevel,
        book_type: selectedType
      };
      
      const matches = getRecommendations(preferences);
      setResults(matches);
      
      // Save query to user history in local storage
      db.addHistoryEntry(selectedMood, selectedExperience, selectedLevel, selectedType);
      
      // Load saved status of results
      const status = {};
      matches.forEach(book => {
        status[book.id] = db.isBookSaved(book.id);
      });
      setSavedStatus(status);
      
      setStep(6);
    }, 2400);
  };

  const handleToggleSave = (bookId) => {
    const isSaved = savedStatus[bookId];
    if (isSaved) {
      db.removeBook(bookId);
      setSavedStatus(prev => ({ ...prev, [bookId]: false }));
    } else {
      db.saveBook(bookId);
      setSavedStatus(prev => ({ ...prev, [bookId]: true }));
    }
    if (onSavedChanged) {
      onSavedChanged();
    }
  };

  const handleReset = () => {
    setSelectedMood("");
    setSelectedExperience("");
    setSelectedLevel("");
    setSelectedType("");
    setStep(1);
  };

  const progressPercent = ((step - 1) / 4) * 100;

  return (
    <div>
      {/* Wizard Header (Steps 1 to 4) */}
      {step <= 4 && (
        <div className="wizard-header">
          <div className="wizard-progress-bar">
            <div className="wizard-progress-fill" style={{ width: `${progressPercent}%` }}></div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", color: "var(--text-tertiary)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span>Step {step} of 4</span>
            <span>
              {step === 1 && "Mood"}
              {step === 2 && "Experience"}
              {step === 3 && "Level"}
              {step === 4 && "Type"}
            </span>
          </div>
        </div>
      )}

      {/* STEP 1: Mood */}
      {step === 1 && (
        <div className="text-center animate-fade-in">
          <h2 className="title-large" style={{ fontSize: "2rem" }}>How are you feeling right now?</h2>
          <p className="subtitle-large" style={{ marginBottom: "28px" }}>Select a mood that captures your current headspace.</p>
          
          <div className="cards-grid">
            {MOODS.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedMood(item.id)}
                className={`card-select ${selectedMood === item.id ? "selected" : ""}`}
              >
                <span style={{ fontSize: "2rem" }}>{item.emoji}</span>
                <span className="card-select-title">{item.label}</span>
                <span className="card-select-desc">{item.desc}</span>
              </div>
            ))}
          </div>

          <div className="wizard-actions">
            <div></div>
            <button
              onClick={() => setStep(2)}
              disabled={!selectedMood}
              className="btn btn-primary"
            >
              <span>Continue</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Experience */}
      {step === 2 && (
        <div className="text-center animate-fade-in">
          <h2 className="title-large" style={{ fontSize: "2rem" }}>What kind of experience do you want from the book?</h2>
          <p className="subtitle-large" style={{ marginBottom: "28px" }}>Choose the tone and vibe you are in the mood to read.</p>
          
          <div className="cards-grid">
            {EXPERIENCES.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedExperience(item.id)}
                className={`card-select ${selectedExperience === item.id ? "selected" : ""}`}
              >
                <span className="card-select-title" style={{ marginTop: "8px" }}>{item.label}</span>
                <span className="card-select-desc">{item.desc}</span>
              </div>
            ))}
          </div>

          <div className="wizard-actions">
            <button onClick={() => setStep(1)} className="btn btn-secondary">
              <ChevronLeft size={18} />
              <span>Back</span>
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!selectedExperience}
              className="btn btn-primary"
            >
              <span>Continue</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Reading Level */}
      {step === 3 && (
        <div className="text-center animate-fade-in">
          <h2 className="title-large" style={{ fontSize: "2rem" }}>What kind of reader are you?</h2>
          <p className="subtitle-large" style={{ marginBottom: "28px" }}>Choose the writing density and pace that feels right.</p>
          
          <div className="level-grid">
            {LEVELS.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedLevel(item.id)}
                className={`card-select card-level ${selectedLevel === item.id ? "selected" : ""}`}
              >
                <span className="card-select-title">{item.label}</span>
                <p className="card-select-desc" style={{ textAlign: "left", marginTop: "4px", lineHeight: "1.4" }}>
                  {item.desc}
                </p>
                {selectedLevel === item.id && (
                  <Check size={18} style={{ color: "var(--accent-color)", marginTop: "12px", alignSelf: "flex-end" }} />
                )}
              </div>
            ))}
          </div>

          <div className="wizard-actions">
            <button onClick={() => setStep(2)} className="btn btn-secondary">
              <ChevronLeft size={18} />
              <span>Back</span>
            </button>
            <button
              onClick={() => setStep(4)}
              disabled={!selectedLevel}
              className="btn btn-primary"
            >
              <span>Continue</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Book Type */}
      {step === 4 && (
        <div className="text-center animate-fade-in">
          <h2 className="title-large" style={{ fontSize: "2rem" }}>What would you prefer?</h2>
          <p className="subtitle-large" style={{ marginBottom: "28px" }}>Select a narrative structure or let fate decide.</p>
          
          <div className="level-grid">
            {TYPES.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedType(item.id)}
                className={`card-select card-level ${selectedType === item.id ? "selected" : ""}`}
              >
                <span className="card-select-title">{item.label}</span>
                <p className="card-select-desc" style={{ textAlign: "left", marginTop: "4px", lineHeight: "1.4" }}>
                  {item.desc}
                </p>
                {selectedType === item.id && (
                  <Check size={18} style={{ color: "var(--accent-color)", marginTop: "12px", alignSelf: "flex-end" }} />
                )}
              </div>
            ))}
          </div>

          <div className="wizard-actions">
            <button onClick={() => setStep(3)} className="btn btn-secondary">
              <ChevronLeft size={18} />
              <span>Back</span>
            </button>
            <button
              onClick={generateMatches}
              disabled={!selectedType}
              className="btn btn-primary"
            >
              <span>Reveal Matches</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Loading State */}
      {step === 5 && (
        <div className="loading-wrapper animate-fade-in">
          <div className="book-spinner"></div>
          <div className="loading-text">{LOADING_PHRASES[loadingTextIdx]}</div>
        </div>
      )}

      {/* STEP 6: Recommendation Results */}
      {step === 6 && (
        <div className="animate-fade-in">
          {results.length > 0 ? (
            <div>
              <div className="text-center" style={{ marginBottom: "36px" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "2px", color: "var(--accent-color)" }}>
                  Tailored For You
                </span>
                <h2 className="title-large" style={{ fontSize: "2.2rem", marginTop: "8px" }}>Your Matches</h2>
                <p className="subtitle-large" style={{ marginBottom: "0" }}>
                  Based on your mood and experience choices, we highly recommend these 3 books.
                </p>
              </div>

              <div className="recommendations-container">
                {results.map((book) => (
                  <div key={book.id} className="rec-card shimmer-card">
                    <div className="rec-cover-wrapper">
                      <BookCover
                        title={book.title}
                        author={book.author}
                        genre={book.genre}
                        coverColor={book.cover_color}
                      />
                    </div>
                    
                    <div className="rec-info-wrapper">
                      <div className="rec-header">
                        <div className="rec-genre">{book.genre}</div>
                        <h3 className="rec-title">{book.title}</h3>
                        <div className="rec-author">by {book.author}</div>
                      </div>
                      
                      <p className="rec-desc">{book.description}</p>
                      
                      <div className="why-matches-box">
                        <div className="why-matches-title">Why it matches you</div>
                        <p className="why-matches-text">“{book.why_it_matches}”</p>
                      </div>

                      <div className="rec-actions">
                        <button
                          onClick={() => handleToggleSave(book.id)}
                          className={`btn ${savedStatus[book.id] ? "btn-secondary" : "btn-primary"}`}
                          style={{ padding: "10px 20px", fontSize: "0.9rem" }}
                        >
                          {savedStatus[book.id] ? (
                            <>
                              <BookmarkCheck size={16} />
                              <span>Saved on Shelf</span>
                            </>
                          ) : (
                            <>
                              <Bookmark size={16} />
                              <span>Save Book</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => onSelectBook(book.id)}
                          className="btn btn-secondary"
                          style={{ padding: "10px 20px", fontSize: "0.9rem" }}
                        >
                          <BookOpen size={16} />
                          <span>View Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center" style={{ marginTop: "48px", borderTop: "1px solid var(--border-color)", paddingTop: "32px" }}>
                <button onClick={handleReset} className="btn btn-secondary">
                  <RefreshCw size={16} />
                  <span>Start Quiz Over</span>
                </button>
              </div>
            </div>
          ) : (
            // Recommendation Error / Empty State
            <div className="empty-state">
              <AlertCircle className="empty-icon" style={{ stroke: "#D93025" }} />
              <h3 className="empty-title">We couldn't find the perfect match.</h3>
              <p className="empty-text">Try changing one of your preferences or selections to search another shelf.</p>
              <button onClick={handleReset} className="btn btn-primary">
                <span>Try Again</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
