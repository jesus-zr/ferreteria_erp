import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

interface UseFocusTrapOptions {
  containerRef: RefObject<HTMLElement | null>
  enabled: boolean
  onEscape?: (() => void) | undefined
}

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(focusableSelector),
  ).filter(
    (element) =>
      element.getAttribute('aria-hidden') !== 'true' &&
      !element.closest('[inert]'),
  )
}

export function useFocusTrap({
  containerRef,
  enabled,
  onEscape,
}: UseFocusTrapOptions) {
  const onEscapeRef = useRef(onEscape)

  useEffect(() => {
    onEscapeRef.current = onEscape
  }, [onEscape])

  useEffect(() => {
    if (!enabled) return

    const container = containerRef.current
    if (!container) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const animationFrame = window.requestAnimationFrame(() => {
      const currentlyFocused =
        document.activeElement instanceof HTMLElement &&
        container.contains(document.activeElement)
          ? document.activeElement
          : null
      const initialTarget =
        currentlyFocused ??
        container.querySelector<HTMLElement>('[autofocus]') ??
        container.querySelector<HTMLElement>('[data-autofocus]') ??
        getFocusableElements(container)[0] ??
        container
      initialTarget.focus()
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onEscapeRef.current?.()
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements(container)
      if (focusableElements.length === 0) {
        event.preventDefault()
        container.focus()
        return
      }

      const firstElement = focusableElements[0]
      const lastElement = focusableElements.at(-1)

      if (
        event.shiftKey &&
        (document.activeElement === firstElement ||
          !container.contains(document.activeElement))
      ) {
        event.preventDefault()
        lastElement?.focus()
      } else if (
        !event.shiftKey &&
        (document.activeElement === lastElement ||
          !container.contains(document.activeElement))
      ) {
        event.preventDefault()
        firstElement?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [containerRef, enabled])
}
