'use client';

import { useState, useEffect } from 'react';
import { getRagas, type Raga } from '@/lib/store';
import styles from './page.module.css';

export default function RagasPage() {
  const [ragas, setRagas] = useState<Raga[]>([]);
  const [search, setSearch] = useState('');
  const [filterThaat, setFilterThaat] = useState('All');
  const [selected, setSelected] = useState<Raga | null>(null);

  useEffect(() => {
    setRagas(getRagas());
    const h = () => setRagas(getRagas());
    window.addEventListener('storage', h);
    return () => window.removeEventListener('storage', h);
  }, []);

  const thaats = ['All', ...Array.from(new Set(ragas.map(r => r.thaat)))];
  const filtered = ragas.filter(r =>
    (filterThaat === 'All' || r.thaat === filterThaat) &&
    (r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.thaat.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className={styles.ragasPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>Raga Library 🎼</h1>
        <p className={styles.subtitle}>Explore the Ragas added by your Guru. Learn the scale, notes, and characteristics.</p>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <span>🔍</span>
          <input
            className={styles.searchInput}
            placeholder="Search ragas or thaat..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.thaatFilters}>
          {thaats.map(t => (
            <button
              key={t}
              className={`${styles.thaatBtn} ${filterThaat === t ? styles.thaatBtnActive : ''}`}
              onClick={() => setFilterThaat(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className={styles.empty}>No ragas found. Your Guru will add them soon!</div>
      ) : (
        <div className={styles.ragaGrid}>
          {filtered.map(raga => (
            <div
              key={raga.id}
              className={`${styles.ragaCard} ${selected?.id === raga.id ? styles.ragaCardSelected : ''}`}
              onClick={() => setSelected(selected?.id === raga.id ? null : raga)}
            >
              <div className={styles.ragaTop}>
                <div className={styles.ragaIcon}>🎵</div>
                <div className={styles.ragaInfo}>
                  <div className={styles.ragaName}>{raga.name}</div>
                  <div className={styles.ragaThaat}>Thaat: {raga.thaat}</div>
                </div>
                <div className={styles.ragaTime}>{raga.time.split(' ')[0]}</div>
              </div>

              {selected?.id === raga.id && (
                <div className={styles.ragaDetails}>
                  <div className={styles.notationRow}>
                    <div className={styles.notation}>
                      <span className={styles.notationLabel}>Aroha (Ascending)</span>
                      <span className={styles.notationValue}>{raga.aroha}</span>
                    </div>
                    <div className={styles.notation}>
                      <span className={styles.notationLabel}>Avroha (Descending)</span>
                      <span className={styles.notationValue}>{raga.avroha}</span>
                    </div>
                  </div>
                  <div className={styles.swarsRow}>
                    <div className={styles.swarBadge}>
                      <span className={styles.swarBadgeLabel}>Vadi</span>
                      <span className={styles.swarBadgeVal}>{raga.vadi}</span>
                    </div>
                    <div className={styles.swarBadge}>
                      <span className={styles.swarBadgeLabel}>Samvadi</span>
                      <span className={styles.swarBadgeVal}>{raga.samvadi}</span>
                    </div>
                    <div className={styles.swarBadge}>
                      <span className={styles.swarBadgeLabel}>Best Time</span>
                      <span className={styles.swarBadgeVal} style={{ fontSize: '0.78rem' }}>{raga.time}</span>
                    </div>
                  </div>
                  {raga.description && (
                    <p className={styles.ragaDesc}>{raga.description}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
