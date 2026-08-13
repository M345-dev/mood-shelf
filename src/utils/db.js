// LocalStorage Database Client-Side Simulation

const USERS_KEY = "moodshelf_users";
const SAVED_BOOKS_KEY = "moodshelf_saved_books";
const HISTORY_KEY = "moodshelf_history";
const RATINGS_KEY = "moodshelf_ratings";
const CURRENT_USER_KEY = "moodshelf_current_user";

// Helper to generate unique IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

// Base helper functions to get/set data
const getData = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const db = {
  // --- AUTH / USERS ---
  register: (name, email, password) => {
    const users = getData(USERS_KEY);
    
    // Check if email already exists
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("An account with this email already exists.");
    }

    const newUser = {
      id: generateId(),
      name,
      email,
      password, // Simple text storage for local simulation
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    setData(USERS_KEY, users);
    
    // Log the user in immediately
    db.setCurrentUser(newUser);
    return newUser;
  },

  login: (email, password) => {
    const users = getData(USERS_KEY);
    const user = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      throw new Error("Invalid email or password.");
    }

    db.setCurrentUser(user);
    
    // Migrate guest saved books & ratings to the user if any exist
    db.migrateGuestData(user.id);
    
    return user;
  },

  getCurrentUser: () => {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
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
  }
};
