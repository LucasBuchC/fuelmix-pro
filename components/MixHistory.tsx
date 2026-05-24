'use client';

import { History, Trash2 } from 'lucide-react';
import { formatCurrency, formatLiters } from '@/lib/fuelCalculations';
import { MixHistoryEntry } from '@/lib/types';

interface MixHistoryProps {
  entries: MixHistoryEntry[];
  onClear: () => void;
}

function formatHistoryDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function MixHistory({ entries, onClear }: MixHistoryProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-500" />
          Log da Garagem
        </h3>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-300"
            aria-label="Limpar historico"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 p-4 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          Os calculos feitos aparecem aqui para voce comparar setups depois.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-black text-zinc-950 dark:text-white">
                    {entry.actualMix} / {entry.vehicleName}
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    {entry.buildProfileName} - {formatHistoryDate(entry.createdAt)}
                  </div>
                </div>
                <div className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-700 dark:text-orange-300">
                  E{entry.targetMix}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <span>{formatLiters(entry.ethanolLiters)} etanol</span>
                <span>{formatLiters(entry.gasolineLiters)} gasolina</span>
                <span>{formatLiters(entry.finalTankLiters)} tanque</span>
              </div>
              {entry.totalCost > 0 && (
                <div className="mt-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(entry.totalCost)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}