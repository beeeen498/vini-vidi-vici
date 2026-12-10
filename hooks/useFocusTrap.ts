import { useEffect, useRef, type RefObject } from "react";

// everything a keyboard user can Tab to
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Options = {
  isOpen: boolean;
  onClose: () => void;
  containerRef: RefObject<HTMLElement | null>; // focus stays inside this
  initialFocusRef?: RefObject<HTMLElement | null>; // focused on open (default: first focusable)
};

// For menus, drawers and pop-ups: while open, focus moves in and stays in
// (Tab / Shift+Tab loop), Escape closes, and on close focus returns to where
// it was before opening (usually the button that opened it).
const useFocusTrap = ({
  isOpen,
  onClose,
  containerRef,
  initialFocusRef,
}: Options) => {
  // keep the latest onClose without re-running the effect on every render
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!isOpen || !container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusable = () =>
      [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.getClientRects().length > 0, // skip hidden elements
      );

    (initialFocusRef?.current ?? focusable()[0])?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;

      // move focus ourselves on every Tab, wrapping at both ends. Leaving
      // the in-between steps to the browser breaks in Safari, whose Tab
      // skips links by default.
      const items = focusable();
      if (items.length === 0) return;
      e.preventDefault();
      const current = items.indexOf(document.activeElement as HTMLElement);
      const step = e.shiftKey ? -1 : 1;
      const next = current === -1 ? 0 : (current + step + items.length) % items.length;
      items[next].focus();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // preventScroll: don't interrupt a scroll the closing click started
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [isOpen, containerRef, initialFocusRef]);
};

export default useFocusTrap;
