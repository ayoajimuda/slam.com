'use client'

import { useEffect } from 'react'
import { useIsDark } from '@/lib/useIsDark'
import { THEME_STORAGE_KEY as STORAGE_KEY } from '@/lib/themeScript'

// Light / dark switch. The theme is a "dark" class on <html>: globals.css swaps every
// site colour when it's there. Until someone clicks this, the site follows the device's
// own light/dark setting; after a click, their choice is saved in localStorage.
// The script in lib/themeScript.js (added in app/layout.jsx) applies the saved theme before the page first appears.

export default function ThemeToggle() {
    const isDark = useIsDark()

    // Until someone picks a theme, follow the device live (e.g. a phone switching to dark at night)
    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)')
        const follow = () => {
            let saved = null
            try { saved = localStorage.getItem(STORAGE_KEY) } catch {}
            if (!saved) document.documentElement.classList.toggle('dark', media.matches)
        }
        media.addEventListener('change', follow)
        return () => media.removeEventListener('change', follow)
    }, [])

    const toggle = () => {
        const next = isDark ? 'light' : 'dark'
        document.documentElement.classList.toggle('dark', next === 'dark')
        try {
            localStorage.setItem(STORAGE_KEY, next)
        } catch {
            // Private browsing can block storage; the switch still works for this visit
        }
    }

    return (
        <button
            type='button'
            className='theme-toggle'
            onClick={toggle}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
        >
            {isDark ? (
                // Sun: shown in dark mode, click for light
                <svg width='22' height='22' viewBox='0 0 24 24' aria-hidden='true'>
                    <circle cx='12' cy='12' r='4.5' fill='currentColor' />
                    <g stroke='currentColor' strokeWidth='2' strokeLinecap='round'>
                        <path d='M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8' />
                    </g>
                </svg>
            ) : (
                // Moon: shown in light mode, click for dark
                <svg width='20' height='20' viewBox='0 0 24 24' aria-hidden='true'>
                    <path d='M21 14.5A9 9 0 0 1 9.5 3a9 9 0 1 0 11.5 11.5z' fill='currentColor' />
                </svg>
            )}
        </button>
    )
} 