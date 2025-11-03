'use client';

import { CalculationResult } from '@/lib/types';
import { formatCurrency, formatLiters } from '@/lib/fuelCalculations';
import { CheckCircle2, Droplets, DollarSign, Gauge } from 'lucide-react';

interface ResultDisplayProps {
  result: CalculationResult;
}

export default function ResultDisplay({ result }: ResultDisplayProps) {
  return (
    <div className="space-y-4 animate-slide-up">
      {/* Success Header */}
      <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
        <CheckCircle2 className="w-5 h-5" />
        <span className="font-semibold">Cálculo realizado com sucesso!</span>
      </div>

      {/* Mix Result */}
      <div className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl text-white">
        <div className="flex items-center gap-2 mb-2">
          <Gauge className="w-5 h-5" />
          <span className="text-sm opacity-90">Mistura Final</span>
        </div>
        <div className="text-4xl font-bold">{result.actualMix}</div>
        <div className="text-sm opacity-90 mt-1">
          {result.mixPercentage.toFixed(1)}% de etanol
        </div>
      </div>

      {/* Fuel Breakdown */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 mb-2">
            <Droplets className="w-4 h-4" />
            <span className="text-sm font-medium">Etanol</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatLiters(result.ethanolLiters)}
          </div>
          {result.ethanolCost > 0 && (
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {formatCurrency(result.ethanolCost)}
            </div>
          )}
        </div>

        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-2">
            <Droplets className="w-4 h-4" />
            <span className="text-sm font-medium">Gasolina</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatLiters(result.gasolineLiters)}
          </div>
          {result.gasolineCost > 0 && (
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {formatCurrency(result.gasolineCost)}
            </div>
          )}
        </div>
      </div>

      {/* Total */}
      {result.totalCost > 0 && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-300 dark:border-green-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <DollarSign className="w-5 h-5" />
              <span className="font-semibold">Valor Total</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(result.totalCost)}
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
          Como abastecer:
        </h4>
        <ol className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
          <li>
            1. Abasteça <strong>{formatLiters(result.ethanolLiters)}</strong> de
            etanol
          </li>
          <li>
            2. Complete com <strong>{formatLiters(result.gasolineLiters)}</strong> de
            gasolina {result.gasolineType === 'premium' ? 'premium' : 'comum'}
          </li>
          <li>3. Total: <strong>{formatLiters(result.totalLiters)}</strong></li>
        </ol>
      </div>

      {/* Warning */}
      <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
        <p className="text-xs text-yellow-800 dark:text-yellow-200">
          <strong>⚠️ Atenção:</strong> Certifique-se que seu veículo está
          preparado para a mistura calculada. Consulte um profissional antes de
          usar misturas acima de E50.
        </p>
      </div>
    </div>
  );
}
