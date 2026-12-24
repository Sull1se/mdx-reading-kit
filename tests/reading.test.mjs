import assert from 'node:assert/strict'
import test from 'node:test'
import { evaluate } from '@mdx-js/mdx'
import { JSDOM } from 'jsdom'
import { createElement as h } from 'react'
import * as runtime from 'react/jsx-runtime'
import { renderToStaticMarkup } from 'react-dom/server'
import gfm from 'remark-gfm'
import { Callout, CodeBlock, ScrollTable, TableOfContents } from 'mdx-reading-kit'
import { rehypeTaskLabels, remarkSoftBreaks } from 'mdx-reading-kit/plugins'

test('the public component map renders real MDX, including code and GFM tables', async () => {
  const source = [
    'First',
    'Second',
    '',
    '```objective-c',
    'first',
    'second',
    '```',
    '',
    '|A|B|',
    '|-|-|',
    '|1|2|',
    '',
    '<Callout type="warning">Tide</Callout>',
  ].join('\n')
  const { default: Note } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [gfm, remarkSoftBreaks],
  })
  const html = renderToStaticMarkup(
    h(Note, { components: { pre: CodeBlock, table: ScrollTable, Callout } })
  )
  const document = new JSDOM(html).window.document
  assert.equal(document.querySelector('p br')?.tagName, 'BR')
  assert.equal(document.querySelector('code').textContent, 'first\nsecond\n')
  assert.equal(document.querySelector('pre').dataset.language, 'objective-c')
  assert.equal(document.querySelector('.mrk-table td').textContent, '1')
  assert.equal(document.querySelector('[role=note] strong').textContent, 'Warning')
})

test('GFM uses the local caption even for nested tasks', async () => {
  const { default: Note } = await evaluate(
    '- [ ] Scan **pages**\n  - [x] Save ![report](report.png)',
    {
      ...runtime,
      remarkPlugins: [gfm],
      rehypePlugins: [rehypeTaskLabels],
    }
  )
  const document = new JSDOM(renderToStaticMarkup(h(Note))).window.document
  assert.deepEqual(
    [...document.querySelectorAll('input')].map((el) => el.getAttribute('aria-label')),
    ['Scan pages', 'Save report']
  )
})

test('loose list fallback can be translated and explicit labels survive', () => {
  const checkbox = (props) => ({
    type: 'element',
    tagName: 'input',
    properties: { type: 'checkbox', disabled: true, ...props },
    children: [],
  })
  const one = checkbox({}),
    two = checkbox({ ariaLabelledBy: 'a' })
  const tree = {
    type: 'root',
    children: [{ type: 'element', tagName: 'p', properties: {}, children: [one, two] }],
  }
  rehypeTaskLabels({ fallback: '进度' })(tree)
  assert.equal(one.properties.ariaLabel, '进度')
  assert.equal(two.properties.ariaLabel, undefined)
})

test('soft breaks preserve code and do not duplicate breaks on a second pass', () => {
  const tree = {
    type: 'root',
    children: [
      { type: 'text', value: 'A\r\nB\rC' },
      { type: 'inlineCode', value: 'x\ny' },
    ],
  }
  const apply = remarkSoftBreaks()
  apply(tree)
  apply(tree)
  assert.deepEqual(
    tree.children.map((node) => node.type),
    ['text', 'break', 'text', 'break', 'text', 'inlineCode']
  )
  assert.equal(tree.children.at(-1).value, 'x\ny')
})

test('directory accepts only decodable fragments in the configured depth range', () => {
  const items = ['#%E7%AB%A0', '#%', 'external', '#too-deep'].map((url, i) => ({
    value: 'Title',
    url,
    depth: i + 1,
  }))
  const html = renderToStaticMarkup(h(TableOfContents, { items, maxDepth: 3 }))
  assert.equal(html.match(/href=/g).length, 1)
  assert.match(html, /#%E7%AB%A0/)
  assert.equal(renderToStaticMarkup(h(TableOfContents, { items: [] })), '')
})
