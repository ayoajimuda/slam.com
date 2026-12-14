import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ALL_SLUG, STYLES, getCategory } from '@/data/trickSort'
import allTricks from '@/data/tricksLibrary/allTricks'
import PageHeader from '@/components/PageHeader'
import TrickGrid from '../_components/TrickGrid'
import '@/styles/pages-css/tricks-page.css'

const ALL_PAGE = { name: 'All Tricks', description: 'Every trick in the library, across all Styles.', tricks: allTricks }

// Build every category page (and the "all" page) ahead of time
export function generateStaticParams() {
    return [...STYLES.map((category) => ({ category: category.slug })), { category: ALL_SLUG }]
}

// The category for this URL, the "all" page, or nothing if the URL isn't a real category
function findPage(slug) {
    return slug === ALL_SLUG ? ALL_PAGE : getCategory(slug)
}

export async function generateMetadata({ params }) {
    const { category } = await params
    const page = findPage(category)
    return { title: page ? `${page.name} | SLAM.COM` : 'Trick Library | SLAM.COM' }
}

export default async function TrickCategoryPage({ params }) {
    const { category } = await params
    const page = findPage(category)

    if (!page) notFound()

    return (
        <div className='page-shell'>
            <PageHeader number='004' title={page.name} description={page.description} />

            <nav className='tricks-back' aria-label='Trick library'>
                <Link href='/tricks' className='label'>← ALL Styles</Link>
            </nav>

            {page.tricks.length === 0 ? (
                <p className='tricks-empty'>No tricks in this category yet.</p>
            ) : (
                <TrickGrid tricks={page.tricks} showCategory={category === ALL_SLUG} />
            )}
        </div>
    )
}