/* WaveFern Wiki pages, part 4C: Fern Times, brands and sponsorships, Instagrime feed, photoshoots, covers, summary, calendar, update notices. */

page('fern-times','The Fern Times (news app)','life',{e:'',sum:'The news app: daily stories, and your own once you are famous.',src:['257-news-app.js','260-news-scenes.js'],kw:'news app fern times stories headlines newspaper chart article diss rivals',body:()=>`
${IB('The Fern Times','',[['Where','Laptop and phone'],['Price','Free, preinstalled'],['Stories about you','From Fame tier 1 (level '+(((D.fame||{}).ftl||[])[0]||'?')+')'],['Sections','8'],['Saved','Nothing: stories are made from the day number']])}
<p class=lead>The Fern Times is a news app that is already on your laptop and phone. Every day it prints stories about music, the world, sport and more. Until you reach ${L('fame','Fame tier 1')} it never mentions you.</p>
${H2('Sections')}<p>Tabs along the top: Top stories, Music, World, Sport, Culture, Tech, Business and Science. Each day has at least 4 music stories plus 2 world, 2 sport, and 1 each of culture, tech, business and science. Towns, teams and people are invented. Music stories use real artists from the game.</p>
<p>Today and yesterday show first. Scroll down and older days load, back to day 1. Open a story to read it with a picture, a facts strip, a pull quote and two boxes: <b>Why it matters</b> and <b>What happens next</b>. The picture is a pixel scene chosen to match the topic.</p>
${H2('Stories about you','about-you')}<p>Once you are at Fame tier 1 the app starts covering your career. Stories come from what you actually did that day:</p>
${T(['Story','When it appears'],[
 ['Diss track','The day you release a diss track, naming your target'],
 ['Reply','The day a rival answers you (see '+L('rivals','Rivals')+')'],
 ['Album release','The day you release an album'],
 ['New single','The day a song comes out'],
 ['Red carpet','After a photo from the '+L('awards','Gramophone Awards')+' photo wall'],
 ['Brand campaign row','About 2 in 5 of your brand shoots are picked as an argument ('+L('brand-deals','Brand deals')+')'],
 ['Rival news','Up to 2 items a day from the rivals list'],
 ['Album climbing','Today only: your best album, at least a day old, with 2,000+ streams'],
 ['Stream milestone','Today only: your top song once it has 1,000+ streams'],
 ['Listener count','Today only: once you have 100+ monthly listeners']])}
${H2('The album chart')}<p>On the Top stories and Music tabs, the front page of today carries an Album chart, the top 6 most played this week. Your rivals and other artists are on it. You only appear on the chart once you are famous. If someone else is No. 1, a story calls their album the one everyone is playing.</p>
${N('The same headlines also appear as posts on the '+L('instagrime-feed','Instagrime feed')+', marked "Fern Times".','tip')}`});

page('instagrime-brands','Brand ads on Instagrime','life',{e:'',sum:'Official brand accounts, new drops every 10 days and sponsored posts.',src:['241-brand-posts.js','262-brand-posts-v2.js'],kw:'brand ads instagrime sponsored new drop product advert feed logo',body:()=>`
${IB('Brand ads','',[['Brands posting','36'],['Products per brand','3'],['New drop','Every 10 days, shown for 4 days'],['Feed ads','Up to 3 drops and 2 regular ads'],['Tag','Sponsored']])}
<p class=lead>Every brand in the game has an official account on ${L('instagrime','Instagrime')} that posts product ads. Each brand launches a new product about every 10 days, and the new drop sits near the top of your feed for 4 days.</p>
${H2('How ads are scheduled')}${ul([
 'Each brand cycles through its 3 products. A launch happens every 10 days. Brands are staggered, so they do not all launch together.',
 'For 4 days after a launch the brand posts a <b>NEW DROP</b> ad. At most 3 drops are mixed in high up the feed.',
 'On other days 1 or 2 regular ads rotate in lower down, each showing the brand\'s current product.',
 'Nothing is saved. Ads are rebuilt from the day number, so every save sees them.'])}
${H2('What an ad looks like')}<p>The picture is a pixel-art ad: a 3D model of the product (a trainer, a can, a hoodie, a phone and so on) in the brand\'s colours on a flat backdrop, with the brand logo, a name bar and a price tag. New drops get a NEW burst. There are four layouts.</p>
<p>Captions have a launch style ("JUST LANDED"), a regular style and a "paid partnership" style, with a price and hashtags that suit the product type. Now and then an ad mentions your artist name, for example as the studio\'s pick.</p>
${H2('Brand profiles')}<p>Tap a brand to see its profile with its current product and past ones, which go back in steps of 3 days.</p>
${N('Want to be in these ads yourself? Brands hire big artists. See '+L('brand-deals','Brand deals')+'.','tip')}`});

