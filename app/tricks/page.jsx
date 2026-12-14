import Link from 'next/link'
import { ALL_SLUG, STYLES } from '@/data/trickSort'
import allTricks from '@/data/tricksLibrary/allTricks'
import PageHeader from '@/components/PageHeader'
import '@/styles/pages-css/tricks-page.css'

export const metadata = {
    title: 'Trick Library | SLAM.COM',
}

export default function TricksPage() {
    return (
        <div className='page-shell'>
            <PageHeader number='004' title='Tricks Library' description='Pick a Styles to see its tricks, from your first ollie upwards.' />

            <div className='tricks-categories'>
                {STYLES.map((Styles, index) => {
                    const count = Styles.tricks.length
                    const number = String(index + 1).padStart(2, '0')

                    // Categories with no tricks yet are shown but not linked
                    if (count === 0) {
                        return (
                            <div key={Styles.slug} className='tricks-Styles tricks-Styles-empty' aria-disabled='true'>
                                <span className='label'>{number} / COMING SOON</span>
                                <h2 className='tricks-name'>{Styles.name}</h2>
                                <p className='tricks-note'>{Styles.description}</p>
                            </div>
                        )
                    }

                    return (
                        <Link key={Styles.slug} href={`/tricks/${Styles.slug}`} className='tricks-Styles'>
                            <span className='label'>{number} / {count} {count === 1 ? 'TRICK' : 'TRICKS'}</span>
                            <h2 className='tricks-name'>{Styles.name}</h2>
                            <p className='tricks-note'>{Styles.description}</p>
                        </Link>
                    )
                })}

                {/* "All tricks" sits in the grid as the last card */}
                <Link href={`/tricks/${ALL_SLUG}`} className='tricks-Styles tricks-Styles-all'>
                    <span className='label'>ALL / {allTricks.length} TRICKS</span>
                    <h2 className='tricks-name'>All Tricks</h2>
                    <p className='tricks-note'>Every trick in the library, across all categories.</p>
                </Link>
            </div>
        </div>
    )
}