/* WaveFern "What's new" data (v55.8.0). To announce a big update: add ONE entry at the TOP of WF_NEWS with the next id.
   Players see every entry newer than the last one they closed, once, as a pop-up (243-whats-new.js). Nothing else to edit.
   id: whole number, always increasing. v: game version. t: title. d: date. tag: small label. items: short lines (HTML ok, keep it plain). Optional slides:[{img,c}] makes the newest card a swipeable screenshot slideshow; link:'<WF_LINKS key>' adds a button on its last slide (items are the last slide). */
const WF_NEWS=[
 {id:11,v:'v57.0.0',d:'2026-12-10',tag:'NEW',t:'Update day',
  items:['<b>HD pixel pass</b>: steadier pixels while you walk, soft shadows, night glow, sun glare and moonlight.','<b>New buildings</b>: houses get different roofs and walls, skyscrapers get six new designs.','<b>Every shop room rebuilt</b> to look like the real thing, and tour-city hotels are themed by country.','<b>Shops sell real things</b>: street shops now stock items for Storage and your wardrobe.','<b>Gramophone Awards gala</b>: a red carpet, autographs and a photo wall.']},
 {id:10,v:'v56.0.0',d:'2026-11-26',tag:'NEW',t:'Update day',
  items:['The <b>Fern Times</b> news app is on your laptop and phone, with new post and news backgrounds.','<b>Instagrime</b> gets endless scrolling, posts that react to your career and brand ads.','<b>Pets</b> overhaul: own every pet, equip three, name them and let them roam at home.','Smoother walking, plus Newsletter and Contact on the main menu.'],
  slides:[{img:'assets/news/fern-times.webp',c:'<b>The Fern Times</b>: a news app on your laptop and phone, with stories about your career and your rivals.'},{img:'assets/news/instagrime.webp',c:'<b>Instagrime</b> upgrade: an endless feed, posts that react to your career, and brand ads.'},{img:'assets/news/city.webp',c:'Smoother walking and camera, and a pets overhaul: equip three and let them roam at home.'}],link:'newsletter'},
 {id:9,v:'v55.17.0',d:'2026-11-16',tag:'NEW',t:'Skate Park',
  items:['A full <b>skate park</b> south of town: bowl, half-pipe, rails, stairs, a big gap, murals and floodlights.','Hold and release Space to ollie, add flips, spins, grabs, grinds and manuals, and chain combos.','Free skate, a 2-minute Score Run, S-K-A-T-E against an NPC and unlocking challenges.','Slow-motion replay of your best trick, a coach, a board shop and Skate Mastery points.']},
 {id:8,v:'v55.16.0',d:'2026-11-16',tag:'NEW',t:'Pier Fishing',
  items:['A relaxing <b>fishing pier</b> with a bait and tackle hut, benches, lanterns, cats and seagulls.','Cast, wait for a real bite, hook it and win the reel-in tension game. No timer.','About 20 fish by time, weather, tide and bait, plus junk and treasure; a journal tracks every species.','Rods and baits unlock deeper water and bigger fish. Fishing feeds Music Mastery.']},
 {id:7,v:'v55.15.0',d:'2026-11-16',tag:'UPDATE',t:'Music Mastery v2',
  items:['Music Mastery is now built from <b>activity masteries</b> (Golf, Surfing, Songs, Gigs, Fishing and more), each with its own percent and rank.','Much harder to max: 100% needs every activity near complete.']},
 {id:6,v:'v55.14.0',d:'2026-11-16',tag:'NEW',t:'Surf Break',
  items:['A new <b>surf spot</b> on the island coast. Rent a board at the hut and <b>paddle out</b> (or press <b>E</b> at the stand).','Catch sets of waves, <b>pop up</b>, carve, <b>ride the barrel</b> and launch off the lip. Judges score each ride out of 10.','Beat your best to unlock <b>bigger breaks</b>. Surfing counts towards your Music Mastery.']},
 {id:5,v:'v55.13.0',d:'2026-11-16',tag:'NEW',t:'Music Mastery',
  items:['Press <b>Tab</b> to open your <b>Music Mastery</b>: a long-term 0 to 100% score from songs, gigs, festivals, golf, brand work, fame and more.','Hit milestones for cash, followers, titles, studio perks and cosmetics.','Higher mastery makes every new song a little better (up to +15% quality).']},
 {id:4,v:'v55.12.0',d:'2026-11-16',tag:'NEW',t:'Move everything at home',
  items:['Your <b>studio gear</b> (instruments, mic, speakers, decks) and the <b>bedroom</b> (wardrobe, pictures, clock, lights, plants) can now be moved and stored. Press <b>F</b> at home.','Only the desk stays fixed. Place your mic before you leave Storage.']},
 {id:3,v:'v55.9.0',d:'2026-11-16',tag:'NEW',t:'Rivals and rolling events',
  items:['Seven rival artists chase you. Pass them for cash and followers.','Brand deals pay more the higher you rank.','A new event every few days: awards, scandals, bidding wars, diss tracks.','Going <b>viral on Instagrime</b> is possible, but very rare.']},
 {id:1,v:'v55.6.0',d:'2026-11-12',tag:'UPDATE',t:'Golf, Beach Club and more',
  items:['Wavefern Golf Club: three courses, six clubs, daily challenge and the Grand Tour.','The Beach Club and Lighthouse are on the world map.','Founder gear is now optional.']}
];
