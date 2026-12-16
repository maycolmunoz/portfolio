import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'

const root = fileURLToPath(new URL('..', import.meta.url))
const jiti = createJiti(import.meta.url)
const { renderTailoredCvTypst } = await jiti.import(
  fileURLToPath(new URL('../src/features/profile/cv.ts', import.meta.url)),
)
const { fullName, validateProfile } = await jiti.import(
  fileURLToPath(new URL('../src/features/profile/model.ts', import.meta.url)),
)
const profile = JSON.parse(readFileSync(join(root, 'src/features/profile/profile.json'), 'utf8'))
validateProfile(profile)

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8' })
  if (result.error) {
    throw new Error(`No se pudo ejecutar ${command}: ${result.error.message}`)
  }
  if (result.status !== 0) {
    const detail = (result.stderr || result.stdout || '').trim()
    throw new Error(`${command} falló${detail ? `: ${detail}` : ''}`)
  }
  return result
}

function displayUrl(url) {
  const parsed = new URL(url)
  return `${parsed.host.replace(/^www\./, '')}${parsed.pathname.replace(/\/$/, '')}`
}

function normalize(value) {
  return value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('es')
}

function verifyExtractedText(text, selection) {
  const haystack = normalize(text)
  function requireText(label, value) {
    if (!haystack.includes(normalize(value))) {
      throw new Error(`El texto del PDF no contiene ${label}: "${value}"`)
    }
  }

  const { person, site } = profile
  requireText('el nombre', fullName(profile))
  requireText('el correo', person.email)
  requireText('el perfil de LinkedIn', displayUrl(person.links.linkedin))
  requireText('el perfil de GitHub', displayUrl(person.links.github))
  requireText('el sitio web', `${site.url.replace(/\/$/, '')}/`)
  for (const heading of ['Perfil', 'Experiencia', 'Habilidades', 'Educación', 'Idiomas']) {
    requireText('la sección', heading)
  }
  if (selection.projectIds.length) requireText('la sección', 'Proyectos')

  const skills = new Map(profile.skills.items.map((skill) => [skill.id, skill]))
  for (const id of selection.skillIds) {
    const skill = skills.get(id)
    if (!skill) throw new Error(`opportunity CV: unknown skill id "${id}"`)
    requireText('la habilidad seleccionada', skill.name)
  }
  const projects = new Map(profile.projects.map((project) => [project.id, project]))
  for (const id of selection.projectIds) {
    const project = projects.get(id)
    if (!project) throw new Error(`opportunity CV: unknown project id "${id}"`)
    requireText('el proyecto seleccionado', project.title)
    requireText('la descripción del proyecto', project.description)
  }
}

function main() {
  const target = process.argv[2]
  if (!target) throw new Error('Uso: pnpm opportunity:cv <carpeta-oportunidad>')

  const opportunityDir = resolve(process.cwd(), target)
  const finalPdfPath = join(opportunityDir, 'cv.pdf')
  rmSync(finalPdfPath, { force: true })

  const selectionPath = join(opportunityDir, 'seleccion.json')
  if (!existsSync(selectionPath)) throw new Error(`No existe ${selectionPath}`)

  let selection
  try {
    selection = JSON.parse(readFileSync(selectionPath, 'utf8'))
  } catch (error) {
    throw new Error(
      `No se pudo leer seleccion.json: ${error instanceof Error ? error.message : String(error)}`,
    )
  }

  const typst = renderTailoredCvTypst(profile, selection)
  const workDir = mkdtempSync(join(tmpdir(), 'opportunity-cv-'))
  try {
    const typPath = join(workDir, 'cv.typ')
    const pdfPath = join(workDir, 'cv.pdf')
    writeFileSync(typPath, typst)
    run('typst', ['compile', typPath, pdfPath])

    const pages = /^Pages:\s+(\d+)\s*$/m.exec(run('pdfinfo', [pdfPath]).stdout)?.[1]
    if (!pages) throw new Error('pdfinfo no devolvió el número de páginas')
    if (Number(pages) !== 1) {
      throw new Error(
        `El CV ocupa ${pages} páginas; debe caber en una página. Quita habilidades o proyectos de seleccion.json.`,
      )
    }

    verifyExtractedText(run('pdftotext', [pdfPath, '-']).stdout, selection)
    copyFileSync(pdfPath, finalPdfPath)
    console.log(`CV generado: ${finalPdfPath} (1 página, texto verificado)`)
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

try {
  main()
} catch (error) {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}
