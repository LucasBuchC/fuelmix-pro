'use client';

import { DollarSign, Fuel } from 'lucide-react';
import { InputMode } from '@/lib/types';

interface InputSectionProps {
  mode: InputMode;
  onModeChange: (mode: InputMode) => void;
  litersValue: string;
  onLitersChange: (value: string) => void;
  moneyValue: string;
  onMoneyChange: (value: string) => void;
  ethanolPrice: string;
  onEthanolPriceChange: (value: string) => void;
  gasolinePrice: string;
  onGasolinePriceChange: (value: string) => void;
}

export default function InputSection({
  mode,
  onModeChange,
  litersValue,
  onLitersChange,
  moneyValue,
  onMoneyChange,
  ethanolPrice,
  onEthanolPriceChange,
  gasolinePrice,
  onGasolinePriceChange,
}: InputSectionProps) {
  return (
    <div className="space-y-4">
      {/* Mode Selector */}
      <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <button
          onClick={() => onModeChange('liters')}
          className={`
            flex-1 px-4 py-2 rounded-md transition-all flex items-center justify-center gap-2
            ${
              mode === 'liters'
                ? 'bg-white dark:bg-gray-700 shadow-sm'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }
          `}
        >
          <Fuel className="w-4 h-4" />
          <span className="font-medium">Por Litros</span>
        </button>
        <button
          onClick={() => onModeChange('money')}
          className={`
            flex-1 px-4 py-2 rounded-md transition-all flex items-center justify-center gap-2
            ${
              mode === 'money'
                ? 'bg-white dark:bg-gray-700 shadow-sm'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }
          `}
        >
          <DollarSign className="w-4 h-4" />
          <span className="font-medium">Por Valor</span>
        </button>
      </div>

      {/* Input Fields */}
      {mode === 'liters' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Quantos litros deseja abastecer?
          </label>
          <input
            type="number"
            step="0.1"
            value={litersValue}
            onChange={(e) => onLitersChange(e.target.value)}
            placeholder="Ex: 40"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Quanto deseja gastar? (R$)
            </label>
            <input
              type="number"
              step="0.01"
              value={moneyValue}
              onChange={(e) => onMoneyChange(e.target.value)}
              placeholder="Ex: 100.00"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Preço Etanol (R$/L)
              </label>
              <input
                type="number"
                step="0.01"
                value={ethanolPrice}
                onChange={(e) => onEthanolPriceChange(e.target.value)}
                placeholder="Ex: 3.49"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Preço Gasolina (R$/L)
              </label>
              <input
                type="number"
                step="0.01"
                value={gasolinePrice}
                onChange={(e) => onGasolinePriceChange(e.target.value)}
                placeholder="Ex: 5.89"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
