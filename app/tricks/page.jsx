import { ALL_SLUG, STYLES } from '@/data/trickSort'
import { TRICK_STYLE_PHOTOS } from '@/data/photosHandle'
import PageHeader from '@/components/PageHeader'
import StyleCarousel from './_components/StyleCarousel'
import StyleStack from './_components/StyleStack'
import '@/styles/pages-css/tricks-page.css'

export const metadata = {
    title: 'Trick Library | SLAM.COM',
}

// One card per style, with "All tricks" first
const cards = [
    {
        slug: ALL_SLUG,
        label: 'ALL',
        name: 'All Tricks',
        description: 'Every trick in the library, across every style.',
        image: TRICK_STYLE_PHOTOS[ALL_SLUG],
        comingSoon: false,
    },
    ...STYLES.map((style, index) => ({
        slug: style.slug,
        label: String(index + 1).padStart(2, '0'),
        name: style.name,
        description: style.description,
        image: TRICK_STYLE_PHOTOS[style.slug],
        comingSoon: style.tricks.length === 0,
    })),
]

export default function TricksPage() {
    return (
        <div className='page-shell'>
            <PageHeader number='004' title='Tricks Library' description='Pick a style to see its tricks, from your first ollie upwards.' />
            <div className='tricks-desktop-only'>
                <StyleCarousel cards={cards} />
            </div>
            <div className='tricks-mobile-only'>
                <StyleStack cards={cards} />
            </div>
        </div>
    )
}