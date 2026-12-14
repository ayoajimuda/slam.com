import { STYLES } from '../trickSort'

// Every trick from every category file, tagged with the category it came from
const allTricks = STYLES.flatMap((style) =>
  style.tricks.map((trick) => ({ ...trick, style: style.slug }))
)

export default allTricks