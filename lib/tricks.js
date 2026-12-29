// Helpers for reading the trick library (data/tricksLibrary)on the category and trick pages

import allTricks from '@/data/trickLibrary/allTricks'
import {ALL_PANEL, ALL_SLUG, LEVELS, STYLES, getCategory} from '@/data/trickSort'

// Return text in lower case and slugify ("Kickflip to Fakie" → "kickflip-to-fakie")
export function slugify(text) {
    return text.toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
}

// Fills in anything a trick entry leaves out
function withDefaults(trick, categorySlug) {
    const category = trick.category ?? categorySlug
    return {
        ...trick,
        slug: trick.slug ?? slugify(trick.name),
        stance: trick.stance ?? 'Regular',
        category,
        categoryName: getCategory(category)?.name ?? '',
    }
}

// The title, description and tricks for a category page, or null if the slug isn't a category.
// 'all' gives every trick from every style.
export function getCategoryPage(slug) {
    if (slug === ALL_SLUG) {
        return {
            slug,
            title: ALL_PANEL.label,
            description: ALL_PANEL.description,
            tricks: allTricks.map((trick) => withDefaults(trick)),
        }
    }

    const style = getCategory(slug)
    if (!style) return null

    return {
        slug,
        title: style.name,
        description: style.description,
        tricks: style.tricks.map((trick) => withDefaults(trick, slug)),
    }
}

// Every category address for building the pages ahead of time
export function allCategorySlugs() {
    return [ALL_SLUG, ...STYLES.map((style) => style.slug)]
}

// Position of a level in LEVELS, used to sort by difficulty (unknown levels go last)
export function levelRank(level) {
    const index = LEVELS.indexOf(level)
    return index === -1 ? LEVELS.length : index
}

// Every category + trick address, for building the trick page
export function allTrickParams() {
    return allCategorySlugs().flatMap((category) =>
        getCategoryPage(category).tricks.map((trick) => ({ category, trick: trick.slug }))
    )
}

// Export everything the trick page needs, or null if the trick isn't in the category and
// Each trick file (e.g. foundationTricks/ollie.js) holds its own page content, so the trick is its own details.
//

export function getTrickPage(categorySlug, trickSlug) {
    const page = getCategoryPage(categorySlug)
    if (!page) return null

    const index = page.tricks.findIndex((trick) => trick.slig === trickSlug)
    if (index === -1) return null

    const trick = page.tricks[index]
    const next = page.tricks.length > 1 ? page.tricks[(index + 1) % page.tricks.length] : null

    return {
        category: page,
        trick,
        details: trick,
        next,
    }
}
