export interface BlogPostMeta {
  slug: string
  title: string
  date: string
  tags: string[]
  excerpt: string
}

export interface ParsedPost {
  meta: BlogPostMeta
  content: string
}

const FIELDS = ['title', 'date', 'tags', 'excerpt'] as const

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (year === undefined || month === undefined || day === undefined) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

function requireField(fields: Map<string, string>, slug: string, key: string): string {
  const value = fields.get(key)
  if (!value) throw new Error(`${slug}: missing field "${key}"`)
  return value
}

// Strict `key: value` frontmatter (no YAML): one line per field, tags comma-separated.
export function parsePost(slug: string, raw: string): ParsedPost {
  const lines = raw.split(/\r?\n/)
  if (lines[0] !== '---') throw new Error(`${slug}: missing frontmatter`)

  const end = lines.indexOf('---', 1)
  if (end === -1) throw new Error(`${slug}: frontmatter is not closed`)

  const fields = new Map<string, string>()
  for (const line of lines.slice(1, end)) {
    if (!line.trim()) continue
    const colon = line.indexOf(':')
    if (colon === -1) throw new Error(`${slug}: invalid frontmatter line "${line}"`)

    const key = line.slice(0, colon).trim()
    if (!(FIELDS as readonly string[]).includes(key)) {
      throw new Error(`${slug}: unknown field "${key}"`)
    }
    if (fields.has(key)) throw new Error(`${slug}: duplicate field "${key}"`)

    const value = line.slice(colon + 1).trim()
    if (!value) throw new Error(`${slug}: empty field "${key}"`)
    fields.set(key, value)
  }

  const title = requireField(fields, slug, 'title')
  const date = requireField(fields, slug, 'date')
  const excerpt = requireField(fields, slug, 'excerpt')
  const tags = requireField(fields, slug, 'tags')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)

  if (!isValidDate(date)) throw new Error(`${slug}: invalid date "${date}"`)
  if (!tags.length) throw new Error(`${slug}: no tags`)

  return {
    meta: { slug, title, date, tags, excerpt },
    content: lines
      .slice(end + 1)
      .join('\n')
      .trimStart(),
  }
}
