'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import '@/styles/components-css/StyleWheel.css'
import '@/styles/components-css/StyleCard.css' // for the COMING SOON badge

// Phones: the style names sit around a cylinder that you spin by dragging up or down.
// The name facing you is the selected style, and the background shows its photo.
// Tap the front name to open that style; tap another name to spin it to the front.

const MIN_SLOTS = 16 // names around the cylinder; the list is repeated to fill it
const SNAP_MS = 520 // how long the wheel takes to settle on a name

export default function StyleWheel({ cards }) {
    const router = useRouter()

    // Repeat the list so the cylinder is full enough to look round (8 styles -> 16 slots)
    const copies = Math.ceil(MIN_SLOTS / cards.length)
    const slots = Array.from({ length: cards.length * copies }, (_, i) => ({
        card: cards[i % cards.length],
        copy: Math.floor(i / cards.length),
    }))
    const step = 360 / slots.length // degrees between neighbouring names

    const [selected, setSelected] = useState(0) // index into cards
    const wheelRef = useRef(null)
    const itemRefs = useRef([])
    const rotation = useRef(0) // current angle of the wheel, in degrees
    const radius = useRef(150) // set from the real text height once mounted
    const animation = useRef(0)
    const drag = useRef(null)
    const wheelIdle = useRef(0)

    const hrefFor = (card) => `/tricks/${card.slug}`

    // Place every name on the cylinder for the current rotation
    const render = useCallback(() => {
        const r = radius.current
        const rot = rotation.current
        itemRefs.current.forEach((el, i) => {
            if (!el) return
            // How far this name is from the front, between -180 and 180 degrees
            let angle = (i * step - rot) % 360
            if (angle > 180) angle -= 360
            if (angle < -180) angle += 360
            const facing = Math.cos((angle * Math.PI) / 180) // 1 at the front, 0 at the top/bottom edge
            el.style.transform = `translate(-50%, -50%) rotateX(${-angle}deg) translateZ(${r}px)`
            el.style.opacity = facing <= 0 ? '0' : Math.abs(angle) < step / 2 ? '1' : String(0.06 + 0.3 * facing ** 3)
            el.style.visibility = facing <= 0 ? 'hidden' : 'visible'
        })
        const index = ((Math.round(rot / step) % slots.length) + slots.length) % slots.length
        setSelected(index % cards.length)
    }, [step, slots.length, cards.length])

    // Smoothly spin to an angle, easing out at the end
    const animateTo = useCallback((target) => {
        cancelAnimationFrame(animation.current)
        const from = rotation.current
        const start = performance.now()
        const tick = (now) => {
            const t = Math.min(1, (now - start) / SNAP_MS)
            const eased = 1 - (1 - t) ** 3
            rotation.current = from + (target - from) * eased
            render()
            if (t < 1) animation.current = requestAnimationFrame(tick)
        }
        animation.current = requestAnimationFrame(tick)
    }, [render])

    const snap = useCallback((angle) => animateTo(Math.round(angle / step) * step), [animateTo, step])

    // Turn the wheel by a number of names (positive = next)
    const spinBy = useCallback((count) => {
        const nearest = Math.round(rotation.current / step) * step
        animateTo(nearest + count * step)
    }, [animateTo, step])

    // Measure the text so neighbouring names sit edge to edge on the cylinder
    useEffect(() => {
        const measure = () => {
            const height = itemRefs.current[0]?.offsetHeight || 50
            radius.current = height / 2 / Math.tan((step / 2) * (Math.PI / 180))
            render()
        }
        measure()
        window.addEventListener('resize', measure)
        // Load every style page in the background so tapping one opens it instantly
        cards.forEach((card) => router.prefetch(hrefFor(card)))
        return () => {
            window.removeEventListener('resize', measure)
            cancelAnimationFrame(animation.current)
        }
    }, [render, step, cards, router])

    // Mouse wheel / trackpad spins it too (needs a non-passive listener to stop the page scrolling)
    useEffect(() => {
        const el = wheelRef.current
        const onWheel = (event) => {
            event.preventDefault()
            cancelAnimationFrame(animation.current)
            rotation.current += event.deltaY * 0.12
            render()
            clearTimeout(wheelIdle.current)
            wheelIdle.current = setTimeout(() => snap(rotation.current), 120)
        }
        el.addEventListener('wheel', onWheel, { passive: false })
        return () => {
            el.removeEventListener('wheel', onWheel)
            clearTimeout(wheelIdle.current)
        }
    }, [render, snap])

    // ── Dragging ─────────────────────────────────────────────
    const degreesPerPixel = () => 180 / Math.PI / radius.current // makes the text follow your finger

    const onPointerDown = (event) => {
        cancelAnimationFrame(animation.current)
        wheelRef.current.setPointerCapture(event.pointerId)
        drag.current = { startY: event.clientY, lastY: event.clientY, lastTime: performance.now(), velocity: 0, moved: false }
    }

    const onPointerMove = (event) => {
        const d = drag.current
        if (!d) return
        const dy = event.clientY - d.lastY
        const now = performance.now()
        if (Math.abs(event.clientY - d.startY) > 6) d.moved = true
        rotation.current -= dy * degreesPerPixel()
        d.velocity = (-dy * degreesPerPixel()) / Math.max(1, now - d.lastTime) // degrees per ms
        d.lastY = event.clientY
        d.lastTime = now
        render()
    }

    const onPointerUp = (event) => {
        const d = drag.current
        drag.current = null
        if (!d) return

        if (d.moved) {
            // Fling: keep spinning a little in the direction of the swipe, then settle on a name
            snap(rotation.current + d.velocity * 180)
            return
        }

        // A tap: work out which name was tapped from how far it is from the middle
        const box = wheelRef.current.getBoundingClientRect()
        const offset = event.clientY - (box.top + box.height / 2)
        const angle = (Math.asin(Math.max(-1, Math.min(1, offset / radius.current))) * 180) / Math.PI
        const tapped = Math.round((rotation.current + angle) / step)
        const front = Math.round(rotation.current / step)

        if (tapped === front) {
            const card = cards[selected]
            if (!card.comingSoon) router.push(hrefFor(card))
            else snap(rotation.current)
        } else {
            animateTo(tapped * step)
        }
    }

    const onKeyDown = (event) => {
        if (event.key === 'ArrowDown') { event.preventDefault(); spinBy(1) }
        if (event.key === 'ArrowUp') { event.preventDefault(); spinBy(-1) }
        if (event.key === 'Enter' && !cards[selected].comingSoon) router.push(hrefFor(cards[selected]))
    }

    const current = cards[selected]

    return (
        <section className='style-wheel' aria-label='Trick styles'>
            {/* One photo per style, stacked; only the selected one is visible */}
            <div className='style-wheel-backgrounds' aria-hidden='true'>
                {cards.map((card, index) => card.image && (
                    <Image
                        key={card.slug}
                        src={card.image}
                        alt=''
                        fill
                        sizes='100vw'
                        priority={index === 0}
                        className={`style-wheel-photo${index === selected ? ' is-active' : ''}${card.comingSoon ? ' is-empty' : ''}`}
                    />
                ))}
                <div className='style-wheel-shade' />
            </div>

            <div
                ref={wheelRef}
                className='style-wheel-drum'
                tabIndex={0}
                role='group'
                aria-label='Spin to choose a style. Use the up and down arrow keys, then Enter to open.'
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={onKeyDown}
            >
                <div className='style-wheel-cylinder'>
                    {slots.map(({ card, copy }, i) => (
                        <span
                            key={`${card.slug}-${copy}`}
                            ref={(el) => { itemRefs.current[i] = el }}
                            className={`style-wheel-name${card.comingSoon ? ' is-empty' : ''}`}
                            aria-hidden='true'
                        >
                            {card.name}
                        </span>
                    ))}
                </div>
            </div>

            <div className='style-wheel-info' aria-live='polite'>
                {current.comingSoon && <span className='style-card-badge'>COMING SOON</span>}
                <p className='style-wheel-description'>{current.description}</p>
            </div>

            {/* Plain links for screen readers, who can't see or spin the wheel */}
            <nav className='tricks-visually-hidden' aria-label='Trick styles'>
                <ul>
                    {cards.filter((card) => !card.comingSoon).map((card) => (
                        <li key={card.slug}><Link href={hrefFor(card)}>{card.name}</Link></li>
                    ))}
                </ul>
            </nav>
        </section>
    )
}