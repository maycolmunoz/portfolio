export interface ProfileFact {
  label: string
  value: string
  ongoing?: boolean
}

export interface ProfileLanguage {
  id: string
  name: string
  level: string
}

export interface ProfilePerson {
  firstName: string
  lastName: string
  role: string
  summary: string
  email: string
  links: {
    github: string
    linkedin: string
    x: string
  }
  primarySkills: string[]
  languages: ProfileLanguage[]
}

export interface SiteConfig {
  url: string
  locale: string
  twitterCard: string
  imageWidth: number
  imageHeight: number
}

export interface SkillCategory {
  id: string
  title: string
}

export interface Skill {
  id: string
  name: string
  category: string
}

export interface ExperienceItem {
  id: string
  employment?: boolean
  company: string
  location: string
  role: string
  start: string
  end: string | null
  bullets: string[]
  testimonial?: {
    quote: string
    source: string
  }
}

export interface EducationItem {
  id: string
  title: string
  institution: string
  start: string
  end: string | null
  description: string
}

export interface Project {
  id: string
  title: string
  stars: number
  image?: string
  description: string
  repository: string
  link?: string
}

export interface Profile {
  person: ProfilePerson
  site: SiteConfig
  skills: {
    categories: SkillCategory[]
    items: Skill[]
  }
  experience: ExperienceItem[]
  education: EducationItem[]
  projects: Project[]
}

export interface SiteMeta {
  url: string
  name: string
  title: string
  description: string
  image: string
  imageWidth: number
  imageHeight: number
  locale: string
  twitterCard: string
  jobTitle: string
  knowsAbout: string[]
  social: ProfilePerson['links']
}

const DATE_POINT_RE = /^\d{4}(?:-(?:0[1-9]|1[0-2]))?$/

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0
}

function assertUniqueIds(kind: string, items: { id: string }[]) {
  const ids = new Set<string>()
  for (const item of items) {
    if (!isNonEmpty(item.id)) throw new Error(`profile: ${kind} has an empty id`)
    if (ids.has(item.id)) throw new Error(`profile: duplicate ${kind} id "${item.id}"`)
    ids.add(item.id)
  }
}

function assertDatePoints(
  kind: string,
  items: { id: string; start: string; end: string | null }[],
) {
  for (const item of items) {
    if (!DATE_POINT_RE.test(item.start)) {
      throw new Error(`profile: ${kind} "${item.id}" has invalid start "${item.start}"`)
    }
    if (item.end !== null && !DATE_POINT_RE.test(item.end)) {
      throw new Error(`profile: ${kind} "${item.id}" has invalid end "${item.end}"`)
    }
    if (item.end !== null && item.end < item.start) {
      throw new Error(`profile: ${kind} "${item.id}" ends before it starts`)
    }
  }
}

export function validateProfile(profile: Profile): void {
  const { person, site, skills, experience, education, projects } = profile

  if (
    !isNonEmpty(person.firstName) ||
    !isNonEmpty(person.lastName) ||
    !isNonEmpty(person.role) ||
    !isNonEmpty(person.summary) ||
    !person.email.includes('@')
  ) {
    throw new Error('profile: person has missing identity or contact data')
  }
  for (const [network, url] of Object.entries(person.links)) {
    new URL(url)
    if (!isNonEmpty(network)) throw new Error('profile: invalid social link')
  }
  new URL(site.url)
  if (!person.languages.length) throw new Error('profile: person has no languages')

  assertUniqueIds('category', skills.categories)
  assertUniqueIds('skill', skills.items)
  const categoryIds = new Set(skills.categories.map((category) => category.id))
  const skillIds = new Set(skills.items.map((skill) => skill.id))
  for (const skill of skills.items) {
    if (!isNonEmpty(skill.name) || !categoryIds.has(skill.category)) {
      throw new Error(`profile: skill "${skill.id}" has invalid data`)
    }
  }
  for (const skillId of person.primarySkills) {
    if (!skillIds.has(skillId)) {
      throw new Error(`profile: unknown primary skill "${skillId}"`)
    }
  }

  assertUniqueIds('experience', experience)
  assertDatePoints('experience', experience)
  assertUniqueIds('education', education)
  assertDatePoints('education', education)
  if (education.filter((item) => item.end === null).length > 1) {
    throw new Error('profile: more than one ongoing education item')
  }
  assertUniqueIds('project', projects)
}

