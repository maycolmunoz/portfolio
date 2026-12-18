import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  OPPORTUNITY_STATUSES,
  addOpportunity,
  formatOpportunitiesTable,
  parseOpportunities,
  serializeOpportunities,
  updateOpportunity,
  type Opportunity,
  type OpportunityChanges,
} from './tracker.ts'

const root = fileURLToPath(new URL('..', import.meta.url))

const trackerFile = process.env.OPPORTUNITY_TRACKER_FILE
  ? resolve(process.cwd(), process.env.OPPORTUNITY_TRACKER_FILE)
  : join(root, '.private', 'oportunidades.csv')

const USAGE = `Uso:
  pnpm opportunity:track [list] [--todas]
  pnpm opportunity:track add <carpeta> --modo <empleo|cliente> --organizacion <texto> --rol <texto> [--estado <estado>] [--proximo-paso <texto>] [--fecha <YYYY-MM-DD>] [--fuente <texto>] [--contacto <texto>] [--resultado <texto>]
  pnpm opportunity:track add <carpeta> --json <registro.json>
  pnpm opportunity:track update <id> [--modo <empleo|cliente>] [--organizacion <texto>] [--rol <texto>] [--fuente <texto>] [--estado <estado>] [--proximo-paso <texto>] [--fecha <YYYY-MM-DD>] [--contacto <texto>] [--resultado <texto>]

Estados: ${OPPORTUNITY_STATUSES.join(', ')}`

const FIELDS = [
  { key: 'mode', flag: '--modo', json: 'modo' },
  { key: 'organization', flag: '--organizacion', json: 'organizacion' },
  { key: 'role', flag: '--rol', json: 'rol' },
  { key: 'source', flag: '--fuente', json: 'fuente' },
  { key: 'status', flag: '--estado', json: 'estado' },
  { key: 'nextStep', flag: '--proximo-paso', json: 'proximo_paso' },
  { key: 'followUpDate', flag: '--fecha', json: 'fecha' },
  { key: 'contact', flag: '--contacto', json: 'contacto' },
  { key: 'outcome', flag: '--resultado', json: 'resultado' },
] as const

type FieldKey = (typeof FIELDS)[number]['key']

const ALL_FLAGS = FIELDS.map((field) => field.flag)
const JSON_KEYS = new Map<string, FieldKey>(FIELDS.map((field) => [field.json, field.key]))

const DEFAULT_FIELDS: Record<FieldKey, string> = {
  mode: '',
  organization: '',
  role: '',
  source: '',
  status: 'evaluada',
  nextStep: '',
  followUpDate: '',
  contact: '',
  outcome: '',
}

function readRows(): Opportunity[] {
  if (!existsSync(trackerFile)) return []
  return parseOpportunities(readFileSync(trackerFile, 'utf8'))
}

function writeRows(rows: Opportunity[]) {
  const directory = dirname(trackerFile)
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  const tempFile = join(directory, `.${basename(trackerFile)}.${process.pid}.tmp`)
  try {
    writeFileSync(tempFile, serializeOpportunities(rows), { mode: 0o600 })
    renameSync(tempFile, trackerFile)
  } finally {
    rmSync(tempFile, { force: true })
  }
}

function parseFlags(args: string[], allowedFlags: readonly string[]): Record<string, string> {
  const flags: Record<string, string> = {}
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index]!
    if (!flag.startsWith('--') || !allowedFlags.includes(flag)) {
      throw new Error(`Opción desconocida: ${flag}`)
    }
    const value = args[index + 1]
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`Falta el valor de ${flag}`)
    }
    flags[flag] = value
    index += 1
  }
  return flags
}

function metadataFromJson(fileArg: string): Record<FieldKey, string> {
  const file = resolve(process.cwd(), fileArg)
  let data: unknown
  try {
    data = JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(
      `No se pudo leer el JSON ${file}: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('El JSON debe ser un objeto')
  }
  const record = data as Record<string, unknown>
  const unknownKeys = Object.keys(record).filter((key) => !JSON_KEYS.has(key))
  if (unknownKeys.length) {
    throw new Error(`Campos desconocidos en el JSON: ${unknownKeys.join(', ')}`)
  }
  const fields = { ...DEFAULT_FIELDS }
  for (const [key, value] of Object.entries(record)) {
    if (typeof value !== 'string') {
      throw new Error(`El campo "${key}" del JSON debe ser texto`)
    }
    fields[JSON_KEYS.get(key)!] = value
  }
  return fields
}

function fieldsFromFlags(flags: Record<string, string>): Record<FieldKey, string> {
  const fields = { ...DEFAULT_FIELDS }
  for (const field of FIELDS) {
    const value = flags[field.flag]
    if (value !== undefined) fields[field.key] = value
  }
  return fields
}

function todayIso(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addCommand(args: string[]) {
  const [folderArg, ...flagArgs] = args
  if (!folderArg) throw new Error('Falta la carpeta de la oportunidad')
  const folder = resolve(process.cwd(), folderArg)
  if (!existsSync(folder) || !statSync(folder).isDirectory()) {
    throw new Error(`No existe la carpeta ${folder}`)
  }

  const flags = parseFlags(flagArgs, ['--json', ...ALL_FLAGS])
  let fields: Record<FieldKey, string>

  if ('--json' in flags) {
    if (Object.keys(flags).length > 1) {
      throw new Error('Usa --json solo, sin otras opciones')
    }
    fields = metadataFromJson(flags['--json']!)
  } else {
    for (const required of ['--modo', '--organizacion', '--rol']) {
      if (!(required in flags)) throw new Error(`Falta la opción ${required}`)
    }
    fields = fieldsFromFlags(flags)
  }

  const opportunity = { id: basename(folder), ...fields } as Opportunity
  writeRows(addOpportunity(readRows(), opportunity))
  console.log(`Oportunidad registrada: ${opportunity.id}`)
}

function updateCommand(args: string[]) {
  const [id, ...flagArgs] = args
  if (!id) throw new Error('Falta el id de la oportunidad')
  const flags = parseFlags(flagArgs, ALL_FLAGS)
  if (Object.keys(flags).length === 0) throw new Error('No indicaste cambios para actualizar')

  const changes = Object.fromEntries(
    FIELDS.flatMap((field) => {
      const value = flags[field.flag]
      return value === undefined ? [] : [[field.key, value]]
    }),
  ) as OpportunityChanges
  writeRows(updateOpportunity(readRows(), id, changes))
  console.log(`Oportunidad actualizada: ${id}`)
}

function listCommand(args: string[]) {
  let includeClosed = false
  for (const arg of args) {
    if (arg !== '--todas') throw new Error(`Opción desconocida: ${arg}`)
    includeClosed = true
  }
  console.log(formatOpportunitiesTable(readRows(), todayIso(), { includeClosed }))
}

function main() {
  const argv = process.argv.slice(2)
  const [command, ...args] = argv

  if (command === '--help' || command === '-h') {
    console.log(USAGE)
  } else if (command === 'add') {
    addCommand(args)
  } else if (command === 'update') {
    updateCommand(args)
  } else if (command === undefined || command === 'list' || command.startsWith('--')) {
    listCommand(command === 'list' ? args : argv)
  } else {
    throw new Error(`Comando desconocido: ${command}. Usa --help para ver la ayuda.`)
  }
}

try {
  main()
} catch (error) {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}
