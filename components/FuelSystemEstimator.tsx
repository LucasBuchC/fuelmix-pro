'use client';

import { useMemo, useState } from 'react';
import { Cpu, Droplets, Fuel, ShieldAlert } from 'lucide-react';
import { estimateFuelDemandDelta } from '@/lib/fuelCalculations';

interface FuelSystemEstimatorProps {
  targetMix: number;
}

type EngineSetup = 'aspirated' | 'turbo' | 'race';

const setupOptions: Record<EngineSetup, { label: string; bsfc: number; note: string }> = {
  aspirated: {
    label: 'Aspirado forte',
    bsfc: 0.52,
    note: 'Comando, taxa ou preparacao leve/moderada',
  },
  turbo: {
    label: 'Turbo rua',
    bsfc: 0.65,
    note: 'Pressao moderada com margem para enriquecimento',
  },
  race: {
    label: 'Competicao',
    bsfc: 0.78,
    note: 'Acerto conservador para alta carga',
  },
};

function parsePositiveNumber(value: string): number | null {
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function fuelDensityKgPerLiter(ethanolPercentage: number): number {
  const ethanolRatio = ethanolPercentage / 100;
  return 0.745 * (1 - ethanolRatio) + 0.789 * ethanolRatio;
}

export default function FuelSystemEstimator({ targetMix }: FuelSystemEstimatorProps) {
  const [power, setPower] = useState('350');
  const [injectors, setInjectors] = useState('4');
  const [maxDuty, setMaxDuty] = useState('85');
  const [setup, setSetup] = useState<EngineSetup>('turbo');

  const estimate = useMemo(() => {
    const parsedPower = parsePositiveNumber(power);
    const parsedInjectors = parsePositiveNumber(injectors);
    const parsedDuty = parsePositiveNumber(maxDuty);

    if (!parsedPower || !parsedInjectors || !parsedDuty || parsedDuty > 100) {
      return null;
    }

    const density = fuelDensityKgPerLiter(targetMix);
    const demandMultiplier = 1 + estimateFuelDemandDelta(targetMix) / 100;
    const totalLbPerHour = parsedPower * setupOptions[setup].bsfc * demandMultiplier;
    const injectorLbPerHour = totalLbPerHour / parsedInjectors / (parsedDuty / 100);
    const injectorCcPerMinute = (injectorLbPerHour * 453.592) / (density * 1000) / 60 * 1000;
    const pumpLitersPerHour = (totalLbPerHour * 0.453592) / density;
    const pumpWithReserve = pumpLitersPerHour * 1.15;

    return {
      injectorCcPerMinute: Math.ceil(injectorCcPerMinute / 10) * 10,
      pumpLitersPerHour: Math.ceil(pumpWithReserve / 5) * 5,
      totalLbPerHour: Math.round(totalLbPerHour),
      demandMultiplier,
    };
  }, [injectors, maxDuty, power, setup, targetMix]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-orange-500" />
          Fuel System
        </h3>
        <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-700 dark:text-orange-300">
          Planejamento E{targetMix}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
        {(Object.keys(setupOptions) as EngineSetup[]).map((setupId) => (
          <button
            key={setupId}
            type="button"
            onClick={() => setSetup(setupId)}
            className={`rounded-md px-3 py-2 text-xs font-bold transition-colors ${
              setup === setupId
                ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            {setupOptions[setupId].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Potencia alvo
          </span>
          <input
            type="number"
            min="1"
            value={power}
            onChange={(event) => setPower(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Bicos
          </span>
          <input
            type="number"
            min="1"
            value={injectors}
            onChange={(event) => setInjectors(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </label>
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Duty max.
          </span>
          <input
            type="number"
            min="1"
            max="100"
            value={maxDuty}
            onChange={(event) => setMaxDuty(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </label>
      </div>

      {estimate ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-orange-300/60 bg-orange-500/10 p-4 dark:border-orange-500/30">
            <div className="flex items-center gap-2 text-sm font-semibold text-orange-700 dark:text-orange-300">
              <Droplets className="w-4 h-4" />
              Bico sugerido
            </div>
            <div className="mt-2 text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
              {estimate.injectorCcPerMinute}
            </div>
            <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              cc/min por bico
            </div>
          </div>

          <div className="rounded-lg border border-cyan-300/60 bg-cyan-500/10 p-4 dark:border-cyan-500/30">
            <div className="flex items-center gap-2 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
              <Fuel className="w-4 h-4" />
              Bomba minima
            </div>
            <div className="mt-2 text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
              {estimate.pumpLitersPerHour}
            </div>
            <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              L/h com 15% reserva
            </div>
          </div>

          <div className="col-span-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-zinc-900 p-2 text-yellow-300 dark:bg-yellow-500/10">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-zinc-900 dark:text-white">
                  {setupOptions[setup].note}
                </div>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Estimativa baseada em BSFC {setupOptions[setup].bsfc.toFixed(2)}, demanda {estimate.demandMultiplier.toFixed(2)}x e {estimate.totalLbPerHour} lb/h total. Confirme com log de wideband, pressao de linha e duty real.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-yellow-300/60 bg-yellow-500/10 p-4 text-sm text-yellow-800 dark:text-yellow-200">
          Informe potencia, quantidade de bicos e duty entre 1% e 100%.
        </div>
      )}
    </div>
  );
}