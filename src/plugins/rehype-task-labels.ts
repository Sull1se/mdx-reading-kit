import type { Element, Root, RootContent } from 'hast'

// GFM puts the disabled checkbox and its visible caption in sibling nodes.
// A loose list wraps them in a paragraph. Do not borrow a nested task's name.
function caption(node: RootContent): string {
  if (node.type === 'text') return node.value
  if (node.type !== 'element' || ['ul', 'ol'].includes(node.tagName)) return ''
  if (node.tagName === 'img') return String(node.properties.alt || '')
  if (node.tagName === 'br') return ' '
  return node.children.map(caption).join('')
}

function labelTasks(parent: Root | Element, fallback: string) {
  for (const node of parent.children) {
    if (node.type !== 'element') continue
    const props = node.properties
    if (
      node.tagName === 'input' &&
      props.type === 'checkbox' &&
      props.disabled &&
      !props.ariaLabel &&
      !props.ariaLabelledBy &&
      parent.type === 'element' &&
      (parent.tagName === 'li' || parent.tagName === 'p')
    ) {
      props.ariaLabel = caption(parent).trim() || fallback
    }
    labelTasks(node, fallback)
  }
}

export function rehypeTaskLabels(options: { fallback?: string } = {}) {
  return (tree: Root) => labelTasks(tree, options.fallback ?? 'Task status')
}
