import {
  CalculationResult,
  FuelPrices,
  GasolineType,
} from './types';
import { GASOLINE_TYPES, PURE_ETHANOL_CONTENT } from './constants';

/**
 * Calcula a quantidade de etanol e gasolina necessários para atingir a mistura desejada
 */
export function calculateFuelMix(
  targetPercentage: number,
  totalLiters: number,
  tankCapacity: number,
  gasolineType: GasolineType = 'common'
): CalculationResult | null {
  const gasolineEthanolContent = GASOLINE_TYPES[gasolineType].ethanolContent;

  // Validações
  if (totalLiters <= 0 || totalLiters > tankCapacity) {
    return null;
  }

  if (
    targetPercentage < gasolineEthanolContent ||
    targetPercentage > PURE_ETHANOL_CONTENT
  ) {
    return null;
  }

  // Fórmula: target% = (ethanol_liters * 100 + gasoline_liters * gasoline_ethanol%) / total_liters
  // Resolvendo: ethanol_liters = (target% - gasoline_ethanol%) * total / (100 - gasoline_ethanol%)
  const ethanolLiters =
    ((targetPercentage - gasolineEthanolContent) * totalLiters) /
    (PURE_ETHANOL_CONTENT - gasolineEthanolContent);

  const gasolineLiters = totalLiters - ethanolLiters;

  // Validação de resultados
  if (ethanolLiters < 0 || gasolineLiters < 0) {
    return null;
  }

  // Verificação do percentual real alcançado
  const actualPercentage =
    (ethanolLiters * PURE_ETHANOL_CONTENT +
      gasolineLiters * gasolineEthanolContent) /
    totalLiters;

  return {
    ethanolLiters: Number(ethanolLiters.toFixed(2)),
    gasolineLiters: Number(gasolineLiters.toFixed(2)),
    totalLiters: Number(totalLiters.toFixed(2)),
    ethanolCost: 0,
    gasolineCost: 0,
    totalCost: 0,
    mixPercentage: Number(actualPercentage.toFixed(1)),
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
  tankCapacity: number
): CalculationResult | null {
  let bestResult: CalculationResult | null = null;
  let closestDifference = Infinity;

  // Testa diferentes volumes até encontrar o mais próximo do valor desejado
  for (let liters = 0.5; liters <= tankCapacity; liters += 0.05) {
    const mixResult = calculateFuelMix(
      targetPercentage,
      liters,
      tankCapacity,
      prices.gasolineType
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
        ethanolCost: Number(
          (mixResult.ethanolLiters * prices.ethanolPrice).toFixed(2)
        ),
        gasolineCost: Number(
          (mixResult.gasolineLiters * prices.gasolinePrice).toFixed(2)
        ),
        totalCost: Number(cost.toFixed(2)),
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
    ethanolCost: Number(
      (result.ethanolLiters * prices.ethanolPrice).toFixed(2)
    ),
    gasolineCost: Number(
      (result.gasolineLiters * prices.gasolinePrice).toFixed(2)
    ),
    totalCost: Number(
      (
        result.ethanolLiters * prices.ethanolPrice +
        result.gasolineLiters * prices.gasolinePrice
      ).toFixed(2)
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
