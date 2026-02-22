import { useMemo } from 'react'

export interface Heading {
  level: number
  text: string
  id: string
}

export function useHeadings(markdown: string): Heading[] {
  return useMemo(() => {
    const headingRegex = /^(#{2,3})\s+(.+)$/gm
    const headings: Heading[] = []
    const idCounts = new Map<string, number>()
    let match: RegExpExecArray | null

    while ((match = headingRegex.exec(markdown)) !== null) {
      const level = match[1].length
      const text = match[2].trim()
      if (text === 'Table of Contents') continue

      let id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')

      const count = idCounts.get(id) ?? 0
      idCounts.set(id, count + 1)
      if (count > 0) {
        id = `${id}-${count}`
      }

      headings.push({ level, text, id })
    }
    return headings
  }, [markdown])
}
