"use client";
import { useEffect, useState } from "react";
import { scrollBehavior } from "@/lib/motion";
import styles from "./BackToTop.module.scss";

const RADIUS = 24;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Back-to-top button for long pages: appears after scrolling down a little,
// and its ring fills up as the visitor scrolls towards the end.
const BackToTop = () => {
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // the menu page always opens at the top (kept from the original page)
    window.scrollTo(0, 0);

    const onScroll = () => {
      setShow(window.scrollY > 200);
      const scrollable = document.body.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? window.scrollY / scrollable : 0);
    };

    // passive: this never cancels scrolling, so the browser needn't wait for it
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      className={`${styles.progressRing} ${show ? styles.show : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
    >
      <svg viewBox="-2 -2 60 60" width="56" height="56" aria-hidden="true">
        {/* background circle */}
        <circle cx="28" cy="28" r={RADIUS} />

        {/* progress circle */}
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE}`}
          strokeDashoffset={`${CIRCUMFERENCE * (1 - progress)}`}
          transform="rotate(-90 28 28)"
        />

        {/* arrow */}
        <path
          d="M28 36 L28 20 M22 26 L28 20 L34 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
};

export default BackToTop;
