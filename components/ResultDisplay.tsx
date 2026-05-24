'use client';

import { useState } from 'react';

import { CalculationResult } from '@/lib/types';
import {
  estimateFuelDemandDelta,
  estimateStoichAfr,
  formatCurrency,
  formatLiters,
} from '@/lib/fuelCalculations';
import { CheckCircle2, Copy, Droplets, DollarSign, Fuel, Gauge, Thermometer } from 'lucide-react';

interface ResultDisplayProps {
  result: CalculationResult;
}

export default function ResultDisplay({ result }: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);
  const hasCurrentFuel = result.currentFuelLiters > 0;
  const demandDelta = estimateFuelDemandDelta(result.mixPercentage);
  const stoichAfr = estimateStoichAfr(result.mixPercentage);

  const handleCopy = async () => {
    const summary = [
      `FuelMix Pro - ${result.actualMix}`,
      `Etanol: ${formatLiters(result.ethanolLiters)}`,
      `Gasolina: ${formatLiters(result.gasolineLiters)} (${result.gasolineType === 'premium' ? 'premium' : 'comum'})`,
      `Total abastecido: ${formatLiters(result.totalLiters)}`,
      `Tanque final: ${formatLiters(result.finalTankLiters)}`,
      `AFR ref.: ${stoichAfr.toFixed(2)}:1`,
      `Demanda vs E30: +${demandDelta}%`,
      result.totalCost > 0 ? `Custo: ${formatCurrency(result.totalCost)}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    await navigator.clipboard.writeText(summary);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Success Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold">Cálculo realizado com sucesso!</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Copy className="w-4 h-4" />
          {copied ? 'Copiado' : 'Copiar'}
        </button>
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

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-lg border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 mb-2">
            <Thermometer className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium">Demanda vs E30</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            +{demandDelta}%
          </div>
        </div>
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-lg border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 mb-2">
            <Gauge className="w-4 h-4 text-cyan-500" />
            <span className="text-sm font-medium">AFR ref.</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {stoichAfr.toFixed(2)}:1
          </div>
        </div>
      </div>

      {hasCurrentFuel && (
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-sky-50 dark:bg-sky-900/20 rounded-lg border border-sky-200 dark:border-sky-800">
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 mb-2">
              <Fuel className="w-4 h-4" />
              <span className="text-sm font-medium">No tanque</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatLiters(result.currentFuelLiters)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              E{result.currentMixPercentage.toFixed(0)} estimado
            </div>
          </div>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 mb-2">
              <Gauge className="w-4 h-4" />
              <span className="text-sm font-medium">Tanque final</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatLiters(result.finalTankLiters)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Após abastecer
            </div>
          </div>
        </div>
      )}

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
          {hasCurrentFuel && (
            <li>
              1. Tanque atual:{' '}
              <strong>{formatLiters(result.currentFuelLiters)}</strong> em E
              {result.currentMixPercentage.toFixed(0)}
            </li>
          )}
          <li>
            {hasCurrentFuel ? '2.' : '1.'} Abasteça{' '}
            <strong>{formatLiters(result.ethanolLiters)}</strong> de etanol
          </li>
          <li>
            {hasCurrentFuel ? '3.' : '2.'} Complete com{' '}
            <strong>{formatLiters(result.gasolineLiters)}</strong> de gasolina{' '}
            {result.gasolineType === 'premium' ? 'premium' : 'comum'}
          </li>
          <li>
            {hasCurrentFuel ? '4.' : '3.'} Total abastecido:{' '}
            <strong>{formatLiters(result.totalLiters)}</strong>
          </li>
          {hasCurrentFuel && (
            <li>
              5. Tanque final:{' '}
              <strong>{formatLiters(result.finalTankLiters)}</strong>
            </li>
          )}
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
