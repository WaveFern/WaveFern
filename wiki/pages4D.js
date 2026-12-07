/* WaveFern Wiki pages, part 4D: Snubbing, collab boosts, the artist roster, festival boost, goals, career depth, gear tiers, economy, rival events. */

page('snubbing','Snubbing','career',{e:'',sum:'Bigger artists brush off unknown players. How to win them over.',src:['274-snub.js'],kw:'snub snubbed who are you ignore put-down second chance big artist collab chat',body:()=>`
<p class=lead>If you text an artist with at least 3 times your monthly listeners, they may brush you off instead of making an offer. Artists never snub you before you text them: the put-down is the answer to your first message.</p>
${H2('Tiers')}<p>The gap is their monthly listeners divided by yours. It is worked out again on every reply, so growing changes the outcome.</p>
${T(['Gap','What happens'],[
['Under 3x','No snub. The chat runs as normal.'],
['3x to 10x','One cool first line ("who are you?"), then the chat goes on as normal.'],
['10x to 60x','The first reply is a snub, and so is every reply you send after it.'],
['60x or more','Same as above, with harsher lines.']])}
<p>Players above 1 billion listeners are never snubbed.</p>
${H2('How the replies work')}
${ul(['The snubs react to what you write. A greeting, an apology, a thanks, a question about money or a collab pitch each get a matching put-down.','After 6 snubs the artist stops answering.','Once you grow until the gap is under 10x, the artist chats normally again.','A snub only applies while the chat is still open. It does not touch collabs you have already booked.'])}
${H2('Second chances')}
<p>When the chat starts, some artists are secretly open to being won over: 35% of artists in the 3x to 60x tiers, 20% of artists at 60x or more. With one of these, stay polite for at least two messages (greetings, thanks, apologies, small talk, music or a collab pitch all count) without being rude. They then say they will give you a chance and the snubbing stops for good in that chat.</p>
${N(`Not sure it will work? Reply politely, then grow your ${L('listeners','monthly listeners')} and try again. Artists near your size ${L('collabs','collab')} without this.`,'tip')}`});

page('collab-boost','Collab stream boost','career',{e:'',sum:'Featuring a bigger artist raises that song\'s daily streams by up to 60%.',src:['277-collab-boost.js','218-collab-lapse.js','222-collab-pool.js'],kw:'collab boost feature streams bigger artist lapse waited no show offers',body:()=>`
<p class=lead>A song with a bigger artist featured earns more streams every day. The boost is 1 plus 0.45 times the base-10 log of their listeners divided by yours, capped at +60%.</p>
${H2('The boost')}
${FX('boost = 1 + min(0.6, 0.45 × log10(their listeners ÷ your listeners))')}
${T(['Their size compared with yours',['Boost','n']],[['Same size or smaller','none'],['Up to 1.5x','none'],['2x',[ '+13%',13]],['3x',['+21%',21]],['5x',['+31%',31]],['10x',['+45%',45]],['About 21x or more',['+60%',60]]])}
<p>It uses your listeners today, so it shrinks by itself as you grow. It stacks on your normal fan streams and the ${L('collabs','collab')} multiplier. Nothing is saved.</p>
${H2('Showing up')}
<p>A booked collab has the artist waiting at the meeting place. If you keep them waiting for more than one in-game day, they cancel. Your fee is refunded (or you hand back what they paid you), the chat goes back to open terms, your relationship with them drops by 1 and they send a pointed text. In snowy weather the text is about the snow.</p>
${H2('A steady flow of offers')}
${ul(['Roughly 80 artists were added at every size from 100 listeners up to several million, with about 30 between 5k and 25k.','Each morning, new offers come in: none 12% of days, one 38%, two 50%.','A new artist always writes within 3 days.','At most 4 unread offers wait at once.'])}
${N(`The genre you make decides who writes: see ${L('genre-collabs')}. The size ladder is in ${L('artist-roster')}.`)}`});

