/*
 * The tune punched into the card: the opening of the first prelude of Bach's Well-Tempered
 * Clavier (BWV 846), which is made for it: every bar is one chord, struck note by note twice over.
 * A bar goes with each screen, and plays as the card is pulled on from it to the next. The second
 * is two of Bach's in half the time, so that three pulls come home to C.
 */

/** The card's rows, top to bottom: its notes, in semitones over the C that the tune starts on */
export const ROWS = [17, 16, 14, 12, 11, 9, 7, 5, 4, 2, 0, -1];
export const NAMES = ['F', 'E', 'D', 'C', 'B', 'A', 'G', 'F', 'E', 'D', 'C', 'B'];

// A chord's five notes, in the order they are struck
const strike = ([a, b, c, d, e]) => [a, b, c, d, e, c, d, e];
const C = strike([0, 4, 7, 12, 16]);
const D7 = strike([0, 2, 9, 14, 17]);
const G7 = strike([-1, 2, 7, 14, 17]);
const C7 = strike([-1, 0, 4, 7, 12]);

/** The bars, sixteen notes each; the last two are never reached */
export const BARS = [
	[...C, ...C],
	[...D7, ...G7],
	[...C, ...C],
	[...C7, ...C7],
	[...D7, ...G7]
];
