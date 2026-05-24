'use client';

import { COMMON_MIXES } from '@/lib/constants';
import { Gauge } from 'lucide-react';

interface FuelMixSelectorProps {
  selected: number;
  onChange: (percentage: number) => void;
}

export default function FuelMixSelector({
  selected,
  onChange,
}: FuelMixSelectorProps) {
  const categoryColors = {
    daily: 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700',
    sport: 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700',
    racing: 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700',
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
        <Gauge className="w-4 h-4" />
        Mistura Desejada
      </label>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {COMMON_MIXES.map((mix) => {
          const isSelected = selected === mix.ethanolPercentage;

          return (
            <button
              key={mix.name}
              onClick={() => onChange(mix.ethanolPercentage)}
              className={`
                p-3 rounded-lg border-2 transition-all
                ${categoryColors[mix.category]}
                ${
                  isSelected
                    ? 'ring-2 ring-blue-500 scale-105'
                    : 'hover:scale-[1.02]'
                }
              `}
            >
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                {mix.name}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {mix.description}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-700 dark:text-gray-300">
          Ou custom:
        </span>
        <input
          type="number"
          min="25"
          max="100"
          value={selected}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-sm text-gray-600 dark:text-gray-400">%</span>
      </div>
    </div>
  );
}
