/// <reference types="node" />
import {
  existsSync,
  mkdirSync,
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
const script = join(root, 'scripts/opportunity-track.mjs')

function withTracker(run: (context: { folder: string; trackerFile: string }) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'opportunity-track-test-'))
  const folder = join(dir, 'oportunidades', '2026-12-16-acme')
  const trackerFile = join(dir, 'seguimiento.csv')
  mkdirSync(folder, { recursive: true })
  try {
    run({ folder, trackerFile })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function runCli(args: string[], trackerFile: string) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, OPPORTUNITY_TRACKER_FILE: trackerFile },
  })
}

describe('opportunity-track CLI', () => {
  it('adds, lists, updates and closes opportunities through the CSV file', () => {
    withTracker(({ folder, trackerFile }) => {
      const added = runCli(
        [
          'add',
          folder,
          '--modo',
          'empleo',
          '--organizacion',
          'Acme, S.A.S.',
          '--rol',
          'Backend Laravel',
          '--estado',
          'evaluada',
          '--proximo-paso',
          'Revisar y postular',
          '--fecha',
          '2000-01-01',
          '--fuente',
          'https://example.com/vacante',
          '--contacto',
          'rrhh@acme.test',
        ],
        trackerFile,
      )
      expect(added.status).toBe(0)
      expect(added.stdout).toContain('2026-12-16-acme')
      expect(existsSync(trackerFile)).toBe(true)

      const listed = runCli(['list'], trackerFile)
      expect(listed.status).toBe(0)
      expect(listed.stdout).toContain('Acme, S.A.S.')
      expect(listed.stdout).toContain('(vencida)')
      expect(listed.stdout).toContain('Revisar y postular')

      const updated = runCli(
        [
          'update',
          '2026-12-16-acme',
          '--modo',
          'cliente',
          '--estado',
          'enviada',
          '--proximo-paso',
          'Hacer seguimiento',
          '--fecha',
          '2999-12-31',
        ],
        trackerFile,
      )
      expect(updated.status).toBe(0)

      const listedAgain = runCli([], trackerFile)
      expect(listedAgain.status).toBe(0)
      expect(listedAgain.stdout).toContain('cliente')
      expect(listedAgain.stdout).toContain('enviada')
      expect(listedAgain.stdout).toContain('Hacer seguimiento')
      expect(listedAgain.stdout).not.toContain('(vencida)')

      const closed = runCli(
        [
          'update',
          '2026-12-16-acme',
          '--estado',
          'ganada',
          '--fecha',
          '',
          '--resultado',
          'Oferta aceptada',
        ],
        trackerFile,
      )
      expect(closed.status).toBe(0)

      const openList = runCli([], trackerFile)
      expect(openList.status).toBe(0)
      expect(openList.stdout).toContain('No hay oportunidades abiertas')

      const allList = runCli(['list', '--todas'], trackerFile)
      expect(allList.status).toBe(0)
      expect(allList.stdout).toContain('2026-12-16-acme')
      expect(allList.stdout).toContain('ganada')

      expect(readFileSync(trackerFile, 'utf8')).toContain('Oferta aceptada')
    })
  })

  it('adds an opportunity from registro.json without interpolating source text into the shell', () => {
    withTracker(({ folder, trackerFile }) => {
      const metadataPath = join(folder, 'registro.json')
      writeFileSync(
        metadataPath,
        JSON.stringify({
          modo: 'empleo',
          organizacion: 'Acme "$(touch pwned)" `id`',
          rol: 'Backend; rm -rf /',
          estado: 'evaluada',
          proximo_paso: 'Revisar "oferta"',
          fuente: 'https://example.com/?a=1&b=2',
        }),
      )

      const added = runCli(['add', folder, '--json', metadataPath], trackerFile)
      expect(added.status).toBe(0)

      const listed = runCli(['list', '--todas'], trackerFile)
      expect(listed.status).toBe(0)
      expect(listed.stdout).toContain('Acme "$(touch pwned)" `id`')
      expect(listed.stdout).toContain('Backend; rm -rf /')
    })
  })

  it('creates the tracker file with owner-only permissions', () => {
    if (process.platform === 'win32') return

    withTracker(({ folder, trackerFile }) => {
      const added = runCli(
        ['add', folder, '--modo', 'empleo', '--organizacion', 'Acme', '--rol', 'Backend'],
        trackerFile,
      )
      expect(added.status).toBe(0)
      expect(statSync(trackerFile).mode & 0o777).toBe(0o600)
    })
  })

  it('rejects a flag followed by another flag as a missing value', () => {
    withTracker(({ folder, trackerFile }) => {
      const added = runCli(
        ['add', folder, '--modo', 'empleo', '--organizacion', 'Acme', '--rol', 'Backend'],
        trackerFile,
      )
      expect(added.status).toBe(0)
      const before = readFileSync(trackerFile, 'utf8')

      const updated = runCli(
        ['update', '2026-12-16-acme', '--proximo-paso', '--estado'],
        trackerFile,
      )
      expect(updated.status).not.toBe(0)
      expect(readFileSync(trackerFile, 'utf8')).toBe(before)
    })
  })

  it('does not overwrite a corrupt tracker file', () => {
    withTracker(({ folder, trackerFile }) => {
      writeFileSync(trackerFile, 'id,modo\nbasura\n')
      const before = readFileSync(trackerFile, 'utf8')

      const added = runCli(
        ['add', folder, '--modo', 'empleo', '--organizacion', 'Acme', '--rol', 'Backend'],
        trackerFile,
      )
      expect(added.status).not.toBe(0)

      const updated = runCli(['update', 'cualquiera', '--estado', 'enviada'], trackerFile)
      expect(updated.status).not.toBe(0)
      expect(readFileSync(trackerFile, 'utf8')).toBe(before)
    })
  })

  it('rejects duplicate ids, missing folders and unknown ids without overwriting data', () => {
    withTracker(({ folder, trackerFile }) => {
      const addArgs = [
        'add',
        folder,
        '--modo',
        'cliente',
        '--organizacion',
        'Cliente',
        '--rol',
        'Panel web',
      ]

      expect(runCli(addArgs, trackerFile).status).toBe(0)
      const before = readFileSync(trackerFile, 'utf8')

      const duplicate = runCli(addArgs, trackerFile)
      expect(duplicate.status).not.toBe(0)
      expect(`${duplicate.stdout}${duplicate.stderr}`).toMatch(/duplicad/i)
      expect(readFileSync(trackerFile, 'utf8')).toBe(before)

      const missingFolder = runCli(
        ['add', join(folder, 'no-existe'), '--modo', 'empleo', '--organizacion', 'X', '--rol', 'Y'],
        trackerFile,
      )
      expect(missingFolder.status).not.toBe(0)
      expect(readFileSync(trackerFile, 'utf8')).toBe(before)

      const missingId = runCli(['update', 'no-existe', '--estado', 'enviada'], trackerFile)
      expect(missingId.status).not.toBe(0)
      expect(`${missingId.stdout}${missingId.stderr}`).toContain('no-existe')
      expect(readFileSync(trackerFile, 'utf8')).toBe(before)
    })
  })
})
