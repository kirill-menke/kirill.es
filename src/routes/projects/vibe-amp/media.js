/* Where the page's pictures and sounds are, in static/ */
const PREVIEWS = '/project-previews/vibe-amp/';
export const img = (name) => `${PREVIEWS}${name}.webp`;
/** The end of one song and the start of the next (scripts/seam.mjs) */
export const SEAM = `${PREVIEWS}seam.flac`;
/** The demo build that vibe-amp's demo/ leaves in static/, and a song of its library */
export const DEMO = '/vibe-amp-demo/';
export const song = (key) => `${DEMO}media/${key}.m4a`;
