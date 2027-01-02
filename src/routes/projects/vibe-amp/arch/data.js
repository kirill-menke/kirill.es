/*
 * VibeAmp's architecture drawing (project-page/ArchDiagram.svelte), as data: what it says, and where
 * each of its two layouts puts it. What a layout is made of: VibeReel's arch/data.js.
 *
 * `landscape` is the drawing of a wide page and reads from left to right: what plays (the TV, the
 * phone and the PC), the NAS, and the internet beyond it. The phone and the PC come in through
 * nginx, whose two lines go up past spin-api's left side and into its foot. `portrait` is a
 * phone's: the same machines one under another, in a drawing as wide as a phone's column, so that
 * it need not scroll sideways. Its edges all run up or down, but for the PC's.
 */

// The machines
const FRAME = {
	tv: 'LIVING-ROOM TV · LG WEBOS',
	clients: 'PHONE & PC',
	nas: 'NAS · NIXOS',
	internet: 'INTERNET'
};

// The boxes: a title and its small print
const BOX = {
	tv: {
		title: 'TV app',
		sub: ['Svelte 5 · webOS IPK · Chromium 120', '<audio> fed by Media Source Extensions']
	},
	soundbar: { title: 'Soundbar', sub: ['AV receiver'], device: true },
	iphone: { title: 'iPhone PWA', sub: ['Safari · offline · push'] },
	pc: { title: 'PC app', sub: ['the same build, wider'] },
	jellyfin: {
		title: 'Jellyfin 12.4',
		sub: ['library · playlists · favourites', 'FLAC · Atmos · AAC · DTS · MP3']
	},
	spinApi: {
		title: 'spin-api',
		sub: ['FastAPI · Python 3.14 · one process', 'joins albums · streams · recommends'],
		optional: true
	}
};

// What spin-api reaches on the internet
const INTERNET = [
	'YouTube Music',
	'MusicBrainz',
	'ListenBrainz',
	'Deezer & Apple charts',
	'podcast feeds',
	'Web Push'
];

// The words written along the edges
const SAY = {
	files: 'original files',
	earc: ['Atmos · DD+', 'bitstream over eARC'],
	tv: 'one stream',
	door: 'one address',
	token: 'checks the Jellyfin token',
	lidarr: 'new albums',
	model: ['playlists', 'in words']
};

export const landscape = {
	// The drawing reaches from 20 to 980 across and from 40 to 510 down: the view leaves 20
	// round it on every side
	view: [0, 20, 1000, 510],
	frames: [
		{ label: FRAME.tv, x: 20, y: 40, w: 300, h: 258 },
		{ label: FRAME.clients, x: 20, y: 322, w: 300, h: 188 },
		{ label: FRAME.nas, x: 400, y: 40, w: 340, h: 470 },
		{ label: FRAME.internet, x: 800, y: 166, w: 180, h: 218, faint: true }
	],
	boxes: [
		{ ...BOX.tv, x: 40, y: 90, w: 260, h: 86, at: [18, 28, 50, 70] },
		{ ...BOX.soundbar, x: 40, y: 224, w: 116, h: 56, at: [18, 26, 44] },
		{ ...BOX.iphone, x: 40, y: 368, w: 180, h: 56, at: [18, 24, 43] },
		{ ...BOX.pc, x: 40, y: 438, w: 180, h: 56, at: [18, 24, 43] },
		{ ...BOX.jellyfin, x: 420, y: 90, w: 300, h: 86, at: [18, 28, 50, 70] },
		{ ...BOX.spinApi, x: 460, y: 232, w: 260, h: 86, at: [18, 28, 50, 70] }
	],
	// nginx at the NAS's door, then what spin-api works with, the language model a row down
	pills: [
		{ text: 'nginx', x: 420, y: 449, w: 78 },
		{ text: 'Lidarr', x: 516, y: 384, w: 62 },
		{ text: 'ffmpeg', x: 592, y: 384, w: 66 },
		{ text: 'language model', x: 612, y: 449, w: 108, muted: true }
	],
	lists: [{ x: 820, y: 226, step: 26, items: INTERNET }],
	edges: [
		{
			edges: [{ id: 'files', from: [300, 126], to: [407, 126] }],
			labels: [{ x: 360, y: 114, anchor: 'middle', text: SAY.files }]
		},
		{
			edges: [{ id: 'earc', from: [98, 176], to: [98, 211] }],
			labels: [
				{ x: 168, y: 248, text: SAY.earc[0] },
				{ x: 168, y: 264, text: SAY.earc[1] }
			]
		},
		{
			edges: [{ id: 'tv', d: 'M300,156 C366,156 372,262 447,262', optional: true }],
			labels: [{ x: 360, y: 262, anchor: 'middle', text: SAY.tv }]
		},
		{
			edges: [
				{ id: 'iphone', d: 'M220,396 C310,396 320,456 407,460' },
				{ id: 'pc', from: [220, 472], to: [407, 472] }
			],
			labels: [{ x: 360, y: 490, anchor: 'middle', text: SAY.door }]
		},
		{
			edges: [
				{ id: 'door-jellyfin', from: [438, 449], to: [438, 189] },
				{ id: 'door-spin', from: [480, 449], to: [480, 331] }
			]
		},
		{
			edges: [{ id: 'token', from: [560, 232], to: [560, 189] }],
			labels: [{ x: 570, y: 215, text: SAY.token }]
		},
		{
			edges: [
				{ id: 'lidarr', from: [547, 318], to: [547, 371] },
				{ id: 'ffmpeg', from: [625, 318], to: [625, 371] },
				{ id: 'model', from: [692, 318], to: [692, 436], optional: true }
			],
			labels: [
				{ x: 555, y: 350, text: SAY.lidarr },
				{ x: 684, y: 346, anchor: 'end', text: SAY.model[0] },
				{ x: 684, y: 361, anchor: 'end', text: SAY.model[1] }
			]
		},
		{
			edges: [{ id: 'internet', d: 'M720,275 H787', faint: true }]
		}
	]
};

