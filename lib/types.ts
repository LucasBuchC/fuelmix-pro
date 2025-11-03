export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  tankCapacity: number;
  year?: number;
  customAdded?: boolean;
}

export interface FuelMix {
  name: string;
  ethanolPercentage: number;
  description: string;
  category: 'daily' | 'sport' | 'racing';
}

export type GasolineType = 'common' | 'premium';

export interface GasolineInfo {
  type: GasolineType;
  name: string;
  ethanolContent: number;
  description: string;
  icon: string;
}

export interface FuelPrices {
  ethanolPrice: number;
  gasolinePrice: number;
  gasolineType: GasolineType;
}

export interface CalculationResult {
  ethanolLiters: number;
  gasolineLiters: number;
  totalLiters: number;
  ethanolCost: number;
  gasolineCost: number;
  totalCost: number;
  mixPercentage: number;
  gasolineType: GasolineType;
  gasolineEthanolContent: number;
  actualMix: string;
}

export type InputMode = 'liters' | 'money';

export interface CalculatorState {
  selectedVehicle: Vehicle | null;
  gasolineType: GasolineType;
  targetMix: number;
  inputMode: InputMode;
  litersInput: string;
  moneyInput: string;
  ethanolPrice: string;
  gasolinePrice: string;
  result: CalculationResult | null;
}
