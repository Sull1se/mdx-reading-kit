'use client'

import { useEffect, useState } from 'react'

// Share the same resize and animation-frame cleanup paths for both navigation aids.
function watch(elements: Element[], update: () => void) {
  let frame: number | undefined
  const schedule = () => {
    if (frame !== undefined) return
    frame = window.requestAnimationFrame(() => {
      frame = undefined
      update()
    })
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
  for (const element of elements) observer?.observe(element)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  window.addEventListener('hashchange', schedule)
  update()
  return () => {
    if (frame !== undefined) window.cancelAnimationFrame(frame)
    observer?.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    window.removeEventListener('hashchange', schedule)
  }
}

export interface TocItem {
  value: string
  url: string
  depth: number
}

export interface TableOfContentsProps {
  items: readonly TocItem[]
  offset?: number
  label?: string
  maxDepth?: number
}

function fragment(url: string) {
  if (!url.startsWith('#') || url.length === 1) return null
  try {
    return decodeURIComponent(url.slice(1))
  } catch {
    return null
  }
}

export function TableOfContents({
  items,
  offset = 80,
  label = 'On this page',
  maxDepth = 6,
}: TableOfContentsProps) {
  const [current, setCurrent] = useState('')
  const entries = items.filter((item) => item.depth <= maxDepth && fragment(item.url) !== null)
  useEffect(() => {
    const headings = items.flatMap((item) => {
      const id = fragment(item.url)
      const el = id && item.depth <= maxDepth ? document.getElementById(id) : null
      return el ? [el] : []
    })
    return watch([document.documentElement, document.body, ...headings], () => {
      let active = ''
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > offset + 1) break
        active = heading.id
      }
      // A short final section can never reach the activation line. Honor a visible
      // fragment at the scroll limit, including clicks that change only the hash.
      // Use the same activation zone for restored positions at fractional zoom.
      const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight
      if (remaining <= Math.max(offset, 1)) {
        const requested = fragment(window.location.hash)
        const target = headings.find((heading) => heading.id === requested)
        const top = target?.getBoundingClientRect().top
        if (target && top !== undefined && top >= 0 && top < window.innerHeight) {
          active = target.id
        } else if (remaining <= 1 && window.scrollY > 0 && headings.length) {
          active = headings[headings.length - 1].id
        }
      }
      setCurrent(active)
    })
  }, [items, offset, maxDepth])
  if (!entries.length) return null
  const base = Math.min(...entries.map((entry) => entry.depth))
  return (
    <nav className="mrk-toc" aria-label={label}>
      <strong>{label}</strong>
      <ul>
        {entries.map(({ value, url, depth }) => (
          <li key={url}>
            <a
              style={{ paddingInlineStart: (depth - base) * 14 + 12 }}
              href={url}
              aria-current={fragment(url) === current ? 'location' : undefined}
            >
              {value}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export interface ReadingProgressProps {
  /** The ID of the article. Omit to measure the entire document. */
  targetId?: string
  position?: 'top' | 'right' | 'bottom' | 'left'
  thickness?: number
}

export function ReadingProgress({
  targetId,
  position = 'top',
  thickness = 3,
}: ReadingProgressProps) {
  const [ratio, setRatio] = useState(0)
  useEffect(() => {
    const target = targetId ? document.getElementById(targetId) : null
    if (targetId && !target) {
      setRatio(0)
      return
    }
    return watch([document.documentElement, document.body, ...(target ? [target] : [])], () => {
      const rect = target?.getBoundingClientRect()
      const height = rect?.height ?? document.documentElement.scrollHeight
      const travelled = rect ? -rect.top : window.scrollY
      const range = height - window.innerHeight
      const next = range > 0 ? travelled / range : travelled >= range ? 1 : 0
      setRatio(Math.min(1, Math.max(0, next)))
    })
  }, [targetId])
  const vertical = position === 'left' || position === 'right'
  const length = ratio * 100 + '%'
  return (
    <div
      aria-hidden="true"
      className="mrk-progress"
      data-position={position}
      style={vertical ? { width: thickness, height: length } : { height: thickness, width: length }}
    />
  )
}
