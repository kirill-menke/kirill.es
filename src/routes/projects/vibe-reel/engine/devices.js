/*
 * What the Shape-shifter shows of VibeReel (Morph, in the page) and the web client's page in it
 * (WebClient.svelte): the three apps with the section's paragraph about each, and the screenshot
 * each of them shows.
 */
import { img } from '../media.js';

/** The apps, each with its device, its small print and its paragraph: a bold lead and the rest */
export const devices = [
	{
		key: 'phone',
		name: 'iPhone',
		sub: 'home-screen PWA',
		copy: {
			lead: 'The iPhone app',
			rest: 'is a home-screen PWA: offline downloads, AirPlay, and push notifications when a new season or a requested movie is ready.'
		}
	},
	{
		key: 'tv',
		name: 'TV',
		sub: 'webOS',
		copy: {
			lead: 'The TV app',
			rest: "is a webOS app for LG TVs: Direct Play through the TV's own media pipeline, with HDR, Dolby Vision and Atmos passed straight through, plus Skip Intro, Up Next and trickplay."
		}
	},
	{
		key: 'web',
		name: 'Browser',
		sub: 'Chrome · Firefox',
		copy: {
			lead: 'The web client',
			rest: "puts the phone's screens in a desktop layout for Chrome and Firefox, with mouse and keyboard, and streams through Media Source Extensions."
		}
	}
];

/** The live phone's app: static/vibe-reel-demo is vibe-reel's demo build (demo/ in that repo), the
 *  app on a snapshot of my library, with each title's trailer in place of the film */
export const app = {
	src: '/vibe-reel-demo/index.html',
	says: 'vibereel',
	title: 'VibeReel, the phone app, running on a copy of my library',
	open: 'Open the VibeReel phone app demo'
};

export const shots = {
	home: { src: img('web-home'), alt: 'Home screen' },
	player: { src: img('web-player'), alt: 'Player' },
	tv: { src: img('tv-player'), alt: 'VibeReel TV player screen' },
	// The live phone's poster, the demo's Home until the app is up
	demo: { src: img('phone-demo'), alt: 'VibeReel on the iPhone: home screen' }
};
