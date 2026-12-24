import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CodeBlock, ScrollTable, Callout, ReadingProgress, TableOfContents } from '../dist/index.js'
import '../styles.css'
import './page.css'
import Note from './note.mdx'

const items = [
  { value: 'Choose a starting point', url: '#start', depth: 2 },
  { value: 'Compare observations', url: '#compare', depth: 2 },
  { value: 'Check the log', url: '#check', depth: 3 },
  { value: 'Pack for tomorrow', url: '#pack', depth: 2 },
]
const components = { pre: CodeBlock, table: ScrollTable, Callout }
function App() {
  const [dark, setDark] = useState(false)
  return (
    <main data-dark={dark}>
      <ReadingProgress targetId="note" />
      <header>
        <strong>MDX Reading Kit</strong>
        <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>
          Dark mode
        </button>
      </header>
      <div className="layout">
        <article id="note">
          <small>FIELD NOTES &nbsp; / &nbsp; 01</small>
          <Note components={components} />
        </article>
        <aside>
          <TableOfContents items={items} />
        </aside>
      </div>
      <footer>End of the article. The reading bar stops here.</footer>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
