'use client';

import { Flame, Gauge, ShieldCheck, Timer, Wrench, Zap } from 'lucide-react';
import { BUILD_PROFILES } from '@/lib/constants';
import { BuildProfileId } from '@/lib/types';

interface BuildProfileSelectorProps {
  selected: BuildProfileId;
  targetMix: number;
  onChange: (profileId: BuildProfileId) => void;
  onApplyRecommended: (mix: number) => void;
}

const profileIcons = {
  daily: ShieldCheck,
  street: Zap,
  track: Timer,
  drag: Flame,
};

export default function BuildProfileSelector({
  selected,
  targetMix,
  onChange,
  onApplyRecommended,
}: BuildProfileSelectorProps) {
  const selectedProfile =
    BUILD_PROFILES.find((profile) => profile.id === selected) ?? BUILD_PROFILES[0];
  const targetInRange =
    targetMix >= selectedProfile.minMix && targetMix <= selectedProfile.maxMix;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-orange-500" />
          Perfil do Projeto
        </label>
        <button
          type="button"
          onClick={() => onApplyRecommended(selectedProfile.recommendedMix)}
          className="inline-flex items-center gap-2 rounded-lg border border-orange-400/40 bg-orange-500/10 px-3 py-2 text-sm font-semibold text-orange-700 transition-colors hover:bg-orange-500/20 dark:text-orange-300"
        >
          <Gauge className="w-4 h-4" />
          Aplicar E{selectedProfile.recommendedMix}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {BUILD_PROFILES.map((profile) => {
          const Icon = profileIcons[profile.id];
          const isSelected = selected === profile.id;

          return (
            <button
              key={profile.id}
              type="button"
              onClick={() => onChange(profile.id)}
              className={`rounded-lg border p-4 text-left transition-all ${
                isSelected
                  ? 'border-orange-400 bg-orange-500/10 shadow-[0_0_0_1px_rgba(251,146,60,0.35)]'
                  : 'border-zinc-200 bg-white/70 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-zinc-900 p-2 text-orange-300 dark:bg-orange-500/10">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-zinc-950 dark:text-white">
                    {profile.name}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400">
                    E{profile.minMix}-E{profile.maxMix}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                {profile.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            {selectedProfile.intent}
          </span>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
              targetInRange
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300'
            }`}
          >
            {targetInRange ? 'Na faixa' : 'Fora da faixa'}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {selectedProfile.checks.map((check) => (
            <span
              key={check}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
            >
              {check}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}