page('brand-deals','Brand deals','career',{e:'',sum:'Sponsorship offers: needs Fame 20 and 80,000 monthly listeners.',src:['223-brand-deals.js','245-more-brands.js','224-brand-studio.js'],kw:'brand deal sponsorship offer photoshoot fee label hq accept decline trip flight conversa nyke',body:()=>`
${IB('Brand deals','',[['Needs','Fame Level 20 and 80,000 monthly listeners'],['Offer chance','12% each morning'],['Gap','8 days after the last offer'],['Offer valid','4 days'],['Brands','36 in 5 tiers'],['Shoot','One day, at the brand\'s own HQ abroad']])}
<p class=lead>Once you reach ${L('fame','Fame Level')} 20 with 80,000 monthly listeners (see ${L('listeners')}), brands may write to you in Messages. Each offer is one photoshoot at the brand\'s HQ in another country, and the brand pays for the trip.</p>
${H2('Getting offers')}${ul([
 'Each morning there is a 12% chance, if you have an artist name and a released song.',
 'No offer arrives within 8 days of the last one, or while one is open or accepted.',
 'The same brand is not offered twice in a row. Bigger brands are drawn more often once you qualify for them.',
 'An offer expires after 4 days. You can decline it.',
 'The first offer includes a link to download the Label HQ app. Its Brand Deals page lists offers, the current job, past deals and the brand roster.'])}
${H2('Brand tiers')}${T(['Tier',['Fame Level','n'],['Minimum fee','n'],['Brands','n'],'Examples'],[
 [1,20,2400,10,'Conversa, Monstar Energy, Ray-Bam, Supremo, Tacko Bell'],
 [2,60,7200,9,"Leevi's, Beatz by Dro, Pepzi, Rad Bull, Netflux"],
 [3,110,21600,8,'Adadas, Koka-Cola, Samsong, Nintenda'],
 [4,170,72000,5,'Nyke, Guchi, Tezla'],
 [5,240,216000,4,'Appel, Lewis Vitton, Ferrali, Rolix']].map(r=>[r[0],r[1],[$$(r[2]),r[2]],r[3],r[4]]))}
${H2('Fee and payout')}<p>The offered fee is based on your income over the last 30 days, scaled randomly from 0.8× to 1.6×, then raised 20%, and never below the tier minimum above. After the shoot you are paid a share of that fee set by the photo quality:</p>
${FX('pay = fee × (0.75 + 0.5 × quality)')}
<p>Quality is the average of your best two frames (see ${L('photoshoots')}), so the pay runs from 75% to 125% of the fee. The shoot also adds followers, posts your best frame on Instagrime as a paid partnership, and costs 12 energy.</p>
${H2('The trip')}<p>When you accept, the brand books a free, checked-in flight on the next departure from home that leaves at least 90 minutes later (see ${L('flights')}), a company car in the city, and your flight home. You have 4 days to do the shoot, plus 3 more once you have landed.</p>
${N('Missing the flight, a cancelled flight or running out of days loses the deal. The brand then gives the job to someone else.','warn')}
<p>Once you are there, see ${L('brand-hq')}.</p>`});

