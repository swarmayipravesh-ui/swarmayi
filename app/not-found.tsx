import Link from 'next/link';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.icon}>🎵</div>
        <h1 className={styles.code}>404</h1>
        <h2 className={styles.title}>Page Not Found</h2>
        <p className={styles.description}>
          The raga you're looking for seems to have gone out of tune.
          Let's get you back to the right scale.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primaryBtn}>
            🏠 Go Home
          </Link>
          <Link href="/dashboard" className={styles.secondaryBtn}>
            📚 Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