page('genre-collabs','Genre-matched collab offers','career',{e:'',sum:'Artists who write to you follow the genre you make.',src:['276-genre-collabs.js'],kw:'genre collab offers dm main genre rap hip-hop 60 artists',body:()=>`
<p class=lead>Once you have a main genre, artists of that genre are 4 times as likely to write to you, and everyone else is 20 times less likely.</p>
${H2('What counts as your main genre')}
${ul(['The last 8 songs you made are looked at.','You need at least 3 songs.','One genre must make up 60% or more of them.','Rap and Hip-Hop count as one family.'])}
<p>Until you meet that, offers are picked as usual with no genre bias.</p>
${H2('Weights')}
${T(['Artist','Chance to write'],[['Same genre as your main genre','×4'],['Any other genre','÷20 (×0.05)']])}
${H2('Enough artists in every genre')}
<p>Every genre is topped up to at least 60 artists between 5,000 and 500,000 monthly listeners. That includes Rap, which had almost nobody before. The extra artists sit at the end of the roster, so saved chats are unaffected. See ${L('artist-roster')}.</p>
${N(`Switching genre takes time: the pick looks back 8 songs. Choose genres on the ${L('genres','genres')} page.`,'tip')}`});

page('artist-roster','Artist roster','career',{e:'',sum:'About 800 artists to chat with and collab, by size and genre.',src:['275-more-artists.js','120-real-artists.js','126-more-rappers.js','276-genre-collabs.js','222-collab-pool.js'],kw:'artists roster list how many genre listeners collab dm search',body:()=>`
<p class=lead>The game has about 800 artists you can message, collab with or be written to by. They range from a few dozen listeners to over a billion. The famous stars at the top are well out of reach early on.</p>
${H2('By size')}
${T(['Monthly listeners',['Artists','n']],[['Under 1,000',31],['1,000 to 5,000',19],['5,000 to 50,000',344],['50,000 to 500,000',316],['500,000 to 5 million',11],['5 million to 50 million',11],['50 million and up',71]])}
<p>Most artists are close to where a new player is, so there is almost always someone to talk to. Artists at the top of the ladder are famous stars, ten times bigger than a plain listener count would suggest. A feature with them pays the same fan streams as before, and fees barely move with size.</p>
${H2('By genre')}
${T(['Genre',['Artists','n']],[['Pop',99],['Hip-Hop',82],['Rap',73],['R&B',73],['Latin',73],['Electronic',71],['Rock',69],['Indie',68],['Country',66],['Lo-fi',65],['Folk',64]])}
${H2('How they reach you')}
${ul(['Messages search and New chat suggestions.','Daily offers, weighted by size and by your main genre (see '+L('genre-collabs')+').','Bigger artists may '+L('snubbing','snub')+' you, and a feature with them gives a '+L('collab-boost','stream boost')+'.'])}
${N('Counts are for the current roster and can grow as more artists are added.')}`});

page('festival-boost','Festival boost','live',{e:'',sum:'+3% monthly listeners the morning after a festival day.',src:['210-economy-rebalance.js','version.js'],kw:'festival boost listeners 3% morning summary idle release day',body:()=>`
<p class=lead>The morning after a ${L('festival','festival')} day, your monthly listeners get an extra 3%. The festival day also counts like a release day, so a quiet festival day does not slump your listeners.</p>
${H2('What happens')}
${ul(['The next morning your listener target and its daily cap are both raised by 3% (rounded up).','The summary shows a pink line: "Festival boost: +3% monthly listeners from the festival".','The boost needs at least 1 monthly listener.'])}
${H2('Festival days are not idle')}
<p>A day with no new song normally counts as idle: growth is slower, and later in a career listeners start to drop (see ${L('economy-rebalance')}). A festival day counts like a release day instead, so listeners grow as on a normal release day.</p>
${N(`Booking and playing sets is covered on ${L('festival')} and ${L('festival-app')}.`,'tip')}`});

