import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { LOGIN_PHOTOS } from '@/data/photosHandle'
import '@/styles/components/splitlayout.css'

// Rotates the photos on the side
function rotatingPhoto() {
    let lastPhoto = null
    try {
        lastPhoto = sessionStorage.getItem('account-photo')
    } catch {}

    const choices = LOGIN_PHOTOS.filter((photo) => photo !== lastPhoto)
    const photo = choices[Math.floor(Math.random() * choices.length)] ?? LOGIN_PHOTOS[0]

    try {
        sessionStorage.setItem('account-photo', photo)
    } catch {}
    return photo
}

/**
 * Shared layout for the sign up / sign in page and the setup steps:
 * a black and white photo on the left, the content on the right.
 *
 * photo     – image path (or null while it is being chosen)
 * backHref  – where the Back button goes; leave it out to hide the button
 * centered  – vertically centres the content (used by the last step)
 */
export default function SplitLayout({ backHref, centered = false, children }) {
    // Chosen after the page loads so the server and browser render the same thing
    const [photo, setPhoto] = useState(null)

    useEffect(() => {
        setPhoto(rotatingPhoto())
    }, [])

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