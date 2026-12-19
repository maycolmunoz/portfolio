import { isIsoDate } from '../src/lib/date.ts'

export const OPPORTUNITY_MODES = ['empleo', 'cliente'] as const
export type OpportunityMode = (typeof OPPORTUNITY_MODES)[number]

export const OPPORTUNITY_STATUSES = [
  'evaluada',
  'enviada',
  'conversando',
  'ganada',
  'perdida',
  'descartada',
] as const
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number]

const CLOSED_STATUSES: readonly OpportunityStatus[] = ['ganada', 'perdida', 'descartada']

export interface Opportunity {
  id: string
  mode: OpportunityMode
  organization: string
  role: string
  source: string
  status: OpportunityStatus
  nextStep: string
  followUpDate: string
  contact: string
  outcome: string
}

export type OpportunityChanges = Partial<Omit<Opportunity, 'id'>>

const COLUMNS: ReadonlyArray<{ header: string; key: keyof Opportunity }> = [
  { header: 'id', key: 'id' },
  { header: 'modo', key: 'mode' },
  { header: 'organizacion', key: 'organization' },
  { header: 'rol', key: 'role' },
  { header: 'fuente', key: 'source' },
  { header: 'estado', key: 'status' },
  { header: 'proximo_paso', key: 'nextStep' },
  { header: 'fecha_seguimiento', key: 'followUpDate' },
  { header: 'contacto', key: 'contact' },
  { header: 'resultado', key: 'outcome' },
]

function isClosedStatus(status: OpportunityStatus): boolean {
  return CLOSED_STATUSES.includes(status)
}

function validateOpportunity(opportunity: Opportunity): void {
  const { id, mode, organization, role, status, followUpDate } = opportunity

  if (!id.trim()) throw new Error('opportunity tracker: id requerido')
  if (!(OPPORTUNITY_MODES as readonly string[]).includes(mode)) {
    throw new Error(`opportunity tracker: modo inválido "${mode}"`)
  }
  if (!organization.trim()) {
    throw new Error(`opportunity tracker: organización requerida para "${id}"`)
  }
  if (!role.trim()) throw new Error(`opportunity tracker: rol requerido para "${id}"`)
  if (!(OPPORTUNITY_STATUSES as readonly string[]).includes(status)) {
    throw new Error(`opportunity tracker: estado inválido "${status}"`)
  }
  if (followUpDate && !isIsoDate(followUpDate)) {
    throw new Error(`opportunity tracker: fecha de seguimiento inválida "${followUpDate}"`)
  }
}

function escapeCsvField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/

function protectCsvCell(value: string): string {
  return value.startsWith("'") || FORMULA_PREFIX_RE.test(value) ? `'${value}` : value
}

function restoreCsvCell(value: string): string {
  if (value.startsWith("''")) return value.slice(1)
  if (value.startsWith("'") && FORMULA_PREFIX_RE.test(value.slice(1))) return value.slice(1)
  return value
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  let quoteClosed = false

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"'
          index += 1
        } else {
          inQuotes = false
          quoteClosed = true
        }
      } else {
        field += char
      }
      continue
    }

    if (quoteClosed && char !== ',' && char !== '\n' && char !== '\r') {
      throw new Error('opportunity tracker: comillas inválidas en CSV')
    }
    if (char === '"') {
      if (field.length > 0) throw new Error('opportunity tracker: comillas inválidas en CSV')
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
      quoteClosed = false
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1
      row.push(field)
      field = ''
      quoteClosed = false
      rows.push(row)
      row = []
    } else {
      field += char
    }
  }

  if (inQuotes) throw new Error('opportunity tracker: comillas sin cerrar en CSV')
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((cells) => cells.length > 1 || cells[0] !== '')
}

