'use client';

import { useState } from 'react';
import styles from './page.module.css';

export default function StatisticsPage() {
  const [activeTab, setActiveTab] = useState('Monthly');

  return (
    <div className={styles.statistics}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Practice Statistics</h1>
        <button className={styles.optionsBtn}>⚙️</button>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {['Today', 'Weekly', 'Monthly', 'Yearly'].map((tab) => (
          <button
            key={tab}
            className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Metrics Row */}
      <div className={styles.metricsRow}>
        {/* Earning / Riyaz Score Card */}
        <div className={styles.metricCard}>
          <div className={styles.metricCardHeader}>
            <span className={styles.metricLabel}>Riyaz Score</span>
            <button className={styles.moreBtn}>⋯</button>
          </div>
          <div className={styles.metricValue}>24%</div>
          <p className={styles.metricDesc}>
            Your current month voice stability is increased by 24% compared to last month.
          </p>
          <div className={styles.metricFooter}>
            <span className={styles.metricFooterLabel}>Weekly Goal</span>
            <span className={styles.metricFooterValue}>18h / 25h</span>
          </div>
          <div className={styles.miniProgress}>
            <div className={styles.miniProgressBar} style={{ width: '72%' }} />
          </div>
        </div>

        {/* Practice Hours Card - Dark Card */}
        <div className={styles.darkCard}>
          <div className={styles.darkCardHeader}>
            <span className={styles.darkCardLabel}>Practice Hours</span>
            <button className={styles.darkMoreBtn}>⋯</button>
          </div>
          <div className={styles.darkCardValue}>3,250 min</div>
          
          {/* Radar Chart Illustration - Beautiful geometric lines */}
          <div className={styles.radarContainer}>
            <div className={styles.radarOuter}>
              <div className={styles.radarInner}>
                <div className={styles.radarCore} />
              </div>
              <svg className={styles.radarWeb} viewBox="0 0 100 100">
                <polygon points="50,10 90,40 75,85 25,85 10,40" fill="rgba(228, 137, 30, 0.2)" stroke="var(--color-primary)" strokeWidth="1.5" />
                <polygon points="50,25 78,45 68,75 32,75 22,45" fill="rgba(137, 0, 5, 0.1)" stroke="var(--color-secondary)" strokeWidth="1" />
                <line x1="50" y1="50" x2="50" y2="10" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <line x1="50" y1="50" x2="90" y2="40" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <line x1="50" y1="50" x2="75" y2="85" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <line x1="50" y1="50" x2="25" y2="85" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <line x1="50" y1="50" x2="10" y2="40" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              </svg>
            </div>
            <div className={styles.radarLegends}>
              <div className={styles.legend}><span className={styles.dotGold} /> Alap</div>
              <div className={styles.legend}><span className={styles.dotMaroon} /> Taan</div>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Bar Chart Section */}
      <div className={styles.overviewSection}>
        <div className={styles.overviewHeader}>
          <h2 className={styles.overviewTitle}>Overview</h2>
          <button className={styles.filterBtn}>🎛️ Filter</button>
        </div>
        
        <div className={styles.chartCard}>
          <div className={styles.chartMeta}>
            <div>
              <span className={styles.chartMetaLabel}>Total Practice Balance</span>
              <div className={styles.chartMetaVal}>128 Hours</div>
            </div>
            <div className={styles.chartLegends}>
              <div className={styles.legend}><span className={styles.legendVocal} /> Vocal Practice</div>
              <div className={styles.legend}><span className={styles.legendInst} /> Instrumental</div>
            </div>
          </div>

          {/* Bar Chart Bars */}
          <div className={styles.barChart}>
            {[
              { month: 'JAN', vocal: 45, inst: 20 },
              { month: 'FEB', vocal: 35, inst: 30 },
              { month: 'MAR', vocal: 65, inst: 15 },
              { month: 'APR', vocal: 75, inst: 35 },
              { month: 'MAY', vocal: 50, inst: 40 },
              { month: 'JUN', vocal: 90, inst: 25 },
            ].map((bar, i) => (
              <div key={i} className={styles.chartColumn}>
                <div className={styles.barStack}>
                  <div className={styles.vocalBar} style={{ height: `${bar.vocal}%` }} />
                  <div className={styles.instBar} style={{ height: `${bar.inst}%` }} />
                </div>
                <span className={styles.monthLabel}>{bar.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
