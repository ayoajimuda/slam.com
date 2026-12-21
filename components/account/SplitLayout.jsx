import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import '@/styles/pages/account-page.css'

/**
 * Shared layout for the sign up / sign in page and the setup steps:
 * a black and white photo on the left, the content on the right.
 *
 * photo     – image path (or null while it is being chosen)
 * backHref  – where the Back button goes; leave it out to hide the button
 * centered  – vertically centres the content (used by the last step)
 */
export default function SplitLayout({ photo, backHref, centered = false, children }) {
    return (
        <main className="split">
            <aside className="split-photo-panel">
                {photo && (
                    <Image src={photo} alt="" fill priority sizes="(max-width: 900px) 0px, 47vw" className="split-photo" />
                )}
            </aside>

            <section className={`split-content-panel ${centered ? 'split-content-centered' : ''}`}>
                {backHref && (
                    <Link href={backHref} className="split-back">
                        <ArrowLeft size={16} aria-hidden="true" />
                        Back
                    </Link>
                )}
                <div className="split-content">{children}</div>
            </section>
        </main>
    )
}