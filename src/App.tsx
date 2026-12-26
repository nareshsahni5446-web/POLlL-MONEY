import React, { useState } from 'react';
import {
  ArrowLeft,
  Disc,
  Gift,
  Home,
  RefreshCw,
  User,
  Wallet,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingScreen } from './components/LoadingScreen';
import { OfflineBanner } from './components/OfflineBanner';
import { CoinIcon } from './components/CoinIcon';
import { AuthScreen } from './screens/AuthScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SpinScreen } from './screens/SpinScreen';
import { OffersScreen } from './screens/OffersScreen';
import { WalletScreen } from './screens/WalletScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SubPageView } from './screens/SubPages';
import type { MainTab, SubPage } from './types/app';

const SUBPAGE_TITLES: Record<Exclude<SubPage, null>, string> = {
  profile: 'My Profile',
  settings: 'Account Settings',
  notifications: 'Notifications',
  'coin-history': 'Coin History',
  'survey-status': 'Survey Status',
  privacy: 'Privacy & Security',
  terms: 'Terms & Conditions',
  support: 'Help & Support',
  faq: 'FAQ',
  about: 'About POLL MONEY',
};

const NAV_ITEMS: { id: MainTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'spin', label: 'Spin', icon: Disc },
  { id: 'offers', label: 'Offers', icon: Gift },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
];

const PollMoneyShell: React.FC = () => {
  const { authReady, firebaseUser, profile, loadingData, dataError, refreshData, unreadNotifications } = useApp();
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [subPage, setSubPage] = useState<SubPage>(null);

  if (!authReady) {
    return <LoadingScreen message="Securing your session..." />;
  }

  if (!firebaseUser) {
    return (
      <>
        <OfflineBanner />
        <AuthScreen />
      </>
    );
  }

  if (!profile) {
    return <LoadingScreen message="Setting up your POLL MONEY wallet..." />;
  }

  const handleSelectTab = (tab: MainTab) => {
    setSubPage(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (subPage && subPage !== 'profile') {
      setSubPage('profile');
    } else {
      setSubPage(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5FA] dark:bg-[#0F0B1A] text-[#1A142B] dark:text-[#F4F1FA] flex flex-col">
      <OfflineBanner />

      {/* Compact Sticky Top App Bar (52px) */}
      <header className="sticky top-0 z-30 h-[52px] bg-white/95 dark:bg-[#171128]/95 backdrop-blur-md border-b border-purple-100 dark:border-purple-900/50 pt-safe">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {subPage ? (
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={handleBack}
                aria-label="Go back"
                className="min-w-[40px] min-h-[40px] -ml-2 rounded-xl flex items-center justify-center text-purple-800 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-900/40 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span className="font-display text-base font-bold truncate">
                {SUBPAGE_TITLES[subPage]}
              </span>
            </div>
          ) : (
            <button
              onClick={() => handleSelectTab('home')}
              className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CoinIcon className="w-6 h-6" />
              <span className="font-display text-base font-bold tracking-tight text-purple-950 dark:text-white">
                POLL MONEY
              </span>
            </button>
          )}

          {/* Desktop 4-Screen Primary Nav (EXACTLY 4 screens) */}
          <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = !subPage && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-purple-700 dark:text-amber-300'
                      : 'text-[#5C5374] dark:text-purple-200/75 hover:text-purple-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[11px] h-[2px] rounded-full bg-purple-700 dark:bg-amber-300" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Top-Right Profile Icon Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSubPage(subPage === 'profile' ? null : 'profile')}
              aria-label="Open Profile"
              className={`relative min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                subPage === 'profile'
                  ? 'bg-purple-700 text-white'
                  : 'bg-purple-50 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-900/60'
              }`}
            >
              <User className="w-5 h-5" />
              {unreadNotifications > 0 && subPage !== 'profile' && (
                <span className="sr-only">{unreadNotifications} unread notifications</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-20 md:pb-10">
        {dataError && (
          <div
            role="alert"
            className="mb-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-3 flex items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-100"
          >
            <span>{dataError}</span>
            <button
              onClick={refreshData}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-200 underline whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Retry
            </button>
          </div>
        )}

        {subPage === 'profile' ? (
          <ProfileScreen onOpenSubPage={(p) => { setSubPage(p); window.scrollTo({ top: 0 }); }} />
        ) : subPage ? (
          <SubPageView page={subPage} onOpenSubPage={(p) => { setSubPage(p); window.scrollTo({ top: 0 }); }} />
        ) : activeTab === 'home' ? (
          <HomeScreen onNavigateTab={handleSelectTab} onOpenSubPage={(p) => { setSubPage(p); window.scrollTo({ top: 0 }); }} />
        ) : activeTab === 'spin' ? (
          <SpinScreen onNavigateTab={handleSelectTab} />
        ) : activeTab === 'offers' ? (
          <OffersScreen />
        ) : (
          <WalletScreen onOpenSubPage={(p) => { setSubPage(p); window.scrollTo({ top: 0 }); }} />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar — EXACTLY 4 Main Navigation Screens (60px height) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 dark:bg-[#171128]/95 backdrop-blur-md border-t border-purple-100 dark:border-purple-900/50 pb-safe"
      >
        <div className="grid grid-cols-4 h-full">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !subPage && activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-purple-700 dark:text-amber-300'
                    : 'text-[#6B6184] dark:text-purple-200/65'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <PollMoneyShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
