'use client';

import { DollarSign, Fuel, Gauge } from 'lucide-react';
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
  currentFuelEnabled: boolean;
  onCurrentFuelEnabledChange: (value: boolean) => void;
  currentFuelLiters: string;
  onCurrentFuelLitersChange: (value: string) => void;
  currentFuelMix: string;
  onCurrentFuelMixChange: (value: string) => void;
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
  currentFuelEnabled,
  onCurrentFuelEnabledChange,
  currentFuelLiters,
  onCurrentFuelLitersChange,
  currentFuelMix,
  onCurrentFuelMixChange,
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

      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white/70 dark:bg-gray-800/70 p-4">
        <label className="flex items-center gap-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
          <input
            type="checkbox"
            checked={currentFuelEnabled}
            onChange={(e) => onCurrentFuelEnabledChange(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="flex items-center gap-2">
            <Gauge className="w-4 h-4" />
            Combustível atual no tanque
          </span>
        </label>

        {currentFuelEnabled && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-slide-up">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Litros atuais
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={currentFuelLiters}
                onChange={(e) => onCurrentFuelLitersChange(e.target.value)}
                placeholder="Ex: 12"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mistura atual (E%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={currentFuelMix}
                onChange={(e) => onCurrentFuelMixChange(e.target.value)}
                placeholder="Ex: 30"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
