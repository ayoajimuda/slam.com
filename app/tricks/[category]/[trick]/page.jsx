import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Bookmark, Info, Play } from 'lucide-react'
import { allTrickParams, getTrickPage } from '@/lib/tricks'
import '@/styles/pages/trick-page.css'

// YouTube link for a tutorial: the video itself, or a search for its title if there's no ID yet
function videoLink(video) {
    return video.youtubeId
        ? `https://www.youtube.com/watch?v=${video.youtubeId}`
        : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${video.title} ${video.channel}`)}`
}

/** One row of the spec card */
function SpecRow({ label, children }) {
    return (
        <div className='tp-spec-row'>
            <dt>{label}</dt>
            <dt>{children}</dt>
        </div>
    )
}

// Builds every trick page ahead of time, e.g. /tricks/foundation/ollie
export function generateStaticParams(){
    return allTrickParams()
}

export async function generateMetadata({ params }) {
    const { category, trick } = await params
    const page = getTrickPage(category, trick)
    return page
        ? { title: page.trick.name, description: page.trick.note }
        : { title: 'Trick' }
}

/** A trick's page */
export default async function TrickPage({ params }) {
    const { category, trick: trickSlug } = await params
    const page = getTrickPage(category, trickSlug)
    if (!page) notFound()

    const { trick, details, next } = page
    const d = details ?? {}

    // Only sections with content get a tab and a heading
    const sections = [
        d.teach?.summary && { id: 'teach', label: 'Teach' },
        d.steps?.length && { id: 'steps', label: 'Steps' },
        d.mistakes?.length && { id: 'mistakes', label: 'Mistakes' },
        d.videos?.length && { id: 'videos', label: 'Videos' },
        d.faq?.length && { id: 'faq', label: 'FAQ' },
    ].filter(Boolean)

    return (
        <main></main>
    )
}