import { ViewTransition } from 'react'
import '@/styles/effects-css/PageTransitions.css'

// The short fade between pages. Used by the template.jsx files: Next.js recreates a template
// whenever the part of the URL at its level changes, which is what lets the fade play.
//   app/template.jsx         → moving between top-level pages (/, /tricks, /account …)
//   app/tricks/template.jsx  → moving within the trick library (/tricks ↔ /tricks/ramp …)
// A new folder with its own sub-pages needs the same two-line template.jsx to animate inside it.
//
// <Link>, router.push() and router.replace() trigger it, including the menu links.
// The browser's own Back/Forward buttons don't animate (React skips those on purpose).
// Browsers without View Transitions support just change page instantly, as before.
export default function PageTransition({ children }) {
    return (
        <ViewTransition enter='page-enter' exit='page-exit' default='none'>
            <div className='page-transition'>{children}</div>
        </ViewTransition>
    )
}
