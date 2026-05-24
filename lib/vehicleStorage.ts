import {
  BuildProfileId,
  GarageProfile,
  MixHistoryEntry,
  Vehicle,
} from './types';
import { DEFAULT_VEHICLES, STORAGE_KEYS } from './constants';

/**
 * Carrega veículos do localStorage
 */
export function loadVehicles(): Vehicle[] {
  if (typeof window === 'undefined') return DEFAULT_VEHICLES;

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.VEHICLES);
    if (stored) {
      const customVehicles = JSON.parse(stored) as Vehicle[];
      return [...DEFAULT_VEHICLES, ...customVehicles];
    }
  } catch (error) {
    console.error('Erro ao carregar veículos:', error);
  }

  return DEFAULT_VEHICLES;
}

/**
 * Salva veículo customizado
 */
export function saveCustomVehicle(vehicle: Omit<Vehicle, 'id'>): Vehicle {
  const newVehicle: Vehicle = {
    ...vehicle,
    id: `custom-${Date.now()}`,
    customAdded: true,
  };

  const customVehicles = getCustomVehicles();
  customVehicles.push(newVehicle);

  localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(customVehicles));

  return newVehicle;
}

/**
 * Remove veículo customizado
 */
export function deleteCustomVehicle(vehicleId: string): void {
  const customVehicles = getCustomVehicles().filter((v) => v.id !== vehicleId);
  localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(customVehicles));
}

/**
 * Retorna apenas veículos customizados
 */
export function getCustomVehicles(): Vehicle[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.VEHICLES);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Erro ao carregar veículos customizados:', error);
    return [];
  }
}

/**
 * Salva último veículo selecionado
 */
export function saveLastVehicle(vehicleId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.LAST_VEHICLE, vehicleId);
}

/**
 * Carrega último veículo selecionado
 */
export function loadLastVehicle(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.LAST_VEHICLE);
}

/**
 * Salva último perfil de projeto
 */
export function saveLastBuildProfile(profileId: BuildProfileId): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.LAST_BUILD_PROFILE, profileId);
}

/**
 * Carrega último perfil de projeto
 */
export function loadLastBuildProfile(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.LAST_BUILD_PROFILE);
}

/**
 * Salva último tipo de gasolina
 */
export function saveLastGasolineType(type: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.LAST_GASOLINE_TYPE, type);
}

/**
 * Carrega último tipo de gasolina
 */
export function loadLastGasolineType(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.LAST_GASOLINE_TYPE);
}

/**
 * Salva preços de combustível
 */
export function saveFuelPrices(ethanolPrice: number, gasolinePrice: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(
    STORAGE_KEYS.FUEL_PRICES,
    JSON.stringify({ ethanolPrice, gasolinePrice })
  );
}

/**
 * Carrega preços de combustível
 */
export function loadFuelPrices(): { ethanolPrice: number; gasolinePrice: number } | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.FUEL_PRICES);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

/**
 * Carrega historico de misturas calculadas
 */
export function loadMixHistory(): MixHistoryEntry[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MIX_HISTORY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Salva uma mistura no historico local
 */
export function saveMixHistoryEntry(entry: MixHistoryEntry): MixHistoryEntry[] {
  if (typeof window === 'undefined') return [];

  const history = loadMixHistory();
  const nextHistory = [entry, ...history].slice(0, 8);
  localStorage.setItem(STORAGE_KEYS.MIX_HISTORY, JSON.stringify(nextHistory));
  return nextHistory;
}

/**
 * Limpa historico de misturas
 */
export function clearMixHistory(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.MIX_HISTORY);
}

/**
 * Carrega ficha da garagem do projeto
 */
export function loadGarageProfile(): GarageProfile | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GARAGE_PROFILE);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

/**
 * Salva ficha da garagem do projeto
 */
export function saveGarageProfile(profile: GarageProfile): boolean {
  if (typeof window === 'undefined') return false;

  try {
    localStorage.setItem(STORAGE_KEYS.GARAGE_PROFILE, JSON.stringify(profile));
    return true;
  } catch (error) {
    console.error('Erro ao salvar garagem do projeto:', error);
    return false;
  }
}

/**
 * Limpa ficha da garagem do projeto
 */
export function clearGarageProfile(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.GARAGE_PROFILE);
}