export function fullName(profile: Profile): string {
  return `${profile.person.firstName} ${profile.person.lastName}`
}

export function githubHandle(profile: Profile): string {
  const segments = new URL(profile.person.links.github).pathname.split('/').filter(Boolean)
  const handle = segments.at(-1)
  if (!handle) throw new Error('profile: GitHub link has no username')
  return handle
}

export function avatarUrl(profile: Profile, size: number): string {
  return `https://github.com/${githubHandle(profile)}.png?size=${size}`
}

/** Base URL without a trailing slash, so callers can append `/` safely. */
export function siteUrl(profile: Profile): string {
  return profile.site.url.replace(/\/+$/, '')
}

export function deriveSiteMeta(profile: Profile): SiteMeta {
  const name = fullName(profile)
  return {
    url: siteUrl(profile),
    name,
    title: `${name} — ${profile.person.role}`,
    description: profile.person.summary,
    image: avatarUrl(profile, profile.site.imageWidth),
    imageWidth: profile.site.imageWidth,
    imageHeight: profile.site.imageHeight,
    locale: profile.site.locale,
    twitterCard: profile.site.twitterCard,
    jobTitle: profile.person.role,
    knowsAbout: profile.skills.items.map((skill) => skill.name),
    social: profile.person.links,
  }
}

export function getPrimarySkills(profile: Profile): Skill[] {
  const skills = new Map(profile.skills.items.map((skill) => [skill.id, skill]))
  return profile.person.primarySkills.map((id) => {
    const skill = skills.get(id)
    if (!skill) throw new Error(`profile: unknown primary skill "${id}"`)
    return skill
  })
}

function formatDatePoint(point: string): string {
  if (point.length === 4) return point
  return `${point.slice(5)}/${point.slice(0, 4)}`
}

export function formatPeriod(start: string, end: string | null): string {
  return `${formatDatePoint(start)} – ${end === null ? 'Actualidad' : formatDatePoint(end)}`
}

function monthIndex(point: string): number {
  const [year, month] = point.split('-').map(Number)
  return (year ?? 0) * 12 + ((month ?? 1) - 1)
}

export function formatExperienceYears(items: ExperienceItem[], now = new Date()): string {
  const currentMonth = now.getFullYear() * 12 + now.getMonth()
  const ranges = items
    .map(
      (item) =>
        [monthIndex(item.start), item.end === null ? currentMonth : monthIndex(item.end)] as const,
    )
    .filter(([start, end]) => end >= start)
    .sort(([a], [b]) => a - b)

  let months = 0
  let rangeStart = -1
  let rangeEnd = -1
  for (const [start, end] of ranges) {
    if (rangeStart === -1) {
      rangeStart = start
      rangeEnd = end
    } else if (start <= rangeEnd + 1) {
      rangeEnd = Math.max(rangeEnd, end)
    } else {
      months += rangeEnd - rangeStart + 1
      rangeStart = start
      rangeEnd = end
    }
  }
  if (rangeStart !== -1) months += rangeEnd - rangeStart + 1

  const years = Math.floor(months / 12)
  if (years < 1) return 'Menos de 1 año'
  return `${years}+ ${years === 1 ? 'año' : 'años'}`
}

export function formatLanguages(profile: Profile): string {
  return profile.person.languages
    .map((language) => `${language.name} ${language.level}`)
    .join(' · ')
}

export function deriveProfileFacts(profile: Profile, now = new Date()): ProfileFact[] {
  const currentEducation = profile.education.find((item) => item.end === null)
  const employment = profile.experience.filter((item) => item.employment !== false)
  const facts: ProfileFact[] = [
    { label: 'Experiencia', value: `${formatExperienceYears(employment, now)} laboral` },
    {
      label: 'Trayectoria',
      value: `${formatExperienceYears(profile.experience, now)} construyendo`,
    },
    {
      label: 'Stack',
      value: getPrimarySkills(profile)
        .map((skill) => skill.name)
        .join(' · '),
    },
  ]
  if (currentEducation) {
    facts.push({ label: 'Estudios', value: currentEducation.title, ongoing: true })
  }
  facts.push({ label: 'Idiomas', value: formatLanguages(profile) })
  return facts
}
