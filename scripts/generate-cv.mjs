import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'

const jiti = createJiti(import.meta.url)
const { renderCvTypst } = await jiti.import(
  fileURLToPath(new URL('../src/features/profile/cv.ts', import.meta.url)),
)
const { validateProfile } = await jiti.import(
  fileURLToPath(new URL('../src/features/profile/model.ts', import.meta.url)),
)

const root = fileURLToPath(new URL('..', import.meta.url))
const profilePath = join(root, 'src/features/profile/profile.json')
const profile = JSON.parse(readFileSync(profilePath, 'utf8'))
validateProfile(profile)

const workDir = mkdtempSync(join(tmpdir(), 'portfolio-cv-'))
const typPath = join(workDir, 'cv.typ')
const outputPath = join(root, 'public/cv.pdf')
const tempPath = join(root, 'public', `.cv.${process.pid}.tmp.pdf`)

try {
  writeFileSync(typPath, renderCvTypst(profile))
  const result = spawnSync('typst', ['compile', typPath, tempPath], {
    cwd: root,
    stdio: 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1
  } else {
    renameSync(tempPath, outputPath)
  }
} finally {
  rmSync(workDir, { recursive: true, force: true })
  rmSync(tempPath, { force: true })
}
