import React from 'react';

interface CoinIconProps {
  className?: string;
}

export const CoinIcon: React.FC<CoinIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10.5" fill="url(#pm-coin-rim)" stroke="#B45309" strokeWidth="1" />
    <circle cx="12" cy="12" r="7.8" fill="url(#pm-coin-face)" />
    <rect x="8.2" y="12.6" width="1.9" height="3.2" rx="0.6" fill="#92400E" />
    <rect x="11.05" y="10.4" width="1.9" height="5.4" rx="0.6" fill="#92400E" />
    <rect x="13.9" y="8" width="1.9" height="7.8" rx="0.6" fill="#92400E" />
    <defs>
      <linearGradient id="pm-coin-rim" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE68A" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
      <linearGradient id="pm-coin-face" x1="6" y1="6" x2="19" y2="19" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.55" stopColor="#FBBF24" />
        <stop offset="1" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
  </svg>
);
