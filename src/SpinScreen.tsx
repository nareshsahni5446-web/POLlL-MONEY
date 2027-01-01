import React, { useMemo, useState } from 'react';
import { Award, History, Info, Play } from 'lucide-react';
import { useApp } from '../context/AuthContext';
import { CoinIcon } from '../components/CoinIcon';
import { formatTimestamp, SPIN_PRIZES } from '../config/partners';
import { consumeFreeSpin, recordPreviewSpin } from '../services/pollMoneyService';
import type { MainTab, SpinPrize } from '../types/app';

interface SpinScreenProps {
  onNavigateTab: (tab: MainTab) => void;
}

const SLICE_COLORS = ['#5B21B6', '#FBBF24', '#7C3AED', '#F59E0B', '#4C1D95', '#FCD34D'];
const SLICE_TEXT = ['#FFFFFF', '#3B0764', '#FFFFFF', '#3B0764', '#FFFFFF', '#3B0764'];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function sectorPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const SpinScreen: React.FC<SpinScreenProps> = ({ onNavigateTab }) => {
  const { profile, spinHistory, refreshData } = useApp();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{ prize: SpinPrize; mode: 'free_spin' | 'preview' } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const slices = useMemo(() => {
    const step = 360 / SPIN_PRIZES.length;
    return SPIN_PRIZES.map((prize, i) => ({
      prize,
      start: i * step,
      end: (i + 1) * step,
      mid: i * step + step / 2,
      bg: SLICE_COLORS[i],
      fg: SLICE_TEXT[i],
    }));
  }, []);

  if (!profile) return null;

  const canFreeSpin = profile.availableSpins >= 1;

  const triggerSpin = async (mode: 'free_spin' | 'preview') => {
    if (spinning) return;
    if (mode === 'free_spin' && !canFreeSpin) return;
    setError(null);
    setResult(null);

    const prizeIndex = Math.floor(Math.random() * SPIN_PRIZES.length);
    const prize = SPIN_PRIZES[prizeIndex];
    const step = 360 / SPIN_PRIZES.length;
    // Target slice mid-angle aligns to top pointer (0 deg)
    const targetMod = (360 - (prizeIndex * step + step / 2)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = ((targetMod - currentMod + 360) % 360) + 360 * 5;
    const nextRotation = rotation + delta;

    setSpinning(true);
    setRotation(nextRotation);

    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 3800;

    window.setTimeout(async () => {
      try {
        if (mode === 'free_spin') {
          await consumeFreeSpin(profile, prize);
        } else {
          await recordPreviewSpin(profile.uid, prize);
        }
        await refreshData();
        setResult({ prize, mode });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save spin result.');
      } finally {
        setSpinning(false);
      }
    }, duration);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Wheel Column */}
        <section className="lg:col-span-7 bg-white dark:bg-[#1A132C] rounded-3xl p-6 sm:p-8 border border-purple-100 dark:border-purple-900/50 flex flex-col items-center">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#1A142B] dark:text-white">
                Spin Wheel
              </h1>
              <p className="text-xs text-[#5C5374] dark:text-purple-200/75 mt-1">
                Rewards: 10, 25, 40, 60, 80, and 90 coins · Max reward 90 coins
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#5C5374] dark:text-purple-200/75">Free Spins Available</p>
              <p className="font-display text-2xl font-bold text-purple-700 dark:text-purple-300 tabular-nums">
                {profile.availableSpins}
              </p>
            </div>
          </div>

          {/* Pointer + Wheel */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center my-2">
            {/* Pointer */}
            <div
              className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[22px] border-l-transparent border-r-transparent border-t-amber-500 drop-shadow-md"
              aria-hidden="true"
            />

            <div
              className="w-full h-full rounded-full p-2.5 bg-gradient-to-br from-amber-300 via-amber-500 to-purple-800 shadow-xl"
            >
              <div
                className="w-full h-full rounded-full overflow-hidden"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning ? 'transform 3.8s cubic-bezier(0.16, 0.88, 0.22, 1)' : 'none',
                }}
              >
                <svg viewBox="0 0 240 240" className="w-full h-full" aria-label="Spin wheel with coin rewards 10, 25, 40, 60, 80, and 90">
                  {slices.map((s) => {
                    const labelPos = polarToCartesian(120, 120, 74, s.mid);
                    return (
                      <g key={s.prize}>
                        <path d={sectorPath(120, 120, 118, s.start, s.end)} fill={s.bg} stroke="#FFFFFF" strokeWidth="2" />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={s.fg}
                          fontSize="19"
                          fontWeight="700"
                          fontFamily="Outfit, sans-serif"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${s.mid}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {s.prize}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="120" cy="120" r="24" fill="#FFFFFF" stroke="#5B21B6" strokeWidth="4" />
                  <circle cx="120" cy="120" r="10" fill="#F59E0B" />
                </svg>
              </div>
            </div>
          </div>

          {result && (
            <div
              role="status"
              className="mt-5 w-full rounded-2xl bg-purple-50 dark:bg-purple-900/35 border border-purple-200 dark:border-purple-800 p-4 flex items-center justify-center gap-2.5 text-center"
            >
              <CoinIcon className="w-6 h-6" />
              <p className="text-sm font-bold text-purple-950 dark:text-white">
                {result.mode === 'free_spin'
                  ? `You won +${result.prize} coins!`
                  : `Preview landed on ${result.prize} coins (0 coins added — no free spin used)`}
              </p>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-4 text-xs font-medium text-red-600 dark:text-red-300 text-center">
              {error}
            </p>
          )}

          <div className="mt-6 w-full max-w-sm space-y-3">
            {canFreeSpin ? (
              <button
                onClick={() => triggerSpin('free_spin')}
                disabled={spinning}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <Award className="w-5 h-5" />
                {spinning ? 'Spinning...' : 'Use 1 Free Spin'}
              </button>
            ) : (
              <>
                <button
                  onClick={() => onNavigateTab('offers')}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Complete Survey to Earn Spin
                </button>
                <button
                  onClick={() => triggerSpin('preview')}
                  disabled={spinning}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-transparent hover:bg-purple-50 dark:hover:bg-purple-900/30 text-purple-800 dark:text-purple-200 text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  {spinning ? 'Spinning Preview...' : 'Preview Spin (0 Coins)'}
                </button>
              </>
            )}
          </div>

          <div className="mt-5 flex items-start gap-2 text-xs text-[#5C5374] dark:text-purple-200/75 max-w-sm">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-purple-600 dark:text-purple-400" />
            <span>
              You receive 1 free spin for each verified partner survey completed. Preview spins let you test the wheel without adding fake coins.
            </span>
          </div>
        </section>

        {/* Spin History Column */}
        <section className="lg:col-span-5 bg-white dark:bg-[#1A132C] rounded-3xl p-6 border border-purple-100 dark:border-purple-900/50">
          <h2 className="font-display text-lg font-bold text-[#1A142B] dark:text-white flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-purple-700 dark:text-purple-400" />
            Spin History
          </h2>

          {spinHistory.length === 0 ? (
            <p className="text-xs text-[#5C5374] dark:text-purple-200/75 py-8 text-center">
              No spins recorded yet. Try a preview spin or complete a verified survey to earn a real free spin.
            </p>
          ) : (
            <ul className="divide-y divide-purple-50 dark:divide-purple-900/40">
              {spinHistory.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CoinIcon className="w-6 h-6" />
                    <div>
                      <p className="text-sm font-semibold text-[#1A142B] dark:text-white">
                        {item.mode === 'free_spin' ? 'Free Spin Reward' : 'Preview Spin'}
                      </p>
                      <p className="text-xs text-[#6B6184] dark:text-purple-200/65">
                        {formatTimestamp(item.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      item.mode === 'free_spin'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-[#6B6184] dark:text-purple-300/70'
                    }`}
                  >
                    {item.mode === 'free_spin' ? `+${item.coinsWon} coins` : `${item.coinsWon} (0 added)`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
