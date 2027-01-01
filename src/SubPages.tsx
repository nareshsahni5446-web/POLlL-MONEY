import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AuthContext';
import { CoinIcon } from '../components/CoinIcon';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { formatCoins, formatTimestamp } from '../config/partners';
import {
  deleteAccountAndData,
  markAllNotificationsRead,
  markNotificationRead,
  submitSupportTicket,
  updateUserPreferences,
} from '../services/pollMoneyService';
import type { SubPage, SupportTicket } from '../types/app';

interface SubPageViewProps {
  page: Exclude<SubPage, null | 'profile'>;
  onOpenSubPage: (page: SubPage) => void;
}

export const SubPageView: React.FC<SubPageViewProps> = ({ page, onOpenSubPage }) => {
  const {
    firebaseUser,
    profile,
    darkMode,
    toggleDarkMode,
    coinHistory,
    notifications,
    surveySessions,
    supportTickets,
    refreshData,
  } = useApp();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicket['category']>('survey');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketFeedback, setTicketFeedback] = useState<string | null>(null);

  if (!profile) return null;

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg(null);
    try {
      await updateUserPreferences(profile.uid, profile.displayName, {
        displayName: displayName.trim() || profile.displayName,
      });
      await refreshData();
      setSettingsMsg('Account settings saved.');
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleNotifs = async () => {
    try {
      await updateUserPreferences(profile.uid, profile.displayName, {
        notificationsEnabled: !profile.notificationsEnabled,
      });
    } catch {
      // handled gracefully
    }
  };

  const handleDeleteAccount = async () => {
    if (!firebaseUser) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAccountAndData(firebaseUser, profile.referralCode);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete account right now.');
      setDeleting(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.trim().length < 3 || ticketMessage.trim().length < 10) {
      setTicketFeedback('Enter a subject (3+ chars) and message (10+ chars).');
      return;
    }
    setSubmittingTicket(true);
    setTicketFeedback(null);
    try {
      await submitSupportTicket(profile.uid, profile.email, subject, category, ticketMessage);
      setSubject('');
      setTicketMessage('');
      await refreshData();
      setTicketFeedback('Support request submitted. Our team can review it using your ticket ID.');
    } catch (err) {
      setTicketFeedback(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  if (page === 'settings') {
    return (
      <div className="space-y-5 pb-8">
        <form onSubmit={handleSaveSettings} className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">
            Profile & Preferences
          </h2>
          <div>
            <label htmlFor="settings-name" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={60}
              className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm text-[#1A142B] dark:text-white"
            />
          </div>
          <div className="text-xs text-[#5C5374] dark:text-purple-200/75 space-y-1">
            <p>User ID: <span className="font-mono">{profile.uid}</span></p>
            <p>Email: {profile.email}</p>
            <p>Referral Code: <span className="font-mono font-semibold">{profile.referralCode}</span></p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="min-h-[44px] px-5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            {savingSettings ? 'Saving...' : 'Save Changes'}
          </button>
          {settingsMsg && (
            <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {settingsMsg}
            </p>
          )}
        </form>

        <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1A142B] dark:text-white">Dark Mode</p>
              <p className="text-xs text-[#5C5374] dark:text-purple-200/75">Switch between light and dark theme</p>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                darkMode
                  ? 'bg-purple-700 text-white'
                  : 'bg-purple-100 text-purple-900'
              }`}
            >
              {darkMode ? 'Dark On' : 'Light On'}
            </button>
          </div>

          <div className="pt-4 border-t border-purple-50 dark:border-purple-900/40 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1A142B] dark:text-white">In-App Notifications</p>
              <p className="text-xs text-[#5C5374] dark:text-purple-200/75">Daily bonus & spin reward alerts</p>
            </div>
            <button
              onClick={handleToggleNotifs}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                profile.notificationsEnabled
                  ? 'bg-purple-700 text-white'
                  : 'bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:text-purple-200'
              }`}
            >
              {profile.notificationsEnabled ? 'Enabled' : 'Paused'}
            </button>
          </div>

          <div className="pt-4 border-t border-purple-50 dark:border-purple-900/40">
            <PWAInstallButton />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-red-200 dark:border-red-900/60">
          <h3 className="font-display text-base font-bold text-red-700 dark:text-red-300 flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            Delete Account
          </h3>
          <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-1.5 leading-relaxed">
            Permanently removes your profile, coin history, spin history, referrals, redemptions, and authentication record. This action cannot be undone.
          </p>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
          >
            Delete My Account
          </button>
        </div>

        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-red-200 dark:border-red-900">
              <div className="flex items-center gap-2.5 text-red-600 dark:text-red-300 mb-3">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-display text-lg font-bold">Confirm Account Deletion</h3>
              </div>
              <p className="text-sm text-[#4A4163] dark:text-purple-200/85">
                All of your coins, history, referral code ({profile.referralCode}), and account data will be permanently deleted.
              </p>
              {deleteError && (
                <p role="alert" className="mt-3 text-xs text-red-600 dark:text-red-300">{deleteError}</p>
              )}
              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  disabled={deleting}
                  onClick={handleDeleteAccount}
                  className="flex-1 min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {deleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (page === 'notifications') {
    return (
      <div className="space-y-4 pb-8">
        <div className="flex items-center justify-between">
          <p className="text-xs text-[#5C5374] dark:text-purple-200/75">
            {notifications.filter((n) => !n.read).length} unread messages
          </p>
          <button
            onClick={async () => {
              await markAllNotificationsRead(profile.uid, notifications);
              await refreshData();
            }}
            className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/35 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
        </div>

        <div className="bg-white dark:bg-[#1A132C] rounded-3xl border border-purple-100 dark:border-purple-900/50 divide-y divide-purple-50 dark:divide-purple-900/40">
          {notifications.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#5C5374] dark:text-purple-200/75">
              No notifications yet.
            </p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                onClick={async () => {
                  if (!n.read) {
                    await markNotificationRead(profile.uid, n.id);
                    await refreshData();
                  }
                }}
                className="w-full text-left p-5 hover:bg-purple-50/50 dark:hover:bg-[#22193A] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className={`text-sm ${n.read ? 'font-medium' : 'font-bold'} text-[#1A142B] dark:text-white`}>
                    {n.title}
                  </p>
                  <span className="text-[11px] text-[#6B6184] dark:text-purple-200/65 shrink-0">
                    {n.read ? formatTimestamp(n.createdAt) : 'New'}
                  </span>
                </div>
                <p className="text-xs text-[#5C5374] dark:text-purple-200/80 mt-1 leading-relaxed">
                  {n.message}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    );
  }

  if (page === 'coin-history') {
    return (
      <div className="bg-white dark:bg-[#1A132C] rounded-3xl border border-purple-100 dark:border-purple-900/50 overflow-hidden pb-2">
        {coinHistory.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#5C5374] dark:text-purple-200/75">
            No coin transactions recorded yet.
          </p>
        ) : (
          <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
            {coinHistory.map((item) => (
              <li key={item.id} className="p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CoinIcon className="w-7 h-7" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A142B] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6B6184] dark:text-purple-200/65 mt-0.5">
                      {item.source} · {item.status.replace('_', ' ')} · {formatTimestamp(item.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-bold tabular-nums ${
                      item.amount >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-purple-700 dark:text-purple-300'
                    }`}
                  >
                    {item.amount >= 0 ? `+${formatCoins(item.amount)}` : formatCoins(item.amount)}
                  </p>
                  <p className="text-[11px] text-[#6B6184] dark:text-purple-200/65 tabular-nums">
                    Bal: {formatCoins(item.balanceAfter)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (page === 'survey-status') {
    return (
      <div className="space-y-4 pb-8">
        <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
          <h2 className="font-display text-base font-bold text-[#1A142B] dark:text-white flex items-center gap-2 mb-3">
            <ClipboardList className="w-5 h-5 text-purple-700 dark:text-purple-400" />
            Partner Survey Sessions
          </h2>
          {surveySessions.length === 0 ? (
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-6 text-center">
              No survey sessions started yet. When TheoremReach or TimeWall credentials are active, each launch and postback status appears here.
            </p>
          ) : (
            <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {surveySessions.map((s) => (
                <li key={s.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#1A142B] dark:text-white">
                      {s.provider}
                    </p>
                    <p className="text-xs text-[#6B6184] dark:text-purple-200/65">
                      {s.sessionStatus.replace('_', ' ')} · {formatTimestamp(s.createdAt)}
                    </p>
                  </div>
                  <span className="text-xs font-bold tabular-nums text-purple-700 dark:text-purple-300">
                    +{s.rewardCoins} coins
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (page === 'privacy') {
    return (
      <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50 space-y-5 text-sm text-[#4A4163] dark:text-purple-200/85 leading-relaxed pb-8">
        <div className="flex items-center gap-2.5 text-purple-800 dark:text-purple-200">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="font-display text-lg font-bold">Privacy Policy & Security</h2>
        </div>
        <section className="space-y-1.5">
          <h3 className="font-semibold text-[#1A142B] dark:text-white">Data Protection & Secure User Info</h3>
          <p className="text-xs leading-relaxed">
            Your email, account ID, coin history, and payout requests are isolated to your authenticated UID in Firebase Firestore. Other users cannot view your email, UPI ID, or private account records. Public leaderboard entries only display display name and total coin count.
          </p>
        </section>
        <section className="space-y-1.5">
          <h3 className="font-semibold text-[#1A142B] dark:text-white">Third-Party Survey Providers</h3>
          <p className="text-xs leading-relaxed">
            POLL MONEY integrates with authorized partners <strong>TheoremReach</strong> and <strong>TimeWall</strong>. When you launch an external survey wall, only your non-PII user ID token is passed so the partner can verify completions and credit your coins and free spin.
          </p>
        </section>
        <section className="space-y-1.5">
          <h3 className="font-semibold text-[#1A142B] dark:text-white">Anti-Fraud Protection</h3>
          <p className="text-xs leading-relaxed">
            Security rules strictly enforce server timestamps, one daily bonus per calendar day, earned spin credits prior to spinning, atomic ledger checks, and unique referral codes with no self-referrals. Duplicate accounts, VPN manipulation, or automated scripts may result in forfeited rewards.
          </p>
        </section>
        <section className="space-y-2 pt-2 border-t border-purple-100 dark:border-purple-900/40">
          <h3 className="font-semibold text-[#1A142B] dark:text-white">Account Deletion Option</h3>
          <p className="text-xs leading-relaxed">
            You can permanently erase your POLL MONEY account and all stored reward data at any time.
          </p>
          <button
            onClick={() => onOpenSubPage('settings')}
            className="min-h-[42px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            Go to Account Deletion
          </button>
        </section>
      </div>
    );
  }

  if (page === 'terms') {
    return (
      <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50 space-y-4 text-xs text-[#4A4163] dark:text-purple-200/85 leading-relaxed pb-8">
        <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">Terms and Conditions</h2>
        <p><strong>1. Honest Rewards:</strong> POLL MONEY never creates fake surveys or synthetic earnings. Partner survey availability and payout values come directly from authorized partners once configured.</p>
        <p><strong>2. Daily Bonus & Spin Rules:</strong> Users may claim 10 coins once per day across a 7-day cycle (70 coins total), after which the cycle restarts. Free spins are granted at 1 spin per successfully verified survey completion with a maximum reward of 90 coins.</p>
        <p><strong>3. Referral Program:</strong> The 500-coin referral bonus is unlocked only after the invited friend completes their first successful ₹50 redemption.</p>
        <p><strong>4. Conversion & Test Mode Payouts:</strong> Standard conversion rates are 5,000 coins = ₹50, 10,000 = ₹100, 15,000 = ₹150, and 20,000 = ₹200. Gift Card and PhonePe redemptions currently operate in Test Mode until authorized payout partner arrangements and permissions are finalized.</p>
        <p><strong>5. Account Conduct:</strong> One account per person. Attempts to bypass anti-fraud checks or manipulate balances may result in account suspension.</p>
      </div>
    );
  }

  if (page === 'support') {
    return (
      <div className="space-y-5 pb-8">
        <form onSubmit={handleSupportSubmit} className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">
            Customer Support
          </h2>
          <div>
            <label htmlFor="sup-cat" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
              Category
            </label>
            <select
              id="sup-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as SupportTicket['category'])}
              className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm text-[#1A142B] dark:text-white"
            >
              <option value="survey">Survey Issue (TheoremReach / TimeWall)</option>
              <option value="wallet">Wallet & Redemption</option>
              <option value="referral">Referral Bonus</option>
              <option value="account">Account & Login</option>
              <option value="security">Privacy & Security</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="sup-sub" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
              Subject
            </label>
            <input
              id="sup-sub"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={100}
              placeholder="Brief summary of your issue"
              className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm text-[#1A142B] dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="sup-msg" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mb-1.5">
              Message
            </label>
            <textarea
              id="sup-msg"
              rows={4}
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              maxLength={1000}
              placeholder="Describe what happened so we can help..."
              className="w-full rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] p-4 text-sm text-[#1A142B] dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submittingTicket}
            className="min-h-[46px] px-6 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            {submittingTicket ? 'Submitting...' : 'Send Support Request'}
          </button>
          {ticketFeedback && (
            <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {ticketFeedback}
            </p>
          )}
        </form>

        <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
          <h3 className="font-display text-base font-bold text-[#1A142B] dark:text-white mb-3">
            Your Support Tickets
          </h3>
          {supportTickets.length === 0 ? (
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-4">No tickets submitted yet.</p>
          ) : (
            <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {supportTickets.map((t) => (
                <li key={t.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1A142B] dark:text-white truncate">{t.subject}</p>
                    <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 capitalize shrink-0">
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B6184] dark:text-purple-200/65 mt-0.5">
                    {t.category} · {formatTimestamp(t.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (page === 'faq') {
    const faqs = [
      {
        q: 'Why do I see Partner Ready instead of live surveys?',
        a: 'POLL MONEY never displays fake surveys or fake earnings. Once authorized TheoremReach and TimeWall partner API credentials are added, live matched surveys appear automatically.',
      },
      {
        q: 'How do free spins work?',
        a: 'You receive 1 free spin for each verified partner survey completed. Spin rewards are 10, 25, 40, 60, 80, or 90 coins (maximum 90 coins). You can also run a 0-coin preview spin anytime.',
      },
      {
        q: 'How does the Daily Bonus cycle work?',
        a: 'Claim +10 coins once per day for 7 days (70 coins total). After Day 7, the cycle automatically restarts at Day 1.',
      },
      {
        q: 'When do I receive the 500-coin referral bonus?',
        a: 'After your invited friend signs up with your code and completes their first successful ₹50 redemption.',
      },
      {
        q: 'Are Gift Card and PhonePe payouts live?',
        a: 'All redemption tiers (₹50, ₹100, ₹150, ₹200) currently operate in Test Mode until authorized payout provider agreements are connected.',
      },
    ];
    return (
      <div className="bg-white dark:bg-[#1A132C] rounded-3xl border border-purple-100 dark:border-purple-900/50 divide-y divide-purple-50 dark:divide-purple-900/40 pb-2">
        {faqs.map((item) => (
          <div key={item.q} className="p-5">
            <h3 className="text-sm font-bold text-[#1A142B] dark:text-white">{item.q}</h3>
            <p className="text-xs text-[#5C5374] dark:text-purple-200/80 mt-1.5 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50 space-y-4 pb-8">
      <div className="flex items-center gap-3">
        <CoinIcon className="w-10 h-10" />
        <div>
          <h2 className="font-display text-xl font-bold text-[#1A142B] dark:text-white">
            POLL MONEY
          </h2>
          <p className="text-xs text-[#5C5374] dark:text-purple-200/75">
            Survey Rewards & Wallet Application
          </p>
        </div>
      </div>
      <p className="text-sm text-[#4A4163] dark:text-purple-200/85 leading-relaxed">
        Built with a clean four-screen mobile-first architecture ready for both web deployment and Android APK/TWA packaging. Partner configurations for TheoremReach and TimeWall live cleanly in one editable configuration module.
      </p>
      <div className="pt-3 border-t border-purple-50 dark:border-purple-900/40">
        <PWAInstallButton />
      </div>
    </div>
  );
};
