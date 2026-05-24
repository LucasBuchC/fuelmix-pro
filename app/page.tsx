'use client';

import { useMemo, useState, useEffect } from 'react';
import { Calculator, Fuel, Gauge, Sparkles, Wrench } from 'lucide-react';
import Header from '@/components/Header';
import VehicleSelector from '@/components/VehicleSelector';
import GasolineTypeSelector from '@/components/GasolineTypeSelector';
import FuelMixSelector from '@/components/FuelMixSelector';
import InputSection from '@/components/InputSection';
import ResultDisplay from '@/components/ResultDisplay';
import BuildProfileSelector from '@/components/BuildProfileSelector';
import MixInsightPanel from '@/components/MixInsightPanel';
import MixComparison from '@/components/MixComparison';
import FuelSystemEstimator from '@/components/FuelSystemEstimator';
import MixHistory from '@/components/MixHistory';
import ProjectGarage from '@/components/ProjectGarage';
import {
  Vehicle,
  GasolineType,
  InputMode,
  CalculationResult,
  CurrentFuelState,
  BuildProfileId,
  MixHistoryEntry,
} from '@/lib/types';
import { BUILD_PROFILES, GASOLINE_TYPES } from '@/lib/constants';
import {
  calculateFuelMix,
  calculateFromMoney,
  addCostsToResult,
  isValidMix,
} from '@/lib/fuelCalculations';
import {
  loadVehicles,
  loadLastVehicle,
  saveLastVehicle,
  loadLastBuildProfile,
  saveLastBuildProfile,
  loadLastGasolineType,
  saveLastGasolineType,
  loadFuelPrices,
  saveFuelPrices,
  loadMixHistory,
  saveMixHistoryEntry,
  clearMixHistory,
} from '@/lib/vehicleStorage';

function parseFuelNumber(value: string): number {
  return Number(value.replace(',', '.'));
}

function isGasolineType(value: string | null): value is GasolineType {
  return value === 'common' || value === 'premium';
}

function isBuildProfileId(value: string | null): value is BuildProfileId {
  return BUILD_PROFILES.some((profile) => profile.id === value);
}