page('brand-hq','Brand HQs','career',{e:'',sum:'The walkable HQ of each brand, its six rooms and the studio.',src:['225-brand-hq.js','239-brand-hq-rooms.js','240-brand-hq-showrooms.js','224-brand-studio.js','241-photoshoot-guide.js'],kw:'brand hq headquarters lobby office showroom cafe boardroom studio company car abroad recognised',body:()=>`
${IB('Brand HQ','',[['Where','The brand\'s city, found through a brand deal'],['Rooms','6'],['HQ buildings','36, one per brand'],['Needs','An accepted brand deal']])}
<p class=lead>Each brand deal sends you to that brand\'s own headquarters. It is a real building you can walk into, with six rooms, and its own look. Accept a deal first: see ${L('brand-deals')}.</p>
${H2('Getting there')}${ul([
 'The objective at the top of the screen always tells you the next step: read the offer, go to the airport, board the flight, walk to the HQ, take the studio door, use the camera, fly home.',
 'A blue guide beam points at the airport, the HQ front door, the studio door and the camera. The Brand Deals page has a guide button that re-opens the overview.',
 'A company car waits outside the airport. A free company car takes you from the HQ lobby back to the airport after the shoot.'])}
${H2('The six rooms')}${T(['Room','What is in it'],[
 ['Lobby','Reception, a giant logo wall, a logo sculpture, product plinths and a lounge'],
 ['Open office','Desk pods, a glass meeting box and a window wall'],
 ['Showroom','A hall of its own. The first 14 brands have signature halls such as a skate park, a bottling line or a runway'],
 ['Cafe','A cafe in the brand\'s style'],
 ['Boardroom','Meeting room'],
 ['Photo studio','Where you start the shoot, at the camera by the lights']])}
<p>Every brand has its own palette, floor and lamps, plus a logo monument and banners outside. The 22 newer brands use the standard showroom.</p>
${H2('Fame abroad','fame-abroad')}<p>In world-tour cities people react to your Fame Level. Nothing happens below level 15. Level 15 and up get glances, 60 gets "are you ...?", 150 gets fans who know your songs, and 250 gets screaming crowds. A fan may take a photo with you for a few followers, up to 3 a day. See ${L('world-tour')}.</p>
${N('The shoot itself is covered on '+L('photoshoots')+'.','tip')}`});

page('instagrime-feed','Instagrime feed, comments and buzz','life',{e:'',sum:'Endless scrolling, posts about you, influencers and post buzz.',src:['185-instagrime-buzz.js','189-instagrime-talk.js','258-instagrime-more.js'],kw:'instagrime feed comments buzz scroll influencer tagged about you drama post streams quiet',body:()=>`
${IB('Instagrime feed','',[['Post buzz','+15% streams today, +8% tomorrow'],['Going quiet','From the 4th day without a post, -1% a day, max -5%'],['Feed','6 posts, 5 more each time you scroll'],['Influencers','8, 3 on each refresh']])}
<p class=lead>Posting on ${L('instagrime')} lifts your streams. Staying silent costs a little. The feed scrolls without end and many posts are about your own career.</p>
${H2('Buzz: posting moves your streams','buzz')}${ul([
 'A post adds +15% to every song\'s streams for the rest of today and +8% tomorrow. You are told when it lands.',
 'You need Instagrime installed. One post a day counts.',
 'After 3 days with no post, from the 4th day your streams drop 1% a day, never more than 5%.',
 'The account page shows your current streams bonus or penalty next to the post button. On the first quiet morning you also get a reminder.'])}
${H2('The feed')}<p>The feed starts with 6 posts and makes 5 more each time you reach the bottom. A small refresh bar sits at the top. Each post has a time, a place, hashtags and a comment count. Big accounts get a verified tick. Tags mark <b>About you</b>, <b>Drama</b>, <b>Sponsored</b> (${L('instagrime-brands','brand ads')}) and <b>Fern Times</b> (headlines from the ${L('fern-times')}).</p>
${H2('Posts about you')}<p>Once you have a song out, other people post about you. Friends share your first tracks, fans put your latest song on repeat, some bump into you in the city (you are in the photo) and fan pages show up as you grow. You also see reactions to albums, listener milestones, critic reviews and rivals chasing you. A day\'s posts are made once, and the latest 30 stay in the <b>Tagged</b> tab of your account.</p>
<p>A ${L('rivals','diss track')} sets the feed off for about a week: fans pick sides, gossip pages cover it, the rival posts back, and people argue about who won.</p>
${H2('Influencers')}<p>You follow 8 big accounts. Their pictures sit in a row at the top, they have verified profiles, and 3 of them post on each refresh. Once you reach 10,000 monthly listeners they start posting your songs too.</p>
${H2('Comments')}<p>Open a post to read its comments. Each kind of picture has its own pool, with cars having the most. After you like a post, a few comments mention it. Posts about you, rival drama and events keep their own comments. A double tap likes a post.</p>`});

