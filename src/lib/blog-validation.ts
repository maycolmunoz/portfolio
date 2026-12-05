export interface BlogEntry {
  slug: string
  date: string
}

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

export function validateBlogContent(
  metadata: readonly BlogEntry[],
  files: readonly string[],
): string[] {
  const errors: string[] = []
  const metaSlugs = metadata.map((post) => post.slug)

  const duplicateSlugs = [
    ...new Set(metaSlugs.filter((slug, index) => metaSlugs.indexOf(slug) !== index)),
  ]
  if (duplicateSlugs.length) errors.push(`duplicate metadata: ${duplicateSlugs.join(', ')}`)

  const missingMetadata = files.filter((slug) => !metaSlugs.includes(slug))
  if (missingMetadata.length) errors.push(`missing metadata: ${missingMetadata.join(', ')}`)

  const missingFiles = [...new Set(metaSlugs.filter((slug) => !files.includes(slug)))]
  if (missingFiles.length) errors.push(`missing markdown: ${missingFiles.join(', ')}`)

  const invalidDates = metadata.filter((post) => !isValidDate(post.date)).map((post) => post.slug)
  if (invalidDates.length) errors.push(`invalid dates: ${invalidDates.join(', ')}`)

  return errors
}
