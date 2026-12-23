'use client'

import { useSyncExternalStore } from 'react'
import { themeScript } from '@/lib/themeScript'

// Puts the theme script (lib/themeScript.js) in the page so light or dark mode is set
// before anything appears, with no white flash.
//
// The script only needs to run once, from the HTML the server sends. In the browser it's
// labelled type="text/plain" (inert data): if React ever has to draw it again (e.g. after a
// hot reload), React knows not to run it and doesn't warn "Encountered a script tag".
const noop = () => () => {}

export default function ThemeScript() {
    const inBrowser = useSyncExternalStore(noop, () => true, () => false)

    return (
        <script
            id='theme-script'
            type={inBrowser ? 'text/plain' : undefined}
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: themeScript }}
        />
    )
}