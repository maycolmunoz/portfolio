import { describe, expect, it } from 'vitest'
import {
  addOpportunity,
  formatFollowUpDate,
  formatOpportunitiesTable,
  parseOpportunities,
  serializeOpportunities,
  sortOpportunities,
  updateOpportunity,
  type Opportunity,
} from '../../scripts/tracker'

function makeOpportunity(overrides: Partial<Opportunity> = {}): Opportunity {
  return {
    id: '2026-12-16-acme-backend',
    mode: 'empleo',
    organization: 'Acme',
    role: 'Backend Laravel',
    source: 'https://example.com/jobs/1',
    status: 'evaluada',
    nextStep: 'Revisar y postular',
    followUpDate: '',
    contact: '',
    outcome: '',
    ...overrides,
  }
}

describe('opportunity tracker CSV', () => {
  it('round-trips fields with commas, quotes, newlines and accents', () => {
    const rows = [
      makeOpportunity({
        id: '2026-12-16-acme',
        organization: 'Acme, "Latam"',
        role: 'Desarrollador\nFull Stack',
        nextStep: 'Escribir a María; adjuntar CV',
        contact: 'maria@example.com',
        followUpDate: '2026-12-20',
        status: 'enviada',
        outcome: 'Sin respuesta',
      }),
      makeOpportunity({
        id: '2026-12-15-cliente-web',
        mode: 'cliente',
        organization: 'Cliente',
        role: 'Web',
        source: '',
        nextStep: '',
      }),
    ]

    expect(parseOpportunities(serializeOpportunities(rows))).toEqual(rows)
  })

  it('escapes spreadsheet formula prefixes while preserving values', () => {
    const rows = [
      makeOpportunity({
        id: 'formula',
        organization: '=HYPERLINK("http://evil.test")',
        role: '+1',
        nextStep: '-2',
        contact: '@cmd',
        outcome: "'=literal",
      }),
    ]
    const csv = serializeOpportunities(rows)

    expect(parseOpportunities(csv)).toEqual(rows)
    expect(csv).toContain("'=HYPERLINK")
    expect(csv).toContain("'+1")
    expect(csv).toContain("'-2")
    expect(csv).toContain("'@cmd")
  })

  it('accepts an empty file and a header-only file as an empty tracker', () => {
    expect(parseOpportunities('')).toEqual([])
    expect(parseOpportunities(serializeOpportunities([]))).toEqual([])
  })

  it('accepts a UTF-8 BOM added by spreadsheet editors', () => {
    const rows = [makeOpportunity()]
    expect(parseOpportunities(`\uFEFF${serializeOpportunities(rows)}`)).toEqual(rows)
  })

  it('rejects invalid headers, malformed rows, quotes and values', () => {
    expect(() => parseOpportunities('id,modo\nx,empleo\n')).toThrow(/cabecera/i)

    const header = serializeOpportunities([]).trimEnd()
    expect(() => parseOpportunities(`${header}\n2026-12-16-acme,empleo,Acme\n`)).toThrow(
      /columnas/i,
    )
    expect(() => parseOpportunities(`${header}\n2026-12-16-acme,empleo,"Acme\n`)).toThrow(
      /comillas/i,
    )
    expect(() =>
      parseOpportunities(`${header}\n2026-12-16-acme,empleo,"Acme"x,Rol,,evaluada,,,,\n`),
    ).toThrow(/comillas/i)
    expect(() => parseOpportunities(`${header}\n${','.repeat(9)}\n`)).toThrow(/id/i)
    expect(() =>
      parseOpportunities(`${header}\n2026-12-16-acme,otro,Acme,Rol,,evaluada,,,,\n`),
    ).toThrow(/modo/i)
    expect(() =>
      parseOpportunities(`${header}\n2026-12-16-acme,empleo,Acme,Rol,,evaluada,,2026-02-30,,\n`),
    ).toThrow(/fecha/i)
  })

  it('rejects duplicate ids when loading the CSV', () => {
    const [header, data] = serializeOpportunities([makeOpportunity()]).trimEnd().split('\n')

    expect(() => parseOpportunities(`${header}\n${data}\n${data}\n`)).toThrow(/duplicad/i)
  })
})

