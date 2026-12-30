import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { communityService } from '../services/communityService';
import type { MemberRegistrationInput, User } from '../types';

interface AuthContextValue {
  currentUser: User | null;
  isInitializing: boolean;
  login: (userId: string) => Promise<User>;
  loginByEmail: (email: string) => Promise<User>;
  loginAsAdmin: (passcode: string) => Promise<User>;
  registerMember: (input: MemberRegistrationInput) => Promise<User>;
  logout: () => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const user = await communityService.getSessionUser();
        if (active) {
          setCurrentUser(user);
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }
    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (userId: string) => {
    const user = await communityService.loginAsUser(userId);
    setCurrentUser(user);
    return user;
  }, []);

  const loginByEmail = useCallback(async (email: string) => {
    const user = await communityService.loginByEmail(email);
    setCurrentUser(user);
    return user;
  }, []);

  const loginAsAdmin = useCallback(async (passcode: string) => {
    const admin = await communityService.loginAsAdmin(passcode);
    setCurrentUser(admin);
    return admin;
  }, []);

  const registerMember = useCallback(async (input: MemberRegistrationInput) => {
    const user = await communityService.registerMember(input);
    setCurrentUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await communityService.logout();
    setCurrentUser(null);
  }, []);

  const resetDemoData = useCallback(async () => {
    await communityService.resetDemoData();
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isInitializing,
        login,
        loginByEmail,
        loginAsAdmin,
        registerMember,
        logout,
        resetDemoData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
