"use client";

import { useEffect } from "react";
import styles from "./error.module.scss";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={styles.error}>
      <h1>Oops!</h1>
      <h2>Something went wrong</h2>
      <p>
        An unexpected error occurred. Please try again.
      </p>
      <button onClick={reset}>Try Again</button>
    </div>
  );
}
