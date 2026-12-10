"use client";

import { useRef, useEffect, useState } from "react";
import { FaPause, FaPlay } from "react-icons/fa";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./LazyVideo.module.scss";

type Props = {
  src: string;
  className?: string;
  // where the pause/play button sits, set by the section that uses the video
  toggleClassName?: string;
};

// A muted, looping background video that only loads near the viewport.
// It plays on its own unless the visitor asks for reduced motion, and always
// has a pause/play button (WCAG 2.2.2: moving content can be paused).
const LazyVideo = ({ src, className, toggleClassName }: Props) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!videoRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (prefersReducedMotion()) setPaused(true);
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" } // start loading a bit before it's visible
    );

    observer.observe(videoRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !inView) return;

    if (paused) {
      video.pause();
    } else {
      // the browser may refuse (e.g. a phone's low-power mode): show "play"
      video.play().catch(() => setPaused(true));
    }
  }, [inView, paused]);

  return (
    <>
      <video
        ref={videoRef}
        src={inView ? src : undefined} // only set src when near view
        muted
        loop
        playsInline
        preload={inView ? "auto" : "none"}
        className={className}
      />
      <button
        type="button"
        className={`${styles.toggle} ${toggleClassName ?? ""}`}
        aria-label={paused ? "Play background video" : "Pause background video"}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? <FaPlay aria-hidden="true" /> : <FaPause aria-hidden="true" />}
      </button>
    </>
  );
};

export default LazyVideo;
