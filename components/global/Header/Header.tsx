"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "../Nav/Nav";
import { scrollBehavior } from "@/lib/motion";
import styles from "./Header.module.scss";

const Header = () => {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
      <Link
        href="/"
        onClick={(e) => {
          if (pathname === "/") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: scrollBehavior() });
          }
        }}
      >
        <Image className={styles.logo} src="/images/logo.png" alt="Veni Vidi Vici home" width={120} height={30} style={{ objectFit: "contain" }} />
      </Link>
      <Nav />
    </header>
  );
};

export default Header;