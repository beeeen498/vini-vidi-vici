import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false in the server's HTML and during hydration, true once React runs in
// the browser. Used to keep submit buttons disabled until clicking them does
// what we want: before that, a click submits the form natively and reloads
// the page, wiping what the visitor typed.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true, // browser
    () => false, // server and hydration
  );
}
