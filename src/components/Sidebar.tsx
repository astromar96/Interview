import type { Document } from '../data/documents'

interface SidebarProps {
  documents: Document[]
  activeDocId: string
  onSelectDoc: (id: string) => void
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ documents, activeDocId, onSelectDoc, isOpen, onClose }: SidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <div className="sidebar-inner">
        <div className="sidebar-header">
          <h2>OOD Study Guide</h2>
        </div>
        <nav className="sidebar-nav">
          {documents.map((doc, i) => (
            <button
              key={doc.id}
              className={`sidebar-item ${doc.id === activeDocId ? 'sidebar-item--active' : ''}`}
              onClick={() => { onSelectDoc(doc.id); onClose() }}
            >
              <span className="sidebar-icon">{i + 1}</span>
              <span className="sidebar-label">{doc.shortTitle}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  )
}
