import foundationTricks from './trickLibrary/foundationTricks/all'
import streetTricks from './trickLibrary/streetTricks/all'
import rampTricks from './trickLibrary/rampTricks/all'
import ledgeTricks from './trickLibrary/ledgeTricks/all'
import freestyleTricks from './trickLibrary/freestyleTricks/all'

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
export const STANCES = ['Regular', 'Fakie', 'Switch', 'Nollie']

export const STYLES = [
  { slug: 'foundation', name: 'Foundation', label: 'Foundation', description: 'Basic Skills to help you get started', tricks: foundationTricks,
    photo: '/images/site/Hero-Image-15.jpeg', position: '60% 30%' },
  { slug: 'ramp', name: 'Ramp', label: 'Ramp/Bank', description: 'Tricks on quarter pipes, ramps, banks and big verts. Learn to pump, turn and use the coping.', tricks: rampTricks,
    photo: '/images/site/Hero-Image-2.jpg', position: '55% 40%' },
  { slug: 'ledges', name: 'Ledges & Grinds', label: 'Ledges', description: 'Grinds and slides on ledges, rails and curbs.', tricks: ledgeTricks,
    photo: '/images/site/Hero-Image-11.jpg', position: '50% 40%' },
  { slug: 'street', name: 'Street', label: 'Street', description: 'Tricks on stairs, gaps and street obstacles.', tricks: streetTricks,
    photo: '/images/site/Hero-Image-9.jpg', position: '30% 40%' },
  { slug: 'freestyle', name: 'Freestyle', label: 'Freestyle', description: 'Technical balance and footwork tricks, mostly on flat ground.', tricks: freestyleTricks,
    photo: '/images/site/Hero-Image.jpg', position: '50% 50%' },
]
// URL for the page that lists every trick: /tricks/all
export const ALL_SLUG = 'all'

// The "All Tricks" panel, shown first on the catalogue
export const ALL_PANEL = {
  slug: ALL_SLUG,
  label: 'All Tricks',
  description: 'Find all the tricks, across different styles of skating',
  photo: '/images/site/Hero-Image-13.jpg',
  position: '50% 40%',
}

export function getCategory(slug) {
  return STYLES.find((category) => category.slug === slug)
}