page('photoshoots','Photoshoots and post studio','life',{e:'',sum:'The brand photoshoot, how it is scored, and the post studio.',src:['241-photoshoot-guide.js','238-brand-shoot3d.js','224-brand-studio.js','259-photo-scenes.js','178-instagrime-photos.js','227-instagrime-studio.js'],kw:'photoshoot photo shoot pose light backdrop studio camera frames score brief mood post studio scene selfie',body:()=>`
${IB('Brand photoshoot','',[['Frames','Up to 4'],['Score','100 per frame'],['Pay','75% to 125% of the fee'],['Cost','12 energy']])}
<p class=lead>A brand photoshoot is the job in a ${L('brand-deals','brand deal')}. You stand in a 3D studio as your own character, match the brief and take up to 4 frames. The best frame is posted on Instagrime.</p>
${H2('The brief')}<p>Every offer asks for one <b>mood</b> (Confident, Playful, Candid, Cool or Hero) and one <b>light</b> (Warm, Cool, Neon or Mono). The brief is shown on the panel. The mood comes from your pose and the light from the lighting look.</p>
${H2('The panel')}${ul([
 '<b>Pose</b>: 13 poses.',
 '<b>Face</b>: 8 expressions.',
 '<b>Light</b>: 4 looks, key side and height, brightness, fill and rim colour.',
 '<b>Set</b>: 5 backdrops, props, and the brand product on or off.',
 '<b>Camera</b>: turn, height and distance. Drag to orbit, wheel to zoom.'])}
${H2('Scoring','scoring')}${T(['Part',['Points','n']],[['Base',30],['Pose matches the mood',25],['Lighting matches the brief',25],['Product on',10],['Logo in frame',5],['Face',3],['Random',2]])}
<p>Quality is the average of your best two frames. Pay is the fee times 0.75 to 1.25. Pick your favourite frame, press Wrap, and it goes up as a paid partnership post. Followers gained rise with quality and with the brand tier.</p>
${H2('Post studio')}<p>New posts on ${L('instagrime')} open a small studio: pick the place (Stage, Studio, City, Outdoors, Home, Fit check, Cars, With pet or New release), a backdrop, your pose, the shot, which way you face, and a caption. A live preview shows the exact photo. Sharing counts as your one post of the day (${L('instagrime-feed','buzz')}). Each place has several backdrops, such as Roof night, Skatepark, Control room, Stadium, Backstage or Runway.</p>
${N('The objective chip at the top of the screen walks you through every step of a brand shoot, from the offer to the flight home.','tip')}`});

