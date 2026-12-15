import flatTricks from './tricksLibrary/flatTricks'
import rampTricks from './tricksLibrary/rampTricks'
import vertTricks from './tricksLibrary/vertTricks'
import bankTricks from './tricksLibrary/bankTricks'
import streetTricks from './tricksLibrary/streetTricks'
import ledgeTricks from './tricksLibrary/ledgeTricks'
import freestyleTricks from './tricksLibrary/freestyleTricks'

export const LEVELS = ['Foundation', 'Beginner', 'Intermediate', 'Advanced']
export const STANCES = ['Regular', 'Fakie', 'Switch', 'Nollie']


export const STYLES = [
  { slug: 'flatground', name: 'Flatground', description: 'Tricks on flat ground. Where every skater starts: pop, flip and balance with no obstacles.', tricks: flatTricks },
  { slug: 'ramp', name: 'Ramp', description: 'Tricks on quarter pipes and mini ramps. Learn to pump, turn and use the coping.', tricks: rampTricks },
  { slug: 'vert', name: 'Vert', description: 'Tricks on vert ramps and big bowls, where the walls go fully vertical. Airs, inverts and lip tricks.', tricks: vertTricks },
  { slug: 'bank', name: 'Bank', description: 'Tricks on banks and wedges: angled ground you can hit at speed.', tricks: bankTricks },
  { slug: 'street', name: 'Street', description: 'Tricks on stairs, gaps and street obstacles.', tricks: streetTricks },
  { slug: 'ledges', name: 'Ledges & Grinds', description: 'Grinds and slides on ledges, rails and curbs.', tricks: ledgeTricks },
  { slug: 'freestyle', name: 'Freestyle', description: 'Technical balance and footwork tricks, mostly on flat ground.', tricks: freestyleTricks },
]


// URL for the page that lists every trick: /tricks/all
export const ALL_SLUG = 'all'

export function getCategory(slug) {
  return STYLES.find((category) => category.slug === slug)
}