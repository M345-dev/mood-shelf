import React from "react";
import { Home, Compass, Bookmark, User } from "lucide-react";
import { motion } from "motion/react";

export default function Navbar({ currentPage, setCurrentPage }) {
  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "discover", label: "Discover", icon: Compass },
    { id: "saved", label: "Saved", icon: Bookmark },
    { id: "profile", label: "Profile", icon: User }
  ];

  return (
    <>
      {/* Desktop Navbar */}
      <header className="desktop-navbar">
        <div className="desktop-nav-content">
          <button className="logo logo-animated logo-button" onClick={() => setCurrentPage("home")}>
            <svg className="logo-icon floating-element" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              <path d="M6 6h10" />
              <path d="M6 10h10" />
            </svg>
            <span className="font-serif">MoodShelf</span>
            <span className="logo-sparkle">✨</span>
          </button>

          <nav className="desktop-nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`nav-link ${currentPage === item.id ? "active" : ""}`}
                >
                  {currentPage === item.id && <motion.span layoutId="desktop-nav-pill" className="nav-active-pill" />}
                  <Icon size={18} className="nav-icon-anim" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Navbar */}
      <nav className="mobile-navbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`mobile-nav-link ${currentPage === item.id ? "active" : ""}`}
              style={{ background: "none", border: "none", cursor: "pointer" }}
            >
              {currentPage === item.id && <motion.span layoutId="mobile-nav-pill" className="mobile-active-pill" />}
              <Icon />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
