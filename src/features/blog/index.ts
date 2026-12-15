import { parsePost, type ParsedPost } from '@/features/blog/frontmatter'

const rawModules = import.meta.glob('./posts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const posts = new Map<string, ParsedPost>()
for (const [path, raw] of Object.entries(rawModules)) {
  const post = parsePost(path.slice('./posts/'.length, -'.md'.length), raw)
  posts.set(post.meta.slug, post)
}

export const sortedBlogPosts = [...posts.values()]
  .map((post) => post.meta)
  .sort((a, b) => b.date.localeCompare(a.date))

export function getPost(slug: string): ParsedPost | undefined {
  return posts.get(slug)
}
