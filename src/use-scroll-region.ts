'use client'

import { useEffect, useRef, useState } from 'react'

/** A keyboard stop is useful only when there is content to scroll. */
export function useScrollRegion<T extends HTMLElement>(label: string) {
  const ref = useRef<T>(null)
  const [overflow, setOverflow] = useState(false)
  useEffect(() => {
    const viewport = ref.current
    if (!viewport) return
    const sync = () => setOverflow(viewport.scrollWidth > viewport.clientWidth)
    const sizes = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null
    const observe = () => {
      sizes?.disconnect()
      sizes?.observe(viewport)
      if (viewport.firstElementChild) sizes?.observe(viewport.firstElementChild)
      sync()
    }
    observe()
    const changes = new MutationObserver(observe)
    changes.observe(viewport, { childList: true, characterData: true, subtree: true })
    window.addEventListener('resize', sync)
    document.fonts?.addEventListener('loadingdone', sync)
    return () => {
      sizes?.disconnect()
      changes.disconnect()
      window.removeEventListener('resize', sync)
      document.fonts?.removeEventListener('loadingdone', sync)
    }
  }, [])
  return { ref, ...(overflow ? { tabIndex: 0, role: 'region', 'aria-label': label } : {}) }
}