page('cover-art','Cover art','music',{e:'',sum:'Pixel covers for songs and albums, with your face on them.',src:['112-cover-art.js','22d-v8-album-covers.js','249-fix-pack.js','178-instagrime-photos.js'],kw:'cover art album song pixel face border background symbol palette portrait',body:()=>`
${IB('Cover art','',[['Song covers','Drawn for you from genre and title'],['Album covers','You design them'],['Backgrounds','20'],['Borders','14'],['Symbols','30'],['Face','Optional toggle']])}
<p class=lead>Every song and album has pixel cover art. Songs get a cover automatically. For albums you design it in the ${L('albums','album creator')}.</p>
${H2('Song covers')}<p>A song that is not on an album gets a small painted scene on a 48 by 48 grid. The scene is picked from its genre and title words, and the colours and details come from a seed, so a song always has the same cover. Nothing is saved.</p>
${T(['Title words','Pushes toward'],[['moon, night, midnight, star, dream, ghost','City night, Planet, Synthwave'],['sun, gold, summer, dawn, fire','Sunset skyline, Ocean'],['flower, rose, sweet, love, heart, garden','Flower'],['road, home, river, mountain, snow','Mountains'],['record, vinyl, echo, radio, tape','Vinyl'],['wave, blue, sea, ocean, rain','Ocean'],['neon, electric, space, light, future','Synthwave, Planet'],['city, street, town, tonight','City night']])}
<p>There are 10 scenes: Sunset skyline, Vinyl, Flower, Mountains, Planet, City night, Shapes, Portrait, Synthwave and Ocean. Genre shifts the odds too: Electronic leans to planets, city nights and synthwave, and Country and Folk lean to sunsets, flowers and mountains. Your own songs can also get a Portrait of your character.</p>
${H2('Album covers')}<p>When you create an album you choose:</p>${ul(['<b>Colours</b>: a two-colour palette.','<b>Background</b>: 20 patterns, from Solid and Stripes to Plaid, Spotlight and Confetti.','<b>Border</b>: 14 styles, including Polaroid, Film strip, Gold and Neon.','<b>Symbol or object</b>: 30 pictures such as a crown, a cat, a rocket or a mic.'])}
${H2('Your face on the cover','face')}<p>Press <b>Put my face on the cover</b> to add a head-and-shoulders picture of your own character, with your hair, clothes and look. The symbol you picked sits faintly behind you.</p>
${N('The album boost and track order are on '+L('albums')+'.','tip')}`});

page('daily-summary','Morning summary','life',{e:'',sum:'The card you see when a new day starts, and its earnings breakdown.',src:['249-daily-summary.js','226-summary-streams.js'],kw:'morning summary new day wake up sleep results streams earned monthly listeners interest breakdown',body:()=>`
<p class=lead>Each time you sleep, a card for the new day shows what the last day brought in. It shows the real numbers that were added to your songs, and you can tap Earned for a breakdown.</p>
${H2('The four cards')}${T(['Card','Shows'],[['Streams','Streams added to your songs'],['Earned','Money paid for them'],['Monthly listeners','Before and after, and the change'],['Interest','How warm listeners are, from new releases (see '+L('listeners')+')']])}
<p>Below the cards a line says whether new releases boosted interest. With no release, interest fades and old songs keep decaying. If you collapsed at your desk instead of going to bed, the card says so and you wake with less energy.</p>
${H2('Earned breakdown')}<p>Tap the <b>Earned</b> card to open a panel under the cards:</p>${ul(['<b>Streams pay</b>: money from streams.','<b>Vinyl and CD sales</b>: what a label pressing sold overnight, if you have one. It is added to Earned.','<b>Total earned</b>.','<b>Streams by song</b>: how many streams each song got last night, biggest first.'])}
<p>See ${L('streams')} for how streams are made and ${L('money')} for what they pay.</p>
${H2('Fewer pop-ups')}<p>Messages that pop up while you wake are collapsed to two toasts, followed by a "+N more updates this morning" line pointing to Messages.</p>`});

