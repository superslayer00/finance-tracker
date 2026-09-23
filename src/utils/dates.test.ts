import { describe, expect, it } from 'vitest'

import { firstDayOfMonth, lastDayOfMonth, lastMonths, monthKeyOf, previousMonth } from './dates'

describe('utilitaires de dates', () => {
  it('extrait le mois d’une date ISO', () => {
    expect(monthKeyOf('2025-06-14')).toBe('2025-06')
  })

  it('donne le premier et le dernier jour du mois', () => {
    expect(firstDayOfMonth('2025-06')).toBe('2025-06-01')
    expect(lastDayOfMonth('2025-06')).toBe('2025-06-30')
    expect(lastDayOfMonth('2025-02')).toBe('2025-02-28')
    expect(lastDayOfMonth('2024-02')).toBe('2024-02-29')
  })

  it('donne le mois précédent, y compris en début d’année', () => {
    expect(previousMonth('2025-06')).toBe('2025-05')
    expect(previousMonth('2025-01')).toBe('2024-12')
  })

  it('liste les N derniers mois dans l’ordre chronologique', () => {
    expect(lastMonths('2025-06', 3)).toEqual(['2025-04', '2025-05', '2025-06'])
    expect(lastMonths('2025-02', 4)).toEqual(['2024-11', '2024-12', '2025-01', '2025-02'])
  })
})
