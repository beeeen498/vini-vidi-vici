import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type UseScrollAnimationOptions = {
  from: gsap.TweenVars;          // animation start state (e.g. { opacity: 0, y: 80 })
  // scroll trigger start (default: "top 30%"); a function is re-run by
  // ScrollTrigger on every resize or rotation, e.g. to depend on screen width
  trigger?: string | (() => string);
  stagger?: number;               // delay between children (default: 0)
  animateChildren?: boolean;      // animate children instead of the element itself
};

const useScrollAnimation = <T extends HTMLElement>({
  from,
  trigger = "top 30%",
  stagger = 0,
  animateChildren = false,
}: UseScrollAnimationOptions) => {
  const ref = useRef<T>(null);

  // runs once after the first render; useGSAP undoes the animation and its
  // ScrollTrigger when the component goes away
  useGSAP(() => {
    // with Reduce motion on, elements simply stay in their final place
    if (!ref.current || prefersReducedMotion()) return;

    // pick what to animate — the element or its children
    const target = animateChildren ? ref.current.children : ref.current;

    gsap.from(target, {
      ...from,
      stagger,
      scrollTrigger: {
        trigger: ref.current,
        start: trigger,
      },
    });
  });

  return ref;
};

export default useScrollAnimation;