export default function Home() {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedBuildProfile, setSelectedBuildProfile] =
    useState<BuildProfileId>('street');
  const [gasolineType, setGasolineType] = useState<GasolineType>('common');
  const [targetMix, setTargetMix] = useState(63);
  const [inputMode, setInputMode] = useState<InputMode>('liters');
  const [litersInput, setLitersInput] = useState('');
  const [moneyInput, setMoneyInput] = useState('');
  const [ethanolPrice, setEthanolPrice] = useState('');
  const [gasolinePrice, setGasolinePrice] = useState('');
  const [currentFuelEnabled, setCurrentFuelEnabled] = useState(false);
  const [currentFuelLiters, setCurrentFuelLiters] = useState('');
  const [currentFuelMix, setCurrentFuelMix] = useState('30');
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [mixHistory, setMixHistory] = useState<MixHistoryEntry[]>([]);

  // Load saved data on mount
  useEffect(() => {
    const vehicles = loadVehicles();
    const lastVehicleId = loadLastVehicle();
    const lastBuildProfile = loadLastBuildProfile();
    const lastGasType = loadLastGasolineType();
    const savedPrices = loadFuelPrices();
    setMixHistory(loadMixHistory());

    if (lastVehicleId) {
      const vehicle = vehicles.find((v) => v.id === lastVehicleId);
      setSelectedVehicle(vehicle ?? vehicles[0] ?? null);
    } else if (vehicles.length > 0) {
      setSelectedVehicle(vehicles[0]);
    }

    if (isGasolineType(lastGasType)) {
      setGasolineType(lastGasType);
    }

    if (isBuildProfileId(lastBuildProfile)) {
      setSelectedBuildProfile(lastBuildProfile);
    }

    if (savedPrices) {
      setEthanolPrice(savedPrices.ethanolPrice.toString());
      setGasolinePrice(savedPrices.gasolinePrice.toString());
    }
  }, []);

  const handleVehicleChange = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    saveLastVehicle(vehicle.id);
    setResult(null);
  };

  const handleGasolineTypeChange = (type: GasolineType) => {
    setGasolineType(type);
    setTargetMix((currentTarget) =>
      Math.max(currentTarget, GASOLINE_TYPES[type].ethanolContent)
    );
    saveLastGasolineType(type);
    setResult(null);
  };

  const handleBuildProfileChange = (profileId: BuildProfileId) => {
    setSelectedBuildProfile(profileId);
    saveLastBuildProfile(profileId);
  };

  const handleRecommendedMix = (mix: number) => {
    setTargetMix(Math.max(mix, GASOLINE_TYPES[gasolineType].ethanolContent));
    setResult(null);
  };

  const handleClearHistory = () => {
    clearMixHistory();
    setMixHistory([]);
  };

  const parseCurrentFuel = (): CurrentFuelState | undefined | null => {
    if (!currentFuelEnabled) return undefined;

    const liters = parseFuelNumber(currentFuelLiters);
    const ethanolPercentage = parseFuelNumber(currentFuelMix);

    if (!Number.isFinite(liters) || liters < 0) {
      alert('Insira uma quantidade válida para o combustível atual!');
      return null;
    }

    if (
      !Number.isFinite(ethanolPercentage) ||
      ethanolPercentage < 0 ||
      ethanolPercentage > 100
    ) {
      alert('Insira uma mistura atual entre E0 e E100!');
      return null;
    }

    if (selectedVehicle && liters >= selectedVehicle.tankCapacity) {
      alert('O combustível atual deve ser menor que a capacidade do tanque!');
      return null;
    }

    return { liters, ethanolPercentage };
  };

  const currentFuelPreview = useMemo<CurrentFuelState | undefined>(() => {
    if (!currentFuelEnabled) return undefined;

    const liters = parseFuelNumber(currentFuelLiters);
    const ethanolPercentage = parseFuelNumber(currentFuelMix);

    if (
      !Number.isFinite(liters) ||
      !Number.isFinite(ethanolPercentage) ||
      liters < 0 ||
      ethanolPercentage < 0 ||
      ethanolPercentage > 100 ||
      (selectedVehicle && liters >= selectedVehicle.tankCapacity)
    ) {
      return undefined;
    }

    return { liters, ethanolPercentage };
  }, [currentFuelEnabled, currentFuelLiters, currentFuelMix, selectedVehicle]);

  const comparisonLiters = useMemo(() => {
    const parsedLiters = parseFuelNumber(litersInput);
    if (inputMode === 'liters' && Number.isFinite(parsedLiters) && parsedLiters > 0) {
      return parsedLiters;
    }

    if (!selectedVehicle) return null;
    const availableCapacity = selectedVehicle.tankCapacity - (currentFuelPreview?.liters ?? 0);
    return Math.min(40, Math.max(availableCapacity, 0));
  }, [currentFuelPreview, inputMode, litersInput, selectedVehicle]);

  const parsedEthanolPrice = useMemo(() => {
    const price = parseFuelNumber(ethanolPrice);
    return Number.isFinite(price) && price > 0 ? price : null;
  }, [ethanolPrice]);

  const parsedGasolinePrice = useMemo(() => {
    const price = parseFuelNumber(gasolinePrice);
    return Number.isFinite(price) && price > 0 ? price : null;
  }, [gasolinePrice]);

  const selectedBuildProfileName =
    BUILD_PROFILES.find((profile) => profile.id === selectedBuildProfile)?.name ??
    'Projeto';

  const handleCalculate = () => {
    if (!selectedVehicle) {
      alert('Selecione um veículo!');
      return;
    }

    if (!isValidMix(targetMix, gasolineType)) {
      alert(
        `Mistura E${targetMix} não é possível com gasolina ${
          gasolineType === 'common' ? 'comum (30%)' : 'premium (25%)'
        }!`
      );
      return;
    }

    const currentFuel = parseCurrentFuel();
    if (currentFuel === null) return;

    let calculatedResult: CalculationResult | null = null;

    if (inputMode === 'liters') {
      const liters = parseFuelNumber(litersInput);
      if (!Number.isFinite(liters) || liters <= 0) {
        alert('Insira uma quantidade válida de litros!');
        return;
      }

      if ((currentFuel?.liters ?? 0) + liters > selectedVehicle.tankCapacity) {
        alert('A soma do tanque atual com o abastecimento ultrapassa a capacidade do veículo!');
        return;
      }

      calculatedResult = calculateFuelMix(
        targetMix,
        liters,
        selectedVehicle.tankCapacity,
        gasolineType,
        currentFuel
      );

      // Add costs if prices are provided
      if (
        calculatedResult &&
        ethanolPrice &&
        gasolinePrice
      ) {
        const ethPrice = parseFuelNumber(ethanolPrice);
        const gasPrice = parseFuelNumber(gasolinePrice);
        if (Number.isFinite(ethPrice) && Number.isFinite(gasPrice) && ethPrice > 0 && gasPrice > 0) {
          calculatedResult = addCostsToResult(calculatedResult, {
            ethanolPrice: ethPrice,
            gasolinePrice: gasPrice,
            gasolineType,
          });
          saveFuelPrices(ethPrice, gasPrice);
        } else {
          alert('Insira preços válidos ou deixe os dois campos de preço vazios!');
          return;
        }
      }
    } else {
      const money = parseFuelNumber(moneyInput);
      const ethPrice = parseFuelNumber(ethanolPrice);
      const gasPrice = parseFuelNumber(gasolinePrice);

      if (!Number.isFinite(money) || money <= 0) {
        alert('Insira um valor válido!');
        return;
      }

      if (!Number.isFinite(ethPrice) || !Number.isFinite(gasPrice) || ethPrice <= 0 || gasPrice <= 0) {
        alert('Insira preços válidos dos combustíveis!');
        return;
      }

      calculatedResult = calculateFromMoney(
        targetMix,
        money,
        { ethanolPrice: ethPrice, gasolinePrice: gasPrice, gasolineType },
        selectedVehicle.tankCapacity,
        currentFuel
      );

      // Save prices
      saveFuelPrices(ethPrice, gasPrice);
    }

    if (calculatedResult) {
      setResult(calculatedResult);
      const profileName =
        BUILD_PROFILES.find((profile) => profile.id === selectedBuildProfile)?.name ??
        'Projeto';
      setMixHistory(
        saveMixHistoryEntry({
          id: `${Date.now()}`,
          createdAt: new Date().toISOString(),
          vehicleName: `${selectedVehicle.brand} ${selectedVehicle.name}`,
          buildProfileName: profileName,
          targetMix,
          actualMix: calculatedResult.actualMix,
          totalLiters: calculatedResult.totalLiters,
          finalTankLiters: calculatedResult.finalTankLiters,
          ethanolLiters: calculatedResult.ethanolLiters,
          gasolineLiters: calculatedResult.gasolineLiters,
          totalCost: calculatedResult.totalCost,
          gasolineType,
        })
      );
    } else {
      alert('Não foi possível atingir essa mistura com os valores informados.');
    }
  };

  return (
    <>
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8 grid gap-4 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-700 dark:text-orange-300">
              <Sparkles className="w-3.5 h-3.5" />
              Cockpit de mistura para projetos preparados
            </div>
            <h2 className="mt-4 text-4xl md:text-6xl font-black tracking-tight text-zinc-950 dark:text-white">
              FuelMix <span className="text-orange-500">Pro</span>
            </h2>
            <p className="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
              Planeje E blends, tanque real, custo, demanda de combustível e dimensionamento de bicos/bomba para carro de rua forte, turbo, track day ou arrancada.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
              <Gauge className="w-4 h-4 text-orange-500" />
              <div className="mt-2 text-2xl font-black text-zinc-950 dark:text-white">
                E{targetMix}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">alvo</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
              <Wrench className="w-4 h-4 text-cyan-500" />
              <div className="mt-2 truncate text-lg font-black text-zinc-950 dark:text-white">
                {selectedBuildProfileName}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">perfil</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
              <Fuel className="w-4 h-4 text-emerald-500" />
              <div className="mt-2 truncate text-lg font-black text-zinc-950 dark:text-white">
                {selectedVehicle?.tankCapacity ?? '--'}L
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">tanque</div>
            </div>
          </div>
        </div>

        <section className="tuner-panel mb-6">
          <ProjectGarage
            selectedVehicle={selectedVehicle}
            buildProfileName={selectedBuildProfileName}
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_1fr_420px]">
          <div className="space-y-6">
            <div className="tuner-panel">
              <VehicleSelector
                selected={selectedVehicle}
                onChange={handleVehicleChange}
              />
            </div>

            <div className="tuner-panel">
              <BuildProfileSelector
                selected={selectedBuildProfile}
                targetMix={targetMix}
                onChange={handleBuildProfileChange}
                onApplyRecommended={handleRecommendedMix}
              />
            </div>

            <div className="tuner-panel">
              <GasolineTypeSelector
                selected={gasolineType}
                onChange={handleGasolineTypeChange}
              />
            </div>

            <div className="tuner-panel">
              <FuelMixSelector
                selected={targetMix}
                onChange={setTargetMix}
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="tuner-panel">
              <InputSection
                mode={inputMode}
                onModeChange={setInputMode}
                litersValue={litersInput}
                onLitersChange={setLitersInput}
                moneyValue={moneyInput}
                onMoneyChange={setMoneyInput}
                ethanolPrice={ethanolPrice}
                onEthanolPriceChange={setEthanolPrice}
                gasolinePrice={gasolinePrice}
                onGasolinePriceChange={setGasolinePrice}
                currentFuelEnabled={currentFuelEnabled}
                onCurrentFuelEnabledChange={setCurrentFuelEnabled}
                currentFuelLiters={currentFuelLiters}
                onCurrentFuelLitersChange={setCurrentFuelLiters}
                currentFuelMix={currentFuelMix}
                onCurrentFuelMixChange={setCurrentFuelMix}
              />

              {/* Calculate Button */}
              <button
                onClick={handleCalculate}
                className="w-full mt-4 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white px-6 py-4 rounded-lg font-black uppercase tracking-wide transition-all shadow-lg shadow-orange-500/20 hover:shadow-xl flex items-center justify-center gap-2"
              >
                <Calculator className="w-5 h-5" />
                Calcular Setup
              </button>
            </div>

            {result && (
              <div className="tuner-panel">
                <ResultDisplay result={result} />
              </div>
            )}
          </div>

          <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
            <div className="tuner-panel">
              <MixInsightPanel
                selectedVehicle={selectedVehicle}
                profileId={selectedBuildProfile}
                gasolineType={gasolineType}
                targetMix={targetMix}
              />
            </div>

            <div className="tuner-panel">
              <FuelSystemEstimator targetMix={targetMix} />
            </div>

            <div className="tuner-panel">
              <MixComparison
                selectedVehicle={selectedVehicle}
                gasolineType={gasolineType}
                selectedMix={targetMix}
                referenceLiters={comparisonLiters}
                currentFuel={currentFuelPreview}
                ethanolPrice={parsedEthanolPrice}
                gasolinePrice={parsedGasolinePrice}
                onSelectMix={setTargetMix}
              />
            </div>

            <div className="tuner-panel">
              <MixHistory entries={mixHistory} onClear={handleClearHistory} />
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>
            Desenvolvido por{' '}
            <a
              href="https://buchsistemas.com.br"
              className="text-blue-600 dark:text-blue-400 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Buch Sistemas
            </a>
          </p>
          <p className="mt-2 text-xs">
            Gasolina Comum: 30% etanol | Premium: 25% etanol (vigente desde
            01/08/2025)
          </p>
        </footer>
      </main>
    </>
  );
}
