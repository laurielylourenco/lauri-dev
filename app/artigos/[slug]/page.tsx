import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Clock3 } from "lucide-react"
import { ArticleContent } from "@/components/article-content"
import { formatArticleDate, getAllArticles, getArticle } from "@/lib/articles"
export async function generateStaticParams() { return (await getAllArticles()).map(article => ({ slug: article.slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticle(slug)
  return article ? { title: `${article.title} | Lauriely`, description: article.description } : {}
}
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticle(slug)
  if (!article) notFound()
  return <main className="min-h-screen bg-[#1a1a29] px-4 py-8 font-mono text-white md:px-12 md:py-12"><article className="mx-auto max-w-3xl">
    <Link href="/artigos" className="inline-flex items-center gap-2 text-sm text-[#b3b3cc] hover:text-[#c5c5ff]"><ArrowLeft size={16}/> todos os artigos</Link>
    <header className="mb-10 mt-12 border-b border-[#2d2d3d] pb-8"><span className="mb-4 inline-block text-xs text-[#c5c5ff]">[{article.category}]</span><h1 className="mb-5 text-3xl font-bold leading-tight md:text-4xl">{article.title}</h1><p className="mb-6 text-base leading-7 text-[#b3b3cc]">{article.description}</p><div className="flex flex-wrap items-center gap-4 text-xs text-[#9292ad]"><time dateTime={article.date}>{formatArticleDate(article.date)}</time><span className="inline-flex items-center gap-1"><Clock3 size={13}/>{article.readingTime} de leitura</span></div></header>
    <ArticleContent content={article.content}/><div className="mt-16 border-t border-[#2d2d3d] pt-6"><Link href="/artigos" className="inline-flex items-center gap-2 text-sm text-[#c5c5ff]"><ArrowLeft size={15}/> voltar para artigos</Link></div></article></main>
}
