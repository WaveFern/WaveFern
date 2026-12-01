# Sound effect credits

All game sound effects (clicks, pops, pings, chimes, cash and coins, purchases, level ups, beat judgements, errors, notices, whooshes, eating) are
**synthesised live in the browser with the Web Audio API** by `09-settings-effects.js` and `200-sfx-polish.js`.
They are original to WaveFern, use no recorded or third-party audio files, and need no attribution or licence.
Each effect is layered from a noise transient, a tuned inharmonic body (bell, glass or marimba partials), a sub thump and a reverb tail, with small random pitch, timing and pan changes so repeats never sound identical.

| Source | Licence | Files |
|---|---|---|
| WaveFern synthesis code (this repo) | same as the repo | none (no audio files) |
| Kenney Interface Sounds (kenney.nl): click2, click5 | CC0 1.0 | `pc-click.mp3`, `pc-release.mp3` |
| Kenney Impact Sounds (kenney.nl): footstep_carpet_000-004 | CC0 1.0 | `audio/sfx/step-carpet-0..4.mp3` |
| Kenney Impact Sounds, RPG Audio, Digital Audio, Interface Sounds (kenney.nl), via the npm package @netforge/asset-library-files 0.2.0 | CC0 1.0 | `audio/sfx/lodge-*.mp3` (Santa's Lodge, dev/dev-lodge-sfx-v1.js) |
| Kenney Impact Sounds (kenney.nl): impactWood_light_000/002, impactWood_medium_001, impactPlank_medium_000/003, impactMetal_light_002, impactBell_heavy_000 | CC0 1.0 | `audio/sfx/lodge-build-*.mp3` (lodge login cutscene, dev/dev-lodge-intro-v1.js) |

Santa's Lodge also plays recorded instrument notes already in the repo (`audio/inst/glock`, `celesta`, `choir`; credits in docs/MUSIC-CREDITS.md). Santa's speaking voice is recorded marimba and flute notes (`audio/inst/marimba`, `flute`), and his laugh, gulp and burp use recorded choir notes (`audio/inst/choir`), and the burp on trombone (`audio/inst/tbone`) and double-bass (`audio/inst/upright`) notes (Fluid R3, CC BY 3.0, credited in docs/MUSIC-CREDITS.md), pushed through moving formant filters and a throat-flutter wobble. A modelled voice (glottal pulses through formants) is the fallback while the notes load.

If a CC0 sample (Kenney, OpenGameArt CC0, freesound CC0) is ever added, list the file, author, URL and licence here.
