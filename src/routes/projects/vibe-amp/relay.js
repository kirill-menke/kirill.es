/*
 * What plays goes along when the Shape-shifter changes its device: the queue and the second of it
 * are taken out of the one app and given to the other, as the apps' own "Play on" does between real
 * ones. The phone's app is the browser's too, and plays on by itself; the TV's is another.
 *
 * An app is the `__vibeamp` of its window (vibe-amp's demo/README.md): hand() is what it plays or
 * has paused, null for nothing, take() goes on with what another one handed over, player() raises or
 * lowers the phone's full player (in the browser it stays down, so that the PC's layout is seen), and
 * rest() has an app do nothing while it is out of sight.
 */
export function relay() {
	const apps = {};
	let has = 'phone';
	// Handed over to an app that isn't up yet
	let waiting = null;
	// What a browser refused to let sound outside of a press (Safari, if the mouse only came over
	// the device's name): it goes on with the next one
	let refused = null;

	async function give() {
		const app = apps[has];
		if (!waiting || !app) return;
		const { handed, ...how } = waiting;
		waiting = null;
		const could = await app.take(handed, how);
		if (!could && how.play && app === apps[has]) refused = { app, handed, how };
	}

	return {
		/** `name`'s app is up: 'phone' or 'tv' */
		up(name, app) {
			apps[name] = app;
			if (name !== has) app.rest(true);
			give();
		},
		/** The device with this key is about to be shown, in a press if what plays is to go on.
		 *  Where its app isn't `live`, only a picture of it, what plays pauses. */
		show(key, live) {
			const next = key === 'tv' ? 'tv' : 'phone';
			const open = key !== 'web';
			if (!open) apps.phone?.player(false);
			if (next === has) return;
			refused = null;
			const from = apps[has];
			if (from) {
				const handed = from.hand();
				if (handed) waiting = { handed, play: live && !from.now().paused };
				from.pause();
				from.rest(true);
			}
			if (waiting) waiting.open = open;
			has = next;
			apps[has]?.rest(false);
			give();
		},
		/** The page was pressed somewhere */
		press() {
			if (refused) refused.app.take(refused.handed, refused.how);
			refused = null;
		}
	};
}
