import type { Heading } from '../hooks/useHeadings'

interface TableOfContentsProps {
  headings: Heading[]
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <nav className="toc">
      <h3 className="toc-title">On This Page</h3>
      <ul className="toc-list">
        {headings.map((heading) => (
          <li key={heading.id} className={`toc-item toc-level-${heading.level}`}>
            <button onClick={() => scrollToHeading(heading.id)}>
              {heading.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
