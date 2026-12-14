'use client'

import { useCallback, useState, useSyncExternalStore } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { A11y, EffectCards, Keyboard } from 'swiper/modules'
import StyleCard from './StyleCard'
import 'swiper/css'
import 'swiper/css/effect-cards'

// Phones: a deck of cards stacked on top of each other.
// Swiping the top card sends it to the back; after the last card it loops to the first.
export default function StyleStack({ cards }) {
    const [selected, setSelected] = useState(0)
    // Only run Swiper while the screen is phone-sized. It starts fresh each time the
    // window crosses that width, so it always measures the cards at their real size.
    const isPhone = useMediaQuery('(max-width: 600px)')

    const total = String(cards.length).padStart(2, '0')
    const current = String(selected + 1).padStart(2, '0')

    return (
        <section className='style-stack' aria-label='Trick styles'>
            {/* Before that (and while Next.js pre-renders the page), show the first card on its own */}
            {!isPhone ? (
                <div className='style-stack-deck'>
                    <div className='style-stack-slide'>
                        <StyleCard card={cards[0]} priority={true} />
                    </div>
                </div>
            ) : (
            <Swiper
                modules={[EffectCards, A11y, Keyboard]}
                effect='cards'
                grabCursor={true}
                loop={true}
                keyboard={{ enabled: true }}
                cardsEffect={{ perSlideOffset: 9, perSlideRotate: 3, rotate: true, slideShadows: false }}
                onSwiper={(swiper) => setSelected(swiper.realIndex)}
                onSlideChange={(swiper) => setSelected(swiper.realIndex)}
                a11y={{ prevSlideMessage: 'Previous style', nextSlideMessage: 'Next style' }}
                className='style-stack-deck'
            >
                {cards.map((card, index) => (
                    <SwiperSlide key={card.slug} className='style-stack-slide'>
                        <StyleCard card={card} priority={index < 2} />
                    </SwiperSlide>
                ))}
            </Swiper>
            )}

            <p className='label style-stack-count' aria-live='polite'>
                <span>{current}</span> / {total} · SWIPE FOR NEXT
            </p>
        </section>
    )
}

// true while the screen matches the media query. Always false while Next.js pre-renders
// the page on the server, because Swiper can't run there (it reads the clock while rendering).
function useMediaQuery(query) {
    const subscribe = useCallback((onChange) => {
        const list = window.matchMedia(query)
        list.addEventListener('change', onChange)
        return () => list.removeEventListener('change', onChange)
    }, [query])
    return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}