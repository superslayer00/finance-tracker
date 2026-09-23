/**
 * Formatage des montants et de la devise.
 * On sépare le formatage (présentation) des calculs (finance.ts).
 */

import type { CurrencyCode } from '../types'

export function formatAmount(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(amount)
}

/** Montant arrondi sans décimales inutiles (ex. "24,90 €" => "24,9"). */
export function roundTo2(amount: number): number {
  return Math.round(amount * 100) / 100
}

export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)} %`
}
