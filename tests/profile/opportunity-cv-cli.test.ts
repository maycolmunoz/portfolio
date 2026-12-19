import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('../..', import.meta.url))
const script = join(root, 'scripts/opportunity-cv.ts')

function hasCommand(command: string, args: string[]): boolean {
  const result = spawnSync(command, args, { encoding: 'utf8' })
  return !result.error && result.status === 0
}

const hasPdfTools =
  hasCommand('typst', ['--version']) &&
  hasCommand('pdfinfo', ['-v']) &&
  hasCommand('pdftotext', ['-v'])

function withOpportunityDir(selection: unknown, run: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'opportunity-cv-test-'))
  writeFileSync(join(dir, 'seleccion.json'), JSON.stringify(selection))
  try {
    run(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function runScript(dir: string, env: NodeJS.ProcessEnv = process.env) {
  return spawnSync(process.execPath, [script, dir], { cwd: root, encoding: 'utf8', env })
}

describe('opportunity-cv script', () => {
  it('removes a stale cv.pdf when seleccion.json is missing', () => {
    const dir = mkdtempSync(join(tmpdir(), 'opportunity-cv-test-'))
    try {
      writeFileSync(join(dir, 'cv.pdf'), 'stale')
      const result = runScript(dir)
      expect(result.status).not.toBe(0)
      expect(`${result.stdout}${result.stderr}`).toContain('seleccion.json')
      expect(existsSync(join(dir, 'cv.pdf'))).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('fails before compiling when the selection has an unknown skill', () => {
    withOpportunityDir({ skillIds: ['missing'], projectIds: [] }, (dir) => {
      const result = runScript(dir)
      expect(result.status).not.toBe(0)
      expect(`${result.stdout}${result.stderr}`).toContain('missing')
      expect(existsSync(join(dir, 'cv.pdf'))).toBe(false)
    })
  })

  it.skipIf(!hasPdfTools)('writes a verified one-page PDF for a valid selection', () => {
    withOpportunityDir(
      { skillIds: ['vue', 'laravel', 'tailwind'], projectIds: ['orion'] },
      (dir) => {
        const result = runScript(dir)
        expect(result.status).toBe(0)
        expect(`${result.stdout}${result.stderr}`).toContain('1 página')

        const pdfPath = join(dir, 'cv.pdf')
        expect(existsSync(pdfPath)).toBe(true)
        const info = spawnSync('pdfinfo', [pdfPath], { encoding: 'utf8' })
        expect(info.stdout).toMatch(/Pages:\s+1\b/)
        const text = spawnSync('pdftotext', [pdfPath, '-'], { encoding: 'utf8' }).stdout
        expect(text).toContain(
          JSON.parse(readFileSync(join(root, 'src/features/profile/profile.json'), 'utf8')).person
            .email,
        )
        expect(text).toContain('Laravel')
        expect(text).toContain('Vue')
        expect(text).toContain('Orion')
        expect(text).not.toContain('Aventuro')
      },
    )
  })

  it.skipIf(!hasPdfTools || process.platform === 'win32')(
    'creates cv.pdf with owner-only permissions',
    () => {
      withOpportunityDir({ skillIds: ['laravel'], projectIds: [] }, (dir) => {
        const result = runScript(dir)
        expect(result.status, result.stderr).toBe(0)
        expect(statSync(join(dir, 'cv.pdf')).mode & 0o777).toBe(0o600)
      })
    },
  )

  it.skipIf(!hasPdfTools)('rejects a CV that exceeds one page without leaving cv.pdf', () => {
    const fakeBin = mkdtempSync(join(tmpdir(), 'opportunity-fake-bin-'))
    writeFileSync(join(fakeBin, 'pdfinfo'), '#!/bin/sh\necho "Pages: 2"\n')
    chmodSync(join(fakeBin, 'pdfinfo'), 0o755)
    try {
      withOpportunityDir({ skillIds: ['laravel'], projectIds: [] }, (dir) => {
        const result = runScript(dir, {
          ...process.env,
          PATH: `${fakeBin}:${process.env.PATH ?? ''}`,
        })
        expect(result.status).not.toBe(0)
        expect(`${result.stdout}${result.stderr}`).toMatch(/una página/i)
        expect(existsSync(join(dir, 'cv.pdf'))).toBe(false)
      })
    } finally {
      rmSync(fakeBin, { recursive: true, force: true })
    }
  })

  it.skipIf(!hasPdfTools)('rejects a CV when text extraction fails without leaving cv.pdf', () => {
    const fakeBin = mkdtempSync(join(tmpdir(), 'opportunity-fake-bin-'))
    writeFileSync(join(fakeBin, 'pdftotext'), '#!/bin/sh\nexit 1\n')
    chmodSync(join(fakeBin, 'pdftotext'), 0o755)
    try {
      withOpportunityDir({ skillIds: ['laravel'], projectIds: [] }, (dir) => {
        const result = runScript(dir, {
          ...process.env,
          PATH: `${fakeBin}:${process.env.PATH ?? ''}`,
        })
        expect(result.status).not.toBe(0)
        expect(`${result.stdout}${result.stderr}`).toContain('pdftotext')
        expect(existsSync(join(dir, 'cv.pdf'))).toBe(false)
      })
    } finally {
      rmSync(fakeBin, { recursive: true, force: true })
    }
  })
})
