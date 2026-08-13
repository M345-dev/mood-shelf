import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Discover from "./pages/Discover";
import Saved from "./pages/Saved";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import BookDetails from "./pages/BookDetails";
import { db } from "./utils/db";

export default function App() {
  const [currentPage, setCurrentPageState] = useState("home");
  const [prevPage, setPrevPage] = useState("home");
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [authRedirectMode, setAuthRedirectMode] = useState("login");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("moodshelf_theme") || "light";
  });
  const [user, setUser] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Load current user on start
  useEffect(() => {
    setUser(db.getCurrentUser());
  }, []);

  // Update HTML data-theme attribute on theme change
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("moodshelf_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "light" ? "dark" : "dark" === "dark" && prev === "dark" ? "light" : "light"));
  };

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const setCurrentPage = (page) => {
    if (page !== "details") {
      setPrevPage(currentPage === "details" ? prevPage : currentPage);
    }
    setCurrentPageState(page);
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    triggerRefresh();
    // Return to profile page or discover after successful auth
    setCurrentPage("profile");
  };

  const handleLogout = () => {
    db.logout();
    setUser(null);
    triggerRefresh();
    setCurrentPage("home");
  };

  const handleSelectBook = (bookId) => {
    setPrevPage(currentPage);
    setSelectedBookId(bookId);
    setCurrentPageState("details");
  };

  return (
    <div className="app-container">
      {/* Full-screen blurred library background image */}
      <div className="background-image-layer"></div>
      <div className="background-overlay-shade"></div>

      {/* Cozy ambient background glows */}
      <div className="ambient-glow glow-1"></div>
      <div className="ambient-glow glow-2"></div>
      <div className="ambient-glow glow-3"></div>

      {/* Tactile paper grain overlay texture */}
      <div className="paper-grain"></div>

      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        theme={theme}
        toggleTheme={toggleTheme}
        user={user}
      />

      <main className="main-content">
        {currentPage === "home" && (
          <Home
            onFindBook={() => setCurrentPage("discover")}
            onViewSaved={() => setCurrentPage("saved")}
          />
        )}

        {currentPage === "discover" && (
          <Discover
            onSelectBook={handleSelectBook}
            onSavedChanged={triggerRefresh}
          />
        )}

        {currentPage === "saved" && (
          <Saved
            onSelectBook={handleSelectBook}
            onFindBook={() => setCurrentPage("discover")}
            refreshTrigger={refreshTrigger}
          />
        )}

        {currentPage === "profile" && (
          <Profile
            user={user}
            onLogout={handleLogout}
            onAuthRedirect={(mode) => {
              if (mode === "discover") {
                setCurrentPage("discover");
              } else {
                setAuthRedirectMode(mode);
                setCurrentPage("auth");
              }
            }}
            refreshTrigger={refreshTrigger}
          />
        )}

        {currentPage === "auth" && (
          <Auth
            onAuthSuccess={handleAuthSuccess}
            initialMode={authRedirectMode}
          />
        )}

        {currentPage === "details" && (
          <BookDetails
            bookId={selectedBookId}
            onBack={() => setCurrentPage(prevPage)}
            onSavedChanged={triggerRefresh}
          />
        )}
      </main>
    </div>
  );
}
