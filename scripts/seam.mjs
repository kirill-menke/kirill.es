/*
 * Cuts the joint between two songs for the VibeAmp page's figure about it
 * (src/routes/projects/vibe-amp/Seam.svelte): the last seconds of one song and the first of the
 * next, as one file without a sample between them, and how loud each twenty-fifth of a second of
 * it is, for the drawing.
 *
 *   node scripts/seam.mjs <one song> <the next>
 *
 * The page has "Oblivions" and "Astro Nemesis", tracks 5 and 6 of "Espers" by Lately Kind of Yeah
 * (https://archive.org/details/latelykindofyeah-espers2019, CC BY-NC-ND 4.0, which lets parts of it
 * be shared): their MP3s say how much of their ends is padding, and ffmpeg leaves that out. Needs
 * ffmpeg on the PATH.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { format, resolveConfig } from 'prettier';

// Seconds of the first song, then of the second
const BEFORE = 4;
const AFTER = 8;
const RATE = 44100;
const A_SECOND = 25;

const at = (path) => new URL(`../${path}`, import.meta.url).pathname;
const [one, next] = process.argv.slice(2);
if (!next) throw new Error('node scripts/seam.mjs <one song> <the next>');

const ffmpeg = (args, input) =>
	execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { input, maxBuffer: 1 << 30 });
const RAW = ['-f', 's16le', '-ac', '2', '-ar', `${RATE}`];
const decode = (song) => ffmpeg(['-i', song, ...RAW, '-']);

// Both decoded whole and cut by samples: seeking would go by frames
const bytes = (seconds) => seconds * RATE * 4;
const sound = Buffer.concat([
	decode(one).subarray(-bytes(BEFORE)),
	decode(next).subarray(0, bytes(AFTER))
]);
ffmpeg(
	[
		...RAW,
		'-i',
		'-',
		'-compression_level',
		'12',
		at('static/project-previews/vibe-amp/seam.flac')
	],
	sound
);

const samples = new Int16Array(sound.buffer, sound.byteOffset, sound.length / 2);
const step = (RATE / A_SECOND) * 2;
const peaks = Array.from({ length: (BEFORE + AFTER) * A_SECOND }, (_, i) => {
	const part = samples.subarray(i * step, (i + 1) * step);
	return Math.round((part.reduce((most, v) => Math.max(most, Math.abs(v)), 0) / 32768) * 99);
});

const file = at('src/routes/projects/vibe-amp/seam/data.js');
writeFileSync(
	file,
	await format(
		`/* The joint between two songs, as scripts/seam.mjs cut it: don't edit */

/** The seconds of the first song in it, and of the second */
export const BEFORE = ${BEFORE};
export const AFTER = ${AFTER};

/** How loud it is, ${A_SECOND} times a second, 0 to 99 */
export const A_SECOND = ${A_SECOND};
export const PEAKS = '${peaks.join(' ')}'.split(' ').map(Number);
`,
		{ ...(await resolveConfig(file)), filepath: file }
	)
);
