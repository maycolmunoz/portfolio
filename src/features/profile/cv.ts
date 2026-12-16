import { formatLanguages, formatPeriod, fullName, getPrimarySkills, type Profile } from './model'

function escapeMarkup(value: string): string {
  return value.replace(/[\\#$*_@<>[\]`]/g, '\\$&')
}

function typstString(value: string): string {
  return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`
}

function displayUrl(url: string): string {
  const parsed = new URL(url)
  const path = parsed.pathname.replace(/\/$/, '')
  return `${parsed.host.replace(/^www\./, '')}${path}`
}

export interface OpportunityCvSelection {
  skillIds: string[]
  projectIds: string[]
}

function assertIdList(kind: 'skill' | 'project', ids: unknown[], knownIds: Set<string>) {
  const seen = new Set<string>()
  for (const id of ids) {
    if (typeof id !== 'string') {
      throw new Error(`opportunity CV: ${kind} ids must be strings`)
    }
    if (seen.has(id)) {
      throw new Error(`opportunity CV: duplicate ${kind} id "${id}"`)
    }
    if (!knownIds.has(id)) {
      throw new Error(`opportunity CV: unknown ${kind} id "${id}"`)
    }
    seen.add(id)
  }
}

export function validateOpportunityCvSelection(
  profile: Profile,
  selection: OpportunityCvSelection,
): void {
  if (!selection || typeof selection !== 'object') {
    throw new Error('opportunity CV: selection must be an object')
  }
  const { skillIds, projectIds } = selection
  if (!Array.isArray(skillIds) || skillIds.length === 0) {
    throw new Error('opportunity CV: skillIds must be a non-empty array')
  }
  if (!Array.isArray(projectIds)) {
    throw new Error('opportunity CV: projectIds must be an array')
  }
  assertIdList('skill', skillIds, new Set(profile.skills.items.map((skill) => skill.id)))
  assertIdList('project', projectIds, new Set(profile.projects.map((project) => project.id)))
}

function renderCvDocument(profile: Profile, selection?: OpportunityCvSelection): string {
  const { person, site, skills, experience, education } = profile
  const name = fullName(profile).toLocaleUpperCase('es')
  const primaryStack = getPrimarySkills(profile)
    .map((skill) => skill.name)
    .join(' + ')
  const website = `${site.url.replace(/\/$/, '')}/`

  let skillLines: string
  let projectsBlock = ''
  if (selection) {
    const skillsById = new Map(skills.items.map((skill) => [skill.id, skill]))
    const categoriesById = new Map(skills.categories.map((category) => [category.id, category]))
    const groupedSkills = new Map<string, string[]>()
    for (const skillId of selection.skillIds) {
      const skill = skillsById.get(skillId)
      if (!skill) throw new Error(`opportunity CV: unknown skill id "${skillId}"`)
      const names = groupedSkills.get(skill.category)
      if (names) names.push(escapeMarkup(skill.name))
      else groupedSkills.set(skill.category, [escapeMarkup(skill.name)])
    }
    skillLines = [...groupedSkills.entries()]
      .map(([categoryId, names]) => {
        const category = categoriesById.get(categoryId)
        if (!category) throw new Error(`opportunity CV: unknown skill category "${categoryId}"`)
        return `- #strong[${escapeMarkup(category.title)}:] ${names.join(', ')}`
      })
      .join('\n')

    if (selection.projectIds.length) {
      const projectsById = new Map(profile.projects.map((project) => [project.id, project]))
      const projectLines = selection.projectIds
        .map((projectId) => {
          const project = projectsById.get(projectId)
          if (!project) throw new Error(`opportunity CV: unknown project id "${projectId}"`)
          return `- #strong[${escapeMarkup(project.title)}] — ${escapeMarkup(project.description)}`
        })
        .join('\n')
      projectsBlock = `#section("Proyectos")\n\n${projectLines}\n\n`
    }
  } else {
    skillLines = skills.categories
      .map((category) => {
        const names = skills.items
          .filter((skill) => skill.category === category.id)
          .map((skill) => escapeMarkup(skill.name))
        return names.length ? `- #strong[${escapeMarkup(category.title)}:] ${names.join(', ')}` : ''
      })
      .filter(Boolean)
      .join('\n')
  }

  const experienceBlocks = experience
    .map((item) => {
      const bullets = item.bullets.map((bullet) => `- ${escapeMarkup(bullet)}`).join('\n')
      const period = formatPeriod(item.start, item.end)
      return `#strong[${escapeMarkup(item.company)}] — ${escapeMarkup(item.role)} #h(1fr) ${escapeMarkup(item.location)} · ${escapeMarkup(period)}
#v(2pt)
${bullets}`
    })
    .join('\n\n#v(4pt)\n\n')

  const educationLines = education
    .map((item) => {
      const period = formatPeriod(item.start, item.end)
      return `- #strong[${escapeMarkup(item.title)}] — ${escapeMarkup(item.institution)} — ${escapeMarkup(period)}`
    })
    .join('\n')

  return `#set page(paper: "a4", margin: (x: 1.5cm, y: 1.2cm))
#set text(size: 10pt, font: ("Arial", "Liberation Sans"))
#set text(lang: "es")
#set par(justify: false)
#set par(leading: 1.1em)

#align(center)[
  #text(size: 20pt, weight: "bold", tracking: 0.5pt)[${escapeMarkup(name)}]
  #v(2pt)
  #text(size: 11pt, weight: "bold")[${escapeMarkup(person.role)} · ${escapeMarkup(primaryStack)}]
  #v(3pt)
  #text(size: 9pt)[
    #link(${typstString(`mailto:${person.email}`)})[#text(${typstString(person.email)})] #h(.5em) · #h(.5em)
    #link(${typstString(person.links.linkedin)})[#text(${typstString(displayUrl(person.links.linkedin))})] #h(.5em) · #h(.5em)
    #link(${typstString(person.links.github)})[#text(${typstString(displayUrl(person.links.github))})]
    #linebreak()
    #link(${typstString(website)})[#text(${typstString(website)})]
  ]
]

#let section(title) = [
  #v(7pt)
  #text(size: 10pt, weight: "bold", tracking: 0.6pt)[#upper(title)]
  #v(2pt)
  #rect(width: 100%, height: 0.5pt, fill: luma(120))
  #v(3pt)
]

#section("Perfil")

${escapeMarkup(person.summary)}

#section("Experiencia")

${experienceBlocks}

${projectsBlock}#section("Habilidades")

${skillLines}

#section("Educación")

${educationLines}

#section("Idiomas")

${escapeMarkup(formatLanguages(profile))}
`
}

export function renderCvTypst(profile: Profile): string {
  return renderCvDocument(profile)
}

export function renderTailoredCvTypst(profile: Profile, selection: OpportunityCvSelection): string {
  validateOpportunityCvSelection(profile, selection)
  return renderCvDocument(profile, selection)
}