export function parseOpportunities(csv: string): Opportunity[] {
  const rows = parseCsvRows(csv.startsWith('\uFEFF') ? csv.slice(1) : csv)
  if (rows.length === 0) return []

  const header = rows[0]!
  const expectedHeader = COLUMNS.map((column) => column.header)
  if (
    header.length !== expectedHeader.length ||
    header.some((value, index) => value !== expectedHeader[index])
  ) {
    throw new Error('opportunity tracker: cabecera CSV inválida')
  }

  const opportunities = rows.slice(1).map((cells, rowIndex) => {
    if (cells.length !== COLUMNS.length) {
      throw new Error(
        `opportunity tracker: la fila ${rowIndex + 2} tiene ${cells.length} columnas; se esperaban ${COLUMNS.length}`,
      )
    }
    const opportunity = Object.fromEntries(
      COLUMNS.map((column, columnIndex) => [column.key, restoreCsvCell(cells[columnIndex]!)]),
    ) as unknown as Opportunity
    validateOpportunity(opportunity)
    return opportunity
  })

  const seenIds = new Set<string>()
  for (const opportunity of opportunities) {
    if (seenIds.has(opportunity.id)) {
      throw new Error(`opportunity tracker: id duplicado "${opportunity.id}"`)
    }
    seenIds.add(opportunity.id)
  }
  return opportunities
}

export function serializeOpportunities(rows: Opportunity[]): string {
  const lines = rows.map((row) => {
    validateOpportunity(row)
    return COLUMNS.map((column) => escapeCsvField(protectCsvCell(row[column.key]))).join(',')
  })
  return `${[COLUMNS.map((column) => column.header).join(','), ...lines].join('\n')}\n`
}

export function addOpportunity(rows: Opportunity[], opportunity: Opportunity): Opportunity[] {
  validateOpportunity(opportunity)
  if (rows.some((row) => row.id === opportunity.id)) {
    throw new Error(`opportunity tracker: id duplicado "${opportunity.id}"`)
  }
  return [...rows, opportunity]
}

export function updateOpportunity(
  rows: Opportunity[],
  id: string,
  changes: OpportunityChanges,
): Opportunity[] {
  const index = rows.findIndex((row) => row.id === id)
  if (index === -1) throw new Error(`opportunity tracker: id desconocido "${id}"`)

  const current = rows[index]!
  const updated: Opportunity = { ...current, ...changes, id: current.id }
  validateOpportunity(updated)
  return rows.map((row, rowIndex) => (rowIndex === index ? updated : row))
}

export function sortOpportunities(
  rows: Opportunity[],
  options: { includeClosed?: boolean } = {},
): Opportunity[] {
  const visible = options.includeClosed ? rows : rows.filter((row) => !isClosedStatus(row.status))
  return [...visible].sort((a, b) => {
    const closedDiff = Number(isClosedStatus(a.status)) - Number(isClosedStatus(b.status))
    if (closedDiff !== 0) return closedDiff
    if (a.followUpDate !== b.followUpDate) {
      if (!a.followUpDate) return 1
      if (!b.followUpDate) return -1
      return a.followUpDate < b.followUpDate ? -1 : 1
    }
    return a.organization.localeCompare(b.organization, 'es') || a.id.localeCompare(b.id)
  })
}

export function formatFollowUpDate(row: Opportunity, today: string): string {
  if (!row.followUpDate) return '—'
  if (isClosedStatus(row.status)) return row.followUpDate
  if (row.followUpDate < today) return `${row.followUpDate} (vencida)`
  if (row.followUpDate === today) return `${row.followUpDate} (hoy)`
  return row.followUpDate
}

function sanitizeCell(value: string): string {
  return (
    value
      .replace(/\p{Cc}/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim() || '—'
  )
}

export function formatOpportunitiesTable(
  rows: Opportunity[],
  today: string,
  options: { includeClosed?: boolean } = {},
): string {
  const sorted = sortOpportunities(rows, options)
  if (sorted.length === 0) {
    return options.includeClosed
      ? 'No hay oportunidades registradas.'
      : 'No hay oportunidades abiertas.'
  }

  const headers = ['Fecha', 'Modo', 'Organización', 'Rol', 'Estado', 'Próximo paso', 'ID']
  const body = sorted.map((row) =>
    [
      formatFollowUpDate(row, today),
      row.mode,
      row.organization,
      row.role,
      row.status,
      row.nextStep || '—',
      row.id,
    ].map(sanitizeCell),
  )
  const widths = headers.map((header, index) =>
    Math.max(header.length, ...body.map((cells) => cells[index]!.length)),
  )
  const formatLine = (cells: string[]) =>
    cells
      .map((cell, index) => (index === cells.length - 1 ? cell : cell.padEnd(widths[index]!)))
      .join('  ')

  const separator = widths.map((width) => '-'.repeat(width)).join('  ')
  return [formatLine(headers), separator, ...body.map(formatLine)].join('\n')
}
