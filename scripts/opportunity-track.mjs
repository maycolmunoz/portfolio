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
import { createJiti } from 'jiti'

const root = fileURLToPath(new URL('..', import.meta.url))
const jiti = createJiti(import.meta.url)
const {
  OPPORTUNITY_STATUSES,
  addOpportunity,
  formatOpportunitiesTable,
  parseOpportunities,
  serializeOpportunities,
  updateOpportunity,
} = await jiti.import(
  fileURLToPath(new URL('../src/features/opportunities/tracker.ts', import.meta.url)),
)

const trackerFile = process.env.OPPORTUNITY_TRACKER_FILE
  ? resolve(process.cwd(), process.env.OPPORTUNITY_TRACKER_FILE)
  : join(root, '.private', 'oportunidades.csv')

const USAGE = `Uso:
  pnpm opportunity:track [list] [--todas]
  pnpm opportunity:track add <carpeta> --modo <empleo|cliente> --organizacion <texto> --rol <texto> [--estado <estado>] [--proximo-paso <texto>] [--fecha <YYYY-MM-DD>] [--fuente <texto>] [--contacto <texto>] [--resultado <texto>]
  pnpm opportunity:track add <carpeta> --json <registro.json>
  pnpm opportunity:track update <id> [--modo <empleo|cliente>] [--organizacion <texto>] [--rol <texto>] [--fuente <texto>] [--estado <estado>] [--proximo-paso <texto>] [--fecha <YYYY-MM-DD>] [--contacto <texto>] [--resultado <texto>]

Estados: ${OPPORTUNITY_STATUSES.join(', ')}`

const UPDATE_FLAGS = {
  '--modo': 'mode',
  '--organizacion': 'organization',
  '--rol': 'role',
  '--fuente': 'source',
  '--estado': 'status',
  '--proximo-paso': 'nextStep',
  '--fecha': 'followUpDate',
  '--contacto': 'contact',
  '--resultado': 'outcome',
}

const JSON_FIELDS = {
  modo: 'mode',
  organizacion: 'organization',
  rol: 'role',
  fuente: 'source',
  estado: 'status',
  proximo_paso: 'nextStep',
  fecha: 'followUpDate',
  contacto: 'contact',
  resultado: 'outcome',
}

function readRows() {
  if (!existsSync(trackerFile)) return []
  return parseOpportunities(readFileSync(trackerFile, 'utf8'))
}

function writeRows(rows) {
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

function parseFlags(args, allowedFlags) {
  const flags = {}
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index]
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

function metadataFromJson(fileArg) {
  const file = resolve(process.cwd(), fileArg)
  let data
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
  const unknownKeys = Object.keys(data).filter((key) => !(key in JSON_FIELDS))
  if (unknownKeys.length) {
    throw new Error(`Campos desconocidos en el JSON: ${unknownKeys.join(', ')}`)
  }
  for (const [key, value] of Object.entries(data)) {
    if (typeof value !== 'string') {
      throw new Error(`El campo "${key}" del JSON debe ser texto`)
    }
  }
  return {
    mode: data.modo ?? '',
    organization: data.organizacion ?? '',
    role: data.rol ?? '',
    source: data.fuente ?? '',
    status: data.estado ?? 'evaluada',
    nextStep: data.proximo_paso ?? '',
    followUpDate: data.fecha ?? '',
    contact: data.contacto ?? '',
    outcome: data.resultado ?? '',
  }
}

function todayIso(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addCommand(args) {
  const [folderArg, ...flagArgs] = args
  if (!folderArg) throw new Error('Falta la carpeta de la oportunidad')
  const folder = resolve(process.cwd(), folderArg)
  if (!existsSync(folder) || !statSync(folder).isDirectory()) {
    throw new Error(`No existe la carpeta ${folder}`)
  }

  const flags = parseFlags(flagArgs, ['--json', ...Object.keys(UPDATE_FLAGS)])
  let opportunity

  if ('--json' in flags) {
    if (Object.keys(flags).length > 1) {
      throw new Error('Usa --json solo, sin otras opciones')
    }
    opportunity = { id: basename(folder), ...metadataFromJson(flags['--json']) }
  } else {
    for (const required of ['--modo', '--organizacion', '--rol']) {
      if (!(required in flags)) throw new Error(`Falta la opción ${required}`)
    }
    opportunity = {
      id: basename(folder),
      mode: flags['--modo'],
      organization: flags['--organizacion'],
      role: flags['--rol'],
      source: flags['--fuente'] ?? '',
      status: flags['--estado'] ?? 'evaluada',
      nextStep: flags['--proximo-paso'] ?? '',
      followUpDate: flags['--fecha'] ?? '',
      contact: flags['--contacto'] ?? '',
      outcome: flags['--resultado'] ?? '',
    }
  }

  writeRows(addOpportunity(readRows(), opportunity))
  console.log(`Oportunidad registrada: ${opportunity.id}`)
}

function updateCommand(args) {
  const [id, ...flagArgs] = args
  if (!id) throw new Error('Falta el id de la oportunidad')
  const flags = parseFlags(flagArgs, Object.keys(UPDATE_FLAGS))
  if (Object.keys(flags).length === 0) throw new Error('No indicaste cambios para actualizar')

  const changes = Object.fromEntries(
    Object.entries(flags).map(([flag, value]) => [UPDATE_FLAGS[flag], value]),
  )
  writeRows(updateOpportunity(readRows(), id, changes))
  console.log(`Oportunidad actualizada: ${id}`)
}

function listCommand(args) {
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
