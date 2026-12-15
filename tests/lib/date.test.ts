import { describe, expect, it } from 'vitest'
import { formatDate } from '@/lib/date'

describe('formatDate', () => {
  it('runs in a negative UTC offset so the regression is meaningful', () => {
    expect(new Date('2026-04-20T00:00:00Z').getTimezoneOffset()).toBeGreaterThan(0)
  })

  it('keeps the calendar date when the local timezone is behind UTC', () => {
    expect(formatDate('2026-04-20')).toBe('20 de abril de 2026')
  })
})
