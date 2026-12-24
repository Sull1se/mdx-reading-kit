import mdx from '@mdx-js/rollup'
import { fileURLToPath } from 'node:url'
import remarkGfm from 'remark-gfm'
import { rehypeTaskLabels, remarkSoftBreaks } from '../dist/plugins/index.js'

export default {
  plugins: [
    mdx({ remarkPlugins: [remarkGfm, remarkSoftBreaks], rehypePlugins: [rehypeTaskLabels] }),
  ],
  server: { fs: { allow: [fileURLToPath(new URL('../', import.meta.url))] } },
}
