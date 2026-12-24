// Shared lightweight loading state for the per-request (D1-backed) segments.
// The theme is already on <html> before this paints (app/layout.tsx), so a
// hard load in dark mode doesn't flash white while the segment streams.
import "@/app/reset.css";
import styles from "./SegmentLoading.module.css";

export default function SegmentLoading({
  fullScreen = true,
}: {
  /** Full-viewport centering for standalone segments; false when the
      spinner renders inside persistent chrome (the dashboard shell). */
  fullScreen?: boolean;
}) {
  return (
    <>
      <div
        className={`${styles.root} ${fullScreen ? styles.fullPage : styles.inline}`}
      >
        <div role="status" aria-label="Loading" className={styles.spinner} />
      </div>
    </>
  );
}
