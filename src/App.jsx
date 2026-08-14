import React, { useState, useEffect } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Navbar from "./components/Navbar";
import BackgroundScene from "./components/BackgroundScene";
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
  const [sceneOverride, setSceneOverride] = useState(null);
  const [user, setUser] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Load current user on start
  useEffect(() => {
    setUser(db.getCurrentUser());
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "cinematic");
  }, []);

  useEffect(() => {
    db.recordRoutineEvent("page_view", { page: currentPage });
  }, [currentPage]);

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const setCurrentPage = (page) => {
    if (page !== "details") {
      setPrevPage(currentPage === "details" ? prevPage : currentPage);
    }
    setSceneOverride(null);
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
    setSceneOverride(null);
    setCurrentPageState("details");
  };

  const renderPage = () => {
    if (currentPage === "home") {
      return (
        <Home
          onFindBook={() => setCurrentPage("discover")}
          onViewSaved={() => setCurrentPage("saved")}
          onSelectBook={handleSelectBook}
          refreshTrigger={refreshTrigger}
        />
      );
    }
    if (currentPage === "discover") {
      return (
        <Discover
          onSelectBook={handleSelectBook}
          onSavedChanged={triggerRefresh}
          onSceneChange={setSceneOverride}
        />
      );
    }
    if (currentPage === "saved") {
      return (
        <Saved
          onSelectBook={handleSelectBook}
          onFindBook={() => setCurrentPage("discover")}
          refreshTrigger={refreshTrigger}
        />
      );
    }
    if (currentPage === "profile") {
      return (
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
          onProfileChanged={triggerRefresh}
        />
      );
    }
    if (currentPage === "auth") {
      return <Auth onAuthSuccess={handleAuthSuccess} initialMode={authRedirectMode} />;
    }
    return (
      <BookDetails
        bookId={selectedBookId}
        onBack={() => setCurrentPage(prevPage)}
        onSavedChanged={triggerRefresh}
      />
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-container">
        <BackgroundScene scene={sceneOverride || currentPage} />
        <div className="ambient-glow glow-1"></div>
        <div className="ambient-glow glow-2"></div>
        <div className="paper-grain"></div>

        <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />

        <main className="main-content">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPage}
              className="page-motion-shell"
              initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
