import { existsSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { renderCvTypst } from '../src/features/profile/cv.ts'
import { profile } from '../src/features/profile/data.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const localTypst = join(root, 'node_modules/.bin/typst')
const typst = existsSync(localTypst) ? localTypst : 'typst'

const workDir = mkdtempSync(join(tmpdir(), 'portfolio-cv-'))
const typPath = join(workDir, 'cv.typ')
const outputPath = join(root, 'public/cv.pdf')
const tempPath = join(root, 'public', `.cv.${process.pid}.tmp.pdf`)

try {
  writeFileSync(typPath, renderCvTypst(profile))
  const result = spawnSync(typst, ['compile', typPath, tempPath], {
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
