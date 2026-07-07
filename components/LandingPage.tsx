'use client';

import { useState } from 'react';
import styles from './LandingPage.module.css';
import { useTheme } from '@/lib/theme-context';
import { PLANS } from '@/lib/store';

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={styles.landing}>
      {/* Navbar */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <div className={styles.navBrand} onClick={() => window.location.href = '/'}>
            <img src="/swarmayi-logo.png" alt="Swarmayi Logo" className={styles.navLogo} />
            <span className={styles.navName}>Swarmayi</span>
          </div>
          <div className={styles.navLinks}>
            <a href="#features" className={styles.navLink}>Features</a>
            <a href="#courses" className={styles.navLink}>Courses</a>
            <a href="#testimonials" className={styles.navLink}>Reviews</a>
            <a href="#pricing" className={styles.navLink}>Pricing</a>
          </div>
          <div className={styles.navActions}>
            <button onClick={toggleTheme} className={styles.themeBtn} aria-label="Toggle theme">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <a href="/auth/login" className={styles.navBtnOutline}>Log In</a>
            <a href="/auth/register" className={styles.navBtnPrimary}>Start Free</a>
          </div>
          <button 
            className={styles.mobileMenuBtn} 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className={styles.mobileMenu}>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className={styles.mobileMenuLink}>Features</a>
            <a href="#courses" onClick={() => setMobileMenuOpen(false)} className={styles.mobileMenuLink}>Courses</a>
            <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className={styles.mobileMenuLink}>Reviews</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className={styles.mobileMenuLink}>Pricing</a>
            <div className={styles.mobileMenuDivider} />
            <div className={styles.mobileMenuActions}>
              <button onClick={toggleTheme} className={styles.themeBtn} style={{ alignSelf: 'flex-start' }} aria-label="Toggle theme">
                {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
              </button>
              <a href="/auth/login" className={styles.navBtnOutline} style={{ textAlign: 'center', width: '100%', display: 'block', padding: '12px' }}>Log In</a>
              <a href="/auth/register" className={styles.navBtnPrimary} style={{ textAlign: 'center', width: '100%', display: 'block', padding: '12px' }}>Start Free</a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            India&apos;s Premier Music Academy
          </div>
          <h1 className={styles.heroTitle}>
            Master Indian<br />
            Classical Music
            <span className={styles.heroTitleAccent}> ✦</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Learn from legendary gurus. Practice ragas with real-time AI tools. 
            Perform on global stages. Your musical journey starts here.
          </p>
          <div className={styles.heroCtas}>
            <a href="/auth/register" className={styles.ctaPrimary}>
              Start Learning
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </a>
            <a href="#courses" className={styles.ctaSecondary}>
              Explore Courses
            </a>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>2,500+</span>
              <span className={styles.heroStatLabel}>Students</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>150+</span>
              <span className={styles.heroStatLabel}>Ragas Taught</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>50+</span>
              <span className={styles.heroStatLabel}>Expert Gurus</span>
            </div>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroCard}>
            <div className={styles.heroCardInner}>
              <div className={styles.heroCardHeader}>
                <span className={styles.heroCardLabel}>Now Playing</span>
                <span className={styles.heroCardBadge}>Live</span>
              </div>
              <div className={styles.heroCardTitle}>Raga Yaman</div>
              <div className={styles.heroCardMeta}>Evening Raga • Kalyan Thaat</div>
              <div className={styles.heroCardProgress}>
                <div className={styles.heroCardProgressBar} />
              </div>
              <div className={styles.heroCardTime}>
                <span>12:45</span>
                <span>45:00</span>
              </div>
            </div>
          </div>
          <div className={styles.heroFloating1}>
            <div className={styles.floatingCard}>
              <span className={styles.floatingIcon}>🎵</span>
              <div>
                <div className={styles.floatingTitle}>Practice Streak</div>
                <div className={styles.floatingValue}>14 Days 🔥</div>
              </div>
            </div>
          </div>
          <div className={styles.heroFloating2}>
            <div className={styles.floatingCard}>
              <span className={styles.floatingIcon}>🏆</span>
              <div>
                <div className={styles.floatingTitle}>Certification</div>
                <div className={styles.floatingValue}>Visharad Level</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features} id="features">
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Why Swarmayi</span>
          <h2 className={styles.sectionTitle}>Everything You Need to Excel</h2>
          <p className={styles.sectionSubtitle}>A complete digital platform designed for serious students of Indian Classical Music</p>
        </div>
        <div className={styles.featureGrid}>
          {[
            { icon: '🎤', title: 'Live Gurukul Classes', desc: 'Interactive sessions with master musicians via HD video. Get direct feedback.' },
            { icon: '🎼', title: 'Interactive Raga Library', desc: 'Access our database of 200+ ragas with notations, audio recordings, and theory.' },
            { icon: '📊', title: 'AI Riyaz Coach', desc: 'Get real-time feedback on your swar accuracy, pitch modulation, and timing using AI.' },
            { icon: '📜', title: 'Accredited Certificates', desc: 'Earn recognized music certificates in affiliation with premier sangeet samitis.' },
            { icon: '🎹', title: 'Virtual Tanpura & Tabla', desc: 'Integrated pitch-matched virtual tanpura and metronome for daily riyaz sessions.' },
            { icon: '👥', title: 'Community Baithaks', desc: 'Join online music circles, perform in student showcases, and participate in peer reviews.' },
          ].map((feature, i) => (
            <div key={i} className={styles.featureCard}>
              <div className={styles.featureIcon}>{feature.icon}</div>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureDesc}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Courses Section */}
      <section className={styles.courses} id="courses">
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Popular Programs</span>
          <h2 className={styles.sectionTitle}>Start Learning Today</h2>
        </div>
        <div className={styles.courseGrid}>
          {[
            { title: 'Hindustani Vocal Vocalization', guru: 'Pt. Pravesh Choudhary', duration: '12 Weeks', students: 450, level: 'Beginner', color: 'var(--color-primary)' },
            { title: 'Sitar Mastery Masterclass', guru: 'Ustad Amjad Ali', duration: '24 Weeks', students: 280, level: 'Intermediate', color: 'var(--color-accent-gold)' },
            { title: 'Tabla Rhythms & Layakari', guru: 'Pt. Anindo Chatterjee', duration: '16 Weeks', students: 320, level: 'Beginner', color: 'var(--color-primary)' },
            { title: 'Carnatic Classical Advanced', guru: 'Vid. Sudha Raghunathan', duration: '20 Weeks', students: 190, level: 'Advanced', color: 'var(--color-accent-maroon)' },
          ].map((course, i) => (
            <div key={i} className={styles.courseCard}>
              <div className={styles.courseCardTop} style={{ background: course.color === 'var(--color-accent-maroon)' ? 'linear-gradient(135deg, #890005 0%, #a82025 100%)' : course.color === 'var(--color-accent-gold)' ? 'linear-gradient(135deg, #e4891e 0%, #fca842 100%)' : 'linear-gradient(135deg, #e4891e 0%, #cb7413 100%)' }}>
                <span className={styles.courseLevel}>{course.level}</span>
                <span className={styles.courseDuration}>{course.duration}</span>
              </div>
              <div className={styles.courseCardBody}>
                <h3 className={styles.courseTitle}>{course.title}</h3>
                <p className={styles.courseGuru}>{course.guru}</p>
                <div className={styles.courseMeta}>
                  <span>{course.students} enrolled</span>
                  <a href="/auth/register" className={styles.courseBtn}>Enroll →</a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className={styles.testimonials} id="testimonials">
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Riyaz Chronicles</span>
          <h2 className={styles.sectionTitle}>Loved by Musicians Worldwide</h2>
        </div>
        <div className={styles.testimonialGrid}>
          {[
            { name: 'Priya Menon', role: 'Vocal Student, Delhi', quote: 'Swarmayi completely changed how I practice. The AI pitch detection gives immediate validation on my komal swars.', avatar: '🎤' },
            { name: 'Arjun Deshmukh', role: 'Sitar Student, Mumbai', quote: 'The interactive classes with legendary gurus feel extremely direct and personal. The virtual tanpura is top notch.', avatar: '🎸' },
            { name: 'Sarah Mitchell', role: 'Vocal Student, London', quote: 'Indian Classical Music is a vast ocean. Swarmayi breaks it down step-by-step with structured courses and raga theory.', avatar: '🎶' },
          ].map((t, i) => (
            <div key={i} className={styles.testimonialCard}>
              <div className={styles.testimonialStars}>★★★★★</div>
              <p className={styles.testimonialQuote}>&ldquo;{t.quote}&rdquo;</p>
              <div className={styles.testimonialAuthor}>
                <div className={styles.testimonialAvatar}>{t.avatar}</div>
                <div>
                  <div className={styles.testimonialName}>{t.name}</div>
                  <div className={styles.testimonialRole}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className={styles.pricingSection} id="pricing">
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Flexible Plans</span>
          <h2 className={styles.sectionTitle}>Simple, Transparent Pricing</h2>
          <p className={styles.sectionSubtitle}>Choose a plan that fits your schedule. Differentiate between Weekdays and Weekends.</p>
        </div>
        <div className={styles.pricingGrid}>
          {Object.values(PLANS).map((plan) => (
            <div key={plan.id} className={`${styles.pricingCard} ${(plan as any).popular ? styles.pricingCardPopular : ''}`}>
              {(plan as any).popular && <div className={styles.popularBadge}>Most Popular</div>}
              <h3 className={styles.planName}>{plan.label}</h3>
              <div className={styles.planSchedule}>📅 {plan.schedule}</div>
              <div className={styles.planMode}>📍 {plan.mode}</div>
              <div className={styles.planPrice}>
                <span className={styles.priceSymbol}>₹</span>
                <span className={styles.priceNum}>{plan.price.toLocaleString('en-IN')}</span>
                <span className={styles.pricePeriod}>/month</span>
              </div>
              <ul className={styles.planFeatures}>
                {plan.features.map((feature, idx) => (
                  <li key={idx} className={styles.featureItem}>
                    <span className={styles.featureCheck}>✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <a href={`/enroll?plan=${plan.id}`} className={`${styles.enrollBtn} ${(plan as any).popular ? styles.enrollBtnPopular : ''}`}>
                Choose {plan.label}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaCard}>
          <h2 className={styles.ctaSectionTitle}>Begin Your Classical Music Journey</h2>
          <p className={styles.ctaSectionDesc}>Join thousands of students learning Hindustani & Carnatic classical music online.</p>
          <a href="/auth/register" className={styles.ctaPrimary}>
            Start Practicing Free
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <img src="/swarmayi-logo.png" alt="Swarmayi Logo" className={styles.footerLogo} />
            <span className={styles.footerName}>Swarmayi</span>
            <p className={styles.footerTagline}>Learn. Practice. Perform.</p>
          </div>
          <div className={styles.footerLinks}>
            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>Platform</h4>
              <a href="#courses">Courses</a>
              <a href="#features">Live Classes</a>
              <a href="/auth/register">Practice Room</a>
              <a href="/auth/register">Gurus</a>
            </div>
            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>Academy</h4>
              <a href="#features">About Us</a>
              <a href="/auth/register">Ragas</a>
              <a href="#testimonials">Baithaks</a>
              <a href="mailto:swarmayipravesh@gmail.com">Contact</a>
            </div>
            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>Legal</h4>
              <a href="/privacy-policy">Privacy Policy</a>
              <a href="/terms">Terms of Service</a>
              <a href="/certification-rules">Certification Rules</a>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2026 Swarmayi Music Academy. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
