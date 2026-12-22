import Image from 'next/image'
import Link from 'next/link'

import { ALL_PANEL, STYLES } from '@/data/trickSort'
import '@/styles/pages/tricks-page.css'

// All tricks first, then one panel per style from data/trickSort.js
const PANELS = [ALL_PANEL, ...STYLES]

export default function TricksCatalogue() {
    return (
        <main className='catalogue'>
            <h1 className='catalogue-title'>Tricks Catalogue</h1>

            <ul className='catalogue-panels'>
                {PANELS.map((panel) => (
                    <li key={panel.slug} className='catalogue-item'>
                        <Link href={`/tricks/${panel.slug}`} className='catalogue-panel'>
                            <Image
                                src={panel.photo}
                                alt=""
                                fill
                                size="(max-width: 760px) 100vw, 45vw"
                                className='catalogue-photo'
                                style={{ objectPosition: panel.position }}
                            />

                           {/* Letters running down the panel; hidden once it opens */}
                           <span className='catalogue-vertical' aria-hidden="true">{panel.label}</span>

                           {/* Shown when the panel is open */}
                           <span className='catalogue-details'>
                                <span className='catalogue-name'>{panel.label}</span>
                                <span className="catalogue-description">{panel.description}</span>
                           </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </main>
    )
}