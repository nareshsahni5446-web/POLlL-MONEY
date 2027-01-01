import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Gift,
  History,
  Info,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AuthContext';
import { CoinIcon } from '../components/CoinIcon';
import {
  formatCoins,
  formatInrFromCoins,
  formatTimestamp,
  GIFT_CARD_IMAGE_URL,
  REDEMPTION_TIERS,
  type ConversionTier,
} from '../config/partners';
import { submitTestRedemption } from '../services/pollMoneyService';
import type { SubPage } from '../types/app';

interface WalletScreenProps {
  onOpenSubPage: (page: SubPage) => void;
}

export const WalletScreen: React.FC<WalletScreenProps> = ({ onOpenSubPage }) => {
  const { profile, redemptions, refreshData } = useApp();
  const [selectedGiftTier, setSelectedGiftTier] = useState<ConversionTier | null>(null);
  const [giftEmail, setGiftEmail] = useState('');
  const [phonePeTier, setPhonePeTier] = useState<ConversionTier>(REDEMPTION_TIERS[0]);
  const [upiId, setUpiId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!profile) return null;

  const handleGiftRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGiftTier) return;
    setMessage(null);
    setSubmitting(true);
    try {
      await submitTestRedemption(
        profile,
        'gift_card',
        selectedGiftTier.coins,
        selectedGiftTier.inr,
        giftEmail || profile.email
      );
      setSelectedGiftTier(null);
      setGiftEmail('');
      await refreshData();
      setMessage({
        type: 'ok',
        text: `Test mode request saved for ₹${selectedGiftTier.inr} Gift Card.`,
      });
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit redemption.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhonePeRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!upiId.includes('@')) {
      setMessage({ type: 'err', text: 'Enter a valid PhonePe UPI ID (for example name@ybl).' });
      return;
    }
    setSubmitting(true);
    try {
      await submitTestRedemption(
        profile,
        'phonepe',
        phonePeTier.coins,
        phonePeTier.inr,
        upiId.trim()
      );
      setUpiId('');
      await refreshData();
      setMessage({
        type: 'ok',
        text: `Test mode PhonePe payout request saved for ₹${phonePeTier.inr}.`,
      });
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit PhonePe request.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const latestStatus = redemptions[0]?.status || null;

  return (
    <div className="space-y-6 pb-8">
      {/* Test Mode Notice */}
      <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
          <strong>Test Mode Active:</strong> Gift Card and PhonePe redemptions are logged as test requests until authorized payout partner arrangements and permissions are enabled.
        </p>
      </div>

      {/* Balance Header */}
      <section className="bg-purple-800 dark:bg-[#27134A] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-medium text-purple-200 flex items-center gap-1.5">
            <Wallet className="w-4 h-4" />
            Available Balance
          </p>
          <div className="flex items-center gap-2.5 mt-1.5">
            <span className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
              ₹{formatInrFromCoins(profile.coinBalance)}
            </span>
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-amber-200 font-medium tabular-nums">
            <CoinIcon className="w-4 h-4" />
            {formatCoins(profile.coinBalance)} coins available
          </p>
        </div>

        <button
          onClick={() => onOpenSubPage('coin-history')}
          className="min-h-[44px] px-5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <History className="w-4 h-4" />
          Coin History
        </button>
      </section>

      {/* Conversion Rates */}
      <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-5 sm:p-6 border border-purple-100 dark:border-purple-900/50">
        <h2 className="font-display text-base font-bold text-[#1A142B] dark:text-white mb-4">
          Coin Conversion
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {REDEMPTION_TIERS.map((tier) => (
            <div
              key={tier.coins}
              className="rounded-2xl bg-[#FAF9FD] dark:bg-[#120C21] border border-purple-100 dark:border-purple-900/40 p-4 text-center"
            >
              <p className="text-xs font-medium text-[#5C5374] dark:text-purple-200/75 tabular-nums">
                {formatCoins(tier.coins)} coins
              </p>
              <p className="font-display text-xl font-bold text-purple-800 dark:text-purple-200 mt-1 tabular-nums">
                = ₹{tier.inr}
              </p>
            </div>
          ))}
        </div>
      </section>

      {message && (
        <div
          role={message.type === 'err' ? 'alert' : 'status'}
          className={`rounded-2xl p-4 flex items-start gap-2.5 text-xs font-medium border ${
            message.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-200'
          }`}
        >
          {message.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* EXACTLY FOUR Gift Card Options */}
      <section aria-labelledby="gift-cards-heading">
        <div className="mb-3">
          <h2 id="gift-cards-heading" className="font-display text-lg font-bold text-[#1A142B] dark:text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-purple-700 dark:text-purple-400" />
            Gift Card Redemption
          </h2>
          <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-0.5">
            Four reward tiers · Test mode
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {REDEMPTION_TIERS.map((tier) => {
            const unlocked = profile.coinBalance >= tier.coins;
            const progress = Math.min(100, Math.round((profile.coinBalance / tier.coins) * 100));
            return (
              <div
                key={tier.inr}
                className="bg-white dark:bg-[#1A132C] rounded-2xl overflow-hidden border border-purple-100 dark:border-purple-900/50 flex flex-col"
              >
                <div className="relative h-28 bg-purple-100 dark:bg-[#23193D] overflow-hidden">
                  <img
                    src={GIFT_CARD_IMAGE_URL}
                    alt={`₹${tier.inr} Gift Card`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                    <span className="font-display text-xl font-bold text-white tabular-nums">
                      ₹{tier.inr}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#1A142B] dark:text-white">
                      {tier.label}
                    </h3>
                    <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-1 inline-flex items-center gap-1 tabular-nums">
                      <CoinIcon className="w-3.5 h-3.5" />
                      {formatCoins(tier.coins)} coins
                    </p>
                    <div className="mt-3 h-1.5 rounded-full bg-purple-100 dark:bg-purple-900/60 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-purple-700 dark:bg-amber-400 transition-transform origin-left"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#6B6184] dark:text-purple-200/65 mt-1 tabular-nums">
                      {unlocked ? 'Ready to redeem (Test Mode)' : `${progress}% of goal`}
                    </p>
                  </div>

                  <button
                    disabled={!unlocked}
                    onClick={() => {
                      setSelectedGiftTier(tier);
                      setGiftEmail(profile.email);
                    }}
                    className={`w-full min-h-[42px] rounded-xl text-xs font-bold transition-colors ${
                      unlocked
                        ? 'bg-purple-700 hover:bg-purple-800 text-white cursor-pointer'
                        : 'bg-purple-50 dark:bg-purple-900/30 text-[#7A7094] dark:text-purple-300/60 cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? `Redeem ₹${tier.inr}` : `Need ${formatCoins(tier.coins - profile.coinBalance)} more`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Separate PhonePe Redemption Section */}
      <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-700 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">
                PhonePe Redemption
              </h2>
              <p className="text-xs text-[#5C5374] dark:text-purple-200/75">
                Available Balance: ₹{formatInrFromCoins(profile.coinBalance)} · Test Mode
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold text-purple-700 dark:text-purple-300">
            Status: {latestStatus ? latestStatus.replace('_', ' ') : 'No requests yet'}
          </div>
        </div>

        <form onSubmit={handlePhonePeRedeem} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {REDEMPTION_TIERS.map((tier) => (
              <button
                key={tier.inr}
                type="button"
                onClick={() => setPhonePeTier(tier)}
                className={`min-h-[44px] rounded-xl text-sm font-bold border transition-colors tabular-nums cursor-pointer ${
                  phonePeTier.inr === tier.inr
                    ? 'bg-purple-700 text-white border-purple-700'
                    : 'bg-[#FAF9FD] dark:bg-[#120C21] text-[#1A142B] dark:text-purple-100 border-purple-100 dark:border-purple-900/50 hover:border-purple-400'
                }`}
              >
                ₹{tier.inr}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="Enter PhonePe UPI ID (e.g. name@ybl)"
              maxLength={120}
              className="flex-1 min-h-[46px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm text-[#1A142B] dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={submitting || profile.coinBalance < phonePeTier.coins}
              className="min-h-[46px] px-6 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white text-sm font-bold whitespace-nowrap cursor-pointer"
            >
              Request ₹{phonePeTier.inr} (Test Mode)
            </button>
          </div>
          {profile.coinBalance < phonePeTier.coins && (
            <p className="text-xs text-[#6B6184] dark:text-purple-200/70 tabular-nums">
              Requires {formatCoins(phonePeTier.coins)} coins. You currently have {formatCoins(profile.coinBalance)} coins.
            </p>
          )}
        </form>
      </section>

      {/* Transaction & Redemption History */}
      <section className="bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
        <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white mb-4">
          Transaction History
        </h2>

        {redemptions.length === 0 ? (
          <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-8 text-center">
            No redemption transactions yet. Once you reach 5,000 coins, your Gift Card and PhonePe requests appear here.
          </p>
        ) : (
          <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
            {redemptions.map((r) => (
              <li key={r.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A142B] dark:text-white truncate">
                    {r.method === 'phonepe' ? `PhonePe · ₹${r.amountInr}` : `Gift Card · ₹${r.amountInr}`}
                  </p>
                  <p className="text-xs text-[#6B6184] dark:text-purple-200/65 truncate mt-0.5">
                    {r.targetAccount} · {formatTimestamp(r.createdAt)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-purple-800 dark:text-purple-200 tabular-nums">
                    -{formatCoins(r.coinsUsed)}
                  </p>
                  <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    {r.status === 'test_pending' ? 'Test Pending' : r.status}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Gift Card Redemption Confirmation Modal */}
      {selectedGiftTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <form
            onSubmit={handleGiftRedeem}
            className="w-full max-w-md bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/60"
          >
            <h3 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">
              Redeem {selectedGiftTier.label}
            </h3>
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-1">
              Test mode request · Deducts {formatCoins(selectedGiftTier.coins)} coins
            </p>
            <label htmlFor="gift-email" className="block text-xs font-semibold text-[#3C3355] dark:text-purple-100 mt-4 mb-1.5">
              Delivery Email
            </label>
            <input
              id="gift-email"
              type="email"
              required
              value={giftEmail}
              onChange={(e) => setGiftEmail(e.target.value)}
              maxLength={120}
              className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-[#FAF9FD] dark:bg-[#120C21] px-4 text-sm text-[#1A142B] dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setSelectedGiftTier(null)}
                className="flex-1 min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 text-sm font-semibold text-[#3C3355] dark:text-purple-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 min-h-[44px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Confirm Test Request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