page('goals','Release pop-ups and map markers','start',{e:'',sum:'Release celebrations, the guide line and map markers.',src:['117-goals.js','214-guide-markers.js'],kw:'goals release pop-up first release marker guide line map taxi blue beacon',body:()=>`
<p class=lead>Releasing a song gives you a celebration card, and the world map lets you place a marker that a blue guide line leads you to. Longer goals live in ${L('quests','Quests')}.</p>
${H2('Release card')}
<p>When a song goes out, a card appears with its title, a quality tag, the song number, a chime, and confetti. Your first release gets a bigger one.</p>
${T(['Quality','Tag'],[['90 and up','Instant classic'],['70 to 89','Fire'],['45 to 69','Solid'],['Under 45','Rough but real']])}
${H2('Map markers')}
${ul(['Open the map ('+K('N')+') and tap or click anywhere to drop a blue pin. Tap the pin again to remove it.','A tall blue light beacon and a guide line lead you there until you are within 3 metres.','The marker is saved with your career.'])}
${H2('Taxi to marker')}
<p>While a marker is placed, the map shows a Taxi to marker button with the fare. The taxi drops you at the closest road and you walk the rest. It is your normal ${L('city','taxi')} trip: 18 cents a metre, one trip a day, with the ride back. You cannot use it abroad.</p>
${H2('Festival guide')}
<p>On the day of your booked ${L('festival','festival')} set, once you are in Park Fields the blue line leads you to the steps of your stage. The tutorial tips use a gold beacon and win when they point somewhere.</p>`});

page('career-depth','Career depth: milestones, plaques and friends','career',{e:'',sum:'Milestones, plaques, legacy goals, music friends and the new artist buzz.',src:['173-career-boost.js','174-career-depth.js'],kw:'plaque gold platinum diamond billions legacy goals milestones music friends bond buzz tips band',body:()=>`
<p class=lead>Several systems reward a long career: new artist buzz early on, milestone cards, plaques for hit songs, paid legacy goals and friendships that grow through collabs.</p>
${H2('New artist buzz')}
<p>At Fame Level 0 your songs stream up to 35% more per day. The bonus fades evenly and is gone by Fame Level 4. It never goes past a song's cap.</p>
${H2('Milestones')}
<p>The first time monthly listeners, total streams or followers pass a step, you get a card, a chime and confetti.</p>
${T(['Counter','Steps'],[['Monthly listeners','100, 1k, 10k, 100k, 1M, 10M, 100M'],['Total streams','1k, 10k, 100k, 1M, 10M, 100M, 1B'],['Followers','100, 1k, 10k, 100k, 1M, 10M']])}
<p>Short one-time tips also appear when useful: no songs yet on day 2, first time outside, low energy, money for gear, the Quests app and a first release.</p>
${H2('Plaques')}
<p>A song that passes a stream total earns a plaque, mailed by the WaveFern Team and delivered to Storage. Press ${K('F')} at home to hang it wherever you like.</p>
${T(['Plaque',['Streams','n']],[['Gold',1e6],['Platinum',1e7],['Diamond',1e8],['Billions Club',1e9]].map(r=>[r[0],[fmt(r[1]),r[1]]]))}
${H2('Legacy goals')}
<p>Each is paid once. Find them on the Legacy tab of ${L('quests','Quests')}.</p>
${T(['Goal',['Reward','n']],[['Release 25 songs',2000],['Release 3 albums',8000],['Earn your first plaque',3000],['1M monthly listeners',10000],['Best friends with 3 artists',12000],['Release 100 songs',15000],['Earn 10 plaques',40000],['50M monthly listeners',75000],['1B total streams',100000],['Join the Billions Club',150000],['Reach Fame Level 25',0]].map(r=>[r[0],[r[1]?$$(r[1]):'No cash',r[1]]]))}
${H2('Music friends')}
<p>Every song you feature an artist on deepens the bond.</p>
${T(['Songs together','Bond','Collab fee','Shares your releases'],[['1','Friend','10% off','No'],['3','Close friend','20% off','50% chance'],['5','Best friend','30% off','80% chance']])}
<p>A friend who shares a new release boosts its streams for a day, up to 3 days from 3 friends. With ${L('band-rooms','band')} mates online your songs stream 12% more for each extra member.</p>`});

