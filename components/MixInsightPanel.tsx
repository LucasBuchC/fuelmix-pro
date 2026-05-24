'use client';

import { Activity, AlertTriangle, Gauge, Thermometer, Wrench } from 'lucide-react';
import { BUILD_PROFILES, GASOLINE_TYPES } from '@/lib/constants';
import { estimateFuelDemandDelta, estimateStoichAfr } from '@/lib/fuelCalculations';
import { BuildProfileId, GasolineType, Vehicle } from '@/lib/types';

interface MixInsightPanelProps {
  selectedVehicle: Vehicle | null;
  profileId: BuildProfileId;
  gasolineType: GasolineType;
  targetMix: number;
}

export default function MixInsightPanel({
  selectedVehicle,
  profileId,
  gasolineType,
  targetMix,
}: MixInsightPanelProps) {
  const profile =
    BUILD_PROFILES.find((buildProfile) => buildProfile.id === profileId) ??
    BUILD_PROFILES[0];
  const gasoline = GASOLINE_TYPES[gasolineType];
  const demandDelta = estimateFuelDemandDelta(targetMix);
  const stoichAfr = estimateStoichAfr(targetMix);
  const profileFit =
    targetMix < profile.minMix
      ? 'abaixo'
      : targetMix > profile.maxMix
        ? 'acima'
        : 'ideal';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-500" />
          Leitura do Setup
        </h3>
        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-700 dark:text-cyan-300">
          {profile.name}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
            <Gauge className="w-4 h-4 text-orange-500" />
            Mistura
          </div>
          <div className="mt-2 text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
            E{targetMix}
          </div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Base {gasoline.description}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
            <Thermometer className="w-4 h-4 text-red-500" />
            Demanda
          </div>
          <div className="mt-2 text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
            +{demandDelta}%
          </div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Referencia vs E30
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-zinc-900 p-2 text-cyan-300 dark:bg-cyan-500/10">
            {profileFit === 'ideal' ? (
              <Wrench className="w-4 h-4" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-yellow-300" />
            )}
          </div>
          <div>
            <div className="font-bold text-zinc-900 dark:text-white">
              AFR estequiometrica estimada: {stoichAfr.toFixed(2)}:1
            </div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {profileFit === 'ideal'
                ? 'A mistura esta alinhada ao perfil escolhido.'
                : profileFit === 'abaixo'
                  ? `Para ${profile.name}, considere subir para E${profile.minMix} ou mais.`
                  : `Para ${profile.name}, confira se bomba, bicos e partida suportam E${targetMix}.`}
            </p>
            {selectedVehicle && (
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
                {selectedVehicle.brand} {selectedVehicle.name} / tanque {selectedVehicle.tankCapacity}L
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}