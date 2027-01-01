import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarCheck2,
  Check,
  Clock,
  Disc,
  ExternalLink,
  History,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AuthContext';
import { CoinIcon } from '../components/CoinIcon';
import {
  DAILY_BONUS_COINS,
  DAILY_CYCLE_DAYS,
  formatCoins,
  formatInrFromCoins,
  formatTimestamp,
  getTodayDateKey,
  HERO_BANNER_URL,
  SURVEY_PARTNERS,
  type PartnerProviderConfig,
} from '../config/partners';
import { claimDailyBonus, logSurveyLaunch } from '../services/pollMoneyService';
import type { MainTab, SubPage } from '../types/app';

interface HomeScreenProps {
  onNavigateTab: (tab: MainTab) => void;
  onOpenSubPage: (page: SubPage) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigateTab, onOpenSubPage }) => {
  const { profile, coinHistory, notifications, unreadNotifications, refreshData } = useApp();
  const [claiming, setClaiming] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [partnerModal, setPartnerModal] = useState<PartnerProviderConfig | null>(null);

  if (!profile) return null;

  const today = getTodayDateKey();
  const alreadyClaimed = profile.lastDailyClaimAt === today;
  const completedDays = profile.dailyBonusDay;
  const nextClaimDay = completedDays >= 7 ? 1 : completedDays + 1;

  const handleClaimDaily = async () => {
    setFeedback(null);
    setClaiming(true);
    try {
      const { nextDay } = await claimDailyBonus(profile);
      await refreshData();
      setFeedback({
        type: 'ok',
        text:
          nextDay === 7
            ? `Day 7 claimed! +${DAILY_BONUS_COINS} coins added (70-coin cycle complete, restarts tomorrow).`
            : `Day ${nextDay} claimed! +${DAILY_BONUS_COINS} coins added to your balance.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to claim daily bonus.',
      });
    } finally {
      setClaiming(false);
    }
  };

  const handleOpenPartner = async (partner: PartnerProviderConfig) => {
    const launchUrl = partner.buildLaunchUrl(profile.uid);
    if (!launchUrl) {
      setPartnerModal(partner);
      return;
    }
    setLaunchingId(partner.id);
    try {
      await logSurveyLaunch(
        profile.uid,
        partner.id,
        `Launched ${partner.name} survey wall. Awaiting verified completion postback.`
      );
      await refreshData();
      window.location.assign(launchUrl);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not record survey session.',
      });
    } finally {
      setLaunchingId(null);
    }
  };

  const recentItems = coinHistory.slice(0, 4);

  return (
    <div className="space-y-6 pb-8">
      {/* Available Surveys Section (Top of Home as requested) */}
      <section aria-labelledby="available-surveys-heading">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2
              id="available-surveys-heading"
              className="font-display text-lg font-bold text-[#1A142B] dark:text-white"
            >
              Available Surveys
            </h2>
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-0.5">
              Authorized partners only · No fake surveys shown
            </p>
          </div>
          <button
            onClick={() => onOpenSubPage('survey-status')}
            className="min-h-[40px] px-2 text-xs font-semibold text-purple-700 dark:text-purple-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Survey Status
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SURVEY_PARTNERS.map((partner) => (
            <div
              key={partner.id}
              className="bg-white dark:bg-[#1A132C] rounded-2xl p-5 border border-purple-100 dark:border-purple-900/50 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#1A142B] dark:text-white">
                      {partner.name}
                    </h3>
                    <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-0.5">
                      {partner.tagline}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 whitespace-nowrap shrink-0">
                    {partner.isConfigured ? 'Partner Active' : 'Partner Ready'}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs text-[#4A4163] dark:text-purple-200/85">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span>Est. time: {partner.estimatedTimeRange}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CoinIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{partner.payoutStructure}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleOpenPartner(partner)}
                disabled={launchingId === partner.id}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {partner.isConfigured ? (
                  <>
                    Open {partner.name}
                    <ExternalLink className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    View Integration Status
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Balance Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-purple-950 text-white">
        <img
          src={HERO_BANNER_URL}
          alt="POLL MONEY golden coin balance banner"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#280B54]/95 via-[#3B0764]/80 to-[#280B54]/35" />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-purple-200">Total Coins</p>
            <div className="flex items-center gap-2.5 mt-1">
              <CoinIcon className="w-8 h-8" />
              <span className="font-display text-3xl sm:text-4xl font-bold tabular-nums tracking-tight">
                {formatCoins(profile.coinBalance)}
              </span>
            </div>
            <p className="mt-2 text-sm text-amber-200 font-medium tabular-nums">
              Wallet Balance: ₹{formatInrFromCoins(profile.coinBalance)}
              <span className="mx-2 text-purple-300/60" aria-hidden="true">·</span>
              <span className="text-purple-100/85 text-xs">100 coins = ₹1</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigateTab('wallet')}
              className="min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Wallet
            </button>
            <button
              onClick={() => onOpenSubPage('coin-history')}
              className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              History
            </button>
          </div>
        </div>
      </section>

      {/* Daily Bonus 7-Day Cycle */}
      <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-5 sm:p-6 border border-purple-100 dark:border-purple-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white flex items-center gap-2">
              <CalendarCheck2 className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              Daily Bonus
            </h2>
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-1">
              {DAILY_BONUS_COINS} coins per day · 7-day cycle = 70 coins, then restarts
            </p>
          </div>

          <button
            onClick={handleClaimDaily}
            disabled={alreadyClaimed || claiming}
            className={`min-h-[44px] px-5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              alreadyClaimed
                ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 cursor-not-allowed'
                : 'bg-purple-700 hover:bg-purple-800 text-white'
            }`}
          >
            {claiming
              ? 'Claiming...'
              : alreadyClaimed
              ? 'Claimed Today'
              : `Claim Day ${nextClaimDay} (+${DAILY_BONUS_COINS})`}
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: DAILY_CYCLE_DAYS }, (_, idx) => {
            const day = idx + 1;
            const isCompleted = day <= completedDays;
            const isTodayTarget = !alreadyClaimed && day === nextClaimDay;
            return (
              <div
                key={day}
                className={`rounded-2xl py-2.5 px-1 text-center border transition-colors ${
                  isCompleted
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/70'
                    : isTodayTarget
                    ? 'bg-purple-50 dark:bg-purple-900/40 border-purple-500 dark:border-purple-400'
                    : 'bg-[#FAF9FD] dark:bg-[#120C21] border-purple-100 dark:border-purple-900/40'
                }`}
              >
                <p className="text-[11px] font-medium text-[#5C5374] dark:text-purple-200/75">
                  D{day}
                </p>
                <div className="my-1.5 flex justify-center">
                  {isCompleted ? (
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-purple-950 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  ) : (
                    <CoinIcon className={`w-6 h-6 ${isTodayTarget ? '' : 'opacity-45'}`} />
                  )}
                </div>
                <p className="text-xs font-bold tabular-nums text-[#1A142B] dark:text-white">
                  +{DAILY_BONUS_COINS}
                </p>
              </div>
            );
          })}
        </div>

        {feedback && (
          <p
            role="status"
            className={`mt-4 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-red-600 dark:text-red-300'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </section>

      {/* Spin Wheel & Referral Shortcuts */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => onNavigateTab('spin')}
          className="text-left bg-white dark:bg-[#1A132C] hover:bg-purple-50/70 dark:hover:bg-[#22193A] rounded-2xl p-5 border border-purple-100 dark:border-purple-900/50 transition-colors flex items-center justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
              <Disc className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#1A142B] dark:text-white">
                Spin Wheel
              </h3>
              <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-0.5 tabular-nums">
                {profile.availableSpins} free {profile.availableSpins === 1 ? 'spin' : 'spins'} · Up to 90 coins
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
        </button>

        <button
          onClick={() => onNavigateTab('offers')}
          className="text-left bg-white dark:bg-[#1A132C] hover:bg-purple-50/70 dark:hover:bg-[#22193A] rounded-2xl p-5 border border-purple-100 dark:border-purple-900/50 transition-colors flex items-center justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#1A142B] dark:text-white">
                Refer & Earn
              </h3>
              <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-0.5">
                500 coins after friend&apos;s first ₹50 redemption
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
        </button>
      </section>

      {/* Recent Activity & Notifications */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-5 border border-purple-100 dark:border-purple-900/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#1A142B] dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              Recent Activity
            </h2>
            <button
              onClick={() => onOpenSubPage('coin-history')}
              className="text-xs font-semibold text-purple-700 dark:text-purple-300 hover:underline min-h-[36px] px-2 cursor-pointer"
            >
              View All
            </button>
          </div>

          {recentItems.length === 0 ? (
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-6 text-center">
              No activity yet. Claim your Day 1 Daily Bonus above to start recording real coin history.
            </p>
          ) : (
            <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {recentItems.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A142B] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6B6184] dark:text-purple-200/65 mt-0.5">
                      {item.source} · {formatTimestamp(item.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      item.amount >= 0
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-purple-700 dark:text-purple-300'
                    }`}
                  >
                    {item.amount >= 0 ? `+${formatCoins(item.amount)}` : formatCoins(item.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white dark:bg-[#1A132C] rounded-3xl p-5 border border-purple-100 dark:border-purple-900/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#1A142B] dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              Notifications
              {unreadNotifications > 0 && (
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                  ({unreadNotifications} new)
                </span>
              )}
            </h2>
            <button
              onClick={() => onOpenSubPage('notifications')}
              className="text-xs font-semibold text-purple-700 dark:text-purple-300 hover:underline min-h-[36px] px-2 cursor-pointer"
            >
              Manage
            </button>
          </div>

          {notifications.length === 0 ? (
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-6 text-center">
              You&apos;re all caught up. Updates about bonuses, surveys, and payouts will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {notifications.slice(0, 3).map((n) => (
                <li key={n.id} className="py-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm ${n.read ? 'font-medium' : 'font-bold'} text-[#1A142B] dark:text-white`}>
                      {n.title}
                    </p>
                    {!n.read && (
                      <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 shrink-0">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-1 leading-relaxed">
                    {n.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Authorized Partner Integration Modal */}
      {partnerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/60">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">
                  {partnerModal.name} Integration Ready
                </h3>
                <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-0.5">
                  Authorized partner credentials required
                </p>
              </div>
            </div>
            <p className="text-sm text-[#4A4163] dark:text-purple-200/85 leading-relaxed">
              {partnerModal.description}
            </p>
            <div className="mt-4 rounded-xl bg-purple-50 dark:bg-[#120C21] p-3.5 text-xs text-[#4A4163] dark:text-purple-200/85 space-y-1">
              <p className="font-semibold text-purple-900 dark:text-purple-100">
                Environment variable ready:
              </p>
              <code className="font-mono text-purple-700 dark:text-purple-300">
                {partnerModal.envKeyHint}
              </code>
              <p className="pt-1 text-[#6B6184] dark:text-purple-200/70">
                User ID forwarded securely on launch: <span className="font-mono">{profile.uid.slice(0, 12)}...</span>
              </p>
            </div>
            <button
              onClick={() => setPartnerModal(null)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
