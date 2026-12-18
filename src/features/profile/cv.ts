import {
  formatLanguages,
  formatPeriod,
  fullName,
  getPrimarySkills,
  siteUrl,
  type Profile,
} from './model.ts'

function typstString(value: string): string {
  return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`
}

/** Shows data as literal text: inside a Typst string, markup is never parsed. */
function text(value: string): string {
  return `#(${typstString(value)})`
}

export function displayUrl(url: string): string {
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
  const { person, skills, experience, education } = profile
  const name = fullName(profile).toLocaleUpperCase('es')
  const primaryStack = getPrimarySkills(profile)
    .map((skill) => skill.name)
    .join(' + ')
  const website = `${siteUrl(profile)}/`

  const skillsById = new Map(skills.items.map((skill) => [skill.id, skill]))
  const categoriesById = new Map(skills.categories.map((category) => [category.id, category]))
  const groupedSkills = new Map<string, string[]>()
  const addSkill = (categoryId: string, skillName: string) => {
    const names = groupedSkills.get(categoryId)
    if (names) names.push(skillName)
    else groupedSkills.set(categoryId, [skillName])
  }

  if (selection) {
    for (const skillId of selection.skillIds) {
      const skill = skillsById.get(skillId)
      if (!skill) throw new Error(`opportunity CV: unknown skill id "${skillId}"`)
      addSkill(skill.category, skill.name)
    }
  } else {
    for (const category of skills.categories) {
      for (const skill of skills.items) {
        if (skill.category === category.id) addSkill(category.id, skill.name)
      }
    }
  }

  const skillLines = [...groupedSkills.entries()]
    .map(([categoryId, names]) => {
      const category = categoriesById.get(categoryId)
      if (!category) throw new Error(`opportunity CV: unknown skill category "${categoryId}"`)
      return `- #strong(${typstString(`${category.title}:`)}) ${text(names.join(', '))}`
    })
    .join('\n')

  let projectsBlock = ''
  if (selection?.projectIds.length) {
    const projectsById = new Map(profile.projects.map((project) => [project.id, project]))
    const projectLines = selection.projectIds
      .map((projectId) => {
        const project = projectsById.get(projectId)
        if (!project) throw new Error(`opportunity CV: unknown project id "${projectId}"`)
        return `- #strong(${typstString(project.title)}) — ${text(project.description)}`
      })
      .join('\n')
    projectsBlock = `#section("Proyectos")\n\n${projectLines}\n\n`
  }

  const experienceBlocks = experience
    .map((item) => {
      const bullets = item.bullets.map((bullet) => `- ${text(bullet)}`).join('\n')
      const period = formatPeriod(item.start, item.end)
      return `#strong(${typstString(item.company)}) — ${text(item.role)} #h(1fr) ${text(`${item.location} · ${period}`)}
#v(2pt)
${bullets}`
    })
    .join('\n\n#v(4pt)\n\n')

  const educationLines = education
    .map((item) => {
      const period = formatPeriod(item.start, item.end)
      return `- #strong(${typstString(item.title)}) — ${text(item.institution)} — ${text(period)}`
    })
    .join('\n')

  return `#set page(paper: "a4", margin: (x: 1.5cm, y: 1.2cm))
#set text(size: 10pt, font: ("Arial", "Liberation Sans"))
#set text(lang: "es")
#set par(justify: false)
#set par(leading: 1.1em)

#context assert(counter(page).final().first() == 1, message: "El CV debe caber en una página")

#align(center)[
  #text(size: 20pt, weight: "bold", tracking: 0.5pt, ${typstString(name)})
  #v(2pt)
  #text(size: 11pt, weight: "bold", ${typstString(`${person.role} · ${primaryStack}`)})
  #v(3pt)
  #text(size: 9pt)[
    #link(${typstString(`mailto:${person.email}`)}, ${typstString(person.email)}) #h(.5em) · #h(.5em)
    #link(${typstString(person.links.linkedin)}, ${typstString(displayUrl(person.links.linkedin))}) #h(.5em) · #h(.5em)
    #link(${typstString(person.links.github)}, ${typstString(displayUrl(person.links.github))})
    #linebreak()
    #link(${typstString(website)}, ${typstString(website)})
  ]
]

#let section(title) = [
  #v(7pt)
  #text(size: 10pt, weight: "bold", tracking: 0.6pt, upper(title))
  #v(2pt)
  #rect(width: 100%, height: 0.5pt, fill: luma(120))
  #v(3pt)
]

#section("Perfil")

${text(person.summary)}

#section("Experiencia")

${experienceBlocks}

${projectsBlock}#section("Habilidades")

${skillLines}

#section("Educación")

${educationLines}

#section("Idiomas")

${text(formatLanguages(profile))}
`
}

export function renderCvTypst(profile: Profile): string {
  return renderCvDocument(profile)
}

export function renderTailoredCvTypst(profile: Profile, selection: OpportunityCvSelection): string {
  validateOpportunityCvSelection(profile, selection)
  return renderCvDocument(profile, selection)
}
