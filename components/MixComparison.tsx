'use client';

import { BarChart3, ChevronRight } from 'lucide-react';
import { COMMON_MIXES } from '@/lib/constants';
import {
  addCostsToResult,
  calculateFuelMix,
  estimateFuelDemandDelta,
  formatCurrency,
  formatLiters,
  isValidMix,
} from '@/lib/fuelCalculations';
import { CurrentFuelState, GasolineType, Vehicle } from '@/lib/types';

interface MixComparisonProps {
  selectedVehicle: Vehicle | null;
  gasolineType: GasolineType;
  selectedMix: number;
  referenceLiters: number | null;
  currentFuel?: CurrentFuelState;
  ethanolPrice: number | null;
  gasolinePrice: number | null;
  onSelectMix: (mix: number) => void;
}

export default function MixComparison({
  selectedVehicle,
  gasolineType,
  selectedMix,
  referenceLiters,
  currentFuel,
  ethanolPrice,
  gasolinePrice,
  onSelectMix,
}: MixComparisonProps) {
  if (!selectedVehicle) return null;

  const availableCapacity = selectedVehicle.tankCapacity - (currentFuel?.liters ?? 0);
  const comparisonLiters = Math.min(
    Math.max(referenceLiters ?? Math.min(40, availableCapacity), 0),
    availableCapacity
  );
  const hasPrices = ethanolPrice !== null && gasolinePrice !== null;

  const rows = COMMON_MIXES.filter((mix) =>
    isValidMix(mix.ethanolPercentage, gasolineType)
  )
    .map((mix) => {
      const result = calculateFuelMix(
        mix.ethanolPercentage,
        comparisonLiters,
        selectedVehicle.tankCapacity,
        gasolineType,
        currentFuel
      );

      if (!result) return null;

      const resultWithCost = hasPrices
        ? addCostsToResult(result, {
            ethanolPrice,
            gasolinePrice,
            gasolineType,
          })
        : result;

      return {
        mix,
        result: resultWithCost,
        demandDelta: estimateFuelDemandDelta(mix.ethanolPercentage),
      };
    })
    .filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-orange-500" />
          Comparador de Misturas
        </h3>
        <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          {formatLiters(comparisonLiters)}
        </span>
      </div>

      {comparisonLiters <= 0 ? (
        <div className="rounded-lg border border-yellow-300/60 bg-yellow-500/10 p-4 text-sm text-yellow-800 dark:text-yellow-200">
          Nao ha capacidade livre para comparar abastecimentos.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
          {rows.map((row) => {
            if (!row) return null;
            const isSelected = selectedMix === row.mix.ethanolPercentage;

            return (
              <button
                key={row.mix.name}
                type="button"
                onClick={() => onSelectMix(row.mix.ethanolPercentage)}
                className={`grid w-full grid-cols-[70px_1fr_auto] items-center gap-3 border-b border-zinc-200 px-4 py-3 text-left last:border-b-0 transition-colors dark:border-zinc-800 ${
                  isSelected
                    ? 'bg-orange-500/12 dark:bg-orange-500/15'
                    : 'bg-white/70 hover:bg-zinc-50 dark:bg-zinc-950/35 dark:hover:bg-zinc-900/70'
                }`}
              >
                <div>
                  <div className="text-lg font-black text-zinc-950 dark:text-white">
                    {row.mix.name}
                  </div>
                  <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    +{row.demandDelta}%
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    {formatLiters(row.result.ethanolLiters)} etanol /{' '}
                    {formatLiters(row.result.gasolineLiters)} gasolina
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {row.mix.description}
                    {hasPrices && ` / ${formatCurrency(row.result.totalCost)}`}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-400" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}