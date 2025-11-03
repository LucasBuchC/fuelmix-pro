'use client';

import { GasolineType } from '@/lib/types';
import { GASOLINE_TYPES } from '@/lib/constants';
import { Droplets } from 'lucide-react';

interface GasolineTypeSelectorProps {
  selected: GasolineType;
  onChange: (type: GasolineType) => void;
}

export default function GasolineTypeSelector({
  selected,
  onChange,
}: GasolineTypeSelectorProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
        <Droplets className="w-4 h-4" />
        Tipo de Gasolina
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(Object.keys(GASOLINE_TYPES) as GasolineType[]).map((type) => {
          const gasInfo = GASOLINE_TYPES[type];
          const isSelected = selected === type;

          return (
            <button
              key={type}
              type="button"
              onClick={() => onChange(type)}
              className={`
                p-4 rounded-lg border-2 transition-all text-left
                ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                }
              `}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{gasInfo.icon}</span>
                <div className="font-bold text-gray-900 dark:text-white">
                  {gasInfo.name}
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {gasInfo.description}
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
        <p className="text-sm text-yellow-800 dark:text-yellow-200">
          <strong>💡 Dica:</strong> Premium (25%) permite misturas E25-E100.
          Comum (30%) permite E30-E100.
        </p>
      </div>
    </div>
  );
}
