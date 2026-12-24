'use client'

import {
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { useScrollRegion } from './use-scroll-region.js'

export interface CodeBlockProps extends ComponentPropsWithoutRef<'pre'> {
  'data-language'?: string
  filename?: string
  labels?: Partial<{ copy: string; copied: string; failed: string; region: string }>
}

function inferLanguage(children: ReactNode) {
  if (!isValidElement<{ className?: string; 'data-language'?: string }>(children)) return ''
  return (
    children.props['data-language'] ||
    children.props.className?.match(/(?:^|\s)language-([^\s]+)/)?.[1] ||
    ''
  )
}

export function CodeBlock({
  children,
  filename,
  labels,
  'data-language': explicit,
  ...props
}: CodeBlockProps) {
  const language = explicit || inferLanguage(children)
  const region = useScrollRegion<HTMLPreElement>(
    labels?.region ?? filename ?? (language ? language + ' code' : 'Code')
  )
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const attempt = useRef(0)
  useEffect(
    () => () => {
      attempt.current++
      clearTimeout(timer.current)
    },
    []
  )
  async function copy() {
    const id = ++attempt.current
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(region.ref.current?.textContent ?? '')
      if (id !== attempt.current) return
      setState('copied')
      timer.current = setTimeout(() => setState('idle'), 2000)
    } catch {
      if (id === attempt.current) setState('failed')
    }
  }
  const copied = labels?.copied ?? 'Copied'
  const failed = labels?.failed ?? 'Copy unavailable. Select and copy the code manually.'
  return (
    <div className="mrk-code">
      <div className="mrk-tools">
        {filename && <strong>{filename}</strong>}
        {language && <span>{language}</span>}
        <button type="button" onClick={copy}>
          {state === 'copied' ? copied : (labels?.copy ?? 'Copy')}
        </button>
      </div>
      <span role="status" className={state === 'failed' ? 'mrk-error' : 'mrk-sr'}>
        {state === 'failed' ? failed : state === 'copied' ? copied : ''}
      </span>
      <pre {...region} {...props} data-language={language || undefined}>
        {children}
      </pre>
    </div>
  )
}

export interface ScrollTableProps extends ComponentPropsWithoutRef<'table'> {
  regionLabel?: string
}

export function ScrollTable({ regionLabel = 'Table', ...props }: ScrollTableProps) {
  const region = useScrollRegion<HTMLDivElement>(regionLabel)
  return (
    <div className="mrk-table" {...region}>
      <table {...props} />
    </div>
  )
}

export interface CalloutProps {
  type?: 'info' | 'warning' | 'error' | 'success'
  children: ReactNode
  label?: string
}

export function Callout({ type = 'info', label, children }: CalloutProps) {
  return (
    <div role="note" className="mrk-callout" data-tone={type}>
      <strong>
        {label ?? { info: 'Note', warning: 'Warning', error: 'Error', success: 'Success' }[type]}
      </strong>
      {children}
    </div>
  )
}
