import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Share2,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AuthContext';
import { CoinIcon } from '../components/CoinIcon';
import {
  formatCoins,
  formatTimestamp,
  REFERRAL_MIN_REDEMPTION_INR,
  REFERRAL_REWARD_COINS,
  SURVEY_PARTNERS,
  type PartnerProviderConfig,
} from '../config/partners';
import { applyReferralCode, logSurveyLaunch } from '../services/pollMoneyService';

export const OffersScreen: React.FC = () => {
  const { profile, referrals, leaderboard, refreshData } = useApp();
  const [copied, setCopied] = useState(false);
  const [friendCode, setFriendCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [refMessage, setRefMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [partnerNotice, setPartnerNotice] = useState<string | null>(null);

  if (!profile) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(profile.referralCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setRefMessage({ type: 'err', text: 'Copy not supported in this browser. Copy manually.' });
    }
  };

  const handleShareCode = async () => {
    const shareText = `Join POLL MONEY with my referral code ${profile.referralCode}. I earn ${REFERRAL_REWARD_COINS} coins after you complete your first ₹${REFERRAL_MIN_REDEMPTION_INR} redemption!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'POLL MONEY Referral', text: shareText });
        return;
      } catch {
        // User cancelled or share unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setRefMessage({ type: 'ok', text: 'Invite message copied to clipboard.' });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setRefMessage({ type: 'err', text: 'Unable to share automatically. Copy the code above.' });
    }
  };

  const handleApplyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefMessage(null);
    setApplying(true);
    try {
      const ownerName = await applyReferralCode(profile, friendCode);
      setFriendCode('');
      await refreshData();
      setRefMessage({
        type: 'ok',
        text: `Applied ${ownerName}'s referral code. Reward triggers after your first successful ₹50 redemption.`,
      });
    } catch (err) {
      setRefMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to apply referral code.',
      });
    } finally {
      setApplying(false);
    }
  };

  const handleLaunchPartner = async (partner: PartnerProviderConfig) => {
    const url = partner.buildLaunchUrl(profile.uid);
    if (!url) {
      setPartnerNotice(
        `${partner.name} is ready for partner integration. Set ${partner.envKeyHint} in your environment to enable live surveys.`
      );
      return;
    }
    await logSurveyLaunch(profile.uid, partner.id, `Opened ${partner.name} offer wall.`);
    await refreshData();
    window.location.assign(url);
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A142B] dark:text-white">
          Offers & Referrals
        </h1>
        <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-1">
          Authorized survey partners, referral rewards, and community rankings
        </p>
      </div>

      {/* Partner Survey Walls: TheoremReach & TimeWall */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SURVEY_PARTNERS.map((partner) => (
          <div
            key={partner.id}
            className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50 flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">
                  {partner.name}
                </h2>
                <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 shrink-0">
                  {partner.isConfigured ? 'Active' : 'Ready'}
                </span>
              </div>
              <p className="text-sm text-[#4A4163] dark:text-purple-200/85 mt-2 leading-relaxed">
                {partner.description}
              </p>
              <div className="mt-4 space-y-1.5 text-xs text-[#5C5374] dark:text-purple-200/75">
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  Estimated time: {partner.estimatedTimeRange}
                </p>
                <p className="flex items-center gap-2">
                  <CoinIcon className="w-3.5 h-3.5" />
                  {partner.payoutStructure}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleLaunchPartner(partner)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {partner.isConfigured ? (
                <>
                  Launch {partner.name}
                  <ExternalLink className="w-4 h-4" />
                </>
              ) : (
                `Connect ${partner.name}`
              )}
            </button>
          </div>
        ))}
      </section>

      {partnerNotice && (
        <p role="status" className="rounded-2xl bg-purple-50 dark:bg-purple-900/35 border border-purple-200 dark:border-purple-800 p-4 text-xs text-purple-900 dark:text-purple-100">
          {partnerNotice}
        </p>
      )}

      {/* Referral Code Section */}
      <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              Your Referral Code
            </h2>
            <p className="text-sm text-[#4A4163] dark:text-purple-200/85 mt-1.5 leading-relaxed">
              Earn <strong className="text-amber-600 dark:text-amber-400">500 coins</strong> after your invited friend completes their first successful <strong>₹50 redemption</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="min-h-[46px] px-5 rounded-xl bg-purple-50 dark:bg-[#120C21] border border-purple-200 dark:border-purple-800 flex items-center justify-center font-mono text-lg font-bold tracking-wider text-purple-900 dark:text-white select-all">
              {profile.referralCode}
            </div>
            <button
              onClick={handleCopyCode}
              className="min-h-[46px] px-4 rounded-xl border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-900/35 text-purple-900 dark:text-purple-100 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleShareCode}
              className="min-h-[46px] px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>

        {!profile.referredByCode ? (
          <form onSubmit={handleApplyCode} className="mt-6 pt-5 border-t border-purple-100 dark:border-purple-900/50 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={friendCode}
              onChange={(e) => setFriendCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              placeholder="Have a friend's code? Enter here"
              maxLength={16}
              className="flex-1 min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm font-mono text-[#1A142B] dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={applying || friendCode.trim().length < 6}
              className="min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-purple-950 text-sm font-bold whitespace-nowrap cursor-pointer"
            >
              {applying ? 'Applying...' : 'Apply Code'}
            </button>
          </form>
        ) : (
          <p className="mt-5 pt-4 border-t border-purple-100 dark:border-purple-900/50 text-xs text-[#5C5374] dark:text-purple-200/75">
            Referral code applied: <span className="font-mono font-semibold text-purple-800 dark:text-purple-200">{profile.referredByCode}</span>
          </p>
        )}

        {refMessage && (
          <p
            role="status"
            className={`mt-3 text-xs font-medium ${
              refMessage.type === 'ok'
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-red-600 dark:text-red-300'
            }`}
          >
            {refMessage.text}
          </p>
        )}
      </section>

      {/* Referral History & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
          <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-purple-700 dark:text-purple-400" />
            Referral History
          </h2>

          {referrals.length === 0 ? (
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-8 text-center">
              No referrals yet. Share your code to track invited friends here.
            </p>
          ) : (
            <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {referrals.map((r) => (
                <li key={r.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#1A142B] dark:text-white">
                      {r.invitedName}
                    </p>
                    <p className="text-xs text-[#6B6184] dark:text-purple-200/65">
                      {r.status === 'rewarded' ? 'Rewarded' : 'Pending first ₹50 redemption'} · {formatTimestamp(r.createdAt)}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-amber-600 dark:text-amber-400">
                    +{r.rewardCoins}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
          <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-amber-500" />
            Leaderboard
          </h2>

          {leaderboard.length === 0 ? (
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-8 text-center">
              Rankings update automatically as members earn verified coins.
            </p>
          ) : (
            <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {leaderboard.map((entry, idx) => {
                const isMe = entry.uid === profile.uid;
                return (
                  <li
                    key={entry.uid}
                    className={`py-3 flex items-center justify-between gap-3 ${
                      isMe ? 'text-purple-800 dark:text-purple-200' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                          idx === 0
                            ? 'bg-amber-400 text-purple-950'
                            : idx === 1
                            ? 'bg-purple-200 text-purple-950'
                            : idx === 2
                            ? 'bg-amber-200 text-amber-950'
                            : 'bg-purple-50 dark:bg-purple-900/40 text-[#5C5374] dark:text-purple-200'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <p className="text-sm font-semibold text-[#1A142B] dark:text-white truncate">
                        {entry.displayName} {isMe ? '(You)' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <CoinIcon className="w-4 h-4" />
                      <span className="text-sm font-bold tabular-nums text-[#1A142B] dark:text-white">
                        {formatCoins(entry.lifetimeCoins)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
