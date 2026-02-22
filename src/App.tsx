import { useState } from 'react'
import { documents } from './data/documents'
import { useHeadings } from './hooks/useHeadings'
import { useTheme } from './hooks/useTheme'
import { Sidebar } from './components/Sidebar'
import { MarkdownViewer } from './components/MarkdownViewer'
import { TableOfContents } from './components/TableOfContents'
import { ThemeToggle } from './components/ThemeToggle'
import './App.css'

function App() {
  const [activeDocId, setActiveDocId] = useState(documents[0].id)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  const activeDoc = documents.find(d => d.id === activeDocId)!
  const headings = useHeadings(activeDoc.content)

  const handleSelectDoc = (id: string) => {
    setActiveDocId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app">
      <header className="app-header">
        <button className="menu-button" onClick={() => setSidebarOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="5" x2="17" y2="5" />
            <line x1="3" y1="10" x2="17" y2="10" />
            <line x1="3" y1="15" x2="17" y2="15" />
          </svg>
        </button>
        <h1 className="app-title">{activeDoc.shortTitle}</h1>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      <div className="app-layout">
        <Sidebar
          documents={documents}
          activeDocId={activeDocId}
          onSelectDoc={handleSelectDoc}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="main-content">
          <MarkdownViewer content={activeDoc.content} theme={theme} />
        </main>
        <aside className="toc-sidebar">
          <TableOfContents headings={headings} />
        </aside>
      </div>
    </div>
  )
}

export default App
