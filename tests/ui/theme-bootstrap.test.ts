import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
const script = /<script>\s*([\s\S]*?)\s*<\/script>/.exec(html)?.[1]

function runThemeScript(options: {
  saved?: string
  storageError?: boolean
  prefersDark?: boolean
}) {
  const added: string[] = []
  runInNewContext(script ?? '', {
    localStorage: {
      getItem: () => {
        if (options.storageError) throw new Error('storage blocked')
        return options.saved ?? null
      },
    },
    window: { matchMedia: () => ({ matches: options.prefersDark ?? false }) },
    document: {
      documentElement: { classList: { add: (name: string) => added.push(name) } },
    },
  })
  return added
}

describe('theme bootstrap script', () => {
  it('uses the system dark preference when localStorage is blocked', () => {
    expect(runThemeScript({ storageError: true, prefersDark: true })).toContain('dark')
  })

  it('keeps a saved light preference over the system dark preference', () => {
    expect(runThemeScript({ saved: 'light', prefersDark: true })).not.toContain('dark')
  })
})