describe('opportunity tracker mutations', () => {
  it('adds a row and rejects duplicate ids', () => {
    const rows = addOpportunity([], makeOpportunity())

    expect(rows).toHaveLength(1)
    expect(() => addOpportunity(rows, makeOpportunity())).toThrow(/duplicad/i)
    expect(rows).toHaveLength(1)
  })

  it('rejects invalid mode, status, required fields and dates', () => {
    const invalidRows = [
      makeOpportunity({ mode: 'otro' as Opportunity['mode'] }),
      makeOpportunity({ status: 'rara' as Opportunity['status'] }),
      makeOpportunity({ followUpDate: '2026-13-01' }),
      makeOpportunity({ organization: '   ' }),
      makeOpportunity({ id: '' }),
      makeOpportunity({ role: '' }),
    ]

    for (const invalid of invalidRows) {
      expect(() => addOpportunity([], invalid)).toThrow()
    }
  })

  it('updates fields without mutating the original row and can clear the follow-up date', () => {
    const rows = [makeOpportunity({ followUpDate: '2026-12-20' })]
    const id = rows[0]!.id
    const updated = updateOpportunity(rows, id, {
      status: 'enviada',
      nextStep: 'Seguimiento el lunes',
      followUpDate: '2026-12-23',
    })

    expect(updated[0]).toMatchObject({
      id,
      status: 'enviada',
      nextStep: 'Seguimiento el lunes',
      followUpDate: '2026-12-23',
    })
    expect(rows[0]!.status).toBe('evaluada')

    const cleared = updateOpportunity(updated, id, {
      followUpDate: '',
      status: 'ganada',
      outcome: 'Oferta aceptada',
    })
    expect(cleared[0]).toMatchObject({
      followUpDate: '',
      status: 'ganada',
      outcome: 'Oferta aceptada',
    })
  })

  it('rejects unknown ids and invalid updates', () => {
    const row = makeOpportunity()

    expect(() => updateOpportunity([row], 'missing', { status: 'enviada' })).toThrow(/missing/)
    expect(() => updateOpportunity([row], row.id, { followUpDate: '2026-12-32' })).toThrow(/fecha/i)
    expect(() => updateOpportunity([row], row.id, { organization: '' })).toThrow()
  })
})

describe('opportunity tracker views', () => {
  const rows = [
    makeOpportunity({ id: 'upcoming', followUpDate: '2026-12-18', status: 'enviada' }),
    makeOpportunity({ id: 'undated', followUpDate: '', status: 'evaluada' }),
    makeOpportunity({ id: 'overdue', followUpDate: '2026-12-15', status: 'conversando' }),
    makeOpportunity({ id: 'today', followUpDate: '2026-12-16', status: 'enviada' }),
    makeOpportunity({ id: 'closed', followUpDate: '2026-12-10', status: 'ganada' }),
  ]

  it('orders open opportunities by follow-up date with undated ones last', () => {
    expect(sortOpportunities(rows, { includeClosed: false }).map((row) => row.id)).toEqual([
      'overdue',
      'today',
      'upcoming',
      'undated',
    ])
  })

  it('puts closed opportunities after open ones when requested', () => {
    expect(sortOpportunities(rows, { includeClosed: true }).map((row) => row.id)).toEqual([
      'overdue',
      'today',
      'upcoming',
      'undated',
      'closed',
    ])
  })

  it('labels overdue, today and upcoming dates only for open opportunities', () => {
    const byId = new Map(rows.map((row) => [row.id, row]))

    expect(formatFollowUpDate(byId.get('overdue')!, '2026-12-16')).toBe('2026-12-15 (vencida)')
    expect(formatFollowUpDate(byId.get('today')!, '2026-12-16')).toBe('2026-12-16 (hoy)')
    expect(formatFollowUpDate(byId.get('upcoming')!, '2026-12-16')).toBe('2026-12-18')
    expect(formatFollowUpDate(byId.get('closed')!, '2026-12-16')).toBe('2026-12-10')
    expect(formatFollowUpDate(byId.get('undated')!, '2026-12-16')).toBe('—')
  })

  it('renders a table with open rows ordered by follow-up date', () => {
    const table = formatOpportunitiesTable(rows, '2026-12-16')

    expect(table).toContain('Fecha')
    expect(table).toContain('2026-12-15 (vencida)')
    expect(table).toContain('2026-12-16 (hoy)')
    expect(table.indexOf('overdue')).toBeLessThan(table.indexOf('today'))
    expect(table.indexOf('today')).toBeLessThan(table.indexOf('upcoming'))
    expect(table.indexOf('upcoming')).toBeLessThan(table.indexOf('undated'))
    expect(table).not.toContain('closed')
  })

  it('shows a clear message when there is nothing to list', () => {
    const closedOnly = [makeOpportunity({ id: 'closed', status: 'ganada' })]

    expect(formatOpportunitiesTable([], '2026-12-16')).toContain('No hay oportunidades abiertas')
    expect(formatOpportunitiesTable(closedOnly, '2026-12-16')).toContain(
      'No hay oportunidades abiertas',
    )
    expect(formatOpportunitiesTable(closedOnly, '2026-12-16', { includeClosed: true })).toContain(
      'closed',
    )
  })

  it('keeps each row on one line when a field contains a newline', () => {
    const table = formatOpportunitiesTable(
      [makeOpportunity({ id: 'multiline', nextStep: 'Línea 1\nLínea 2' })],
      '2026-12-16',
    )

    expect(table).toContain('Línea 1 Línea 2')
    expect(table.split('\n').some((line) => line.includes('multiline'))).toBe(true)
  })

  it('removes terminal control characters from rendered cells', () => {
    const table = formatOpportunitiesTable(
      [makeOpportunity({ id: 'control', nextStep: 'ok\u001b[31mRED\u0007' })],
      '2026-12-16',
    )

    expect(table).not.toContain('\u001b')
    expect(table).not.toContain('\u0007')
    expect(table).toContain('ok [31mRED')
  })
})
