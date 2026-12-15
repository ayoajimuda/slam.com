'use client'

import { useEffect, useRef, useState } from 'react'
import { LEVELS, STANCES, STYLES } from '@/data/trickSort'
import '@/styles/components-css/tricks-component.css'

// Style name for a trick, shown on the cards on the "all tricks" page
const styleName = (slug) => STYLES.find((style) => style.slug === slug)?.name ?? slug ?? ''

// Tricks without a stance yet count as Regular
const stanceOf = (trick) => trick.stance ?? 'Regular'

// Position of a level in LEVELS, used to sort easiest to hardest
const levelRank = (trick) => LEVELS.indexOf(trick.level)

const SORTS = {
    easiest: { label: 'Easiest first', compare: (a, b) => levelRank(a) - levelRank(b) || a.name.localeCompare(b.name) },
    hardest: { label: 'Hardest first', compare: (a, b) => levelRank(b) - levelRank(a) || a.name.localeCompare(b.name) },
    'name-asc': { label: 'Name: A to Z', compare: (a, b) => a.name.localeCompare(b.name) },
    'name-desc': { label: 'Name: Z to A', compare: (a, b) => b.name.localeCompare(a.name) },
}

export default function TrickGrid({ tricks, showCategory = false }) {
    const [search, setSearch] = useState('')
    const [level, setLevel] = useState('All')
    const [category, setCategory] = useState('All')
    const [stance, setStance] = useState('All')
    const [sort, setSort] = useState('easiest')
    const [layout, setLayout] = useState('cards')
    const searchRef = useRef(null)

    // Press "/" anywhere on the page to jump to the search box (unless you're already typing)
    useEffect(() => {
        const onKey = (event) => {
            const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
            if (event.key === '/' && !typing) {
                event.preventDefault()
                searchRef.current?.focus()
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    // One test per filter. Each dropdown's counts use every filter except its own,
    // e.g. with Stance = Fakie, Difficulty shows how many Fakie tricks are at each level.
    const query = search.trim().toLowerCase()
    const tests = {
        search: (trick) => !query || trick.name.toLowerCase().includes(query) || trick.note?.toLowerCase().includes(query),
        level: (trick) => level === 'All' || trick.level === level,
        category: (trick) => category === 'All' || trick.category === category,
        stance: (trick) => stance === 'All' || stanceOf(trick) === stance,
    }
    const passesAllExcept = (skip) => (trick) => Object.entries(tests).every(([name, test]) => name === skip || test(trick))

    const visible = tricks.filter(passesAllExcept(null)).sort(SORTS[sort].compare)
    const filtered = query || level !== 'All' || category !== 'All' || stance !== 'All'

    const clearAll = () => {
        setSearch('')
        setLevel('All')
        setCategory('All')
        setStance('All')
    }

    // The styles that actually appear in this list, for the Category dropdown
    const categories = STYLES.filter((style) => tricks.some((trick) => trick.category === style.slug))

    return (
        <>
            <div className='tricks-toolbar'>
                <div className='tricks-controls'>
                    <label className='tricks-control tricks-control-search'>
                        <span className='label'>SEARCH</span>
                        <span className='tricks-search'>
                            <svg className='tricks-search-icon' width='18' height='18' viewBox='0 0 24 24' aria-hidden='true'>
                                <circle cx='11' cy='11' r='7' fill='none' stroke='currentColor' strokeWidth='2' />
                                <path d='M20 20l-4-4' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
                            </svg>
                            <input
                                ref={searchRef}
                                type='search'
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                onKeyDown={(event) => { if (event.key === 'Escape') setSearch('') }}
                                placeholder='Type to filter: kickflip, manual…'
                                aria-label='Search tricks'
                            />
                            <kbd className='tricks-search-key' aria-hidden='true'>/</kbd>
                        </span>
                    </label>

                    <FilterSelect
                        label='Difficulty'
                        value={level}
                        onChange={setLevel}
                        options={['All', ...LEVELS].map((value) => ({ value, text: value }))}
                        countFor={(value) => tricks.filter(passesAllExcept('level')).filter((t) => value === 'All' || t.level === value).length}
                    />

                    {showCategory && (
                        <FilterSelect
                            label='Category'
                            value={category}
                            onChange={setCategory}
                            options={[{ value: 'All', text: 'All' }, ...categories.map((style) => ({ value: style.slug, text: style.name }))]}
                            countFor={(value) => tricks.filter(passesAllExcept('category')).filter((t) => value === 'All' || t.category === value).length}
                        />
                    )}

                    <FilterSelect
                        label='Stance'
                        value={stance}
                        onChange={setStance}
                        options={['All', ...STANCES].map((value) => ({ value, text: value }))}
                        countFor={(value) => tricks.filter(passesAllExcept('stance')).filter((t) => value === 'All' || stanceOf(t) === value).length}
                    />
                </div>

                <div className='tricks-controls'>
                    <label className='tricks-control'>
                        <span className='label'>SORT</span>
                        <select className='tricks-select' value={sort} onChange={(event) => setSort(event.target.value)}>
                            {Object.entries(SORTS).map(([value, { label }]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                    </label>

                    <div className='tricks-control'>
                        <span className='label' id='tricks-layout-label'>LAYOUT</span>
                        <div className='tricks-layout' role='group' aria-labelledby='tricks-layout-label'>
                            {['cards', 'list'].map((option) => (
                                <button
                                    key={option}
                                    type='button'
                                    className='tricks-pill'
                                    aria-pressed={layout === option}
                                    onClick={() => setLayout(option)}
                                >
                                    {option === 'cards' ? 'Cards' : 'List'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className='tricks-status'>
                {filtered ? (
                    <button type='button' className='tricks-clear' onClick={clearAll}>× CLEAR ALL FILTERS</button>
                ) : <span />}
                <p aria-live='polite' className='label tricks-count'>
                    {visible.length} {visible.length === 1 ? 'TRICK' : 'TRICKS'}
                </p>
            </div>

            {visible.length === 0 ? (
                <div className='tricks-empty'>
                    <p>No tricks match these filters.</p>
                    <button type='button' className='tricks-pill' onClick={clearAll}>Clear filters</button>
                </div>
            ) : (
                <ul className={layout === 'cards' ? 'tricks-grid' : 'tricks-list'}>
                    {visible.map((trick) => {
                        // The small line of details after the bones: stance (· style on the all-tricks page)
                        const details = [stanceOf(trick), showCategory && styleName(trick.category)].filter(Boolean)
                        return (
                            <li key={`${trick.category ?? ''}-${trick.name}`} className='tricks-card'>
                                <div className='tricks-card-body'>
                                    <span className='label tricks-card-time'>⏱ {trick.time}</span>
                                    <h2 className='tricks-card-name'>{trick.name}</h2>
                                    <p className='tricks-card-note'>{trick.note}</p>
                                </div>
                                <div className='tricks-card-foot'>
                                    <BoneRating level={trick.level} />
                                    <span className='label'>{details.join(' · ').toUpperCase()}</span>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}
        </>
    )
}

// Difficulty as broken bones: one per level, filled up to the trick's level (Beginner = 1, Advanced = 3).
// The bone image is used as a mask, so its colour comes from CSS (see .tricks-bone).
function BoneRating({ level }) {
    const filled = LEVELS.indexOf(level) + 1
    return (
        <span className='tricks-bones' role='img' aria-label={`Difficulty: ${level}`} title={level}>
            {LEVELS.map((name, i) => (
                <span key={name} className={`tricks-bone${i < filled ? ' is-on' : ''}`} aria-hidden='true' />
            ))}
        </span>
    )
}

// A labelled dropdown whose options show how many tricks each would leave, e.g. "Beginner (2)".
// Options that would leave no tricks are disabled.
function FilterSelect({ label, value, onChange, options, countFor }) {
    return (
        <label className='tricks-control'>
            <span className='label'>{label.toUpperCase()}</span>
            <select className='tricks-select' value={value} onChange={(event) => onChange(event.target.value)}>
                {options.map((option) => {
                    const count = countFor(option.value)
                    return (
                        <option key={option.value} value={option.value} disabled={count === 0 && option.value !== value}>
                            {option.text} ({count})
                        </option>
                    )
                })}
            </select>
        </label>
    )
}