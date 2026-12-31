type Props = { content: string }
function inline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i} className="rounded bg-[#29293d] px-1.5 py-0.5 text-[#d7d7ff]">{part.slice(1, -1)}</code>
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>
    return part
  })
}
export function ArticleContent({ content }: Props) {
  const blocks: { type: string; value: string; language?: string }[] = []
  const lines = content.split("\n")
  let code: string[] = [], list: string[] = [], inCode = false, language = ""
  const flushList = () => { if (list.length) { blocks.push({ type: "list", value: list.join("\n") }); list = [] } }
  for (const line of lines) {
    if (line.startsWith("```")) {
      flushList()
      if (inCode) { blocks.push({ type: "code", value: code.join("\n"), language }); code = []; inCode = false }
      else { inCode = true; language = line.slice(3).trim() }
      continue
    }
    if (inCode) { code.push(line); continue }
    if (/^\s*[-*]\s+/.test(line)) { list.push(line.replace(/^\s*[-*]\s+/, "")); continue }
    flushList()
    if (!line.trim()) continue
    if (/^###?\s+/.test(line)) blocks.push({ type: "heading", value: line.replace(/^###?\s+/, "") })
    else if (line.startsWith("> ")) blocks.push({ type: "quote", value: line.slice(2) })
    else blocks.push({ type: "paragraph", value: line })
  }
  flushList()
  if (inCode) blocks.push({ type: "code", value: code.join("\n"), language })
  return <div className="article-prose">{blocks.map((b, i) => {
    if (b.type === "heading") return <h2 key={i}>{inline(b.value)}</h2>
    if (b.type === "quote") return <blockquote key={i}>{inline(b.value)}</blockquote>
    if (b.type === "list") return <ul key={i}>{b.value.split("\n").map((v, j) => <li key={j}>{inline(v)}</li>)}</ul>
    if (b.type === "code") return <div key={i} className="my-6 overflow-hidden rounded-lg border border-[#34344a] bg-[#11111b]"><div className="border-b border-[#34344a] px-4 py-2 text-xs text-[#8585a4]">{b.language || "code"}</div><pre className="overflow-x-auto p-4 text-sm leading-7 text-[#d7d7e8]"><code>{b.value}</code></pre></div>
    return <p key={i}>{inline(b.value)}</p>
  })}</div>
}
