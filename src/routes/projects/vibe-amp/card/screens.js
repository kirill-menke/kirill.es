/* The TV app's four main screens, in the section's order, for the card */
import { img } from '../media.js';

export const screens = [
	{
		src: img('tv-home'),
		title: 'Home',
		text: 'Begins with what you were at: the song on the phone, an episode you started, the albums heard last. The upper half says what the focus is on.'
	},
	{
		src: img('tv-albums'),
		title: 'Albums',
		text: 'The whole library lies on the TV itself, so sorting and filtering it asks nobody, and only the rows on the screen are drawn.'
	},
	{
		src: img('tv-player'),
		title: 'Now Playing',
		text: 'A queue to reorder, synced lyrics, music videos. Eight seconds after the last key the buttons fade, and only cover and words are left.'
	},
	{
		src: img('tv-search'),
		title: 'Search',
		text: 'Answers with every letter: your library first, then what could be added to it.'
	}
].map((s) => ({ ...s, alt: `VibeAmp TV ${s.title} screen` }));
