import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import {
  applyReferralCode,
  ensureUserProfile,
  fetchUserDashboardData,
  updateUserPreferences,
} from '../services/pollMoneyService';
import type {
  CoinHistoryEntry,
  LeaderboardEntry,
  NotificationItem,
  RedemptionRequest,
  ReferralRecord,
  SpinHistoryEntry,
  SupportTicket,
  SurveySession,
  UserProfile,
} from '../types/app';

interface AppContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  loadingData: boolean;
  dataError: string | null;
  darkMode: boolean;
  coinHistory: CoinHistoryEntry[];
  spinHistory: SpinHistoryEntry[];
  referrals: ReferralRecord[];
  redemptions: RedemptionRequest[];
  notifications: NotificationItem[];
  surveySessions: SurveySession[];
  leaderboard: LeaderboardEntry[];
  supportTickets: SupportTicket[];
  unreadNotifications: number;
  refreshData: () => Promise<void>;
  toggleDarkMode: () => Promise<void>;
  signInWithGoogle: (referralCode?: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string, referralCode?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pm_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [coinHistory, setCoinHistory] = useState<CoinHistoryEntry[]>([]);
  const [spinHistory, setSpinHistory] = useState<SpinHistoryEntry[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRequest[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [surveySessions, setSurveySessions] = useState<SurveySession[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('pm_dark_mode', String(darkMode));
    } catch {
      // ignore storage issues
    }
  }, [darkMode]);

  const refreshData = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const data = await fetchUserDashboardData(uid);
      setCoinHistory(data.coinHistory);
      setSpinHistory(data.spinHistory);
      setReferrals(data.referrals);
      setRedemptions(data.redemptions);
      setNotifications(data.notifications);
      setSurveySessions(data.surveySessions);
      setLeaderboard(data.leaderboard);
      setSupportTickets(data.supportTickets);
    } catch (err) {
      setDataError(
        !navigator.onLine
          ? 'No internet connection. Showing cached data where available.'
          : err instanceof Error
          ? 'Unable to sync your latest rewards data. Please pull or tap refresh.'
          : 'Connection error.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setCoinHistory([]);
        setSpinHistory([]);
        setReferrals([]);
        setRedemptions([]);
        setNotifications([]);
        setSurveySessions([]);
        setLeaderboard([]);
        setSupportTickets([]);
        setAuthReady(true);
        return;
      }
      try {
        const ensured = await ensureUserProfile(user);
        setProfile(ensured);
        setDarkMode(Boolean(ensured.darkMode));
      } catch (err) {
        console.error('Failed ensuring profile:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Real-time listener on user profile only (compact doc, low quota)
  useEffect(() => {
    const uid = firebaseUser?.uid;
    if (!authReady || !uid) return;
    const unsub = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }
    );
    refreshData();
    return unsub;
  }, [authReady, firebaseUser?.uid, refreshData]);

  const toggleDarkMode = useCallback(async () => {
    const next = !darkMode;
    setDarkMode(next);
    if (profile) {
      try {
        await updateUserPreferences(profile.uid, profile.displayName, { darkMode: next });
      } catch {
        // Keep local preference even offline
      }
    }
  }, [darkMode, profile]);

  const signInWithGoogle = useCallback(async (referralCode?: string) => {
    const res = await signInWithPopup(auth, googleProvider);
    const ensured = await ensureUserProfile(res.user);
    setProfile(ensured);
    if (referralCode && referralCode.trim() && !ensured.referredByCode) {
      try {
        await applyReferralCode(ensured, referralCode);
      } catch {
        // User can also apply referral code inside Offers screen
      }
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string, referralCode?: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim().slice(0, 40) });
      }
      await sendEmailVerification(cred.user).catch(() => {});
      const ensured = await ensureUserProfile(cred.user, name.trim());
      setProfile(ensured);
      if (referralCode && referralCode.trim() && !ensured.referredByCode) {
        try {
          await applyReferralCode(ensured, referralCode);
        } catch {
          // User can retry from Offers tab
        }
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        loadingData,
        dataError,
        darkMode,
        coinHistory,
        spinHistory,
        referrals,
        redemptions,
        notifications,
        surveySessions,
        leaderboard,
        supportTickets,
        unreadNotifications,
        refreshData,
        toggleDarkMode,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
