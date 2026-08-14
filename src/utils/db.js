// Local browser data store. This keeps the demo self-contained; it is not a
// substitute for server-side authentication or cross-device persistence.

const USERS_KEY = "moodshelf_users";
const SAVED_BOOKS_KEY = "moodshelf_saved_books";
const HISTORY_KEY = "moodshelf_history";
const RATINGS_KEY = "moodshelf_ratings";
const CURRENT_USER_KEY = "moodshelf_current_user";
const ROUTINE_KEY = "moodshelf_routine_events";
const PROFILE_KEY = "moodshelf_reader_profiles";
const PASSWORD_ITERATIONS = 210000;
const PASSWORD_KEY_BYTES = 32;

// Helper to generate unique IDs
const generateId = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).substring(2, 9);

const getCrypto = () => {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure password storage is not available in this browser.");
  }
  return globalThis.crypto;
};

const bytesToBase64 = (bytes) => btoa(String.fromCharCode(...bytes));
const base64ToBytes = (value) => Uint8Array.from(atob(value), char => char.charCodeAt(0));

const derivePasswordHash = async (password, salt, iterations = PASSWORD_ITERATIONS) => {
  const cryptoApi = getCrypto();
  const material = await cryptoApi.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await cryptoApi.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    PASSWORD_KEY_BYTES * 8
  );
  return bytesToBase64(new Uint8Array(bits));
};

const createPasswordRecord = async (password) => {
  const salt = getCrypto().getRandomValues(new Uint8Array(16));
  return {
    password_hash: await derivePasswordHash(password, salt),
    password_salt: bytesToBase64(salt),
    password_iterations: PASSWORD_ITERATIONS
  };
};

const verifyPassword = async (password, user) => {
  if (!user.password_hash || !user.password_salt) return false;
  const candidate = await derivePasswordHash(
    password,
    base64ToBytes(user.password_salt),
    user.password_iterations || PASSWORD_ITERATIONS
  );
  return candidate === user.password_hash;
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const {
    password: _legacyPassword,
    password_hash: _passwordHash,
    password_salt: _passwordSalt,
    password_iterations: _passwordIterations,
    ...safeUser
  } = user;
  return safeUser;
};

