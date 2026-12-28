import React from 'react';
import { CoinIcon } from './CoinIcon';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = 'Loading POLL MONEY...' }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F5FA] dark:bg-[#0F0B1A] px-6">
    <div className="relative flex items-center justify-center mb-5">
      <div className="w-16 h-16 rounded-full border-4 border-purple-200 dark:border-purple-900 border-t-purple-700 dark:border-t-purple-400 animate-spin" />
      <div className="absolute">
        <CoinIcon className="w-9 h-9" />
      </div>
    </div>
    <p className="font-display text-lg font-bold tracking-tight text-purple-900 dark:text-white">
      POLL MONEY
    </p>
    <p className="text-sm text-[#5C5374] dark:text-purple-200/75 mt-1">{message}</p>
  </div>
);
