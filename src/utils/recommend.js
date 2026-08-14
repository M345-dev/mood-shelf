import { books } from "../data/books.js";

const LEVEL_MAP = {
  Beginner: "Beginner",
  "Casual Reader": "Casual",
  "Experienced Reader": "Experienced"
};

const normalize = (value) => String(value || "").trim().toLowerCase();
const primaryGenre = (book) => book.genre.split("/")[0].trim();

const formatList = (items) => {
  if (items.length <= 1) return items[0] || "your preferences";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
};

const buildExplanation = (book, preferences, matches, feedback) => {
  const matchedLabels = [];
  if (matches.mood) matchedLabels.push(`${preferences.mood.toLowerCase()} mood`);
  if (matches.experience) matchedLabels.push(`${preferences.experience.toLowerCase()} experience`);
  if (matches.reading_level) matchedLabels.push(preferences.reading_level.toLowerCase());
  if (matches.book_type && preferences.book_type !== "Surprise Me") {
    matchedLabels.push(preferences.book_type.toLowerCase());
  }

  let explanation = `It matches ${formatList(matchedLabels)}.`;
  if (matches.mood && matches.experience) {
    explanation += ` Its ${preferences.experience.toLowerCase()} tone is a strong fit for when you feel ${preferences.mood.toLowerCase()}.`;
  } else if (matches.experience) {
    explanation += ` Its tone aligns with the reading experience you asked for.`;
  } else if (matches.mood) {
    explanation += ` Its mood tags make it a fitting choice for how you feel right now.`;
  }

  if (feedback === "Loved it") {
    explanation += " You previously marked this recommendation as a favorite.";
  } else if (feedback === "It was okay") {
    explanation += " Your earlier neutral feedback slightly lowered this match.";
  }

  if (!matchedLabels.length) {
    return `${book.title} is the closest available match in the current catalog.`;
  }
  return explanation;
};

const validatePreferences = ({ mood, experience, reading_level, book_type }) => {
  if (!mood || !experience || !LEVEL_MAP[reading_level] || !book_type) {
    throw new Error("Mood, experience, reading level, and book type are required.");
  }
};

const diversifyGenres = (rankedBooks, limit) => {
  const selected = [];
  const selectedIds = new Set();
  const genres = new Set();

  for (const book of rankedBooks) {
    const genre = primaryGenre(book);
    if (!genres.has(genre)) {
      selected.push(book);
      selectedIds.add(book.id);
      genres.add(genre);
    }
    if (selected.length === limit) return selected;
  }

  for (const book of rankedBooks) {
    if (!selectedIds.has(book.id)) selected.push(book);
    if (selected.length === limit) break;
  }
  return selected;
};

/**
 * Rank books using the quiz selections and optional local feedback.
 * Explicit fiction/non-fiction choices are treated as filters; the remaining
 * criteria are weighted and the final set is diversified by primary genre.
 */
export function getRecommendations(
  preferences,
  { ratings = [], savedBookIds = [], limit = 3 } = {}
) {
  validatePreferences(preferences);

  const { mood, experience, reading_level, book_type } = preferences;
  const desiredLevel = LEVEL_MAP[reading_level];
  const ratingByBook = new Map(ratings.map(item => [item.book_id, item.rating]));
  const savedIds = new Set(savedBookIds);
  const desiredType = normalize(book_type);

  const eligibleBooks = books.filter(book => (
    book_type === "Surprise Me" || normalize(book.book_type) === desiredType
  ));

  const scoredBooks = eligibleBooks
    .filter(book => ratingByBook.get(book.id) !== "Not for me")
    .map(book => {
      const feedback = ratingByBook.get(book.id);
      const matches = {
        mood: book.mood_tags.some(tag => normalize(tag) === normalize(mood)),
        experience: book.experience_tags.some(tag => normalize(tag) === normalize(experience)),
        reading_level: book.reading_level === desiredLevel,
        book_type: book_type === "Surprise Me" || normalize(book.book_type) === desiredType
      };

      const score =
        (matches.mood ? 4 : 0) +
        (matches.experience ? 4 : 0) +
        (matches.reading_level ? 2 : 0) +
        (matches.book_type && book_type !== "Surprise Me" ? 2 : 0) +
        (feedback === "Loved it" ? 1 : 0) -
        (feedback === "It was okay" ? 1 : 0) -
        (savedIds.has(book.id) ? 0.5 : 0);

      const matchCount = Object.values(matches).filter(Boolean).length;
      return {
        ...book,
        score,
        matchCount,
        matches,
        why_it_matches: buildExplanation(book, preferences, matches, feedback)
      };
    })
    .sort((a, b) => (
      b.score - a.score ||
      b.matchCount - a.matchCount ||
      a.page_count - b.page_count ||
      a.title.localeCompare(b.title)
    ));

  return diversifyGenres(scoredBooks, Math.max(1, limit));
}

const mostFrequent = (values, fallback) => {
  const counts = new Map();
  values.filter(Boolean).forEach(value => counts.set(value, (counts.get(value) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || fallback;
};

const defaultsForHour = (hour) => {
  if (hour >= 5 && hour < 12) {
    return { mood: "Curious", experience: "Inspiring", reading_level: "Casual Reader", book_type: "Surprise Me", period: "morning" };
  }
  if (hour >= 12 && hour < 17) {
    return { mood: "Excited", experience: "Adventurous", reading_level: "Casual Reader", book_type: "Surprise Me", period: "afternoon" };
  }
  if (hour >= 17 && hour < 22) {
    return { mood: "Calm", experience: "Relaxing", reading_level: "Casual Reader", book_type: "Surprise Me", period: "evening" };
  }
  return { mood: "Tired", experience: "Relaxing", reading_level: "Beginner", book_type: "Surprise Me", period: "night" };
};

/**
 * Create a zero-input recommendation set from local quiz history, feedback,
 * saves, and the current time of day. No behavioral data leaves the device.
 */
export function getAutomaticRecommendations({
  history = [],
  ratings = [],
  savedBookIds = [],
  limit = 3,
  now = new Date()
} = {}) {
  const fallback = defaultsForHour(now.getHours());
  const preferences = {
    mood: mostFrequent(history.slice(-8).map(entry => entry.mood), fallback.mood),
    experience: mostFrequent(history.slice(-8).map(entry => entry.experience), fallback.experience),
    reading_level: mostFrequent(history.slice(-8).map(entry => entry.reading_level), fallback.reading_level),
    book_type: mostFrequent(history.slice(-8).map(entry => entry.book_type), fallback.book_type)
  };
  const source = history.length ? "your recent choices" : `your ${fallback.period} reading window`;
  return getRecommendations(preferences, { ratings, savedBookIds, limit }).map(book => ({
    ...book,
    routine_reason: `Suggested from ${source}: ${book.why_it_matches}`
  }));
}