// Base helper functions to get/set data
const getData = (key) => {
  const data = localStorage.getItem(key);
  if (!data) return [];
  try {
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const setData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const getUserId = () => db.getCurrentUser()?.id || "guest";
const getDayPart = (hour) => {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
};

const mostFrequent = (values, fallback) => {
  const counts = new Map();
  values.filter(Boolean).forEach(value => counts.set(value, (counts.get(value) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || fallback;
};

export const db = {
  // --- AUTH / USERS ---
  register: async (name, email, password) => {
    const users = getData(USERS_KEY);
    const normalizedEmail = email.trim().toLowerCase();
    
    // Check if email already exists
    if (users.find(u => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error("An account with this email already exists.");
    }
    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    const newUser = {
      id: generateId(),
      name: name.trim(),
      email: normalizedEmail,
      ...await createPasswordRecord(password),
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    setData(USERS_KEY, users);
    
    // Log the user in immediately
    db.setCurrentUser(newUser);
    db.migrateGuestData(newUser.id);
    return sanitizeUser(newUser);
  },

  login: async (email, password) => {
    const users = getData(USERS_KEY);
    const normalizedEmail = email.trim().toLowerCase();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === normalizedEmail);

    if (userIndex === -1) {
      throw new Error("Invalid email or password.");
    }

    const user = users[userIndex];
    let isValid = await verifyPassword(password, user);

    // One-time migration from the original plaintext demo format.
    if (!isValid && user.password === password) {
      Object.assign(user, await createPasswordRecord(password));
      delete user.password;
      users[userIndex] = user;
      setData(USERS_KEY, users);
      isValid = true;
    }

    if (!isValid) {
      throw new Error("Invalid email or password.");
    }

    db.setCurrentUser(user);
    
    // Migrate guest saved books & ratings to the user if any exist
    db.migrateGuestData(user.id);
    
    return sanitizeUser(user);
  },

  getCurrentUser: () => {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    if (!user) return null;
    try {
      const parsed = JSON.parse(user);
      const safeUser = sanitizeUser(parsed);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
      return safeUser;
    } catch {
      localStorage.removeItem(CURRENT_USER_KEY);
      return null;
    }
  },

  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sanitizeUser(user)));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  },

  logout: () => {
    db.setCurrentUser(null);
  },

  // --- SAVED BOOKS ---
  getSavedBooks: () => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allSaved = getData(SAVED_BOOKS_KEY);
    return allSaved.filter(item => item.user_id === userId);
  },

  saveBook: (bookId) => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allSaved = getData(SAVED_BOOKS_KEY);

    // Prevent duplicates
    if (allSaved.some(item => item.user_id === userId && item.book_id === bookId)) {
      return;
    }

    const newSave = {
      id: generateId(),
      user_id: userId,
      book_id: bookId,
      saved_at: new Date().toISOString()
    };

    allSaved.push(newSave);
    setData(SAVED_BOOKS_KEY, allSaved);
    db.recordRoutineEvent("save", { book_id: bookId });
    return newSave;
  },

  removeBook: (bookId) => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allSaved = getData(SAVED_BOOKS_KEY);
    const updated = allSaved.filter(
      item => !(item.user_id === userId && item.book_id === bookId)
    );
    setData(SAVED_BOOKS_KEY, updated);
  },

  isBookSaved: (bookId) => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allSaved = getData(SAVED_BOOKS_KEY);
    return allSaved.some(item => item.user_id === userId && item.book_id === bookId);
  },

  // --- RECOMMENDATION HISTORY ---
  getHistory: () => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allHistory = getData(HISTORY_KEY);
    return allHistory.filter(item => item.user_id === userId);
  },

  addHistoryEntry: (mood, experience, reading_level, book_type) => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allHistory = getData(HISTORY_KEY);

    const newHistory = {
      id: generateId(),
      user_id: userId,
      mood,
      experience,
      reading_level,
      book_type,
      created_at: new Date().toISOString()
    };

    allHistory.push(newHistory);
    setData(HISTORY_KEY, allHistory);
    db.recordRoutineEvent("quiz", { mood, experience, reading_level, book_type });
    return newHistory;
  },

  // --- RATINGS ---
  getRatings: () => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allRatings = getData(RATINGS_KEY);
    return allRatings.filter(item => item.user_id === userId);
  },

  getBookRating: (bookId) => {
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allRatings = getData(RATINGS_KEY);
    const ratingObj = allRatings.find(item => item.user_id === userId && item.book_id === bookId);
    return ratingObj ? ratingObj.rating : null;
  },

  rateBook: (bookId, rating) => {
    // rating is: 'Loved it' | 'It was okay' | 'Not for me'
    const currentUser = db.getCurrentUser();
    const userId = currentUser ? currentUser.id : "guest";
    const allRatings = getData(RATINGS_KEY);

    // Update existing or add new
    const existingIndex = allRatings.findIndex(
      item => item.user_id === userId && item.book_id === bookId
    );

    if (existingIndex > -1) {
      allRatings[existingIndex].rating = rating;
      allRatings[existingIndex].rated_at = new Date().toISOString();
    } else {
      allRatings.push({
        id: generateId(),
        user_id: userId,
        book_id: bookId,
        rating,
        rated_at: new Date().toISOString()
      });
    }

    setData(RATINGS_KEY, allRatings);
    db.recordRoutineEvent("rating", { book_id: bookId, rating });
  },

  // --- LOCAL READER PROFILE ---
  getReaderProfile: () => {
    const userId = getUserId();
    const currentUser = db.getCurrentUser();
    const profiles = getData(PROFILE_KEY);
    const stored = profiles.find(profile => profile.user_id === userId);
    return stored || {
      user_id: userId,
      display_name: currentUser?.name || "Guest Reader",
      avatar_emoji: "🌙",
      reading_goal: 4,
      preferred_session: "Evening"
    };
  },

  updateReaderProfile: (updates) => {
    const userId = getUserId();
    const profiles = getData(PROFILE_KEY);
    const current = db.getReaderProfile();
    const next = {
      ...current,
      ...updates,
      user_id: userId,
      updated_at: new Date().toISOString()
    };
    const index = profiles.findIndex(profile => profile.user_id === userId);
    if (index >= 0) profiles[index] = next;
    else profiles.push(next);
    setData(PROFILE_KEY, profiles);
    return next;
  },

  // --- PRIVATE ROUTINE LEARNING ---
  recordRoutineEvent: (type, metadata = {}) => {
    const userId = getUserId();
    const events = getData(ROUTINE_KEY);
    const now = new Date();
    const latest = events.at(-1);
    const isDuplicate = latest?.user_id === userId && latest?.type === type &&
      JSON.stringify(latest.metadata) === JSON.stringify(metadata) &&
      now - new Date(latest.created_at) < 5000;
    if (isDuplicate) return latest;

    const event = {
      id: generateId(),
      user_id: userId,
      type,
      metadata,
      hour: now.getHours(),
      weekday: now.getDay(),
      created_at: now.toISOString()
    };
    events.push(event);
    setData(ROUTINE_KEY, events.slice(-400));
    return event;
  },

  getRoutineEvents: () => {
    const userId = getUserId();
    return getData(ROUTINE_KEY).filter(event => event.user_id === userId);
  },

  getRoutineInsights: () => {
    const events = db.getRoutineEvents();
    const history = db.getHistory();
    const activePeriod = mostFrequent(events.map(event => getDayPart(event.hour)), getDayPart(new Date().getHours()));
    const favoriteMood = mostFrequent(history.map(entry => entry.mood), "Curious");
    const favoriteExperience = mostFrequent(history.map(entry => entry.experience), "Inspiring");
    const activeDates = new Set(events.map(event => event.created_at.slice(0, 10)));
    return {
      eventCount: events.length,
      activePeriod,
      favoriteMood,
      favoriteExperience,
      activeDays: activeDates.size,
      confidence: events.length >= 12 ? "high" : events.length >= 5 ? "growing" : "new"
    };
  },

  // --- GUEST TO USER MIGRATION ---
  migrateGuestData: (userId) => {
    // Migrate Saved Books
    const allSaved = getData(SAVED_BOOKS_KEY);
    allSaved.forEach(item => {
      if (item.user_id === "guest") {
        // Only transfer if user doesn't already have it
        const hasIt = allSaved.some(uItem => uItem.user_id === userId && uItem.book_id === item.book_id);
        if (!hasIt) {
          item.user_id = userId;
        }
      }
    });
    // Remove leftover guest saved books
    const cleanedSaved = allSaved.filter(item => item.user_id !== "guest");
    setData(SAVED_BOOKS_KEY, cleanedSaved);

    // Migrate History
    const allHistory = getData(HISTORY_KEY);
    allHistory.forEach(item => {
      if (item.user_id === "guest") {
        item.user_id = userId;
      }
    });
    setData(HISTORY_KEY, allHistory);

    // Migrate Ratings
    const allRatings = getData(RATINGS_KEY);
    allRatings.forEach(item => {
      if (item.user_id === "guest") {
        const hasIt = allRatings.some(uItem => uItem.user_id === userId && uItem.book_id === item.book_id);
        if (!hasIt) {
          item.user_id = userId;
        }
      }
    });
    const cleanedRatings = allRatings.filter(item => item.user_id !== "guest");
    setData(RATINGS_KEY, cleanedRatings);

    // Migrate private routine events and reader preferences.
    const events = getData(ROUTINE_KEY).map(item => (
      item.user_id === "guest" ? { ...item, user_id: userId } : item
    ));
    setData(ROUTINE_KEY, events);

    const profiles = getData(PROFILE_KEY);
    const guestProfile = profiles.find(profile => profile.user_id === "guest");
    const hasUserProfile = profiles.some(profile => profile.user_id === userId);
    const migratedProfiles = profiles
      .filter(profile => profile.user_id !== "guest")
      .concat(guestProfile && !hasUserProfile ? [{ ...guestProfile, user_id: userId }] : []);
    setData(PROFILE_KEY, migratedProfiles);
  }
};
