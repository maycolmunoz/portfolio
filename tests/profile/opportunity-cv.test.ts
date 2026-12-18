import { describe, expect, it } from 'vitest'
import {
  renderTailoredCvTypst,
  validateOpportunityCvSelection,
  type OpportunityCvSelection,
} from '@/features/profile/cv'
import { profile } from '@/features/profile'

const selection: OpportunityCvSelection = {
  skillIds: ['vue', 'laravel', 'tailwind'],
  projectIds: ['orion'],
}

describe('opportunity CV selection', () => {
  it('renders only the selected skills and projects in the requested order', () => {
    const before = structuredClone(profile)
    const typst = renderTailoredCvTypst(profile, selection)

    expect(typst.indexOf('#strong("Frontend:") #("Vue, Tailwind CSS")')).toBeGreaterThan(-1)
    expect(typst.indexOf('#strong("Backend:") #("Laravel")')).toBeGreaterThan(
      typst.indexOf('#strong("Frontend:") #("Vue, Tailwind CSS")'),
    )
    expect(typst).not.toContain('PHP, Laravel')
    expect(typst).not.toContain('Java')
    expect(typst).not.toContain('React')
    expect(typst).toContain('#section("Proyectos")')
    expect(typst).toContain('Orion')
    expect(typst).toContain(profile.projects[0]!.description)
    expect(typst).not.toContain('Aventuro')
    expect(typst).not.toContain('Comprana')
    expect(typst).toContain('InnovaDev Solutions')
    expect(typst).toContain('Ingeniería de Sistemas')
    expect(typst).toContain('Español nativo · Inglés B1')
    expect(profile).toEqual(before)
  })

  it('omits the projects section when no project is selected', () => {
    const typst = renderTailoredCvTypst(profile, {
      skillIds: ['laravel'],
      projectIds: [],
    })

    expect(typst).not.toContain('#section("Proyectos")')
    expect(typst).not.toContain('Orion')
    expect(typst).toContain('#strong("Backend:") #("Laravel")')
  })

  it('rejects malformed, duplicate or unknown ids', () => {
    const invalidSelections: unknown[] = [
      null,
      { skillIds: ['laravel'] },
      { skillIds: [], projectIds: [] },
      { skillIds: ['missing'], projectIds: [] },
      { skillIds: ['laravel', 'laravel'], projectIds: [] },
      { skillIds: ['laravel'], projectIds: ['missing'] },
      { skillIds: ['laravel'], projectIds: ['orion', 'orion'] },
      { skillIds: [1], projectIds: [] },
    ]

    for (const invalid of invalidSelections) {
      expect(() =>
        validateOpportunityCvSelection(profile, invalid as OpportunityCvSelection),
      ).toThrow()
    }
  })

  it('validates the selection before rendering', () => {
    expect(() => renderTailoredCvTypst(profile, { skillIds: ['missing'], projectIds: [] })).toThrow(
      /missing/,
    )
  })
})
