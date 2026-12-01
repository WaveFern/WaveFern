# Music sample credits

The beat engine (67-beats.js, and the dev copy dev/dev-music-v1.js) makes most sounds in code. The dev music update adds recorded
instruments (`audio/inst`) and drum kits (`audio/kits`). Every file is royalty free. Files were trimmed, made mono, faded and peak
normalised, then encoded as MP3. Nothing else was changed.

| Source | Licence | Used for |
|---|---|---|
| [Versilian Community Sample Library (VCSL)](https://github.com/sgossner/VCSL) by Versilian Studios | CC0 1.0 (public domain, no credit needed) | `audio/inst/grand` (Grand Piano, Steinway B), `audio/inst/vibes` (Vibraphone), `audio/inst/marimba` (Marimba), `audio/inst/kalimba` (Kalimba (Kenya mbira)), `audio/inst/glock` (Glockenspiel), `audio/inst/harp` (Concert Harp), `audio/inst/sax` (Tenor Saxophone), `audio/inst/harmonica` (Harmonica (Hohner Special 20)), and for Christmas (v56.1.0, built by `tools/make-xmas-samples.py`): `audio/inst/handbell` (Hand Chimes), `audio/inst/tubular` (Tubular Bells 1), `audio/inst/harpsi` (Harpsichord, Italian), `audio/inst/recorder` (Baroque Alto Recorder), `audio/inst/pipeorg` (Pipe Organ, Rode Man3 Open), and every piece of the `audio/kits/xmas` kit (below) |
| [Stargate DAW sample pack](https://github.com/stargatedaw/stargate-sample-pack): Fugue State Audio, Karoryfer Samples, microlag, and freesound.org CC0 uploads (file names keep the freesound id and author) | CC0 1.0 (public domain, no credit needed) | every drum in `audio/kits` |
| Fluid R3 GM SoundFont by Frank Wen, rendered to per-note MP3s by [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/): credit required (this file, and the credit line in the wiki) | `audio/inst/rhodes` (electric_piano_1), `audio/inst/nylon` (acoustic_guitar_nylon), `audio/inst/steelgtr` (acoustic_guitar_steel), `audio/inst/cleangtr` (electric_guitar_clean), `audio/inst/odgtr` (overdriven_guitar), `audio/inst/distgtr` (distortion_guitar), `audio/inst/trumpet` (trumpet), `audio/inst/brass` (brass_section), `audio/inst/flute` (flute), `audio/inst/violin` (violin), `audio/inst/strings` (string_ensemble_1), `audio/inst/choir` (choir_aahs), `audio/inst/organ` (drawbar_organ), `audio/inst/banjo` (banjo), `audio/inst/fiddle` (fiddle), `audio/inst/musicbox` (music_box), `audio/inst/celesta` (celesta), `audio/inst/panflute` (pan_flute), `audio/inst/accordion` (accordion), `audio/inst/steeldrum` (steel_drums), `audio/inst/upright` (acoustic_bass), `audio/inst/fingerbass` (electric_bass_finger), `audio/inst/pickbass` (electric_bass_pick), `audio/inst/slapbass` (slap_bass_1), `audio/inst/tbone` (trombone), `audio/inst/altosax` (alto_sax), and for Christmas (v56.1.1, `tools/make-xmas-samples.py`): `audio/inst/horn` (french_horn), `engh` (english_horn), `oboe`, `clarinet`, `bassoon`, `cello`, `pizz` (pizzicato_strings), `tremolo` (tremolo_strings), `piccolo`, `tuba`, `oohs` (voice_oohs), `xylo` (xylophone), `mtrumpet` (muted_trumpet), `jazzgtr` (electric_guitar_jazz), `slowstr` (string_ensemble_2) |

Attribution line for the game credits: "Some instrument sounds from the Fluid R3 GM SoundFont by Frank Wen (CC BY 3.0)."

## Drum kits: piece by piece

Pieces: k kick, s snare, c clap, h closed hat, o open hat, r rim, y ride, z crash, p shaker, b cowbell, tl/tm/th low, mid and high tom.

| Kit | Piece | Original file in stargate-sample-pack |
|---|---|---|
| dusty | k | `freesound/drums/kick/347166/dvbeats/kick-drum-1.wav` |
| dusty | s | `freesound/drums/snare/212234/alexthegr81/tapesnare-21.wav` |
| dusty | c | `freesound/drums/clap/448221/toxicfilmzsrsounds/hip-hop-clap.wav` |
| dusty | h | `freesound/drums/cymbal/closed/339278/cabled-mess/hihat-closed-raw-03-gate-eq.wav` |
| dusty | o | `freesound/drums/cymbal/open/317097/shpira/hat-open3.wav` |
| dusty | r | `freesound/drums/rimshot/511382/pjhedman/se1-rim.wav` |
| dusty | y | `karoryfer/cymbals/ride_BRD_22.wav` |
| dusty | z | `freesound/drums/cymbal/crash/261413/veiler/crash.wav` |
| lofi | k | `microlag/One-Shots/Drums/Kick1.wav` |
| lofi | s | `freesound/drums/snare/212233/alexthegr81/tapesnare-5.wav` |
| lofi | c | `microlag/One-Shots/Drums/Clap1.wav` |
| lofi | h | `microlag/One-Shots/Drums/Hihat2.wav` |
| lofi | o | `freesound/drums/cymbal/open/165027/rodrigo-the-mad/mini-open-hihat.wav` |
| lofi | r | `freesound/drums/rimshot/132418/sajmund/rimshot-sweet.aiff` |
| lofi | y | `karoryfer/cymbals/ride_UD_20.wav` |
| lofi | p | `fugue-state-audio/drums/percussion/x0xproc2-maracas.wav` |
| trap | k | `fugue-state-audio/drums/kicks/x0xproc1-kick.wav` |
| trap | s | `fugue-state-audio/drums/snares/x0xproc1-snare.wav` |
| trap | c | `fugue-state-audio/drums/claps/x0xproc1-clap.wav` |
| trap | h | `fugue-state-audio/drums/hihats/x0xproc1-hatclsd.wav` |
| trap | o | `fugue-state-audio/drums/hihats/x0xproc1-hatopen.wav` |
| trap | r | `fugue-state-audio/drums/percussion/x0xproc1-rimshot.wav` |
| trap | z | `fugue-state-audio/drums/cymbals/x0xproc1-crash.wav` |
| trap | b | `fugue-state-audio/drums/percussion/x0xproc2-cowbell.wav` |
| trap | p | `fugue-state-audio/drums/percussion/x0xproc2-maracas.wav` |
| trap | tl | `fugue-state-audio/drums/toms/x0xproc1-lotom.wav` |
| trap | tm | `fugue-state-audio/drums/toms/x0xproc1-midtom.wav` |
| trap | th | `fugue-state-audio/drums/toms/x0xproc1-hitom.wav` |
| x909 | k | `fugue-state-audio/drums/kicks/sdbkit-kick.wav` |
| x909 | s | `fugue-state-audio/drums/snares/x0xproc2-snare.wav` |
| x909 | c | `fugue-state-audio/drums/claps/x0xproc2-clap.wav` |
| x909 | h | `fugue-state-audio/drums/hihats/x0xproc2-hatclsd.wav` |
| x909 | o | `fugue-state-audio/drums/hihats/x0xproc2-hatopen.wav` |
| x909 | y | `fugue-state-audio/drums/cymbals/x0xproc1-ride.wav` |
| x909 | r | `fugue-state-audio/drums/percussion/x0xproc2-rimshot.wav` |
| x909 | p | `fugue-state-audio/drums/percussion/x0xproc2-maracas.wav` |
| x909 | b | `fugue-state-audio/drums/percussion/x0xproc2-cowbell.wav` |
| x909 | z | `fugue-state-audio/drums/cymbals/x0xproc2-cymbal.wav` |
| x909 | tl | `fugue-state-audio/drums/toms/x0xproc2-lotom.wav` |
| x909 | tm | `fugue-state-audio/drums/toms/x0xproc2-midtom.wav` |
| x909 | th | `fugue-state-audio/drums/toms/x0xproc2-hitom.wav` |
| techno | k | `fugue-state-audio/drums/kicks/x0xproc2-kick.wav` |
| techno | s | `fugue-state-audio/drums/snares/sdbkit-snare.wav` |
| techno | c | `fugue-state-audio/drums/claps/sdbkit-clap.wav` |
| techno | h | `fugue-state-audio/drums/hihats/sdbkit-hatclsd.wav` |
| techno | o | `fugue-state-audio/drums/hihats/sdbkit-hatopen.wav` |
| techno | r | `fugue-state-audio/drums/percussion/x0xproc2-rimshot.wav` |
| techno | y | `fugue-state-audio/drums/cymbals/synthkit-ride.wav` |
| techno | z | `fugue-state-audio/drums/cymbals/synthkit-crash.wav` |
| techno | p | `fugue-state-audio/drums/percussion/x0xproc2-maracas.wav` |
| synth | k | `fugue-state-audio/drums/kicks/synthkit-kick.wav` |
| synth | s | `fugue-state-audio/drums/snares/synthkit-snare.wav` |
| synth | c | `fugue-state-audio/drums/claps/synthkit-clap.wav` |
| synth | h | `fugue-state-audio/drums/hihats/synthkit-hatclsd.wav` |
| synth | o | `fugue-state-audio/drums/hihats/synthkit-hatopen.wav` |
| synth | z | `fugue-state-audio/drums/cymbals/synthkit-crash.wav` |
| synth | tl | `fugue-state-audio/drums/toms/synthkit-lotom.wav` |
| synth | tm | `fugue-state-audio/drums/toms/synthkit-midtom.wav` |
| synth | th | `fugue-state-audio/drums/toms/synthkit-hitom.wav` |
| rock | k | `karoryfer/kicks/kick_Polmuz_mod_20_clean.wav` |
| rock | s | `karoryfer/snares/snare_Pearl_alumunum_14x8.wav` |
| rock | h | `karoryfer/hihats/hihat_BRD_closed.wav` |
| rock | o | `karoryfer/hihats/hihat_BRD_open.wav` |
| rock | y | `karoryfer/cymbals/ride_BRD_22.wav` |
| rock | z | `karoryfer/cymbals/crash_BRD_17.wav` |
| rock | r | `freesound/drums/rimshot/132418/sajmund/rimshot-sweet.aiff` |
| rock | c | `freesound/drums/clap/493707/bastianpusch/handclap01.wav` |
| rock | tl | `karoryfer/toms/tom_Szpaderski_18.wav` |
| rock | tm | `karoryfer/toms/tom_Szpaderski_15.wav` |
| rock | th | `karoryfer/toms/tom_Szpaderski_14.wav` |
| soft | k | `karoryfer/kicks/kick_Szpaderski_24_dampened.wav` |
| soft | s | `karoryfer/snares/snare_12x5.wav` |
| soft | h | `karoryfer/hihats/hihat_BRD_tight.wav` |
| soft | o | `freesound/drums/cymbal/open/317097/shpira/hat-open3.wav` |
| soft | r | `freesound/drums/rimshot/511382/pjhedman/se1-rim.wav` |
| soft | c | `freesound/drums/clap/493707/bastianpusch/handclap01.wav` |
| soft | y | `karoryfer/cymbals/ride_UD_20.wav` |
| soft | p | `fugue-state-audio/drums/percussion/x0xproc2-maracas.wav` |
| soft | z | `karoryfer/cymbals/crash_UD_16.wav` |
| soft | tl | `karoryfer/toms/tom_Szpaderski_18.wav` |
| soft | tm | `karoryfer/toms/tom_Szpaderski_15.wav` |
| soft | th | `karoryfer/toms/tom_Szpaderski_14.wav` |
| dnb | k | `fugue-state-audio/drums/kicks/sdbkit-kick.wav` |
| dnb | s | `freesound/drums/snare/501249/veiler/brian-snare-loud.wav` |
| dnb | h | `fugue-state-audio/drums/hihats/x0xproc2-hatclsd.wav` |
| dnb | o | `freesound/drums/cymbal/open/165028/rodrigo-the-mad/mini-909ish-open-hat.wav` |
| dnb | z | `freesound/drums/cymbal/crash/140153/stomachache/analog-cymbal.wav` |
| dnb | c | `freesound/drums/clap/509526/synthnisse/claps.wav` |
| dist | k | `fugue-state-audio/drums/kicks/distkit-kick.wav` |
| dist | s | `fugue-state-audio/drums/snares/distkit-snare.wav` |
| dist | c | `fugue-state-audio/drums/claps/distkit-clap.wav` |
| dist | h | `fugue-state-audio/drums/hihats/distkit-hatclsd.wav` |
| dist | o | `fugue-state-audio/drums/hihats/distkit-hatopen.wav` |
| dist | z | `fugue-state-audio/drums/cymbals/distkit-crash.wav` |
| dist | b | `fugue-state-audio/drums/percussion/distkit-cowbell.wav` |

## Instruments: notes recorded

`audio/inst/<name>/<midi note>.mp3`. A note plays the nearest recording, pitched by up to about two semitones.

| Name | MIDI notes |
|---|---|
| grand | 36, 40, 46, 50, 56, 60, 66, 70, 76, 82 |
| vibes | 52, 59, 62, 69, 72, 76 |
| marimba | 47, 53, 60, 67, 71, 77, 84 |
| kalimba | 54, 59, 69, 71 |
| glock | 72, 79, 84, 91, 96 |
| harp | 45, 48, 55, 62, 69, 72, 79 |
| sax | 46, 50, 54, 58, 62, 66, 70, 74 |
| harmonica | 60, 67, 72, 79, 84 |
| rhodes | 45, 49, 53, 57, 61, 65, 69, 73, 77, 81 |
| nylon | 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80 |
| steelgtr | 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80 |
| cleangtr | 43, 47, 51, 55, 59, 63, 67, 71, 75, 79, 83 |
| odgtr | 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76 |
| distgtr | 36, 40, 44, 48, 52, 56, 60, 64, 68, 72 |
| trumpet | 55, 59, 63, 67, 71, 75, 79, 83 |
| brass | 48, 52, 56, 60, 64, 68, 72, 76, 80 |
| flute | 60, 64, 68, 72, 76, 80, 84, 88 |
| violin | 55, 59, 63, 67, 71, 75, 79, 83, 87, 91 |
| strings | 43, 47, 51, 55, 59, 63, 67, 71, 75, 79, 83 |
| choir | 48, 52, 56, 60, 64, 68, 72, 76 |
| organ | 43, 48, 53, 58, 63, 68, 73, 78, 83 |
| banjo | 48, 53, 58, 63, 68, 73, 78, 83 |
| fiddle | 55, 59, 63, 67, 71, 75, 79, 83, 87 |
| musicbox | 60, 65, 70, 75, 80, 85, 90, 95 |
| celesta | 60, 65, 70, 75, 80, 85, 90, 95 |
| panflute | 60, 65, 70, 75, 80, 85, 90 |
| accordion | 48, 53, 58, 63, 68, 73, 78, 83 |
| steeldrum | 55, 60, 65, 70, 75, 80 |
| upright | 28, 32, 36, 40, 44, 48, 52 |
| fingerbass | 28, 32, 36, 40, 44, 48, 52 |
| pickbass | 28, 32, 36, 40, 44, 48, 52 |
| slapbass | 28, 32, 36, 40, 44, 48, 52 |
| tbone | 43, 47, 51, 55, 59, 63, 67, 71 |
| altosax | 49, 53, 57, 61, 65, 69, 73, 77, 81 |

## Christmas kit (`audio/kits/xmas`), all from VCSL (CC0)

| Piece | Original file in VCSL |
|---|---|
| k | `Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v5_rr1_Sum.wav` |
| s | `Membranophones/Struck Membranophones/Snare Drum, Modern 1/Snare2_HitSN_v5_rr1_Mid.wav` |
| r (clip-clop) | `.../Snare Drum, Modern 1/Snare2_stick_v1_rr1_Mid.wav` |
| c (tambourine) | `Idiophones/Struck Idiophones/Tambourine 1/Tamb1_Hit_v2_rr1_Mid.wav` |
| h | `.../Shaker, Small/Mid_Shaker_Slap_rr1.wav` |
| o, y (triangles) | `.../Triangles/Triangle3_Hit_v2_rr1_Mid.wav`, `Triangle3_HitM_v2_rr1_Mid.wav` |
| z (bell tree crash) | `.../Bell Tree/Stroke/BellTree_Stroke_4_Mid.wav` |
| p (sleigh bells hit) | `.../Sleigh Bells/Sleighbells_Hit_rr1_Mid.wav` |
| b (sleigh bells shake) | `.../Sleigh Bells/sleighbell2_shake1.wav` |
| p2 p3 p4, b2, c2, s2 s3, k2, o2, h2 h3, r2 (round robins: the engine picks one at random per hit) | the other takes in the same VCSL folders |
| tl, tm, th (timpani) | `Membranophones/Struck Membranophones/Timpani 1/Hit/Timpani1_Hit_v3_rr3_Sum.wav`, `_v2_rr1_`, `_v4_rr1_` |
