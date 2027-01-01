import React from 'react';
import {
  Bell,
  ChevronRight,
  ClipboardList,
  Copy,
  FileText,
  HelpCircle,
  History,
  Info,
  LogOut,
  MessageSquare,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AuthContext';
import { CoinIcon } from '../components/CoinIcon';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { formatCoins } from '../config/partners';
import type { SubPage } from '../types/app';

interface ProfileScreenProps {
  onOpenSubPage: (page: SubPage) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onOpenSubPage }) => {
  const { profile, darkMode, toggleDarkMode, unreadNotifications, logout } = useApp();
  const [copiedId, setCopiedId] = React.useState(false);

  if (!profile) return null;

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const menuItems: { label: string; sub: string; icon: React.FC<{ className?: string }>; page: SubPage }[] = [
    { label: 'Account Settings', sub: 'Name, theme, notifications & deletion', icon: Settings, page: 'settings' },
    {
      label: 'Notifications',
      sub: unreadNotifications > 0 ? `${unreadNotifications} unread updates` : 'Alerts & activity messages',
      icon: Bell,
      page: 'notifications',
    },
    { label: 'Coin History', sub: 'Full ledger of earned & redeemed coins', icon: History, page: 'coin-history' },
    { label: 'Survey Status', sub: 'TheoremReach & TimeWall sessions', icon: ClipboardList, page: 'survey-status' },
    { label: 'Privacy Policy & Security', sub: 'Data protection, partners & anti-fraud', icon: ShieldCheck, page: 'privacy' },
    { label: 'Terms and Conditions', sub: 'Rules, payouts & eligibility', icon: FileText, page: 'terms' },
    { label: 'Help and Support', sub: 'Contact support & view tickets', icon: MessageSquare, page: 'support' },
    { label: 'FAQ', sub: 'Common questions answered', icon: HelpCircle, page: 'faq' },
    { label: 'About POLL MONEY', sub: 'Platform info & deployment readiness', icon: Info, page: 'about' },
  ];

  return (
    <div className="space-y-5 pb-8">
      {/* My Profile Header Card */}
      <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
        <div className="flex items-center gap-4">
          {profile.photoURL ? (
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-purple-200 dark:border-purple-800 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-purple-700 text-white font-display text-2xl font-bold flex items-center justify-center shrink-0">
              {profile.displayName.slice(0, 1).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="font-display text-xl font-bold text-[#1A142B] dark:text-white truncate">
              {profile.displayName}
            </h1>
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 truncate mt-0.5">
              {profile.email}
            </p>
            <button
              onClick={() => copyText(profile.uid)}
              className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-mono text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
            >
              <span>ID: {profile.uid.slice(0, 14)}...</span>
              <Copy className="w-3 h-3" />
              {copiedId && <span className="font-sans text-emerald-600 dark:text-emerald-400">Copied</span>}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-purple-50 dark:divide-purple-900/40 dark:border-purple-900/40 text-center">
          <div>
            <p className="text-[11px] text-[#6B6184] dark:text-purple-200/70">Coins</p>
            <p className="mt-1 font-display text-base font-bold text-[#1A142B] dark:text-white inline-flex items-center gap-1 tabular-nums">
              <CoinIcon className="w-4 h-4" />
              {formatCoins(profile.coinBalance)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#6B6184] dark:text-purple-200/70">Referral</p>
            <p className="mt-1 font-mono text-sm font-bold text-purple-800 dark:text-purple-200">
              {profile.referralCode}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#6B6184] dark:text-purple-200/70">Surveys</p>
            <p className="mt-1 font-display text-base font-bold text-[#1A142B] dark:text-white tabular-nums">
              {profile.totalSurveysCompleted}
            </p>
          </div>
        </div>
      </section>

      {/* Quick Dark Mode Toggle + PWA Install */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={toggleDarkMode}
          className="bg-white dark:bg-[#1A132C] rounded-2xl px-5 py-4 border border-purple-100 dark:border-purple-900/50 flex items-center justify-between cursor-pointer hover:bg-purple-50/60 dark:hover:bg-[#22193A] transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-[#1A142B] dark:text-white">
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-purple-700" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </span>
          <span className="text-xs font-medium text-[#5C5374] dark:text-purple-200/75">
            {darkMode ? 'On' : 'Off'}
          </span>
        </button>

        <div className="flex items-center">
          <PWAInstallButton />
        </div>
      </div>

      {/* Subpage Directory */}
      <nav aria-label="Account and Legal Menu" className="bg-white dark:bg-[#1A132C] rounded-3xl border border-purple-100 dark:border-purple-900/50 overflow-hidden divide-y divide-purple-50 dark:divide-purple-900/40">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.page}
              onClick={() => onOpenSubPage(item.page)}
              className="w-full min-h-[60px] px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-purple-50/60 dark:hover:bg-[#22193A] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A142B] dark:text-white truncate">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#6B6184] dark:text-purple-200/65 truncate">
                    {item.sub}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8B81A5] shrink-0" />
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={logout}
        className="w-full min-h-[48px] rounded-2xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#1A132C] hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-300 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </div>
  );
};
