import { describe, expect, it } from 'vitest'
import { renderCvTypst } from '@/features/profile/cv'
import { profile } from '@/features/profile'

describe('renderCvTypst', () => {
  it('renders every profile section from the canonical data', () => {
    const typst = renderCvTypst(profile)

    expect(typst).toContain('MAYCOL MUÑOZ')
    expect(typst).toContain('Desarrollador Full Stack · Laravel + Vue')
    expect(typst).toContain(profile.person.summary)
    expect(typst).toContain('InnovaDev Solutions')
    expect(typst).toContain('01/2025 – 05/2026')
    expect(typst).toContain('#strong[Backend:]')
    expect(typst).toContain('Java')
    expect(typst).toContain('C\\#')
    expect(typst).toContain('Python')
    expect(typst).toContain('Ingeniería de Sistemas')
    expect(typst).toContain('Español nativo · Inglés B1')
  })

  it('escapes Typst markup from profile text', () => {
    const withMarkup = structuredClone(profile)
    withMarkup.person.summary = 'Uso C# y [corchetes] _guion_'
    expect(renderCvTypst(withMarkup)).toContain('Uso C\\# y \\[corchetes\\] \\_guion\\_')
  })
})
