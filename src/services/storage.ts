import type { FinanceData } from '../types'
import { buildDemoData } from '../data/demo'

/**
 * Persistance localStorage : une seule clé contient tout l'état de
 * l'application. Simple à comprendre et à vider ("Réinitialiser").
 */

const STORAGE_KEY = 'finance-tracker-data-v1'

/** Charge les données ; au premier lancement, génère et sauvegarde la démo. */
export function loadFinanceData(): FinanceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as FinanceData
      // Petite défense contre un stockage incomplet (ex. vieille version).
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) {
        return parsed
      }
    }
  } catch {
    // Données corrompues : on repart sur la démo plutôt que de planter.
  }
  const demo = buildDemoData()
  saveFinanceData(demo)
  return demo
}

export function saveFinanceData(data: FinanceData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Quota dépassé ou mode privé : on ignore, l'app reste utilisable en mémoire.
  }
}

export function clearFinanceData(): void {
  localStorage.removeItem(STORAGE_KEY)
}
