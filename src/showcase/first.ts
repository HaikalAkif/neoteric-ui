// The painting that the showcase opens with. The page asks for it before anything of the showcase runs.
import tall from './art/storm-tall.webp'
import whole from './art/storm.webp'

/** Screens so narrow that they show only its middle, which is a file of its own. */
export const TALL = '(max-aspect-ratio: 3/5)'
export const FIRST = { whole, tall }
