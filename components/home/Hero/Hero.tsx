"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/all";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import styles from "./Hero.module.scss";
import SocialsIcons from "@/components/global/SocialsIcons/SocialsIcons";
import { revealPage } from "@/lib/hashNavigation";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// The title's letters are in the HTML and rise in with a CSS animation
// (Hero.module.scss), so it starts at first paint instead of waiting for
// JavaScript. Each letter gets its position, for the stagger.
// The slogan's lines rise in the same way, after a pause (TEXT_RISE).
const SLOGAN_LINES = ["Lose Yourself to", "Italian Flavor"];

// one rhythm for the hero text, in seconds: the CSS animation of the title
// and slogan (via CSS variables) and the GSAP paragraph both use it
const TEXT_RISE = { duration: 1.8, stagger: 0.06, sloganDelay: 1 };
const TITLE = "Veni, Vidi, Vici";
// each letter keeps its position in the whole title, for the CSS stagger
let letterIndex = 0;
const TITLE_WORDS = TITLE.split(" ").map((word) =>
  [...word].map((letter) => ({ letter, index: letterIndex++ })),
);

// jump to a #hash section once the layout is final (used when arriving from another page)
function handleHashScroll() {
  const hash = window.location.hash.slice(1);
  const el = hash ? document.getElementById(hash) : null;

  if (!el) {
    revealPage();
    return;
  }

  history.replaceState(null, "", window.location.pathname);

  // wait for the pin to fully settle, scroll once, then reveal
  setTimeout(() => {
    const y = el.getBoundingClientRect().top + window.scrollY - 70;
    // "instant" overrides the page's CSS smooth scrolling, so the jump
    // finishes while the page is still hidden
    window.scrollTo({ top: y, behavior: "instant" });
    revealPage();
  }, 400);
}

const Hero = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const video = videoRef.current!;
      const isMobile = window.matchMedia("(max-width: 767px)").matches;

      // --- paragraph reveal (skipped with Reduce motion on: text just appears) ---
      // The title and slogan animate in CSS (see TITLE and SLOGAN_LINES). The
      // paragraph's lines depend on the screen width, so GSAP splits it here.
      const paragraph = document.querySelector(`.${styles.heroParagraph}`);
      gsap.set(paragraph, { visibility: "visible" });

      if (!prefersReducedMotion()) {
        const paragraphSplit = new SplitText(paragraph, {
          type: "lines",
          // lines keep whole words, so screen readers can read them as normal
          // text ("auto" would put a not-allowed aria-label on the <p>)
          aria: "none",
        });

        gsap.set(paragraphSplit.lines, { yPercent: 100, opacity: 0 });

        gsap.to(paragraphSplit.lines, {
          yPercent: 0,
          opacity: 1,
          duration: TEXT_RISE.duration,
          ease: "expo.out",
          stagger: TEXT_RISE.stagger,
          // continues the slogan's rhythm: its lines come first
          delay: TEXT_RISE.sloganDelay + SLOGAN_LINES.length * TEXT_RISE.stagger,
        });
      }

      // --- video scrub on scroll ---
      // kept with Reduce motion on: it only moves while the visitor scrolls
      // (docs/decisions/0001-reduced-motion-keeps-hero-scroll.md)
      video.pause();
      video.currentTime = 0;
      const endValue = isMobile ? "120% top" : "bottom top";

      let built = false;
      const buildVideoScroll = () => {
        if (built) return; // guard against double init
        built = true;

        gsap
          .timeline({
            scrollTrigger: {
              trigger: video,
              start: "top top",
              end: endValue,
              scrub: true,
              pin: true,
              invalidateOnRefresh: true,
            },
          })
          .to(video, {
            currentTime: video.duration || 0,
            ease: "none",
            onUpdate: () => video.pause(),
          });

        // the pin changes page height — positions are only correct after a refresh
        ScrollTrigger.refresh();

        // now that layout is final, honor any #hash we arrived with
        handleHashScroll();
      };

      // readyState check handles the cached-video case; the listener handles first load
      if (video.readyState >= 1) {
        buildVideoScroll();
      } else {
        video.addEventListener("loadedmetadata", buildVideoScroll, {
          once: true,
        });
      }
    },
    { scope: containerRef }, // useGSAP auto-reverts everything created here on unmount
  );

  return (
    <section
      id="hero"
      className={styles.hero}
      ref={containerRef}
      style={
        {
          "--rise-duration": `${TEXT_RISE.duration}s`,
          "--rise-stagger": `${TEXT_RISE.stagger}s`,
          "--slogan-delay": `${TEXT_RISE.sloganDelay}s`,
        } as React.CSSProperties
      }
    >
      {/* video */}
      <div className={styles.videoWrapper}>
        <video
          ref={videoRef}
          src="/videos/Hero/wine-compressed.mp4"
          // the video's first frame, shown until the video arrives
          // (ffmpeg -i wine-compressed.mp4 -frames:v 1 -q:v 4 poster.jpg)
          poster="/images/Hero/poster.jpg"
          muted
          playsInline
          preload="auto"
          className={styles.heroVideo}
        />
      </div>

      {/* filter */}
      <div className={styles.noiseFilter}></div>

      {/* content */}
      <div className={styles.heroContent}>
        {/* heading */}
        <h1 className={styles.heroHeading}>
          <span className="visuallyHidden">{TITLE}</span>
          <span aria-hidden="true">
            {TITLE_WORDS.map((word, w) => (
              <span key={w}>
                {w > 0 && " "}
                <span className={styles.titleWord}>
                  {word.map(({ letter, index }) => (
                    <span
                      key={index}
                      data-letter
                      className={styles.titleLetter}
                      style={{ "--i": index } as React.CSSProperties}
                    >
                      {letter}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </h1>

        {/* main text */}
        <div className={styles.heroText}>
          <div className={styles.sloganAndIcons}>
            <h2 className={styles.heroSlogan}>
              {SLOGAN_LINES.map((line, i) => (
                <span
                  key={line}
                  data-line
                  className={styles.sloganLine}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {/* the space keeps the words apart for screen readers */}
                  {i > 0 && " "}
                  {line}
                </span>
              ))}
            </h2>
            <div className={styles.socialIcons}>
              <SocialsIcons size={25} />
            </div>
          </div>

          <div className={styles.paragraphAndBtn}>
            <p className={styles.heroParagraph}>
              Veni Vidi Vici serves modern Italian cuisine crafted from fresh
              ingredients, bold flavors, and authentic recipes — designed to
              conquer your taste buds.
            </p>
            <Link href="/menu" className={`buttonLink ${styles.menuLink}`}>
              our menu
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
