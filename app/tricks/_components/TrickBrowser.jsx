/* File for all trick function (search filters, sort and the card list*/

'use client'

import {useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Search, X } from 'lucide-react'
import {LEVELS, STANCES } from '@/data/trickSort'
import { levelRank } from '@/lib/tricks'

const SORTS = [
    { value: 'popularity', label: 'Popularity'},
    { value: 'easiest', label: 'Easiest first'},
    { value: 'hardest', label: 'Hardest first'},
    { value: 'az', label: 'A-Z'},
    { value: 'za', label: 'Z-A'}
]

const PAGE_LAYOUT = [
    { value: 'cards', label: 'Cards'},
    { value: 'list', label: 'List'},
]

const ALL = 'all'

// The search fucntion 
function matchesSearch(trick, query) {
    if (!query) return true
    const text = `${trick.name} ${trick.note ?? ''}`.toLowerCase()
    return text.includes(query.toLowerCase())   
}

// Popularity uses a 
function sortTricks(tricks, sort) {
    const sorted = [...tricks]
    if (sort === 'az') sorted.sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'za') sorted.sort((b, a) => b.name.localeCompare(a.name))
    if (sort === 'easiest') sorted.sort((a, b) => levelRank(a.level) - levelRank(b.level))
    if (sort === 'hardest') sorted.sort((a, b) => levelRank(b.level) - levelRank(a.level))
    if (sort === 'popularity') sorted.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
    return sorted
}

/** Pill shaped dropdown qith a label above it*/
function Select({label, value, onChange, options, className = ''}) {
    return (
        <label className={`tb-control ${className}`}>
            <span className='tb-label'>{label}</span>
            <span className='tb-select'>
                <select value={value} onChange={(event) => onChange(event.target.value)}>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
            </span>
        </label>
    )
}

/* Search filters, sort and the trick grid/list for each category of the page.*/
export default function TrickBrowser({ categorySlug, tricks}) {
    const [query, setQuery] = useState('')
    const [level, setLevel] = useState(ALL)
    const [stance, setStance] = useState(ALL)
    const [sort, setSort] = useState('popularity')
    const [layout, setLayout] = useState('cards')
    const searchRef = useRef(null)

    // Pressing '/' anywhere on the page jumps to the search box (the hint shown inside it)
 // Pressing "/" anywhere on the page jumps to the search box (the hint shown inside it)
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

    const searched = useMemo(() => tricks.filter((trick) => matchesSearch(trick, query)), [tricks, query])
    const byLevel = level === ALL ? searched : searched.filter((trick) => trick.level === level)
    const byStance = stance === ALL ? searched: searched.filter((trick) => trick.stance === stance)

    const levelOptions = [
        { value: ALL, label: `All (${byStance.length})` },
        ...LEVELS.map((name) => ({ value: name, label: `${name} (${byStance.filter((t) => t.level === name).length})` })),
    ]
    const stanceOptions = [
        { value: ALL, label: `All (${byLevel.length})` },
        ...STANCES.map((name) => ({ value: name, label: `${name} (${byLevel.filter((t) => t.stance === name).length})` })),
    ]

    const visible = sortTricks(
        searched.filter((trick) => (level === ALL || trick.level === level) && (stance === ALL || trick.stance === stance)),
        sort,
    )

    const hasFilters = query !== '' || level !== ALL || stance !== ALL
    const clearFilters = () => {
        setQuery('')
        setLevel(ALL)
        setStance(ALL)
    }

    return (
        <section aria-label='Tricks'> 
            <div className='tb-toolbar'>
                <div className='tb-filters'>
                    <label className='tb-control tb-search'>
                        <span className='tb-label'>Search</span>
                        <span className='tb-search-box'>
                            <Search size={16} aria-hidden="true"/>
                                <input
                                    ref={searchRef}
                                    type="Search"
                                    placeholder="Search for a trick"
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                />
                                <kbd aria-hidden="true">/</kbd>
                        </span>
                    </label>
                    <Select label="Difficulty" value={level} onChange={setLevel} options={levelOptions}/>
                    <Select label="Stance" value={stance} onChange={setStance} options={stanceOptions}/>
                </div>

                <div className='tb-view'>
                    <Select label="Sort" value={sort} onChange={setSort} options={SORTS} className='tb-sort'/>
                    <div className='tb-control'>
                        <span className='tb-label' id="tb-layout-label">Layout</span>
                        <div className='tb-layout' role="group" aria-labelledby='tb-layout-label'>
                            {PAGE_LAYOUT.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    aria-pressed={layout === option.value}
                                    onClick={() => setLayout(option.value)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className='tb-status'>
                {hasFilters && (
                    <button type="button" className="tb-clear" onClick={clearFilters}>
                        <X size={14} aria-hidden="true" /> Clear all filters
                    </button>
                )}
                <p className='tb-count' aria-live="polite">
                    {visible.length} {visible.length === 1 ? 'trick' : 'tricks'}
                </p>
            </div>
            
            {tricks.length === 0 ? (
                <p className="tb-empty">Tricks for this style are on the way.</p>
            ) : visible.length === 0 ? (
                <div className="tb-empty">
                    <p>No tricks match these filters.</p>
                    <button type="button" className="tb-clear" onClick={clearFilters}>
                        <X size={14} aria-hidden="true" /> Clear all filters
                    </button>
                </div>
            ) : layout === 'cards' ? (
                <ul className="tb-grid">
                    {visible.map((trick) => (
                        <li key={`${trick.category}-${trick.slug}`}>
                            <Link href={`/tricks/${categorySlug}/${trick.slug}`} className="tb-card">
                                <span className="tb-card-media">
                                    {/* Swap for the trick's photo or video thumbnail once those exist */}
                                    <span className="tb-card-level">{trick.level}</span>
                                </span>
                                <span className="tb-card-footer">
                                    <span className="tb-card-name">{trick.name}</span>
                                    <span className="tb-card-meta">{trick.stance}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <ul className="tb-list">
                    {visible.map((trick) => (
                        <li key={`${trick.category}-${trick.slug}`}>
                            <Link href={`/tricks/${categorySlug}/${trick.slug}`} className="tb-row">
                                <span className="tb-row-name">{trick.name}</span>
                                <span className="tb-row-note">{trick.note}</span>
                                <span className="tb-row-tag">{trick.level}</span>
                                <span className="tb-row-tag">{trick.stance}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
