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

export type BuildProfileId = 'daily' | 'street' | 'track' | 'drag';

export interface BuildProfile {
  id: BuildProfileId;
  name: string;
  subtitle: string;
  recommendedMix: number;
  minMix: number;
  maxMix: number;
  intent: string;
  checks: string[];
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

export interface CurrentFuelState {
  liters: number;
  ethanolPercentage: number;
}

export interface CalculationResult {
  ethanolLiters: number;
  gasolineLiters: number;
  totalLiters: number;
  currentFuelLiters: number;
  currentMixPercentage: number;
  finalTankLiters: number;
  ethanolCost: number;
  gasolineCost: number;
  totalCost: number;
  mixPercentage: number;
  gasolineType: GasolineType;
  gasolineEthanolContent: number;
  actualMix: string;
}

export interface MixHistoryEntry {
  id: string;
  createdAt: string;
  vehicleName: string;
  buildProfileName: string;
  targetMix: number;
  actualMix: string;
  totalLiters: number;
  finalTankLiters: number;
  ethanolLiters: number;
  gasolineLiters: number;
  totalCost: number;
  gasolineType: GasolineType;
}

export interface GaragePhoto {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: string;
}

export interface GarageProfile {
  projectName: string;
  driverName: string;
  year: string;
  platform: string;
  engine: string;
  aspiration: string;
  ecu: string;
  powerGoal: string;
  modifications: string;
  notes: string;
  photos: GaragePhoto[];
}

export type InputMode = 'liters' | 'money';

export interface CalculatorState {
  selectedVehicle: Vehicle | null;
  selectedBuildProfile: BuildProfileId;
  gasolineType: GasolineType;
  targetMix: number;
  inputMode: InputMode;
  litersInput: string;
  moneyInput: string;
  ethanolPrice: string;
  gasolinePrice: string;
  currentFuelEnabled: boolean;
  currentFuelLiters: string;
  currentFuelMix: string;
  result: CalculationResult | null;
}