page('gear-tiers','Gear levels and Studio Level','career',{e:'',sum:'Five gear levels, six categories and the Studio Level from 1 to 6.',src:['197-gear-levels.js','219-gear-tiers.js','187-upgrades.js'],kw:'gear level studio level category upgrades bass keys microphone room drums getting heard minigames',body:()=>`
<p class=lead>Every gear line has 5 levels. Lines are filed under six categories, and together they set your Studio Level (1 to 6), which unlocks minigames and raises the quality ceiling.</p>
${H2('Levels 4 and 5')}
${ul(['Level 4 costs 4 times level 3. Level 5 costs 4.5 times level 4.','Levels 4 and 5 count 1.5 times on their quality or stream bonus, so level 4 acts as 4.5 and level 5 as 6.','Higher levels are locked behind higher Fame Levels.','Older saves keep their level.'])}
<p>The studio models show the level 3 look for levels 4 and 5. See ${L('gear')} for every item.</p>
${H2('Categories')}
${T(['Category','Gear lines'],[['Bass','Bass, guitar, pedals, tape machine'],['Keys','Keys, synth, sampler, plugin suite'],['Microphone','Mic, vocal chain, interface, headphones'],['Room','Chair, booth, treatment, monitors, desk, energy pack'],['Drums','Drums, decks, mastering chain'],['Getting Heard','Promo, content, merch stand, press kit, livestream rig']])}
<p>Getting Heard raises how far released music travels (streams). The other five raise song quality.</p>
<p>A category's level (0 to 5) comes from its best three lines added together: 1, 3, 5, 7 or 9 points for levels 1 to 5.</p>
${H2('Studio Level')}
${T(['Level','Name',['Category points','n'],'Weakest category','Minigames unlocked','Songs use','Quality ceiling'],[
['1','Bedroom Setup',[0,0],'any','3 of 5','3','+0'],['2','Home Studio',[3,3],'any','3 of 5','3','+4'],['3','Project Studio',[8,8],'any','4 of 5','3','+9'],['4','Pro Studio',[14,14],'1+','4 of 5','4','+15'],['5','Commercial Studio',[21,21],'2+','5 of 5','4','+22'],['6','Legendary Studio',[28,28],'3+','5 of 5','5','+30']])}
<p>Category points are the six category levels added up (maximum 30). "Songs use" is how many minigames each song takes.</p>
${H2('Upgrades list')}
<p>On the Make a song screen, the Upgrades button lists what you own: quality and streams per line, studio feel, plus +3 quality and +10% streams for each home level and +1 quality for each pet.</p>
${N(`Gear prices and the Gearshop are on ${L('gear')}. Studio Level announcements appear as a pop-up when it goes up.`,'tip')}`});

page('economy-rebalance','Listener pacing and the economy','career',{e:'',sum:'How listener growth, cash, gates and energy are paced.',src:['210-economy-rebalance.js','247-money-guard.js'],kw:'economy pace growth listeners divisor late game upkeep gates energy drain money guard idle slump early boost',body:()=>`
<p class=lead>Each night your monthly listeners move along a target path. Money follows your streams, big buys need listeners as well as cash, and later in a career the industry pushes back. A game day is about 5 real minutes.</p>
${H2('The path')}
<p>The target is the number of hours of play for a typical career:</p>
${T(['Listeners','Hours of play'],[['1K','0.5'],['2K','1'],['10K','3'],['100K','7.5'],['1M','12'],['10M','17'],['100M','22.5'],['1B','28'],['4B','35'],['8B','40']])}
${ul(['Growth each night follows the speed of that path at your size, so a player who skips releases falls behind.','Your own pace is 10% either way. Day 1 starts at 54 to 67 listeners. Nights are noisy, and about 6% of the time a slow patch of a few days starts.','Monthly listeners equal your last 31 days of streams divided by a divisor of 4 to 9 chosen for your career, so summary, earnings and stats all agree.'])}
${H2('Money')}
${FX('night\'s pay = streams × $0.04 × size factor × early bonus × upkeep')}
<p>The early bonus is up to ×5 for a brand new artist, fading to ×1 at 30K listeners. The first days pay more so you can afford a first gear upgrade.</p>
${H2('From day 30 the industry pushes back')}
<p>The pressure grows from day 30 to day 210, then stays at its maximum.</p>
${T(['Effect','At full pressure'],[['Listener growth','25% slower'],['Upkeep cut on streaming income','45%'],['A night with no release (and no festival)','Listeners fall by up to about 1.8% a night above 1,000 listeners']])}
<p>There is no wall: progress keeps going, only slower. Releasing and ${L('festival-boost','festival days')} avoid the slump.</p>
${H2('Listener gates for big buys')}
${T(['Buy','Needs'],[['Garage','5K'],['Cars, cheapest to dearest','1K, 10K, 60K, 400K, 2M'],['Hillside Villa, Penthouse Loft','400K, 5M'],['1st, 2nd, 3rd bodyguard','100K, 1M, 10M']])}
<p>The Book button stays off with a note until you qualify. Clothes cost 3 times and furniture 2.5 times their base prices.</p>
${H2('Energy')}
<p>Walking drains energy, sprinting about three times as fast, and standing still nothing. One full bar is about 10 minutes of walking or 3 minutes of sprinting. Each level of the Energy pack slows the drain (capacity up to 4 times at level 5).</p>
${H2('Money guard')}
<p>Waking up never lowers your cash. If anything would, it is put back to what you had plus the "Earned" figure. A value that is not a number is refused, so cash cannot turn into "$0" by accident.</p>
${N(`Money sources and spending: ${L('money')} and ${L('listeners')}.`)}`});

