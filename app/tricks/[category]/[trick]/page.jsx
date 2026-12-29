import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Bookmark, Info, Play } from 'lucide-react'

import { allTrickParams, getTrickPage } from '@/lib/tricks'
import '@/styles/pages/trick-page.css'

// Builds every trick page ahead of time, e.g. /tricks/foundation/ollie
export function generateStaticParams() {
    return allTrickParams()
}

export async function generateMetadata({ params }) {
    const { category, trick } = await params
    const page = getTrickPage(category, trick)
    return page
        ? { title: page.trick.name, description: page.trick.note }
        : { title: 'Trick' }
}

// YouTube link for a tutorial: the video itself, or a search for its title if there's no ID yet
function videoLink(video) {
    return video.youtubeId
        ? `https://www.youtube.com/watch?v=${video.youtubeId}`
        : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${video.title} ${video.channel}`)}`
}

/** One row of the spec card */
function SpecRow({ label, children }) {
    return (
        <div className="tp-spec-row">
            <dt>{label}</dt>
            <dd>{children}</dd>
        </div>
    )
}

/** A trick's page: spec, progress, tutorials summary, steps, mistakes, videos, FAQ and the next trick. */
export default async function TrickPage({ params }) {
    const { category, trick: trickSlug } = await params
    const page = getTrickPage(category, trickSlug)
    if (!page) notFound()

    const { trick, details, next } = page
    const d = details ?? {}

    // Only sections with content get a tab and a heading
    const sections = [
        d.teach && { id: 'teach', label: 'Teach' },
        d.steps?.length && { id: 'steps', label: 'Steps' },
        d.mistakes?.length && { id: 'mistakes', label: 'Mistakes' },
        d.videos?.length && { id: 'videos', label: 'Videos' },
        d.faq?.length && { id: 'faq', label: 'FAQ' },
    ].filter(Boolean)

    return (
        <main className="trick-page">
            <header className="tp-intro">
                <h1 className="tp-title">{trick.name}</h1>
                {trick.note && <p className="tp-lead">{trick.note}</p>}
            </header>

            <section className="tp-top">
                <div className="tp-media">
                    {d.image ? (
                        <Image src={d.image} alt={`Skater doing a ${trick.name}`} fill priority sizes="(max-width: 900px) 100vw, 60vw" />
                    ) : (
                        <span className="tp-media-empty">{trick.name}</span>
                    )}
                </div>

                <aside className="tp-side">
                    <div className="tp-card tp-spec">
                        <h2 className="tp-mono-label">Spec</h2>
                        <dl>
                            <SpecRow label="Difficulty"><span className="tp-pill">{trick.level}</span></SpecRow>
                            {d.complexity && (
                                <SpecRow label="Complexity">
                                    <span className="tp-dots" role="img" aria-label={`${d.complexity} out of 5`}>
                                        {[1, 2, 3, 4, 5].map((n) => (
                                            <span key={n} className={n <= d.complexity ? 'is-on' : ''} />
                                        ))}
                                    </span>
                                </SpecRow>
                            )}
                            {trick.learnTime && (
                                <SpecRow label="Learn time">
                                    <span className="tp-learn-time">
                                        {trick.learnTime}
                                        <Info size={13} aria-label="Typical time with regular practice" />
                                    </span>
                                </SpecRow>
                            )}
                            <SpecRow label="Category">{trick.categoryName}</SpecRow>
                            <SpecRow label="Stance">{trick.stance}</SpecRow>
                        </dl>
                    </div>

                    {/* TODO (accounts): save progress once sign-in exists. Until then these lead to sign-in. */}
                    <div className="tp-progress">
                        <div className="tp-progress-head">
                            <h2 className="tp-mono-label">Your progress</h2>
                            <Link href="/account" className="tp-want">
                                <Bookmark size={14} aria-hidden="true" /> Want to learn
                            </Link>
                        </div>
                        <div className="tp-rating" role="group" aria-label="Rate your progress from 1 (learning) to 5 (mastered)">
                            {[1, 2, 3, 4, 5].map((n) => (
                                <button key={n} type="button" disabled aria-label={`${n} of 5`}>{n}</button>
                            ))}
                        </div>
                        <div className="tp-rating-scale tp-mono-label">
                            <span>Learning</span>
                            <span>Mastered</span>
                        </div>
                        <Link href="/account" className="tp-mono-label tp-signin">Sign in to rate</Link>
                    </div>
                </aside>
            </section>

            {sections.length > 0 && (
                <nav className="tp-tabs" aria-label="On this page">
                    {sections.map((section, i) => (
                        <a key={section.id} href={`#${section.id}`} className={i === 0 ? 'is-first' : ''}>{section.label}</a>
                    ))}
                </nav>
            )}

            {d.teach && (
                <section id="teach" className="tp-section">
                    <h2 className="tp-heading">What they teach</h2>
                    <div className="tp-card tp-teach">
                        <p className="tp-teach-summary">{d.teach.summary}</p>
                        {d.teach.points?.length > 0 && (
                            <ul className="tp-teach-points">
                                {d.teach.points.map((point) => (
                                    <li key={point}>
                                        <ArrowRight size={14} aria-hidden="true" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {d.teach.source && (
                            <p className="tp-mono-label tp-source">
                                {d.teach.source}.{' '}
                                {d.videos?.length > 0 && <a href="#videos">Watch them</a>}
                            </p>
                        )}
                    </div>
                </section>
            )}

            {d.steps?.length > 0 && (
                <section id="steps" className="tp-section">
                    <h2 className="tp-heading">Steps</h2>
                    <ol className="tp-steps">
                        {d.steps.map((step, i) => (
                            <li key={step.title} className="tp-card tp-step">
                                <span className="tp-step-number">{String(i + 1).padStart(2, '0')}</span>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            {d.mistakes?.length > 0 && (
                <section id="mistakes" className="tp-section">
                    <h2 className="tp-heading tp-heading-small">Common mistakes</h2>
                    <div className="tp-mistakes">
                        {d.mistakes.map((mistake) => (
                            <article key={mistake.title} className="tp-mistake">
                                <h3>{mistake.title}</h3>
                                <dl>
                                    <div><dt>What</dt><dd>{mistake.what}</dd></div>
                                    <div><dt>Why</dt><dd>{mistake.why}</dd></div>
                                    <div className="tp-fix"><dt>Fix</dt><dd>{mistake.fix}</dd></div>
                                </dl>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {d.videos?.length > 0 && (
                <section id="videos" className="tp-section">
                    <div className="tp-heading-row">
                        <h2 className="tp-heading tp-heading-small">Videos</h2>
                        <a
                            className="tp-mono-label tp-all-link"
                            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`how to ${trick.name} skateboard`)}`}
                            target="_blank"
                            rel="noreferrer"
                        >
                            All tutorials →
                        </a>
                    </div>
                    <ul className="tp-videos">
                        {d.videos.map((video) => (
                            <li key={video.title}>
                                <a href={videoLink(video)} target="_blank" rel="noreferrer" className="tp-card tp-video">
                                    <span className="tp-video-thumb">
                                        {video.youtubeId ? (
                                            <Image
                                                src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                                                alt=""
                                                fill
                                                unoptimized
                                                sizes="33vw"
                                            />
                                        ) : (
                                            <Play size={28} aria-hidden="true" />
                                        )}
                                        {video.duration && <span className="tp-video-duration">{video.duration}</span>}
                                    </span>
                                    <span className="tp-video-title">{video.title}</span>
                                    <span className="tp-mono-label">{video.channel}</span>
                                </a>
                            </li>
                        ))}
                    </ul>

                    {/* TODO (accounts + uploads): list clips from the database */}
                    <div className="tp-card tp-clips">
                        <div className="tp-clips-head">
                            <div>
                                <h3 className="tp-mono-label">Community clips</h3>
                                <p>How other skaters land the {trick.name}. Hype the ones you rate — the most hyped becomes this trick&apos;s cover in the catalog.</p>
                            </div>
                            <Link href="/account" className="tp-mono-label tp-all-link">Add yours →</Link>
                        </div>
                        <p className="tp-clips-empty">No clips yet. Be the first to post one.</p>
                    </div>
                </section>
            )}

            {d.faq?.length > 0 && (
                <section id="faq" className="tp-section">
                    <h2 className="tp-heading tp-heading-small">FAQ</h2>
                    <div className="tp-faq">
                        {d.faq.map((item) => (
                            <details key={item.question} className="tp-card">
                                <summary>{item.question}</summary>
                                <p>{item.answer}</p>
                            </details>
                        ))}
                    </div>
                </section>
            )}

            {next && (
                <Link href={`/tricks/${category}/${next.slug}`} className="tp-card tp-next">
                    <span>
                        <span className="tp-mono-label">Next trick</span>
                        <span className="tp-next-name">{next.name}</span>
                    </span>
                    <ArrowRight size={18} aria-hidden="true" />
                </Link>
            )}
        </main>
    )
}