import { describe, expect, it } from 'vitest'
import {
  categorizedStack,
  education,
  experience,
  personalInfo,
  profile,
  site,
} from '@/features/profile'
import {
  deriveProfileFacts,
  deriveSiteMeta,
  formatExperienceYears,
  validateProfile,
} from '@/features/profile/model'

describe('profile', () => {
  it('passes integrity validation', () => {
    expect(() => validateProfile(profile)).not.toThrow()
  })

  it('derives About Me facts in the expected order with one source per fact', () => {
    expect(deriveProfileFacts(profile, new Date(2026, 11, 14))).toEqual([
      { label: 'Experiencia', value: '1+ año laboral' },
      { label: 'Trayectoria', value: '5+ años construyendo' },
      { label: 'Stack', value: 'Laravel · Vue' },
      { label: 'Estudios', value: 'Ingeniería de Sistemas', ongoing: true },
      { label: 'Idiomas', value: 'Español nativo · Inglés B1' },
    ])
  })

  it('exposes the rendered facts and periods used by the page', () => {
    expect(personalInfo.facts.map((fact) => fact.label)).toEqual([
      'Experiencia',
      'Trayectoria',
      'Stack',
      'Estudios',
      'Idiomas',
    ])
    expect(experience[0]?.period).toBe('01/2025 – 05/2026')
    expect(experience[1]?.period).toBe('01/2022 – Actualidad')
    expect(education[0]?.period).toBe('2022 – Actualidad')
  })

  it('keeps every skill in the stack with an icon', () => {
    expect(categorizedStack.map((category) => category.title)).toEqual([
      'Backend',
      'Frontend',
      'Herramientas',
      'Arquitectura',
    ])
    const skills = categorizedStack.flatMap((category) => category.items)
    expect(skills).toHaveLength(profile.skills.items.length)
    expect(skills.map((skill) => skill.name)).toEqual(
      expect.arrayContaining(['Java', 'C#', 'Python']),
    )
    expect(skills.every((skill) => skill.icon)).toBe(true)
  })

  it('derives SEO metadata from the profile instead of duplicating it', () => {
    expect(site.name).toBe('Maycol Muñoz')
    expect(site.title).toBe('Maycol Muñoz — Desarrollador Full Stack')
    expect(site.description).toBe(profile.person.summary)
    expect(site.image).toBe('https://github.com/maycolmunoz.png?size=400')
    expect(site.social).toEqual(profile.person.links)
    expect(site.knowsAbout).toEqual(profile.skills.items.map((skill) => skill.name))
  })

  it('normalizes trailing slashes in the site URL', () => {
    for (const suffix of ['/', '//']) {
      const withSlash = structuredClone(profile)
      withSlash.site.url = `${profile.site.url}${suffix}`
      expect(deriveSiteMeta(withSlash).url).toBe(profile.site.url)
    }
  })

  it('calculates experience from structured dates', () => {
    const items = [
      {
        id: 'a',
        company: 'A',
        location: 'Remoto',
        role: 'Dev',
        start: '2024-01',
        end: '2024-06',
        bullets: ['x'],
      },
    ]
    expect(formatExperienceYears(items, new Date(2024, 5, 1))).toBe('Menos de 1 año')
    items[0]!.end = '2025-01'
    expect(formatExperienceYears(items, new Date(2025, 5, 1))).toBe('1+ año')
  })

  it('does not count overlapping experience periods twice', () => {
    const items = [
      {
        id: 'a',
        company: 'A',
        location: 'Remoto',
        role: 'Dev',
        start: '2024-07',
        end: '2025-12',
        bullets: ['x'],
      },
      {
        id: 'b',
        company: 'B',
        location: 'Remoto',
        role: 'Dev',
        start: '2025-01',
        end: '2025-06',
        bullets: ['x'],
      },
    ]
    expect(formatExperienceYears(items, new Date(2025, 11, 1))).toBe('1+ año')
  })

  it('rejects references to unknown skills', () => {
    const invalid = structuredClone(profile)
    invalid.person.primarySkills = ['missing']
    expect(() => validateProfile(invalid)).toThrow('missing')
  })
})
