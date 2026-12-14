'use client'

import { useState } from 'react'
import { STYLES, LEVELS } from '@/data/trickSort'

const LEVEL_OPTIONS = ['All', ...LEVELS]

// Category name for a trick, shown on the card on the "all tricks" page
const categoryName = (slug) => Styles.find((category) => category.slug === slug)?.name ?? slug

export default function TrickGrid({ tricks, showCategory = false }) {
    const [level, setLevel] = useState('All')
    const visible = tricks.filter((trick) => level === 'All' || trick.level === level)

    return (
        <>
            <div className='tricks-filters'>
                <div role='group' aria-label='Level'>
                    <p className='label'>LEVEL</p>
                    <div className='tricks-chips'>
                        {LEVEL_OPTIONS.map((option) => (
                            <button key={option} type='button' className='chip' aria-pressed={level === option} onClick={() => setLevel(option)}>
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
                <p aria-live='polite' className='label tricks-count'>
                    {visible.length} {visible.length === 1 ? 'TRICK' : 'TRICKS'} SHOWN
                </p>
            </div>

            {visible.length === 0 ? (
                <p className='tricks-empty'>No tricks at this level yet.</p>
            ) : (
                <div className='tricks-grid'>
                    {visible.map((trick, index) => (
                        <article key={`${trick.category ?? ''}-${trick.name}`} className={`tricks-card tricks-level-${trick.level.toLowerCase()}`}>
                            <div className='tricks-card-top'>
                                <span className='label'>
                                    {String(index + 1).padStart(2, '0')} / {trick.level.toUpperCase()}
                                </span>
                                {showCategory && <span className='label tricks-style'>{categoryName(trick.category).toUpperCase()}</span>}
                            </div>
                            <h2 className='tricks-name'>{trick.name}</h2>
                            <p className='tricks-note'>{trick.note}</p>
                            <p className='label tricks-time'>{trick.time}</p>
                        </article>
                    ))}
                </div>
            )}
        </>
    )
}