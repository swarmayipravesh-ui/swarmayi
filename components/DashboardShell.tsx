'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import styles from './DashboardShell.module.css';
import { useTheme } from '@/lib/theme-context';
import { getCurrentUser, logout } from '@/lib/auth';

const navItems = [
  { label: 'Home', href: '/dashboard', icon: '🏠' },
  { label: 'Feed', href: '/dashboard/feed', icon: '🎬' },
  { label: 'Courses', href: '/dashboard/courses', icon: '📚' },
  { label: 'Ragas', href: '/dashboard/ragas', icon: '🎼' },
  { label: 'Practice', href: '/dashboard/practice', icon: '🎵' },
  { label: 'Statistics', href: '/dashboard/statistics', icon: '📊' },
  { label: 'Profile', href: '/dashboard/profile', icon: '👤' },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  const handleLogout = () => {
    logout();
    window.location.href = '/auth/login';
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <div className={styles.shell}>
      {/* Sidebar - Desktop */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : styles.sidebarClosed}`}>
        <div className={styles.sidebarHeader}>
          <img src="/swarmayi-logo.png" alt="Swarmayi" className={styles.sidebarLogo} />
          {sidebarOpen && <span className={styles.sidebarBrand}>Swarmayi</span>}
        </div>
        <nav className={styles.sidebarNav}>
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`${styles.sidebarItem} ${pathname === item.href ? styles.sidebarItemActive : ''}`}
            >
              <span className={styles.sidebarIcon}>{item.icon}</span>
              {sidebarOpen && <span className={styles.sidebarLabel}>{item.label}</span>}
            </a>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          {user?.role === 'admin' && (
            <a href="/admin" className={styles.sidebarItem}>
              <span className={styles.sidebarIcon}>🔑</span>
              {sidebarOpen && <span className={styles.sidebarLabel}>Admin Panel</span>}
            </a>
          )}
          <button onClick={toggleTheme} className={styles.sidebarItem}>
            <span className={styles.sidebarIcon}>{theme === 'light' ? '🌙' : '☀️'}</span>
            {sidebarOpen && <span className={styles.sidebarLabel}>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>
          <button onClick={handleLogout} className={styles.sidebarItem}>
            <span className={styles.sidebarIcon}>🚪</span>
            {sidebarOpen && <span className={styles.sidebarLabel}>Log Out</span>}
          </button>
        </div>
        <button className={styles.sidebarToggle} onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? '◀' : '▶'}
        </button>
      </aside>

      {/* Main Content Area */}
      <div className={styles.main}>
        {/* Top Bar - Mobile Only */}
        <header className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <img src="/swarmayi-logo.png" alt="Swarmayi" className={styles.topBarLogo} style={{ cursor: 'pointer' }} onClick={() => window.location.href = '/dashboard'} />
            <span className={styles.topBarBrand} style={{ cursor: 'pointer' }} onClick={() => window.location.href = '/dashboard'}>Swarmayi</span>
          </div>
          <div className={styles.topBarRight}>
            <button onClick={toggleTheme} className={styles.topBarBtn} aria-label="Toggle theme">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <div style={{ position: 'relative' }}>
              <div 
                className={styles.topBarAvatar} 
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                style={{ cursor: 'pointer' }}
              >
                {userInitial}
              </div>
              {profileDropdownOpen && (
                <div className={styles.profileDropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.dropdownName}>{user?.name || 'Student'}</div>
                    <div className={styles.dropdownEmail}>{user?.email || ''}</div>
                  </div>
                  <div className={styles.dropdownDivider} />
                  <a href="/dashboard/profile" className={styles.dropdownItem} onClick={() => setProfileDropdownOpen(false)}>👤 Profile</a>
                  {user?.role === 'admin' && (
                    <a href="/admin" className={styles.dropdownItem} onClick={() => setProfileDropdownOpen(false)}>🔑 Admin Panel</a>
                  )}
                  <div className={styles.dropdownDivider} />
                  <button onClick={handleLogout} className={styles.dropdownItemBtn}>🚪 Log Out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className={styles.content}>
          {children}
        </main>
      </div>

      {/* Bottom Nav - Mobile Only */}
      <nav className={styles.bottomNav}>
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={`${styles.bottomNavItem} ${pathname === item.href ? styles.bottomNavItemActive : ''}`}
          >
            <span className={styles.bottomNavIcon}>{item.icon}</span>
            <span className={styles.bottomNavLabel}>{item.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