page('calendar','Calendar app','life',{e:'',sum:'Flights, brand deals, festivals and gigs filled in for you.',src:['249-calendar.js'],kw:'calendar app dates events reminders flights festival beach club brand add event',body:()=>`
${IB('Calendar','',[['Where','Laptop and phone'],['Price','Free, preinstalled'],['Month length','28 days (4 weeks)'],['Own events','Up to 200'],['Kept history','150 past items']])}
<p class=lead>The Calendar app is already on your laptop and phone. Everything with a date in your career lands on it by itself, and you can add your own events.</p>
${H2('What fills in')}${T(['Colour tag','Source'],[['Flight','Your Swiftwing tickets (see '+L('flights')+')'],['Brand','Offers and their last day, shoot deadlines, finished and lost deals (see '+L('brand-deals')+')'],['Festival','Sets you booked (see '+L('festival')+')'],['Beach club','Sunset Beach Club gigs, at 18:00'],['Mine','Events you add']])}
<p>Past items are copied into a history, so they stay after the game trims its own lists. Done and missed items are marked.</p>
${H2('Using it')}${ul(['A month is 28 days, shown as 4 weeks of Monday to Sunday. Use the arrows or Today to move.','Tap a day to see its list, sorted by time.','To add an event, type a name and an optional time on the day panel. To remove one, delete it from the same panel.'])}
${H2('Reminders')}<p>A pop-up warns you before dated events. Timed events, such as flights and gigs, give one reminder within an hour of the start. A gig you slept or travelled past still reminds you for the first 2 hours of its slot. Untimed events, such as a brand deadline, remind you once on the day. Festival sets keep their own reminder.</p>`});

page('update-notices','Updates, newsletter and install','meta',{e:'',sum:'The What\'s new card, the update banner, Newsletter, Contact and installing.',src:['243-whats-new.js','94-update-check.js','86-google-signin.js'],kw:'update notice whats new newsletter contact install app manifest pwa home screen version reload',body:()=>`
<p class=lead>The game tells you when something big changes, when a new build is ready, and where to read more. It also runs as an app on your device.</p>
${H2('What\'s new card')}<p>When the update has news for you, a card opens in play mode. Recent updates come as a swipeable slideshow of screenshots, ending with the bullet list and a button to the newsletter. Swipe, or use the arrow keys and the Back and Next buttons. <b>Got it</b> closes it, and the game remembers on this device (and per Google account).</p>${ul(['It shows each update once, newest first, up to 3 at a time.','Brand new careers (day 1 to 2 with no songs) skip old news.','It never shows over the title screen, while paused or on top of an important notice.','Adding ?nonews to the page address turns it off.'])}
${H2('Update banner','banner')}<p>While the tab is visible, the game checks every 20 seconds, and again when you return to the tab or reconnect, whether a newer build is on the server. If so a banner says "New version ... is out". It appears for any new build, patches included.</p>${ul(['<b>Update</b> saves your game (and to the cloud if you are signed in), downloads only the files that changed, then reloads.','<b>Later</b> hides the banner for 5 minutes; if you are still out of date it returns.','If the reload did not take, the banner says so and offers Retry. A hard refresh (Ctrl+Shift+R) also works.'])}
<p>The version number you see is the player-facing one, written like v2.612. See ${L('versions')}.</p>
${H2('Newsletter and Contact')}<p>The main menu has a <b>Newsletter</b> button next to Wiki. It opens the newsletter in a new tab: big updates in plain words with screenshots, and a weekly roundup on Thursdays. The footer of the main menu has a <b>Contact</b> link to a page with the support email and a copy button.</p>
${H2('Install as an app','install')}<p>WaveFern can be installed from a supporting browser (for example "Install app" in the address bar menu, or "Add to Home Screen" on a phone). It then opens in its own window, in landscape, with a black theme and the WaveFern icon.</p>
${N('Your save lives in the browser. The installed app uses the same save as the page it was installed from. Sign in to keep it in the cloud: see '+L('saves')+'.','tip')}`});
