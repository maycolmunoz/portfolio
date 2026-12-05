import { blogPosts, sortedBlogPosts, type BlogPostMeta } from './blog-meta'

export { blogPosts, sortedBlogPosts }
export type { BlogPostMeta } from './blog-meta'

const rawModules = import.meta.glob('./blog/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

export const blogSlugs = Object.keys(rawModules).map((path) =>
  path.slice('./blog/'.length, -'.md'.length),
)

export function getPost(slug: string): BlogPostMeta | undefined {
  return blogPosts.find((post) => post.slug === slug)
}

export function getPostContent(slug: string): string | null {
  return rawModules[`./blog/${slug}.md`] ?? null
}
