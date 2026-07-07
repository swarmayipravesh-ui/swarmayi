'use client';

import { useState, useEffect } from 'react';
import { getYouTubePosts, type YouTubePost } from '@/lib/store';
import styles from './page.module.css';

export default function FeedPage() {
  const [posts, setPosts] = useState<YouTubePost[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    setPosts(getYouTubePosts());
    // Listen for localStorage changes from admin
    const handler = () => setPosts(getYouTubePosts());
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };

  return (
    <div className={styles.feedPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>Guru's Feed 🎬</h1>
        <p className={styles.subtitle}>Latest lessons, ragas, and updates from Swarmayi Music Academy</p>
      </div>

      {posts.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🎵</div>
          <h3>No posts yet</h3>
          <p>Your Guru has not posted any videos yet. Check back soon!</p>
        </div>
      ) : (
        <div className={styles.feedGrid}>
          {posts.map(post => (
            <div key={post.id} className={styles.postCard}>
              <div className={styles.postMeta}>
                <div className={styles.postAvatar}>🎤</div>
                <div>
                  <div className={styles.postAuthor}>Swarmayi Academy</div>
                  <div className={styles.postDate}>{formatDate(post.date)}</div>
                </div>
              </div>

              <h3 className={styles.postTitle}>{post.title}</h3>
              {post.description && <p className={styles.postDesc}>{post.description}</p>}

              {/* YouTube Embed or Thumbnail */}
              <div className={styles.videoWrap}>
                {playingId === post.id ? (
                  <iframe
                    className={styles.videoIframe}
                    src={`https://www.youtube.com/embed/${post.videoId}?autoplay=1&rel=0`}
                    title={post.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div
                    className={styles.videoThumb}
                    onClick={() => setPlayingId(post.id)}
                    style={{ backgroundImage: `url(https://img.youtube.com/vi/${post.videoId}/hqdefault.jpg)` }}
                  >
                    <div className={styles.playOverlay}>
                      <div className={styles.playCircle}>▶</div>
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.postActions}>
                <a
                  href={`https://www.youtube.com/watch?v=${post.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.watchBtn}
                >
                  ▶ Watch on YouTube
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
