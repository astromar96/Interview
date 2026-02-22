import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { CodeBlock } from './CodeBlock'

interface MarkdownViewerProps {
  content: string
  theme: 'dark' | 'light'
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

const idCounts = new Map<string, number>()

function getUniqueId(text: string): string {
  const base = slugify(text)
  const count = idCounts.get(base) ?? 0
  idCounts.set(base, count + 1)
  return count > 0 ? `${base}-${count}` : base
}

export function MarkdownViewer({ content, theme }: MarkdownViewerProps) {
  // Reset ID counts on each render so they match useHeadings
  idCounts.clear()

  return (
    <article className="markdown-viewer">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          code({ className, children, ...props }) {
            const isBlock = className?.startsWith('language-')
            if (!isBlock) {
              return <code className="inline-code" {...props}>{children}</code>
            }
            return (
              <CodeBlock className={className} theme={theme}>
                {children}
              </CodeBlock>
            )
          },
          h2({ children }) {
            const text = String(children)
            const id = getUniqueId(text)
            return <h2 id={id}>{children}</h2>
          },
          h3({ children }) {
            const text = String(children)
            const id = getUniqueId(text)
            return <h3 id={id}>{children}</h3>
          },
          table({ children }) {
            return (
              <div className="table-wrapper">
                <table>{children}</table>
              </div>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  )
}
