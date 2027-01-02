/*
 * The page has several things that sound: the amplifier, the joint between two songs and the live
 * apps of the phone and the TV. Only one of them does at a time: whoever starts says how to stop
 * it, and whatever sounded before is stopped. (The music card only asks: it keeps quiet while
 * something else sounds.)
 */
let stop = null;

/** `mine` begins to sound: what did until now is stopped. `mine` is what stops it in turn. */
export function take(mine) {
	// With an iPhone's switch on silent a page's own sounds are, but a song that was asked for
	// isn't: for iOS this is a player
	if (navigator.audioSession) navigator.audioSession.type = 'playback';
	if (stop && stop !== mine) stop();
	stop = mine;
}

/** `mine` no longer sounds */
export function leave(mine) {
	if (stop === mine) stop = null;
}

/** The page is left, and whatever sounded with it */
export function end() {
	stop = null;
}

/** Whether something sounds now */
export const busy = () => stop !== null;
