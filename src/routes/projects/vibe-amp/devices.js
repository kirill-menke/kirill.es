/*
 * What the Shape-shifter (Morph) shows of VibeAmp: the three apps with the section's paragraph about
 * each, and what it takes to run the phone's.
 */
import { DEMO, img } from './media.js';

/** The apps, each with its device, its small print and its paragraph: a bold lead and the rest */
export const devices = [
	{
		key: 'phone',
		name: 'iPhone',
		sub: 'home-screen PWA',
		copy: {
			lead: 'The iPhone app',
			rest: 'is a home-screen PWA. It plays on while the phone is locked, keeps saved music and the last hundred songs offline, and says when an artist you follow has a new album.'
		}
	},
	{
		key: 'tv',
		name: 'TV',
		sub: 'webOS',
		copy: {
			lead: 'The TV app',
			rest: 'is a webOS app for LG TVs. Atmos goes to the soundbar as it is, surround FLAC as Dolby Digital Plus, so that every speaker plays. After five minutes only a dim cover is left, drifting, to spare the OLED.'
		}
	},
	{
		key: 'web',
		name: 'Browser',
		sub: 'Chrome · Firefox',
		copy: {
			lead: 'The PC app',
			rest: 'is the very same build. From 900 pixels on it grows a sidebar, a player bar and keyboard shortcuts. Play something on the iPhone, then come here: it plays on.'
		}
	}
];

/** The live phone's app: static/vibe-amp-demo is vibe-amp's demo build (demo/ in that repo), the
 *  app on a library of freely licensed music, with its servers in the page */
export const app = {
	src: `${DEMO}index.html`,
	says: 'vibeamp',
	title: 'VibeAmp, the phone app, running on a library of Creative Commons music',
	titleWide: 'VibeAmp, the PC app, running on a library of Creative Commons music',
	open: 'Open the VibeAmp phone app demo'
};

/** The TV app on the same library, the TV's picture once it is up */
export const TV_APP = `${DEMO}tv.html?frame`;

export const shots = {
	// The live phone's poster, the demo's Home until the app is up
	phone: { src: img('phone-demo'), alt: 'VibeAmp on the iPhone: home screen' },
	tv: { src: img('tv-player'), alt: 'VibeAmp on the TV: Now Playing' },
	web: {
		src: img('web-home'),
		alt: 'VibeAmp in a browser window: sidebar, home page and player bar'
	}
};
