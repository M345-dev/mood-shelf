import React from "react";
import { AnimatePresence, motion } from "motion/react";

const SCENES = {
  home: "/scenes/home-library.png",
  discover: "/scenes/discover-aisle.png",
  results: "/scenes/results-salon.png",
  saved: "/scenes/shelf-mahogany.png",
  profile: "/scenes/profile-study.png",
  details: "/scenes/details-desk.png",
  auth: "/scenes/auth-doorway.png"
};

export default function BackgroundScene({ scene = "home" }) {
  const image = SCENES[scene] || SCENES.home;

  return (
    <div className="scene-stage" aria-hidden="true">
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={image}
          className={`scene-image scene-${scene}`}
          style={{ backgroundImage: `url(${image})` }}
          initial={{ opacity: 0, scale: 1.045 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </AnimatePresence>
      <div className="scene-vignette" />
      <div className="scene-blur" />
    </div>
  );
}
