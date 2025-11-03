import { Vehicle } from './types';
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
  } catch (error) {
    return null;
  }
}
