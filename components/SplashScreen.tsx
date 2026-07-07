'use client';

import styles from './SplashScreen.module.css';

export default function SplashScreen() {
  return (
    <div className={styles.splash}>
      <div className={styles.content}>
        <div className={styles.logoWrapper}>
          <img
            src="/swarmayi-logo.png"
            alt="Swarmayi Music Academy"
            className={styles.logo}
            width={120}
            height={120}
          />
        </div>
        <h1 className={styles.brand}>Swarmayi</h1>
        <p className={styles.tagline}>Learn. Practice. Perform.</p>
        <div className={styles.loader}>
          <div className={styles.loaderBar} />
        </div>
      </div>
    </div>
  );
}
