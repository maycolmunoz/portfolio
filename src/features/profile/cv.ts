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

export function renderCvTypst(profile: Profile): string {
  const { person, site, skills, experience, education } = profile
  const name = fullName(profile).toLocaleUpperCase('es')
  const primaryStack = getPrimarySkills(profile)
    .map((skill) => skill.name)
    .join(' + ')
  const website = `${site.url.replace(/\/$/, '')}/`

  const skillLines = skills.categories
    .map((category) => {
      const names = skills.items
        .filter((skill) => skill.category === category.id)
        .map((skill) => escapeMarkup(skill.name))
      return names.length ? `- #strong[${escapeMarkup(category.title)}:] ${names.join(', ')}` : ''
    })
    .filter(Boolean)
    .join('\n')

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

#section("Habilidades")

${skillLines}

#section("Educación")

${educationLines}

#section("Idiomas")

${escapeMarkup(formatLanguages(profile))}
`
}
