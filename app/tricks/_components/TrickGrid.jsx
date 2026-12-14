'use client'

import { useState } from 'react'
import { LEVELS, STYLES } from '@/data/trickSort'

// Style name for a trick, shown on the cards on the "all tricks" page
const styleName = (slug) => STYLES.find((style) => style.slug === slug)?.name ?? slug

export default function TrickGrid({ tricks, showCategory = false }) {
    const [level, setLevel] = useState('All')
    const visible = tricks.filter((trick) => level === 'All' || trick.level === level)

    const options = [
        { value: 'All', count: tricks.length },
        ...LEVELS.map((value) => ({ value, count: tricks.filter((trick) => trick.level === value).length })),
    ]

    return (
        <>
            <div className='tricks-toolbar'>
                <div className='tricks-filter' role='group' aria-label='Filter by level'>
                    {options.map(({ value, count }) => (
                        <button
                            key={value}
                            type='button'
                            className='tricks-filter-button'
                            aria-pressed={level === value}
                            disabled={count === 0}
                            onClick={() => setLevel(value)}
                        >
                            {value}
                            <span className='tricks-filter-count'>{count}</span>
                        </button>
                    ))}
                </div>
                <p aria-live='polite' className='label tricks-count'>
                    {visible.length} {visible.length === 1 ? 'TRICK' : 'TRICKS'}
                </p>
            </div>

            <div className='tricks-grid'>
                {visible.map((trick, index) => {
                    const levelNumber = LEVELS.indexOf(trick.level) + 1
                    return (
                        <article key={`${trick.category ?? ''}-${trick.name}`} className='tricks-card'>
                            <div className='tricks-card-top'>
                                <span className='label'>{String(index + 1).padStart(2, '0')}</span>
                                <span className='tricks-level' title={trick.level}>
                                    <span className='tricks-level-pips' aria-hidden='true'>
                                        {LEVELS.map((_, i) => <span key={i} className={i < levelNumber ? 'is-on' : ''} />)}
                                    </span>
                                    <span className='label'>{trick.level.toUpperCase()}</span>
                                </span>
                            </div>
                            <h2 className='tricks-card-name'>{trick.name}</h2>
                            <p className='tricks-card-note'>{trick.note}</p>
                            <div className='tricks-card-foot'>
                                <span className='label'>⏱ {trick.time}</span>
                                {showCategory && <span className='label'>{styleName(trick.category).toUpperCase()}</span>}
                            </div>
                        </article>
                    )
                })}
            </div>
        </>
    )
}