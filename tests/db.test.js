import test from "node:test";
import assert from "node:assert/strict";

class MemoryStorage {
  constructor() {
    this.values = new Map();
  }

  clear() {
    this.values.clear();
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  removeItem(key) {
    this.values.delete(key);
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

globalThis.localStorage = new MemoryStorage();
const { db } = await import("../src/utils/db.js");

test.beforeEach(() => localStorage.clear());

test("hashes local profile passwords and sanitizes the session", async () => {
  const user = await db.register("Ada Reader", "ADA@example.com", "shelf-pass-123");
  const storedUser = JSON.parse(localStorage.getItem("moodshelf_users"))[0];
  const sessionUser = JSON.parse(localStorage.getItem("moodshelf_current_user"));

  assert.equal(user.email, "ada@example.com");
  assert.equal(storedUser.password, undefined);
  assert.ok(storedUser.password_hash);
  assert.ok(storedUser.password_salt);
  assert.equal(sessionUser.password_hash, undefined);
  assert.equal(sessionUser.password_salt, undefined);
});

test("authenticates a hashed local profile", async () => {
  await db.register("Ada Reader", "ada@example.com", "shelf-pass-123");
  db.logout();

  const user = await db.login("ADA@example.com", "shelf-pass-123");

  assert.equal(user.name, "Ada Reader");
  await assert.rejects(
    () => db.login("ada@example.com", "wrong-password"),
    /Invalid email or password/
  );
});

test("migrates legacy plaintext demo accounts after a successful login", async () => {
  localStorage.setItem("moodshelf_users", JSON.stringify([{
    id: "legacy-user",
    name: "Legacy Reader",
    email: "legacy@example.com",
    password: "old-password",
    created_at: "2026-01-01T00:00:00.000Z"
  }]));

  await db.login("legacy@example.com", "old-password");
  const migrated = JSON.parse(localStorage.getItem("moodshelf_users"))[0];

  assert.equal(migrated.password, undefined);
  assert.ok(migrated.password_hash);
  assert.ok(migrated.password_salt);
});

test("stores reader profile preferences per local profile", () => {
  const updated = db.updateReaderProfile({
    display_name: "Night Owl",
    avatar_emoji: "🦉",
    reading_goal: 6,
    preferred_session: "Night"
  });

  assert.equal(updated.display_name, "Night Owl");
  assert.equal(db.getReaderProfile().reading_goal, 6);
});

test("summarizes private routine learning without duplicate rapid events", () => {
  db.recordRoutineEvent("page_view", { page: "home" });
  db.recordRoutineEvent("page_view", { page: "home" });
  db.addHistoryEntry("Calm", "Relaxing", "Casual Reader", "Surprise Me");

  const insights = db.getRoutineInsights();
  assert.equal(db.getRoutineEvents().filter(event => event.type === "page_view").length, 1);
  assert.equal(insights.favoriteMood, "Calm");
  assert.equal(insights.favoriteExperience, "Relaxing");
});