/*
 * A phone's drawing, 360 wide: the machines in a column, the TV first with its soundbar over it,
 * then the NAS, the phone and the PC, and the internet last. Jellyfin and spin-api are set a little
 * apart sideways, like two bricks, which leaves a channel beside each: down the right one, past
 * Jellyfin, runs the TV app's line to spin-api; up the left one, past spin-api, nginx's to
 * Jellyfin. spin-api's line to the internet runs down the right edge, past everything.
 */
export const portrait = {
	view: [0, 0, 360, 980],
	frames: [
		{ label: FRAME.tv, x: 4, y: 74, w: 352, h: 136 },
		{ label: FRAME.nas, x: 4, y: 268, w: 352, h: 408 },
		{ label: FRAME.clients, x: 4, y: 718, w: 352, h: 110, lx: 66 },
		{ label: FRAME.internet, x: 4, y: 850, w: 352, h: 124, faint: true }
	],
	boxes: [
		{ ...BOX.soundbar, x: 226, y: 6, w: 120, h: 52, at: [18, 24, 41] },
		{ ...BOX.tv, x: 14, y: 112, w: 332, h: 82, at: [18, 27, 48, 67] },
		{ ...BOX.jellyfin, x: 14, y: 306, w: 288, h: 82, at: [18, 27, 48, 67] },
		{ ...BOX.spinApi, x: 58, y: 438, w: 288, h: 82, at: [18, 27, 48, 67] },
		{ ...BOX.iphone, x: 14, y: 756, w: 148, h: 58, at: [14, 24, 43] },
		{ ...BOX.pc, x: 174, y: 756, w: 148, h: 58, at: [14, 24, 43] }
	],
	pills: [
		{ text: 'Lidarr', x: 98, y: 560, w: 54 },
		{ text: 'ffmpeg', x: 160, y: 560, w: 58 },
		{ text: 'language model', x: 226, y: 560, w: 100, muted: true },
		{ text: 'nginx', x: 14, y: 622, w: 72 }
	],
	lists: [
		{ x: 24, y: 906, step: 24, items: INTERNET.slice(0, 3) },
		{ x: 184, y: 906, step: 24, items: INTERNET.slice(3) }
	],
	edges: [
		{
			edges: [{ id: 'earc', from: [286, 112], to: [286, 71] }],
			labels: [
				{ x: 216, y: 27, anchor: 'end', text: SAY.earc[0] },
				{ x: 216, y: 43, anchor: 'end', text: SAY.earc[1] }
			]
		},
		{
			edges: [{ id: 'files', from: [200, 194], to: [200, 293] }],
			labels: [{ x: 190, y: 243, anchor: 'end', text: SAY.files }]
		},
		{
			edges: [{ id: 'tv', from: [329, 194], to: [329, 425], optional: true }],
			labels: [{ x: 318, y: 243, anchor: 'end', text: SAY.tv }]
		},
		{
			edges: [{ id: 'token', from: [150, 438], to: [150, 401] }],
			labels: [{ x: 160, y: 423, text: SAY.token }]
		},
		{
			edges: [
				{ id: 'lidarr', from: [125, 520], to: [125, 547] },
				{ id: 'ffmpeg', from: [189, 520], to: [189, 547] },
				{ id: 'model', from: [276, 520], to: [276, 547], optional: true }
			]
		},
		{
			edges: [
				{ id: 'door-jellyfin', from: [31, 622], to: [31, 401] },
				{ id: 'door-spin', from: [72, 622], to: [72, 533] }
			]
		},
		{
			edges: [
				{ id: 'iphone', from: [50, 756], to: [50, 669] },
				{ id: 'pc', d: 'M248,756 V664 C248,644 240,639 222,639 H99' }
			],
			labels: [{ x: 116, y: 632, text: SAY.door }]
		},
		{
			edges: [{ id: 'internet', d: 'M340,520 V837', faint: true }]
		}
	]
};
