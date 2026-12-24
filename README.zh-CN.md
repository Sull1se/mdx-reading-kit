[English](./README.md)

# MDX Reading Kit

用于长文阅读的 React 组件。复制代码时会排除工具栏文字，宽表格仅在横向溢出时进入键盘焦点顺序，阅读进度条可以在正文结束时走满，不受评论区长度影响。

[示例源码](./demo/main.jsx) · [示例文章](./demo/note.mdx) · [测试](./tests) · [MIT 许可证](./LICENSE)

## 运行示例

使用 Node.js 22.13 以上的 22 系列或 24 系列，以及 Yarn 3.6.1。在仓库根目录运行以下命令。

```sh
yarn install --immutable
yarn demo
```

打开 Vite 打印的本地地址，切换主题、缩窄窗口，用 Tab 键聚焦溢出的表格。滚动到文章末尾时，进度条已经走满，页脚不计入阅读范围。

## 在 React 19 项目中使用

当前按源码分发。以下命令生成本地压缩包，不会发布到 npm。

```sh
yarn build
yarn pack --out mdx-reading-kit.tgz
```

将压缩包复制到应用目录，运行 `yarn add mdx-reading-kit@file:./mdx-reading-kit.tgz`。应用需提供 React 和 React DOM。以下示例使用 ESM。

```jsx
import { Callout, CodeBlock, ReadingProgress, ScrollTable, TableOfContents } from 'mdx-reading-kit'
import 'mdx-reading-kit/styles.css'

const components = { pre: CodeBlock, table: ScrollTable, Callout }
const items = [{ value: '起步', url: '#start', depth: 2 }]

export function Article({ Content }) {
  return (
    <>
      <ReadingProgress targetId="story" />
      <TableOfContents items={items} offset={72} label="目录" />
      <article id="story">
        <Content components={components} />
      </article>
    </>
  )
}
```

目录项按文章顺序传入，每个标题需要唯一的 ID。上例对应 MDX 中的 `<h2 id="start">起步</h2>`。编译方式见 [Vite 配置](./demo/vite.config.mjs)。

## 组件与参数

| 导出                        | 行为与选项                                                                                                                              |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `CodeBlock`                 | 替换 `pre`。读取 `data-language` 或子元素的 `language-*` 类。支持 `filename`，以及 `labels` 中的 `copy`、`copied`、`failed`、`region`。 |
| `ScrollTable`               | 替换 `table`。用 `regionLabel` 帮助键盘用户区分多个表格。                                                                               |
| `Callout`                   | `type` 支持 `info`、`success`、`warning` 和 `error`。用 `label` 自定义可见标题。                                                        |
| `TableOfContents`           | 支持 `items`、`label`、`offset`（默认 80 像素）、`maxDepth`（默认 6），跟随页面滚动。                                                   |
| `ReadingProgress`           | 默认统计整个页面，也可以给出 `targetId`。位置 `position` 可选 `top`、`bottom`、`left`、`right`，`thickness` 默认 3 像素。               |
| `useScrollRegion<T>(label)` | 把返回的 ref 和属性展开到持续挂载的横向滚动容器上。                                                                                     |

复制功能读取 `pre` 的文本。建议使用 CSS 计数器显示行号，防止复制时带上行号。剪贴板访问需要安全上下文，失败时会提示读者手动复制。

## 可选编译插件

```ts
import { rehypeTaskLabels, remarkSoftBreaks } from 'mdx-reading-kit/plugins'
import remarkGfm from 'remark-gfm'

export const options = {
  remarkPlugins: [remarkGfm, remarkSoftBreaks],
  rehypePlugins: [[rehypeTaskLabels, { fallback: '任务完成状态' }]],
}
```

`remarkSoftBreaks` 将文本节点的换行转为换行标记，行内代码和代码块保持原样。`rehypeTaskLabels` 为 GFM 的禁用复选框提取本项文本作为无障碍标签，跳过子列表并保留已有标签。GFM 由宿主编译器单独启用。仅编译可信 MDX。

若 React 19 项目开启严格类型检查后，`@types/mdx` 2.0.14 提示找不到全局 `JSX` 命名空间，可将[可选兼容声明](./demo/mdx-jsx.d.ts)加入宿主 TypeScript 项目。框架已提供该命名空间时无需添加。组件库不会自动注入全局声明。

## 样式和检查

样式表可选。在父元素设置 `color-scheme` 来切换明暗色。支持覆盖 `--mrk-accent`、`--mrk-radius`、`--mrk-font-mono`、`--mrk-code-background` 和 `--mrk-progress-z`。语法高亮由编译器处理。

`yarn check` 检查格式、生成类型声明、运行 MDX 和 jsdom 测试、构建示例。模拟布局测试不能代替浏览器与屏幕阅读器实测。

[贡献指南](./CONTRIBUTING.md) · [安全报告](./SECURITY.md) · [变更记录](./CHANGELOG.md)
