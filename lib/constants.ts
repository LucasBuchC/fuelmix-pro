import {
  BuildProfile,
  FuelMix,
  GasolineInfo,
  GasolineType,
  Vehicle,
} from './types';

export const APP_NAME = 'FuelMix Pro';
export const APP_VERSION = '1.0.0';
export const COMPANY_NAME = 'Buch Sistemas';

// Tipos de gasolina disponíveis no Brasil (vigente desde 01/08/2025)
export const GASOLINE_TYPES: Record<GasolineType, GasolineInfo> = {
  common: {
    type: 'common',
    name: 'Comum/Aditivada',
    ethanolContent: 30,
    description: 'E30 - 30% etanol anidro',
    icon: '⛽',
  },
  premium: {
    type: 'premium',
    name: 'Premium (Podium/V-Power)',
    ethanolContent: 25,
    description: 'E25 - 25% etanol anidro',
    icon: '🏆',
  },
};

export const PURE_ETHANOL_CONTENT = 100;

export const BUILD_PROFILES: BuildProfile[] = [
  {
    id: 'daily',
    name: 'Daily Forte',
    subtitle: 'Rua, autonomia e partida previsivel',
    recommendedMix: 50,
    minMix: 40,
    maxMix: 63,
    intent: 'Uso misto com margem contra detonacao sem sacrificar demais consumo.',
    checks: ['Mapa flex revisado', 'Partida fria calibrada', 'Correcoes de longo prazo monitoradas'],
  },
  {
    id: 'street',
    name: 'Stage Turbo',
    subtitle: 'Pressao moderada e tocada de rua',
    recommendedMix: 63,
    minMix: 55,
    maxMix: 75,
    intent: 'Boa janela para carro turbo de rua com foco em repetibilidade.',
    checks: ['Wideband funcionando', 'Bomba com folga', 'Ponto e pressao validados no dinamometro'],
  },
  {
    id: 'track',
    name: 'Track Day',
    subtitle: 'Temperatura, constancia e voltas longas',
    recommendedMix: 75,
    minMix: 70,
    maxMix: 85,
    intent: 'Prioriza resfriamento de carga e consistencia sob uso prolongado.',
    checks: ['Log de IAT acompanhado', 'Sistema de arrefecimento em dia', 'Tanque planejado por sessao'],
  },
  {
    id: 'drag',
    name: 'Drag / Full Send',
    subtitle: 'Alta potencia e margem agressiva',
    recommendedMix: 85,
    minMix: 80,
    maxMix: 98,
    intent: 'Para acertos dedicados, alto fluxo de combustivel e monitoramento constante.',
    checks: ['Bicos dimensionados', 'Pressao de linha logada', 'Mapa dedicado para a mistura'],
  },
];

// Misturas pré-definidas mais comuns
export const COMMON_MIXES: FuelMix[] = [
  {
    name: 'E30',
    ethanolPercentage: 30,
    description: 'Gasolina comum padrão',
    category: 'daily',
  },
  {
    name: 'E40',
    ethanolPercentage: 40,
    description: 'Uso diário econômico',
    category: 'daily',
  },
  {
    name: 'E50',
    ethanolPercentage: 50,
    description: 'Balanço ideal',
    category: 'daily',
  },
  {
    name: 'E63',
    ethanolPercentage: 63,
    description: 'Performance moderada',
    category: 'sport',
  },
  {
    name: 'E70',
    ethanolPercentage: 70,
    description: 'Performance alta',
    category: 'sport',
  },
  {
    name: 'E75',
    ethanolPercentage: 75,
    description: 'Track day leve',
    category: 'racing',
  },
  {
    name: 'E85',
    ethanolPercentage: 85,
    description: 'Máxima performance',
    category: 'racing',
  },
  {
    name: 'E98',
    ethanolPercentage: 98,
    description: 'Etanol de posto',
    category: 'racing',
  },
];

