[简体中文](./README.zh-CN.md)

# MDX Reading Kit

React components for reading long articles. A code block copies the code alone, wide tables join the tab order only when they overflow, and the progress bar can stop before a long comment section.

[Live demo source](./demo/main.jsx) · [Sample article](./demo/note.mdx) · [Tests](./tests) · [MIT](./LICENSE)

## Try the demo

Use Node.js 22.13+ or 24 and Yarn 3.6.1. From this checkout, run

```sh
yarn install --immutable
yarn demo
```

Open the local address printed by Vite. Switch the theme, narrow the viewport, tab to the overflowing table and follow the bar to the end of the article. The footer is outside the measured region.

## Use in a React 19 project

This is a source preview. Build a local archive without publishing anything.

```sh
yarn build
yarn pack --out mdx-reading-kit.tgz
```

Copy the archive to your app and run `yarn add mdx-reading-kit@file:./mdx-reading-kit.tgz`. The app provides React and React DOM. The examples below use ESM.

```jsx
import { Callout, CodeBlock, ReadingProgress, ScrollTable, TableOfContents } from 'mdx-reading-kit'
import 'mdx-reading-kit/styles.css'

const components = { pre: CodeBlock, table: ScrollTable, Callout }
const items = [{ value: 'First steps', url: '#start', depth: 2 }]

export function Article({ Content }) {
  return (
    <>
      <ReadingProgress targetId="story" />
      <TableOfContents items={items} offset={72} />
      <article id="story">
        <Content components={components} />
      </article>
    </>
  )
}
```

Give each heading a unique ID that matches its fragment. For instance, use `<h2 id="start">First steps</h2>` in the MDX file. Supply the items in reading order. See the [Vite configuration](./demo/vite.config.mjs) for the compilation step.

## Components

| Export                      | Behavior and options                                                                                                                                           |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CodeBlock`                 | Replaces `pre`. Reads `data-language` or a child’s `language-*` class. Accepts `filename` and a `labels` object with `copy`, `copied`, `failed`, and `region`. |
| `ScrollTable`               | Replaces `table`. Set `regionLabel` to distinguish multiple tables for keyboard users.                                                                         |
| `Callout`                   | Set `type` to `info`, `success`, `warning` or `error`. Override the visible title with `label`.                                                                |
| `TableOfContents`           | Accepts `items`, `label`, `offset` (80 px) and `maxDepth` (6). Tracks document scrolling.                                                                      |
| `ReadingProgress`           | Measures the document or `targetId`. Choose `top`, `bottom`, `left` or `right` as `position`. `thickness` defaults to 3 px.                                    |
| `useScrollRegion<T>(label)` | Spread the returned ref and attributes onto a persistent horizontal scroll container.                                                                          |

The copy action reads the text content of the rendered `pre`. Keep line numbers outside the text, for example in CSS counters. Clipboard access needs a secure context. When it fails, readers get a manual copy instruction.

## Optional compiler plugins

```ts
import { rehypeTaskLabels, remarkSoftBreaks } from 'mdx-reading-kit/plugins'
import remarkGfm from 'remark-gfm'

export const options = {
  remarkPlugins: [remarkGfm, remarkSoftBreaks],
  rehypePlugins: [[rehypeTaskLabels, { fallback: 'Task status' }]],
}
```

`remarkSoftBreaks` converts newlines in text nodes to breaks. Code spans and fenced blocks keep their contents. `rehypeTaskLabels` gives disabled GFM checkboxes the text of their own list item, excluding nested lists. It preserves existing accessible labels. Enable GFM in your compiler separately. Compile trusted MDX only.

If a strict React 19 host reports a missing global `JSX` namespace in `@types/mdx` 2.0.14, include the [optional declaration bridge](./demo/mdx-jsx.d.ts) in the host's TypeScript project. Omit it if your framework already defines that namespace. The kit does not install global declarations.

## Styling and checks

The CSS is optional. Set `color-scheme` on a parent for light and dark colors. Override `--mrk-accent`, `--mrk-radius`, `--mrk-font-mono`, `--mrk-code-background` and `--mrk-progress-z` as needed. Syntax highlighting is left to your compiler.

`yarn check` checks formatting, builds declarations, runs Node tests with MDX and jsdom, and builds the demo. Simulated layout tests do not replace browser or screen reader testing.

[Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md) · [Changelog](./CHANGELOG.md)
