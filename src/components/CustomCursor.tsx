import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cursor = cursorRef.current
    if (!cursor) return

    const move = (e: MouseEvent) => {
      cursor.style.left = `${e.clientX}px`
      cursor.style.top = `${e.clientY}px`
    }

    const addHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('a, button, [role="button"]')) {
        cursor.classList.add('hovered')
      } else {
        cursor.classList.remove('hovered')
      }
    }

    window.addEventListener('mousemove', move)
    window.addEventListener('mouseover', addHover)

    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', addHover)
    }
  }, [])

  return (
    <div ref={cursorRef} className="custom-cursor">
      <span className="cursor-dot" />
      <svg className="cursor-eye" viewBox="0 0 40 40" aria-hidden="true">
        <ellipse className="cursor-eye-outline" cx="20" cy="20" rx="15" ry="15" />
        <circle className="cursor-eye-pupil" cx="20" cy="20" r="4.5" />
      </svg>
    </div>
  )
}
