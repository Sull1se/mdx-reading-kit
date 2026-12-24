import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { act, createElement as h } from 'react'
import { CodeBlock, ScrollTable, ReadingProgress, TableOfContents } from 'mdx-reading-kit'

async function mount(t, node) {
  const dom = new JSDOM('<article id="story"><h2 id="章">One</h2></article><div id="app"></div>', {
    pretendToBeVisual: true,
  })
  const { window } = dom
  for (const [key, value] of Object.entries({
    window,
    document: window.document,
    navigator: window.navigator,
    MutationObserver: window.MutationObserver,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value })
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old)
      else delete globalThis[key]
    })
  }
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(document.querySelector('#app'))
  await act(() => root.render(node))
  return {
    window,
    unmount: async () => {
      await act(() => root.unmount())
      window.close()
    },
  }
}

test('a final heading below the activation line can still be selected at page end', async (t) => {
  const { window, unmount } = await mount(
    t,
    h(TableOfContents, { items: [{ value: 'One', url: '#%E7%AB%A0', depth: 2 }] })
  )
  try {
    const heading = document.querySelector('h2')
    heading.getBoundingClientRect = () => ({ top: 300 })
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: window.innerHeight + 100,
    })
    await act(async () => {
      window.dispatchEvent(new window.Event('resize'))
      await new Promise((resolve) => window.requestAnimationFrame(resolve))
    })
    const link = document.querySelector('a')
    assert.equal(link.hasAttribute('aria-current'), false)
    Object.defineProperty(window, 'scrollY', { value: 95.2 })
    await act(async () => {
      window.location.hash = link.hash
      window.dispatchEvent(new window.Event('hashchange'))
      await new Promise((resolve) => window.requestAnimationFrame(resolve))
    })
    assert.equal(link.getAttribute('aria-current'), 'location')
  } finally {
    await unmount()
  }
})

test('the copy target excludes metadata and reports clipboard rejection', async (t) => {
  const { unmount } = await mount(t, h(CodeBlock, { filename: 'note.js' }, h('code', {}, '123')))
  try {
    let copy
    const button = document.querySelector('button')
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          copy = value
        },
      },
    })
    await act(async () => button.click())
    assert.equal(copy, '123')
    assert.equal(button.textContent, 'Copied')
    navigator.clipboard.writeText = async () => {
      throw Error('denied')
    }
    await act(async () => button.click())
    assert.match(document.querySelector('[role=status]').textContent, /manually/)
  } finally {
    await unmount()
  }
})

test('only an overflowing table becomes a keyboard region', async (t) => {
  const { window, unmount } = await mount(t, h(ScrollTable, { regionLabel: 'Measurements' }))
  try {
    const el = document.querySelector('.mrk-table')
    let width = 120
    Object.defineProperties(el, { clientWidth: { value: 120 }, scrollWidth: { get: () => width } })
    for (const [next, overflow] of [
      [120, false],
      [160, true],
      [100, false],
    ]) {
      width = next
      await act(() => window.dispatchEvent(new window.Event('resize')))
      assert.equal(el.hasAttribute('tabindex'), overflow)
      assert.equal(el.getAttribute('aria-label'), overflow ? 'Measurements' : null)
      assert.equal(el.getAttribute('role'), overflow ? 'region' : null)
    }
  } finally {
    await unmount()
  }
})

test('progress is bounded by the article and the active heading uses decoded IDs', async (t) => {
  const { window, unmount } = await mount(
    t,
    h(
      'div',
      {},
      h(ReadingProgress, { targetId: 'story', position: 'right' }),
      h(TableOfContents, { items: [{ value: 'One', url: '#%E7%AB%A0', depth: 2 }] })
    )
  )
  try {
    assert.equal(document.querySelector('a').getAttribute('aria-current'), 'location')
    for (const [top, expected] of [
      [100, '0%'],
      [-100, '50%'],
      [-400, '100%'],
    ]) {
      document.querySelector('article').getBoundingClientRect = () => ({
        height: window.innerHeight + 200,
        top,
      })
      await act(async () => {
        window.dispatchEvent(new window.Event('scroll'))
        await new Promise((resolve) => window.requestAnimationFrame(resolve))
      })
      assert.equal(document.querySelector('.mrk-progress').style.height, expected)
    }
  } finally {
    await unmount()
  }
})
