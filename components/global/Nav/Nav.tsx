"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { hidePageUntilHashScroll, isNewTabClick } from "@/lib/hashNavigation";
import { scrollBehavior } from "@/lib/motion";
import useFocusTrap from "@/hooks/useFocusTrap";
import styles from "./Nav.module.scss";

const Nav = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // mobile menu: focus moves in, stays in, Escape closes, focus returns
  useFocusTrap({
    isOpen,
    onClose: () => setIsOpen(false),
    containerRef: navRef,
    initialFocusRef: firstLinkRef,
  });

  // on home: smooth scroll. From another page: hide the page until the hero's
  // scroll pin is built; Hero then jumps to the #hash and shows the page again.
  // New-tab clicks are left to the browser.
  const goTo = (e: React.MouseEvent, hash: string) => {
    if (isNewTabClick(e)) return;
    setIsOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      document.getElementById(hash)?.scrollIntoView({ behavior: scrollBehavior() });
    } else {
      hidePageUntilHashScroll();
    }
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setIsOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <nav className={styles.nav} ref={navRef}>
      <button
        className={styles.hamburger}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="nav-links"
      >
        {isOpen ? <HiX size={28} /> : <HiMenuAlt3 size={28} />}
      </button>

      <ul
        id="nav-links"
        className={`${styles.navList} ${isOpen ? styles.open : ""}`}
      >
        <li className={styles.navListItem}>
          <Link href="/menu" ref={firstLinkRef} onClick={() => setIsOpen(false)}>
            Menu
          </Link>
        </li>
        <li className={styles.navListItem}>
          <Link href="/#about" scroll={false} onClick={(e) => goTo(e, "about")}>
            About Us
          </Link>
        </li>
        <li className={styles.navListItem}>
          <Link href="/#reserve" scroll={false} onClick={(e) => goTo(e, "reserve")}>
            Reserve Table
          </Link>
        </li>
        <li className={styles.navListItem}>
          <Link href="/#contact" scroll={false} onClick={(e) => goTo(e, "contact")}>
            Contact
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Nav;
