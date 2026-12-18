import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { renderCvTypst } from '@/features/profile/cv'
import { profile } from '@/features/profile'

const root = fileURLToPath(new URL('../..', import.meta.url))
const typstBin = join(root, 'node_modules/.bin/typst')

describe('renderCvTypst', () => {
  it('renders every profile section from the canonical data', () => {
    const typst = renderCvTypst(profile)

    expect(typst).toContain('MAYCOL MUÑOZ')
    expect(typst).toContain('Desarrollador Full Stack · Laravel + Vue')
    expect(typst).toContain(profile.person.summary)
    expect(typst).toContain('InnovaDev Solutions')
    expect(typst).toContain('01/2025 – 05/2026')
    expect(typst).toContain('#strong("Backend:")')
    expect(typst).toContain('Java')
    expect(typst).toContain('C#')
    expect(typst).toContain('Python')
    expect(typst).toContain('Ingeniería de Sistemas')
    expect(typst).toContain('Español nativo · Inglés B1')
  })

  it('renders profile text as literal strings, not Typst markup', () => {
    const withMarkup = structuredClone(profile)
    withMarkup.person.summary = 'Uso C# y [corchetes] _guion_ // no es comentario'
    expect(renderCvTypst(withMarkup)).toContain(
      '#("Uso C# y [corchetes] _guion_ // no es comentario")',
    )
  })

  // The template asserts one page, so a successful compile proves the CV fits.
  it.skipIf(!existsSync(typstBin))('compiles to a single page', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cv-test-'))
    try {
      const typPath = join(dir, 'cv.typ')
      const pdfPath = join(dir, 'cv.pdf')
      writeFileSync(typPath, renderCvTypst(profile))
      const result = spawnSync(typstBin, ['compile', typPath, pdfPath], { encoding: 'utf8' })
      expect(result.status, result.stderr).toBe(0)
      expect(existsSync(pdfPath)).toBe(true)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
