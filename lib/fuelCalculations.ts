import {
  CalculationResult,
  CurrentFuelState,
  FuelPrices,
  GasolineType,
} from './types';
import { GASOLINE_TYPES, PURE_ETHANOL_CONTENT } from './constants';

const ROUNDING_TOLERANCE = 0.005;

function roundTo(value: number, digits = 2): number {
  return Number(value.toFixed(digits));
}

function clampNearZero(value: number): number {
  return Math.abs(value) < ROUNDING_TOLERANCE ? 0 : value;
}

/**
 * Calcula a quantidade de etanol e gasolina necessários para atingir a mistura desejada
 */
export function calculateFuelMix(
  targetPercentage: number,
  totalLiters: number,
  tankCapacity: number,
  gasolineType: GasolineType = 'common',
  currentFuel?: CurrentFuelState
): CalculationResult | null {
  const gasolineEthanolContent = GASOLINE_TYPES[gasolineType].ethanolContent;
  const currentFuelLiters = currentFuel?.liters ?? 0;
  const currentMixPercentage = currentFuel?.ethanolPercentage ?? targetPercentage;
  const finalTankLiters = currentFuelLiters + totalLiters;

  // Validações
  if (
    totalLiters <= 0 ||
    tankCapacity <= 0 ||
    currentFuelLiters < 0 ||
    finalTankLiters > tankCapacity ||
    currentMixPercentage < 0 ||
    currentMixPercentage > PURE_ETHANOL_CONTENT
  ) {
    return null;
  }

  if (
    targetPercentage < gasolineEthanolContent ||
    targetPercentage > PURE_ETHANOL_CONTENT
  ) {
    return null;
  }

  // Considera o combustível já presente no tanque e calcula apenas o que deve ser adicionado.
  const ethanolLiters =
    (targetPercentage * finalTankLiters -
      currentMixPercentage * currentFuelLiters -
      gasolineEthanolContent * totalLiters) /
    (PURE_ETHANOL_CONTENT - gasolineEthanolContent);

  const gasolineLiters = clampNearZero(totalLiters - ethanolLiters);
  const normalizedEthanolLiters = clampNearZero(ethanolLiters);

  // Validação de resultados
  if (
    normalizedEthanolLiters < 0 ||
    gasolineLiters < 0 ||
    normalizedEthanolLiters > totalLiters + ROUNDING_TOLERANCE ||
    gasolineLiters > totalLiters + ROUNDING_TOLERANCE
  ) {
    return null;
  }

  // Verificação do percentual real alcançado
  const actualPercentage =
    (currentFuelLiters * currentMixPercentage +
      normalizedEthanolLiters * PURE_ETHANOL_CONTENT +
      gasolineLiters * gasolineEthanolContent) /
    finalTankLiters;

  return {
    ethanolLiters: roundTo(normalizedEthanolLiters),
    gasolineLiters: roundTo(gasolineLiters),
    totalLiters: roundTo(totalLiters),
    currentFuelLiters: roundTo(currentFuelLiters),
    currentMixPercentage: roundTo(currentMixPercentage, 1),
    finalTankLiters: roundTo(finalTankLiters),
    ethanolCost: 0,
    gasolineCost: 0,
    totalCost: 0,
    mixPercentage: roundTo(actualPercentage, 1),
    gasolineType,
    gasolineEthanolContent,
    actualMix: `E${Math.round(actualPercentage)}`,
  };
}

/**
 * Calcula baseado no valor em reais
 */
export function calculateFromMoney(
  targetPercentage: number,
  moneyAmount: number,
  prices: FuelPrices,
  tankCapacity: number,
  currentFuel?: CurrentFuelState
): CalculationResult | null {
  let bestResult: CalculationResult | null = null;
  let closestDifference = Infinity;
  const availableCapacity = tankCapacity - (currentFuel?.liters ?? 0);

  if (moneyAmount <= 0 || availableCapacity <= 0) {
    return null;
  }

  // Testa diferentes volumes até encontrar o mais próximo do valor desejado
  for (let liters = 0.5; liters <= availableCapacity; liters += 0.05) {
    const mixResult = calculateFuelMix(
      targetPercentage,
      liters,
      tankCapacity,
      prices.gasolineType,
      currentFuel
    );

    if (!mixResult) continue;

    const cost =
      mixResult.ethanolLiters * prices.ethanolPrice +
      mixResult.gasolineLiters * prices.gasolinePrice;

    const difference = Math.abs(cost - moneyAmount);

    if (difference < closestDifference) {
      closestDifference = difference;
      bestResult = {
        ...mixResult,
        ethanolCost: roundTo(mixResult.ethanolLiters * prices.ethanolPrice),
        gasolineCost: roundTo(mixResult.gasolineLiters * prices.gasolinePrice),
        totalCost: roundTo(cost),
      };
    }

    // Para quando ultrapassar muito o valor
    if (cost > moneyAmount + 10) break;
  }

  return bestResult;
}

/**
 * Adiciona custos a um resultado já calculado
 */
export function addCostsToResult(
  result: CalculationResult,
  prices: FuelPrices
): CalculationResult {
  return {
    ...result,
    ethanolCost: roundTo(result.ethanolLiters * prices.ethanolPrice),
    gasolineCost: roundTo(result.gasolineLiters * prices.gasolinePrice),
    totalCost: roundTo(
      result.ethanolLiters * prices.ethanolPrice +
        result.gasolineLiters * prices.gasolinePrice
    ),
  };
}

/**
 * Valida se o percentual alvo é possível com o tipo de gasolina escolhido
 */
export function isValidMix(
  targetPercentage: number,
  gasolineType: GasolineType
): boolean {
  const minPercentage = GASOLINE_TYPES[gasolineType].ethanolContent;
  return (
    targetPercentage >= minPercentage &&
    targetPercentage <= PURE_ETHANOL_CONTENT
  );
}

/**
 * Retorna o tipo de gasolina recomendado
 */
export function getRecommendedGasolineType(
  targetPercentage: number
): GasolineType {
  return targetPercentage <= 40 ? 'premium' : 'common';
}

/**
 * Estima a AFR estequiometrica de referencia para a mistura.
 */
export function estimateStoichAfr(ethanolPercentage: number): number {
  const ethanolRatio = ethanolPercentage / 100;
  return roundTo(14.7 * (1 - ethanolRatio) + 9 * ethanolRatio, 2);
}

/**
 * Estima a demanda volumetrica extra de combustivel em relacao a uma base E30.
 */
export function estimateFuelDemandDelta(
  ethanolPercentage: number,
  baselinePercentage = 30
): number {
  const baselineAfr = estimateStoichAfr(baselinePercentage);
  const targetAfr = estimateStoichAfr(ethanolPercentage);
  return roundTo((baselineAfr / targetAfr - 1) * 100, 1);
}

/**
 * Formata número para moeda brasileira
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Formata número de litros
 */
export function formatLiters(value: number): string {
  return `${value.toFixed(2)}L`;
}
