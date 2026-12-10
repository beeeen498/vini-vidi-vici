"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import gsap from "gsap";
import LazyVideo from "@/components/global/LazyVideo/LazyVideo";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
import styles from "./Contact.module.scss";
import { prefersReducedMotion } from "@/lib/motion";

const Contact = () => {
  const hydrated = useHydrated();
  const [isClicked, setIsClicked] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    message: "",
  });

  // links a field to its error message, so screen readers read the error
  // when the field gets focus
  const errorProps = (field: keyof typeof errors) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `contact-${field}-error` }
      : {};

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const newErrors = { name: "", email: "", message: "" };

    if (!formData.name.trim()) newErrors.name = "Please enter your name";
    if (!formData.email.trim()) newErrors.email = "Please enter your email";
    if (!formData.message.trim()) newErrors.message = "Please enter a message";

    setErrors(newErrors);

    // if any errors, stop
    if (newErrors.name || newErrors.email || newErrors.message) return;

    setIsClicked(true);

    setTimeout(() => {
      setIsClicked(false);
    }, 2500);

    setTimeout(() => {
      setFormData({ name: "", email: "", message: "" });
    }, 1500);
  }

  // animate leaves
  const rightLeafRef = useRef<HTMLImageElement | null>(null);
  const leftLeafRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    // with Reduce motion on, the leaves don't move on scroll
    if (!rightLeafRef.current || !leftLeafRef.current || prefersReducedMotion())
      return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#contact",
        start: "top top+=70",
        end: "bottom top",
        scrub: true,
      },
    });

    tl.to(rightLeafRef.current, { y: -300 }, 0).to(
      leftLeafRef.current,
      { y: 300 },
      0,
    );

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <section id="contact" className={styles.contactContainer}>
      <div className={styles.contactContent}>
        {/* video */}
        <div className={styles.contactVideoContainer}>
          <LazyVideo
            src="/videos/Contact/pizza.mp4"
            className={styles.contactVideo}
            toggleClassName={styles.videoToggle}
          />
          <div className={styles.videoLines}>
            <div className={`${styles.line} ${styles.line1}`} />
            <div className={`${styles.line} ${styles.line2}`} />
            <div className={`${styles.line} ${styles.line3}`} />
          </div>
        </div>

        {/* form */}
        <form className={styles.contactUsForm} onSubmit={handleSubmit}>
          <div className={styles.contactUsHeading}>
            <h2>Get in Touch</h2>
            <p>
              Have a question about our menu, private dining, or special events?
              We’d be delighted to hear from you.
            </p>
          </div>

          <div className={styles.contactUsInputs}>
            <label htmlFor="contact-name" className="visuallyHidden">
              Full name
            </label>
            <input
              id="contact-name"
              {...errorProps("name")}
              className={styles.contactUsInput}
              type="text"
              name="name"
              placeholder="Full Name"
              maxLength={20}
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && (
              <span id="contact-name-error" className={styles.errorMsg}>
                {errors.name}
              </span>
            )}

            <label htmlFor="contact-email" className="visuallyHidden">
              Email
            </label>
            <input
              id="contact-email"
              {...errorProps("email")}
              className={styles.contactUsInput}
              type="email"
              name="email"
              placeholder="Enter Email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <span id="contact-email-error" className={styles.errorMsg}>
                {errors.email}
              </span>
            )}

            <label htmlFor="contact-message" className="visuallyHidden">
              Message
            </label>
            <textarea
              id="contact-message"
              {...errorProps("message")}
              name="message"
              placeholder="How can we help?"
              className={`${styles.contactUsInput} ${styles.contactUsTextarea}`}
              value={formData.message}
              onChange={handleChange}
            />
            {errors.message && (
              <span id="contact-message-error" className={styles.errorMsg}>
                {errors.message}
              </span>
            )}

            <button
              className={`${styles.contactUsInput} ${
                isClicked ? styles.sendButtonClicked : styles.sendButton
              }`}
              type="submit"
              disabled={!hydrated}
            >
              {isClicked ? "SENT!" : "SEND"}
            </button>
          </div>
        </form>
      </div>

      {/* leaves */}
      <div className={styles.leavesDiv}>
        <Image
          ref={rightLeafRef}
          className={styles.rightLeaf}
          src="/images/Contact/right-leaf.png"
          alt=""
          width={128}
          height={140}
          // overrides the CSS height so the leaf keeps its shape (as before)
          style={{ height: "auto" }}
        />
        <Image
          ref={leftLeafRef}
          className={styles.leftLeaf}
          src="/images/Contact/left-leaf.png"
          alt=""
          width={128}
          height={117}
          // overrides the CSS height so the leaf keeps its shape (as before)
          style={{ height: "auto" }}
        />
      </div>
    </section>
  );
};

export default Contact;
