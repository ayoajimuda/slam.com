import Image from 'next/image'
import Link from 'next/link'

// One photo card for a trick style. Used by the desktop carousel and the phone card stack.
export default function StyleCard({ card, priority }) {
    const inner = (
        <>
            {card.image && (
                <Image
                    src={card.image}
                    alt=''
                    fill
                    sizes='(max-width: 600px) 85vw, 440px'
                    className='style-card-image'
                    priority={priority}
                    draggable={false}
                />
            )}
            <div className='style-card-shade' />

            <div className='style-card-top'>
                <span className='label'>{card.label}</span>
                {card.comingSoon && <span className='style-card-badge'>COMING SOON</span>}
                {card.slug === 'all' && <span className='style-card-badge'>START HERE</span>}
            </div>

            <div className='style-card-bottom'>
                <h2 className='style-card-name'>{card.name}</h2>
                <p className='style-card-description'>{card.description}</p>
                {!card.comingSoon && <span className='style-card-arrow' aria-hidden='true'>→</span>}
            </div>
        </>
    )

    // Styles with no tricks yet can't be opened
    if (card.comingSoon) {
        return <div className='style-card is-empty' aria-disabled='true'>{inner}</div>
    }

    return (
        <Link href={`/tricks/${card.slug}`} prefetch={true} className='style-card' draggable={false}>
            {inner}
        </Link>
    )
}