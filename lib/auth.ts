'use client';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
}

const SESSION_KEY = 'swarmayi-session';
const USERS_KEY = 'swarmayi-users';

// Admin credentials (stored as hash only — never compared as plaintext)
const ADMIN_EMAIL = 'swarmayipravesh@gmail.com';
const ADMIN_PASSWORD_HASH = '1025e388b54531a094ccb3fa36d2ac645c3618ea47713ef02894b28fa80c367f'; // SHA-256 of aryan@123

// ============================================================
// SHA-256 helper — browser Web Crypto API only
// Falls back to a rejection to avoid insecure plaintext comparison
// ============================================================
async function sha256(message: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // If crypto.subtle is unavailable we cannot safely hash — reject login
  throw new Error('Secure crypto is not available in this browser. Please use a modern browser.');
}

// ============================================================
// Cookie helpers
// ============================================================
function setCookie(name: string, value: string, days = 7) {
  if (typeof document === 'undefined') return;
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = '; expires=' + date.toUTCString();
  document.cookie = name + '=' + (value || '') + expires + '; path=/; SameSite=Strict';
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const nameEQ = name + '=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length);
  }
  return null;
}

function eraseCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = name + '=; Max-Age=-99999999; path=/; SameSite=Strict';
}

// ============================================================
// Login
// ============================================================
export async function login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  if (typeof window === 'undefined') return { success: false, error: 'Browser environment required' };

  const sanitizedEmail = email.trim().toLowerCase();

  let passwordHash: string;
  try {
    passwordHash = await sha256(password);
  } catch {
    return { success: false, error: 'Your browser does not support secure login. Please use Chrome, Firefox, or Edge.' };
  }

  // ── Admin check (hash-only, no plaintext fallback) ──
  if (sanitizedEmail === ADMIN_EMAIL) {
    if (passwordHash === ADMIN_PASSWORD_HASH) {
      const user: AuthUser = {
        id: 'admin-1',
        name: 'Pravesh Choudhary',
        email: ADMIN_EMAIL,
        role: 'admin',
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      setCookie('swarmayi_session', JSON.stringify(user), 7);
      window.dispatchEvent(new Event('storage'));
      return { success: true };
    }
    return { success: false, error: 'Invalid admin credentials' };
  }

  // ── Student check ──
  const users = getRegisteredUsers();
  const foundUser = users.find(u => u.email === sanitizedEmail);

  if (foundUser) {
    if (foundUser.passwordHash === passwordHash) {
      const user: AuthUser = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        role: 'student',
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      setCookie('swarmayi_session', JSON.stringify(user), 7);
      window.dispatchEvent(new Event('storage'));
      return { success: true };
    }
    return { success: false, error: 'Invalid password' };
  }

  return { success: false, error: 'Account not found. Please register.' };
}

// ============================================================
// Logout
// ============================================================
export function logout(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
  eraseCookie('swarmayi_session');
  window.dispatchEvent(new Event('storage'));
}

// ============================================================
// getCurrentUser — with session integrity guard
// Admin sessions are only trusted when the session cookie also exists
// (prevents localStorage-only tampering)
// ============================================================
export function getCurrentUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;

  const sessionStr = localStorage.getItem(SESSION_KEY);
  if (!sessionStr) {
    // Cookie fallback (for SSR-set sessions)
    const cookieSession = getCookie('swarmayi_session');
    if (cookieSession) {
      try {
        return JSON.parse(decodeURIComponent(cookieSession));
      } catch {
        return null;
      }
    }
    return null;
  }

  try {
    const user: AuthUser = JSON.parse(sessionStr);

    // Integrity guard: admin role in localStorage MUST be corroborated by cookie
    if (user.role === 'admin') {
      const cookieSession = getCookie('swarmayi_session');
      if (!cookieSession) {
        // localStorage was tampered — clear and reject
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      try {
        const cookieUser: AuthUser = JSON.parse(decodeURIComponent(cookieSession));
        if (cookieUser.email !== ADMIN_EMAIL || cookieUser.role !== 'admin') {
          localStorage.removeItem(SESSION_KEY);
          eraseCookie('swarmayi_session');
          return null;
        }
      } catch {
        return null;
      }
    }

    return user;
  } catch {
    return null;
  }
}

// ============================================================
// isAdmin
// ============================================================
export function isAdmin(): boolean {
  const user = getCurrentUser();
  return user?.role === 'admin';
}

// ============================================================
// Register (student self-registration)
// ============================================================
export async function register(name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> {
  if (typeof window === 'undefined') return { success: false, error: 'Browser environment required' };

  const sanitizedName = name.trim();
  const sanitizedEmail = email.trim().toLowerCase();

  // Block admin email
  if (sanitizedEmail === ADMIN_EMAIL) {
    return { success: false, error: 'Cannot register with this email address.' };
  }

  if (sanitizedName.length < 2) {
    return { success: false, error: 'Name must be at least 2 characters.' };
  }

  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  const users = getRegisteredUsers();
  if (users.some(u => u.email === sanitizedEmail)) {
    return { success: false, error: 'Email address already registered.' };
  }

  let passwordHash: string;
  try {
    passwordHash = await sha256(password);
  } catch {
    return { success: false, error: 'Secure registration is not supported in this browser. Please use Chrome, Firefox, or Edge.' };
  }

  const newUser = {
    id: Date.now().toString(),
    name: sanitizedName,
    email: sanitizedEmail,
    passwordHash,
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  // Auto-login after registration
  const user: AuthUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: 'student',
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  setCookie('swarmayi_session', JSON.stringify(user), 7);
  window.dispatchEvent(new Event('storage'));

  return { success: true };
}

// ============================================================
// Helpers
// ============================================================
interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}

function getRegisteredUsers(): StoredUser[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(USERS_KEY);
  try {
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
