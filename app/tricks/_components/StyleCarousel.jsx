'use client'

import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import StyleCard from './StyleCard'
import '@/styles/components-css/tricks-component.css'

export default function StyleCarousel({ cards }) {
    // loop: after the last card it wraps back round to the first
    const [viewportRef, embla] = useEmblaCarousel({ loop: true, align: 'start' })
    const [selected, setSelected] = useState(0)

    useEffect(() => {
        if (!embla) return
        const onSelect = () => setSelected(embla.selectedScrollSnap())
        onSelect()
        embla.on('select', onSelect).on('reInit', onSelect)
        return () => {
            embla.off('select', onSelect).off('reInit', onSelect)
        }
    }, [embla])

    const prev = useCallback(() => embla?.scrollPrev(), [embla])
    const next = useCallback(() => embla?.scrollNext(), [embla])

    // Left/right arrow keys move the carousel when it has focus
    const onKeyDown = (event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); prev() }
        if (event.key === 'ArrowRight') { event.preventDefault(); next() }
    }

    const total = String(cards.length).padStart(2, '0')
    const current = String(selected + 1).padStart(2, '0')

    return (
        <section className='style-carousel' aria-roledescription='carousel' aria-label='Trick styles' onKeyDown={onKeyDown}>
            <div className='style-carousel-viewport' ref={viewportRef}>
                <div className='style-carousel-track'>
                    {cards.map((card, index) => (
                        <div
                            key={card.slug}
                            className='style-carousel-slide'
                            role='group'
                            aria-roledescription='slide'
                            aria-label={`${index + 1} of ${cards.length}: ${card.name}`}
                        >
                            <StyleCard card={card} priority={index < 3} />
                        </div>
                    ))}
                </div>
            </div>

            <div className='style-carousel-bar'>
                <div className='style-carousel-progress' aria-hidden='true'>
                    {cards.map((card, index) => (
                        <span key={card.slug} className={index === selected ? 'is-active' : ''} />
                    ))}
                </div>
                <div className='style-carousel-controls'>
                    <p className='label style-carousel-count' aria-live='polite'>
                        <span>{current}</span> / {total}
                    </p>
                    <button type='button' className='style-carousel-button' onClick={prev} aria-label='Previous style'>←</button>
                    <button type='button' className='style-carousel-button' onClick={next} aria-label='Next style'>→</button>
                </div>
            </div>
        </section>
    )
}