// Veículos populares pré-cadastrados
export const DEFAULT_VEHICLES: Vehicle[] = [
  // Volkswagen
  { id: 'vw-1', name: 'Gol G5/G6/G7', brand: 'Volkswagen', tankCapacity: 55 },
  { id: 'vw-2', name: 'Polo', brand: 'Volkswagen', tankCapacity: 50 },
  { id: 'vw-3', name: 'Virtus', brand: 'Volkswagen', tankCapacity: 52 },
  { id: 'vw-4', name: 'T-Cross', brand: 'Volkswagen', tankCapacity: 50 },
  { id: 'vw-5', name: 'Jetta GLI', brand: 'Volkswagen', tankCapacity: 50 },
  { id: 'vw-6', name: 'Golf GTI', brand: 'Volkswagen', tankCapacity: 50 },
  
  // Chevrolet
  { id: 'gm-1', name: 'Onix', brand: 'Chevrolet', tankCapacity: 44 },
  { id: 'gm-2', name: 'Cruze', brand: 'Chevrolet', tankCapacity: 53 },
  { id: 'gm-3', name: 'Tracker', brand: 'Chevrolet', tankCapacity: 50 },
  { id: 'gm-4', name: 'S10', brand: 'Chevrolet', tankCapacity: 76 },
  
  // Honda
  { id: 'hon-1', name: 'Civic', brand: 'Honda', tankCapacity: 50 },
  { id: 'hon-2', name: 'City', brand: 'Honda', tankCapacity: 40 },
  { id: 'hon-3', name: 'HR-V', brand: 'Honda', tankCapacity: 50 },
  { id: 'hon-4', name: 'Civic Type R', brand: 'Honda', tankCapacity: 47 },
  
  // Toyota
  { id: 'toy-1', name: 'Corolla', brand: 'Toyota', tankCapacity: 50 },
  { id: 'toy-2', name: 'Hilux', brand: 'Toyota', tankCapacity: 80 },
  { id: 'toy-3', name: 'Yaris', brand: 'Toyota', tankCapacity: 42 },
  { id: 'toy-4', name: 'RAV4', brand: 'Toyota', tankCapacity: 60 },
  
  // Hyundai
  { id: 'hyu-1', name: 'HB20', brand: 'Hyundai', tankCapacity: 50 },
  { id: 'hyu-2', name: 'Creta', brand: 'Hyundai', tankCapacity: 50 },
  { id: 'hyu-3', name: 'Tucson', brand: 'Hyundai', tankCapacity: 62 },
  { id: 'hyu-4', name: 'i30 N', brand: 'Hyundai', tankCapacity: 50 },
  
  // Fiat
  { id: 'fia-1', name: 'Argo', brand: 'Fiat', tankCapacity: 48 },
  { id: 'fia-2', name: 'Pulse', brand: 'Fiat', tankCapacity: 48 },
  { id: 'fia-3', name: 'Toro', brand: 'Fiat', tankCapacity: 60 },
  
  // Jeep
  { id: 'jee-1', name: 'Compass', brand: 'Jeep', tankCapacity: 60 },
  { id: 'jee-2', name: 'Renegade', brand: 'Jeep', tankCapacity: 48 },
  
  // Nissan
  { id: 'nis-1', name: 'Kicks', brand: 'Nissan', tankCapacity: 41 },
  { id: 'nis-2', name: 'Versa', brand: 'Nissan', tankCapacity: 41 },
  
  // Renault
  { id: 'ren-1', name: 'Kwid', brand: 'Renault', tankCapacity: 38 },
  { id: 'ren-2', name: 'Sandero', brand: 'Renault', tankCapacity: 50 },
  { id: 'ren-3', name: 'Duster', brand: 'Renault', tankCapacity: 50 },
];

// LocalStorage keys
export const STORAGE_KEYS = {
  VEHICLES: 'fuelcalc_vehicles',
  LAST_VEHICLE: 'fuelcalc_last_vehicle',
  LAST_BUILD_PROFILE: 'fuelcalc_last_build_profile',
  LAST_GASOLINE_TYPE: 'fuelcalc_last_gasoline_type',
  FUEL_PRICES: 'fuelcalc_fuel_prices',
  MIX_HISTORY: 'fuelcalc_mix_history',
  GARAGE_PROFILE: 'fuelcalc_garage_profile',
  THEME: 'fuelcalc_theme',
} as const;
