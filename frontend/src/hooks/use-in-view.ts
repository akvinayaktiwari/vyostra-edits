import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

/** True once the element has scrolled into view (fires once). */
export function useInView<T extends Element>(threshold = 0.15): [RefObject<T>, boolean] {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [inView, threshold])
  return [ref, inView]
}

/** 0 → 1 as the element scrolls through the viewport (for sticky scroll scenes). */
export function useScrollProgress<T extends HTMLElement>(): [RefObject<T>, number] {
  const ref = useRef<T>(null)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    function update(): void {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      setProgress(total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total)))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return [ref, progress]
}

/** Cycles 0..count-1 every `ms` while `active`. */
export function useCycle(count: number, ms: number, active = true): number {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), ms)
    return () => window.clearInterval(id)
  }, [count, ms, active])
  return index
}
