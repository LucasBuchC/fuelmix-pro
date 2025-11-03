'use client';

import { useState, useEffect } from 'react';
import { Calculator } from 'lucide-react';
import Header from '@/components/Header';
import VehicleSelector from '@/components/VehicleSelector';
import GasolineTypeSelector from '@/components/GasolineTypeSelector';
import FuelMixSelector from '@/components/FuelMixSelector';
import InputSection from '@/components/InputSection';
import ResultDisplay from '@/components/ResultDisplay';
import { Vehicle, GasolineType, InputMode, CalculationResult } from '@/lib/types';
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
  loadLastGasolineType,
  saveLastGasolineType,
  loadFuelPrices,
  saveFuelPrices,
} from '@/lib/vehicleStorage';

export default function Home() {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [gasolineType, setGasolineType] = useState<GasolineType>('common');
  const [targetMix, setTargetMix] = useState(63);
  const [inputMode, setInputMode] = useState<InputMode>('liters');
  const [litersInput, setLitersInput] = useState('');
  const [moneyInput, setMoneyInput] = useState('');
  const [ethanolPrice, setEthanolPrice] = useState('');
  const [gasolinePrice, setGasolinePrice] = useState('');
  const [result, setResult] = useState<CalculationResult | null>(null);

  // Load saved data on mount
  useEffect(() => {
    const vehicles = loadVehicles();
    const lastVehicleId = loadLastVehicle();
    const lastGasType = loadLastGasolineType();
    const savedPrices = loadFuelPrices();

    if (lastVehicleId) {
      const vehicle = vehicles.find((v) => v.id === lastVehicleId);
      if (vehicle) setSelectedVehicle(vehicle);
    } else if (vehicles.length > 0) {
      setSelectedVehicle(vehicles[0]);
    }

    if (lastGasType) {
      setGasolineType(lastGasType as GasolineType);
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
    saveLastGasolineType(type);
    setResult(null);
  };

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

    let calculatedResult: CalculationResult | null = null;

    if (inputMode === 'liters') {
      const liters = parseFloat(litersInput);
      if (isNaN(liters) || liters <= 0) {
        alert('Insira uma quantidade válida de litros!');
        return;
      }

      calculatedResult = calculateFuelMix(
        targetMix,
        liters,
        selectedVehicle.tankCapacity,
        gasolineType
      );

      // Add costs if prices are provided
      if (
        calculatedResult &&
        ethanolPrice &&
        gasolinePrice
      ) {
        const ethPrice = parseFloat(ethanolPrice);
        const gasPrice = parseFloat(gasolinePrice);
        if (!isNaN(ethPrice) && !isNaN(gasPrice)) {
          calculatedResult = addCostsToResult(calculatedResult, {
            ethanolPrice: ethPrice,
            gasolinePrice: gasPrice,
            gasolineType,
          });
        }
      }
    } else {
      const money = parseFloat(moneyInput);
      const ethPrice = parseFloat(ethanolPrice);
      const gasPrice = parseFloat(gasolinePrice);

      if (isNaN(money) || money <= 0) {
        alert('Insira um valor válido!');
        return;
      }

      if (isNaN(ethPrice) || isNaN(gasPrice)) {
        alert('Insira os preços dos combustíveis!');
        return;
      }

      calculatedResult = calculateFromMoney(
        targetMix,
        money,
        { ethanolPrice: ethPrice, gasolinePrice: gasPrice, gasolineType },
        selectedVehicle.tankCapacity
      );

      // Save prices
      saveFuelPrices(ethPrice, gasPrice);
    }

    if (calculatedResult) {
      setResult(calculatedResult);
    } else {
      alert('Não foi possível calcular. Verifique os valores inseridos.');
    }
  };

  return (
    <>
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            FuelMix Pro
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Calcule a proporção perfeita de etanol e gasolina para seu veículo
            preparado. Simples, rápido e preciso.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column - Configuration */}
          <div className="space-y-6">
            {/* Vehicle Selection */}
            <div className="glass-effect rounded-xl p-6 card-shadow">
              <VehicleSelector
                selected={selectedVehicle}
                onChange={handleVehicleChange}
              />
            </div>

            {/* Gasoline Type */}
            <div className="glass-effect rounded-xl p-6 card-shadow">
              <GasolineTypeSelector
                selected={gasolineType}
                onChange={handleGasolineTypeChange}
              />
            </div>

            {/* Fuel Mix */}
            <div className="glass-effect rounded-xl p-6 card-shadow">
              <FuelMixSelector
                selected={targetMix}
                onChange={setTargetMix}
              />
            </div>
          </div>

          {/* Right Column - Input & Result */}
          <div className="space-y-6">
            {/* Input Section */}
            <div className="glass-effect rounded-xl p-6 card-shadow">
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
              />

              {/* Calculate Button */}
              <button
                onClick={handleCalculate}
                className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <Calculator className="w-5 h-5" />
                Calcular Mistura
              </button>
            </div>

            {/* Result Display */}
            {result && (
              <div className="glass-effect rounded-xl p-6 card-shadow">
                <ResultDisplay result={result} />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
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
