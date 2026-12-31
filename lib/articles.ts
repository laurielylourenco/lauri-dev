import { readFile, readdir } from "node:fs/promises"
import path from "node:path"

const directory = path.join(process.cwd(), "content", "articles")
export type Article = { slug: string; title: string; description: string; date: string; category: string; readingTime: string; content: string }

function parse(source: string, slug: string): Article {
  const match = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/)
  if (!match) throw new Error(`Missing frontmatter in ${slug}.mdx`)
  const metadata: Record<string, string> = {}
  for (const line of match[1].split("\n")) {
    const item = line.match(/^([\w-]+):\s*["']?(.*?)["']?\s*$/)
    if (item) metadata[item[1]] = item[2]
  }
  return { slug, title: metadata.title ?? slug, description: metadata.description ?? "", date: metadata.date ?? "", category: metadata.category ?? "Geral", readingTime: metadata.readingTime ?? "5 min", content: source.slice(match[0].length).trim() }
}
async function readArticle(slug: string) {
  return parse(await readFile(path.join(directory, `${slug}.mdx`), "utf8"), slug)
}
export async function getAllArticles() {
  const files = await readdir(directory)
  const articles = await Promise.all(files.filter(file => file.endsWith(".mdx")).map(file => readArticle(file.replace(/\.mdx$/, ""))))
  return articles.sort((a, b) => b.date.localeCompare(a.date))
}
export async function getArticle(slug: string): Promise<Article | null> {
  try { return await readArticle(slug) } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null
    throw error
  }
}
export function formatArticleDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(`${date}T12:00:00`))
}
