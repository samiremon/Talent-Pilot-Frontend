/**
 * Who is logged in, shared with the whole app.
 *
 * Wrap the app in <AuthProvider>, then any component can call `useAuth()` to get:
 *   status   'loading' (still asking the backend) | 'signed-out' | 'signed-in'
 *   user     the recruiter (when signed in)
 *   login(email, password) / logout()
 *   signup(name, email, password)  -> creates the account; usually it then needs the
 *                                      6-digit code from the email (verifyEmail)
 *   verifyEmail(email, code)       -> confirms the email and logs in
 *   setUser  update the user after a profile change (e.g. new name)
 *
 * On page load we ask the backend `GET /auth/me`. The browser sends the login cookie
 * automatically, so a refresh keeps you logged in. "Continue with Google" also lands
 * here: Google sends the browser back to the app already logged in.
 *
 * Demo sites: when the backend has DEMO_LOGIN_ENABLED=true, a visitor who isn't logged in is
 * signed in as the demo recruiter automatically, so the app opens straight on the dashboard.
 * Pressing "Log out" remembers (for this browser tab) not to do it again, so the login page
 * can still be reached.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, ApiError } from '../api';

export interface User {
  id: string;
  email: string;
  name: string;
  /** Has a password (to change it, the current one is needed). */
  hasPassword: boolean;
  /** Linked to a Google account. */
  hasGoogle: boolean;
}

type AuthStatus = 'loading' | 'signed-out' | 'signed-in';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<SignupResult>;
  verifyEmail: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

/** After sign-up: either logged in already, or waiting for the emailed code. */
export type SignupResult = { needsVerification: false } | { needsVerification: true; email: string; emailSent: boolean };

const AuthContext = createContext<AuthState | null>(null);

/** Set when someone presses "Log out", so the demo auto-login doesn't sign them straight back in. */
const LOGGED_OUT_KEY = 'tp_logged_out';
const loggedOutOnPurpose = () => {
  try {
    return sessionStorage.getItem(LOGGED_OUT_KEY) === '1';
  } catch {
    return false; // storage blocked: behave as if never logged out
  }
};
const rememberLogout = (on: boolean) => {
  try {
    if (on) sessionStorage.setItem(LOGGED_OUT_KEY, '1');
    else sessionStorage.removeItem(LOGGED_OUT_KEY);
  } catch {
    /* storage blocked: nothing to remember */
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const signedIn = useCallback((next: User) => {
    setUserState(next);
    setStatus('signed-in');
  }, []);

  // On first load: are we already logged in (valid cookie from an earlier visit)?
  useEffect(() => {
    const controller = new AbortController();
    api<{ user: User }>('/auth/me', { signal: controller.signal })
      .then(({ user }) => signedIn(user))
      .catch(async (err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Not logged in. On a demo site, log in as the demo recruiter right away.
        if (!loggedOutOnPurpose()) {
          try {
            const demo = await api<{ email: string; password: string }>('/auth/demo', { signal: controller.signal });
            const { user } = await api<{ user: User }>('/auth/login', { method: 'POST', body: demo, signal: controller.signal });
            signedIn(user);
            return;
          } catch (demoErr) {
            if (demoErr instanceof DOMException && demoErr.name === 'AbortError') return;
            // 404 = demo login is off (normal sites). Fall through to the login page.
          }
        }
        // 401 = simply not logged in. Anything else (backend down) also shows the login page,
        // where the backend status indicator explains what's wrong.
        setUserState(null);
        setStatus('signed-out');
      });
    // If the component goes away before the answer arrives, cancel the request.
    return () => controller.abort();
  }, [signedIn]);

  // Errors (wrong password, email taken, ...) are thrown to the form to display.
  const login = useCallback(
    async (email: string, password: string) => {
      const { user } = await api<{ user: User }>('/auth/login', { method: 'POST', body: { email, password } });
      rememberLogout(false);
      signedIn(user);
    },
    [signedIn],
  );

  const signup = useCallback(
    async (name: string, email: string, password: string): Promise<SignupResult> => {
      const res = await api<{ user?: User; needsVerification?: boolean; email?: string; emailSent?: boolean }>(
        '/auth/signup',
        { method: 'POST', body: { name, email, password } },
      );
      if (res.needsVerification && res.email) {
        return { needsVerification: true, email: res.email, emailSent: res.emailSent !== false };
      }
      if (res.user) signedIn(res.user);
      return { needsVerification: false };
    },
    [signedIn],
  );

  const verifyEmail = useCallback(
    async (email: string, code: string) => {
      const { user } = await api<{ user: User }>('/auth/verify-email', { method: 'POST', body: { email, code } });
      signedIn(user);
    },
    [signedIn],
  );

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch (err) {
      // Even if the server call fails, forget the user locally so the UI logs out.
      if (!(err instanceof ApiError)) throw err;
    } finally {
      rememberLogout(true);
      setUserState(null);
      setStatus('signed-out');
    }
  }, []);

  // useMemo keeps the same object between renders unless something changed,
  // so components using useAuth() don't re-render for no reason.
  const value = useMemo(
    () => ({ status, user, login, signup, verifyEmail, logout, setUser: setUserState }),
    [status, user, login, signup, verifyEmail, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth() must be used inside <AuthProvider>');
  return value;
}
