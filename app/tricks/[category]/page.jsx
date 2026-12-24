import { notFound } from "next/navigation";
import TrickBrowser from '../_components/TrickBrowser'
import { allCategorySlugs, getCategoryPage } from '@/lib/tricks'
import '@/styles/pages/trick-category.css'

// Only what the cards and filters need; the long trick  
const cardFields = ({ slug, name, level, stance, note, category, categoryName, popularity }) => ({ slug, name, level, stance, note, category, categoryName, popularity })

// Creates all trick pages ahead of time (tricks/all, tricks/ foundation etc)
export function generateStaticParams() {
    return allCategorySlugs().map((category) => ({ category }))
}

export async function generateMetadata({ params }) {
    const { category } = await params
    const page = getCategoryPage(category)
    return { title: page ? page.title : 'Tricks' }
}

/** A category of the trick library, e.g. /tricks/foundation */
export default async function TrickCategoryPage({ params }) {
    const { category } = await params
    const page = getCategoryPage(category)
    if (!page) notFound()

    return (
        <main className="trick-category">
            <h1 className="trick-category-title">{page.title}</h1>
            <TrickBrowser categorySlug={page.slug} tricks={page.tricks.map(cardFields)} />
        </main>
    )
}