import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ALL_SLUG, STYLES, getCategory } from '@/data/trickSort'
import allTricks from '@/data/tricksLibrary/allTricks'
import PageHeader from '@/components/PageHeader'
import TrickGrid from '../_components/TrickGrid'
import '@/styles/pages-css/tricks-page.css'

const ALL_PAGE = { name: 'All Tricks', description: 'Every trick in the library, across every style.', tricks: allTricks }

// Build every style page (and the "all" page) ahead of time
export function generateStaticParams() {
    return [...STYLES.map((style) => ({ category: style.slug })), { category: ALL_SLUG }]
}

// The style for this URL, the "all" page, or nothing if the URL isn't a real style
function findPage(slug) {
    return slug === ALL_SLUG ? ALL_PAGE : getCategory(slug)
}

export async function generateMetadata({ params }) {
    const { category } = await params
    const page = findPage(category)
    return { title: page ? `${page.name} | SLAM.COM` : 'Trick Library | SLAM.COM' }
}

// The page itself doesn't read the URL, so Next.js can reuse it for every style link.
// Only the part inside <Suspense> depends on which style was opened.
export default function TrickCategoryPage({ params }) {
    return (
        <div className='page-shell'>
            <Suspense fallback={<CategoryLoading />}>
                <CategoryContent params={params} />
            </Suspense>
        </div>
    )
}

async function CategoryContent({ params }) {
    const { category } = await params
    const page = findPage(category)

    if (!page) notFound()

    return (
        <>
            <PageHeader number='004' title={page.name} description={page.description} />

            <nav className='tricks-back' aria-label='Breadcrumb'>
                <Link href='/tricks' prefetch={true} className='label'>← ALL STYLES</Link>
            </nav>

            {page.tricks.length === 0 ? (
                <p className='tricks-empty'>No tricks in this style yet. Check back soon.</p>
            ) : (
                <TrickGrid tricks={page.tricks} showCategory={category === ALL_SLUG} />
            )}
        </>
    )
}

// Shown only if the page hasn't been prefetched yet (rare)
function CategoryLoading() {
    return <PageHeader number='004' title='Tricks' description='Loading…' />
}