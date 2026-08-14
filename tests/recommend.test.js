import test from "node:test";
import assert from "node:assert/strict";
import { getAutomaticRecommendations, getRecommendations } from "../src/utils/recommend.js";

const preferences = {
  mood: "Happy",
  experience: "Funny",
  reading_level: "Beginner",
  book_type: "Surprise Me"
};

test("returns three ranked recommendations", () => {
  const results = getRecommendations(preferences);

  assert.equal(results.length, 3);
  assert.ok(results[0].score >= results[1].score);
  assert.ok(results.every(book => book.why_it_matches.length > 0));
});

test("treats an explicit book type as a hard filter", () => {
  const results = getRecommendations({ ...preferences, book_type: "Non-fiction" });

  assert.ok(results.length > 0);
  assert.ok(results.every(book => book.book_type === "Non-fiction"));
});

test("excludes books marked not for me", () => {
  const baseline = getRecommendations(preferences);
  const excludedId = baseline[0].id;
  const results = getRecommendations(preferences, {
    ratings: [{ book_id: excludedId, rating: "Not for me" }]
  });

  assert.ok(results.every(book => book.id !== excludedId));
});

test("diversifies the primary genres in the result set", () => {
  const results = getRecommendations(preferences);
  const genres = results.map(book => book.genre.split("/")[0].trim());

  assert.equal(new Set(genres).size, results.length);
});

test("rejects incomplete quiz input", () => {
  assert.throws(
    () => getRecommendations({ mood: "Happy" }),
    /Mood, experience, reading level, and book type are required/
  );
});

test("creates zero-input recommendations from the current reading window", () => {
  const results = getAutomaticRecommendations({
    now: new Date("2026-08-14T21:30:00")
  });

  assert.equal(results.length, 3);
  assert.ok(results.every(book => book.routine_reason.includes("evening reading window")));
});

test("learns automatic preferences from recent quiz history", () => {
  const history = Array.from({ length: 3 }, () => ({
    mood: "Happy",
    experience: "Funny",
    reading_level: "Beginner",
    book_type: "Fiction"
  }));
  const results = getAutomaticRecommendations({ history });

  assert.ok(results.every(book => book.book_type === "Fiction"));
  assert.ok(results.every(book => book.routine_reason.includes("recent choices")));
});
