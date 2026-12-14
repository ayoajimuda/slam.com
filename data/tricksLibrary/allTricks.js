import { STYLES } from '../trickSort'

// Every trick from every style file, tagged with the style it came from
const allTricks = STYLES.flatMap((style) =>
  style.tricks.map((trick) => ({ ...trick, category: style.slug }))
)

export default allTricks