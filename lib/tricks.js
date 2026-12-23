// Helpers for reading the trick library (data/tricksLibrary)on the category and trick pages

import allTricks from "@/data/tricksLibrary/allTricks";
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