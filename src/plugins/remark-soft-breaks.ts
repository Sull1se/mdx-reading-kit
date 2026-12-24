// Convert only text-node newlines. Code spans and explicit hard breaks keep their syntax.
interface MdNode {
  type: string
  value?: string
  children?: MdNode[]
}

const NEWLINE = /\r?\n|\r/

function splitText(node: MdNode): MdNode[] {
  const parts = (node.value || '').split(NEWLINE)
  const out: MdNode[] = []
  parts.forEach((part, i) => {
    if (i > 0) out.push({ type: 'break' })
    if (part) out.push({ type: 'text', value: part })
  })
  return out
}

function walk(node: MdNode) {
  if (!node.children) return
  node.children = node.children.flatMap((child) =>
    child.type === 'text' && NEWLINE.test(child.value || '') ? splitText(child) : [child]
  )
  node.children.forEach(walk)
}

export function remarkSoftBreaks() {
  return (tree: MdNode) => walk(tree)
}
