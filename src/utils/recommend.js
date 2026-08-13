import { books } from "../data/books";

/**
 * Calculates recommendation matches based on user selections
 * @param {Object} preferences
 * @param {string} preferences.mood - Happy, Sad, Bored, Stressed, Tired, Curious, Excited, Calm
 * @param {string} preferences.experience - Relaxing, Exciting, Funny, Inspiring, Emotional, Mysterious, Thought-provoking, Adventurous
 * @param {string} preferences.reading_level - Beginner, Casual Reader, Experienced Reader
 * @param {string} preferences.book_type - Fiction, Non-fiction, Surprise Me
 */
export function getRecommendations(preferences) {
  const { mood, experience, reading_level, book_type } = preferences;

  const scoredBooks = books.map(book => {
    let score = 0;
    const matches = {
      mood: false,
      experience: false,
      reading_level: false,
      book_type: false
    };

    // 1. Mood match (3 points)
    if (book.mood_tags.some(tag => tag.toLowerCase() === mood.toLowerCase())) {
      score += 3;
      matches.mood = true;
    }

    // 2. Experience match (4 points)
    if (book.experience_tags.some(tag => tag.toLowerCase() === experience.toLowerCase())) {
      score += 4;
      matches.experience = true;
    }

    // 3. Reading Level match (2 points)
    // Map selection "Casual Reader" to data "Casual", "Experienced Reader" to "Experienced"
    let mappedLevel = book.reading_level;
    let isLevelMatch = false;
    if (reading_level === "Beginner" && mappedLevel === "Beginner") isLevelMatch = true;
    if (reading_level === "Casual Reader" && mappedLevel === "Casual") isLevelMatch = true;
    if (reading_level === "Experienced Reader" && mappedLevel === "Experienced") isLevelMatch = true;

    if (isLevelMatch) {
      score += 2;
      matches.reading_level = true;
    }

    // 4. Book Type match (2 points)
    if (book_type === "Surprise Me" || book_type.toLowerCase() === book.book_type.toLowerCase()) {
      score += 2;
      matches.book_type = true;
    }

    // Build the "Why it matches you" explanation text
    const explanationParts = [];
    if (matches.mood) explanationParts.push(mood);
    if (matches.experience) explanationParts.push(experience);
    if (matches.reading_level) explanationParts.push(reading_level);

    let explanation = "";
    if (explanationParts.length > 0) {
      const listStr = explanationParts.join(", ");
      // Replace last comma with "and" for clean grammar if multiple
      const lastCommaIdx = listStr.lastIndexOf(", ");
      const formattedList = lastCommaIdx !== -1 
        ? listStr.substring(0, lastCommaIdx) + ", and " + listStr.substring(lastCommaIdx + 2)
        : listStr;

      explanation = `You selected ${formattedList}. `;
    }

    // Add contextual dynamic text based on matches
    if (matches.mood && matches.experience) {
      explanation += `This book is specifically tagged for its ${experience.toLowerCase()} nature and is a great fit when you are feeling ${mood.toLowerCase()}.`;
    } else if (matches.experience) {
      explanation += `Its ${experience.toLowerCase()} tone perfectly aligns with the reading experience you are looking for.`;
    } else if (matches.mood) {
      explanation += `It matches your ${mood.toLowerCase()} mood, making it a fitting choice for how you feel right now.`;
    } else {
      explanation += `This is a highly rated ${book.book_type.toLowerCase()} recommendation that matches your preferences.`;
    }

    if (matches.reading_level) {
      if (reading_level === "Beginner") {
        explanation += " It features an accessible writing style that is comfortable and easy to follow.";
      } else if (reading_level === "Casual Reader") {
        explanation += " It offers a balanced reading pace and moderate length, perfect for casual reading sessions.";
      } else if (reading_level === "Experienced Reader") {
        explanation += " It provides the depth, rich themes, or sophisticated structure that experienced readers enjoy.";
      }
    }

    return {
      ...book,
      score,
      matches,
      why_it_matches: explanation
    };
  });

  // Sort by highest score first. If scores are tied, sort by pages (or just keep order)
  const sorted = scoredBooks.sort((a, b) => b.score - a.score);

  // Return the top 3 matches
  return sorted.slice(0, 3);
}