page('rival-events','Rivals, rolling events and world offers','career',{e:'',sum:'Seven rivals on a chart, random events, viral posts and worldwide shows.',src:['244-rivals-events.js','204-world-offers.js'],kw:'rivals chart rank events award scandal bidding war diss viral post world concert offers promoters',body:()=>`
<p class=lead>Seven AI artists share a chart with you. Rolling events shake up your streams every few days, a post can go viral, and at high fame promoters from around the world offer shows.</p>
${H2('The chart')}
${ul(['Rivals: Luna Vox, DJ Static, Kid Mirage, Velvet Ash, Marlo Reyes, The Pale Hours and Atlas Kane.','Each chases where you were about 20 days ago, scaled by a personal factor that changes every 20 to 40 days. They also get stronger after day 30, and sometimes drop a new single.','Your rank is 1 plus the number of rivals above you.','Passing a rival (once per 10 days) pays cash and followers, more for stronger rivals. Being passed costs a few followers.'])}
${H2('Brand deals')}
${T(['Your rank','New brand offer'],[['#1','Pays 25% more'],['#2 to #3','Pays 10% more'],['#4 to #5','No change'],['#7 and below','Pays 10% less']])}
<p>From #6 down, a rival can take an open offer (20% a day). Reaching #1 can also bring a free offer. See ${L('brand-deals')}.</p>
${H2('Events')}
<p>A new event arrives every 3 to 6 days, never the same twice in a row. Choices are settled for you with the safe default.</p>
${T(['Event','Effect'],[['Award night','Cash and followers; a win gives +10% streams for 5 days'],['Playlist feature','+12% streams, fading over 3 days'],['Festival season','+6% streams, fading over 5 days'],['Algorithm change','-7% streams for 2 days'],['Scandal','Pay a PR firm, or -10% for 3 days'],['Bidding war','Take a fee, or hold out for a bigger or smaller one the next day'],['Diss track','Reply for a chance of +15% and followers, or ignore']])}
${H2('Going viral')}
<p>A post is rolled once, the morning after it goes up. The odds start tiny and rise through the career: about 1% of daily posters go viral before day 100, 15% by day 250 and 50% by day 400. The chance scales with your listeners, halves for each earlier viral post, has a 45 day cooldown and stops after 4 posts.</p>
<p>A viral post multiplies likes by 40 to 120, adds followers and gives +60% streams that fade over a week, plus a possible brand offer.</p>
${H2('World concert offers')}
<p>At Fame Level 120 or more, a promoter in a world city may offer a headline show. About 1.3% a morning, never within 45 days of the last offer, and the offer stands for 3 days.</p>
${T(['Venue','Fee','Share of offers'],[['Club or hall','5 to 8 times your last 30 days of streaming income (at least $5,000)','75%'],['Stadium','9 to 15 times (at least $20,000)','25%']])}
<p>The show is 4 to 8 days after you accept. They pay the flights and hotel. You gain followers, and your energy drops to 40 or less. See ${L('world-tour')} and ${L('rivals')}.</p>`});
