import foundationTricks from './tricksLibrary/foundationTricks'
import streetTricks from './tricksLibrary/streetTricks'
import rampTricks from './tricksLibrary/rampTricks'
import ledgeTricks from './tricksLibrary/ledgeTricks'
import freestyleTricks from './tricksLibrary/freestyleTricks'

export const LEVELS = ['Foundation', 'Beginner', 'Intermediate', 'Advanced']
export const STANCES = ['Regular', 'Fakie', 'Switch', 'Nollie']

export const STYLES = [
  { slug: 'foundation', name: 'Foundation', description: 'Basic Skills to help you get started', tricks: foundationTricks},
  { slug: 'street', name: 'Street', description: 'Tricks on stairs, gaps and street obstacles.', tricks: streetTricks },
  { slug: 'ramp', name: 'Ramp', description: 'Tricks on quarter pipes, ramps, banks and big verts. Learn to pump, turn and use the coping.', tricks: rampTricks },
  { slug: 'ledges', name: 'Ledges & Grinds', description: 'Grinds and slides on ledges, rails and curbs.', tricks: ledgeTricks },
  { slug: 'freestyle', name: 'Freestyle', description: 'Technical balance and footwork tricks, mostly on flat ground.', tricks: freestyleTricks },
]

// URL for the page that lists every trick: /tricks/all
export const ALL_SLUG = 'all'

export function getCategory(slug) {
  return STYLES.find((category) => category.slug === slug)
}