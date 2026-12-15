'use client'

import { useSyncExternalStore } from 'react'

// true while the site is in dark mode (the "dark" class on <html>, set by ThemeToggle).
// Re-renders whenever the theme changes. Always false while Next.js pre-renders the page.
export function useIsDark() {
    return useSyncExternalStore(
        (onChange) => {
            const observer = new MutationObserver(onChange)
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
            return () => observer.disconnect()
        },
        () => document.documentElement.classList.contains('dark'),
        () => false,
    )
}
