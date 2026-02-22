import { useState, type ReactNode } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface CodeBlockProps {
  className?: string
  children?: ReactNode
  theme: 'dark' | 'light'
}

export function CodeBlock({ className, children, theme }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const match = /language-(\w+)/.exec(className || '')
  const language = match ? match[1] : ''
  const codeString = String(children).replace(/\n$/, '')

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="code-lang-badge">{language.toUpperCase()}</span>
        <button className="copy-button" onClick={handleCopy}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        style={theme === 'dark' ? oneDark : oneLight}
        language={language === 'ts' ? 'typescript' : language}
        PreTag="div"
        showLineNumbers={codeString.split('\n').length > 5}
        customStyle={{ margin: 0, borderRadius: '0 0 8px 8px', fontSize: '0.875rem' }}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  )
}
