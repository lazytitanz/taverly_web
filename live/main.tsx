/**
 * The real Taverly interface on sample data, for the demonstrations on the landing page. Nothing here draws
 * anything of its own except the pointer: `server.ts` answers for Taverly's server, and `play.ts` presses the buttons.
 * Built by scripts/live.mjs from the Taverly project next to this one.
 */
import './sandbox';
import { startServer } from './server';
import { play } from './play';
import { SCENES, type SceneName } from './scenes';

const name = new URLSearchParams(location.search).get('scene') as SceneName;
const scene = SCENES[name] ?? SCENES.review;

startServer(scene.start);
// The app reads storage and opens its connection as it loads, so it comes after both are in place.
const { mount } = await import('./mount');
mount();
play(scene.steps);
