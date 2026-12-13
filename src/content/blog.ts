import { parsePost, type BlogPostMeta } from '@/lib/blog-frontmatter'

export type { BlogPostMeta } from '@/lib/blog-frontmatter'

const rawModules = import.meta.glob('./blog/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const posts = Object.entries(rawModules).map(([path, raw]) =>
  parsePost(path.slice('./blog/'.length, -'.md'.length), raw),
)

export const blogPosts = posts.map((post) => post.meta)

export const sortedBlogPosts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date))

export function getPost(slug: string): BlogPostMeta | undefined {
  return posts.find((post) => post.meta.slug === slug)?.meta
}

export function getPostContent(slug: string): string | null {
  return posts.find((post) => post.meta.slug === slug)?.content ?? null
}
