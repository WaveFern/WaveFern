/* WaveFern Wiki pages, part 4E: suburbs, Motors showroom, car stats, driving map, pets, decorating, idles, shop counters, mobile, performance. */

page('suburbs','The suburbs','life',{e:'',sum:'Three housing districts east and south of the city, with their own streets.',src:['273-suburbs.js'],kw:'suburbs cinder flats maple heights hillcrest estates houses streets mansions district',body:()=>`
${IB('Suburbs','',[['Districts','Cinder Flats, Maple Heights, Hillcrest Estates'],['Houses','Scenery: you cannot enter them'],['On the map','One pin per district']])}
<p class=lead>Three housing districts fill the free land around the festival ground. Each has its own streets, houses, parked cars, lamps, trees, traffic and pedestrians. Each is marked on the ${L('city','world map')} and the minimap.</p>
${H2('The districts')}${T(['District','Where','Houses'],[
['Cinder Flats','South of Oak Street','Small, low houses on short streets (Cinder Row, Ash Close, Cinder Lane, Flint Street, Slag Lane)'],
['Maple Heights','Off 1st Avenue, in the middle','Mid-size family houses (Maple Drive, Birch Way, Elm Close, Willow Road, Larch Road, Elm Lane)'],
['Hillcrest Estates','High ground north and east of the festival ground, reached from Park Avenue','Big houses and mansions (Hillcrest Drive, Summit Road, Ridge Close, Crest Close)']])}
${H2('What you will see')}${ul([
'Streets are laid out unevenly, with T-junctions and dead ends. Some end in a turning circle.',
'Hillcrest mansions have a wall and iron gate, a double garage, hedges and topiary, and sometimes a pool or a fountain.',
'Cars are parked on the drives. Cinder Flats gets cheaper cars, Maple Heights mid-priced ones and Hillcrest the expensive ones, using the same models as ' + L('cars') + '.',
'Cars drive the new streets and people walk the pavements, as in the rest of town.',
'You can drive here. The road names appear on the map, and the ' + L('drive-map','driving map') + ' routes along them.'])}
${N('The houses are solid scenery. Your own home is still the starter house on your street: see ' + L('homes') + '.','')}`});

page('motors-showroom','Motors showroom and new cars','life',{e:'',sum:'The View and buy showroom, plus eight newer cars from $9,000 to $6M.',src:['271-car-showroom.js','270-more-cars.js','269-shop-counters.js'],kw:'motors showroom view buy turntable fiato land rova skodo bmv lamborgoni ferrario bugotti kenigzag classic',body:()=>`
${IB('Motors','',[['Shop','Cars site on the laptop, then the Motors building'],['Garage needed','Yes ($2,500)'],['New cars','8'],['Classics','3']])}
<p class=lead>Every car card in the Cars shop has a <b>View and buy</b> button. It opens a full-screen showroom where the car spins on a turntable. Eight newer cars sit at the end of the shop, in price order.</p>
${H2('The showroom')}${ul([
'The car turns by itself. Drag it left or right to turn it yourself.',
'A panel shows the name, price and stat bars (see ' + L('car-stats') + '), plus 0-60 time and horsepower for the newer cars.',
'<b>Buy</b> does the same thing as the old card button: it books the car, and you collect it at Motors. If you cannot afford it the button reads "Not enough money". A car you own shows OWNED.',
K('Esc') + ' closes the showroom.',
'The car picture on a card spins while the mouse is over it.'])}
${H2('The eight newer cars')}${T(['Car',['Price','n'],['Top speed','n'],['0-60 s','n'],['Power (hp)','n'],'Type'],[
['Fiato Cinquo',[$$(9000),9000],[40,40],[22,22],[18,18],'Classic'],
['Land Rova Series Won',[$$(22000),22000],[45,45],[26,26],[52,52],'Classic'],
['Skodo Enyak',[$$(40000),40000],[90,90],[6.5,6.5],[295,295],''],
['BMV 1N Coupe',[$$(48000),48000],[120,120],[4.9,4.9],[335,335],''],
['Lamborgoni Adventador',[$$(1500000),1500000],[145,145],[2.9,2.9],[700,700],''],
['Ferrario F41',[$$(3000000),3000000],[135,135],[4.2,4.2],[471,471],'Classic'],
['Bugotti Chirano',[$$(4500000),4500000],[155,155],[2.4,2.4],[1479,1479],''],
['Kenigzag Jeskoh',[$$(6000000),6000000],[160,160],[2.5,2.5],[1600,1600],'']])}
<p>Top speed is in mph and is the cap you reach while driving. Each car is a made-up design with blank number plates. Paint-shop colours work on all of them. The older cars are in the table on ${L('cars')}.</p>
${H2('Counter look')}<p>The Cars shop uses a dark gold "Motorline" counter, with a picture of each car. See ${L('shop-counters')}.</p>`});

page('car-stats','Car stats','life',{e:'',sum:'Top speed, acceleration and a rating out of 100 for every car.',src:['270-car-stats.js','63-car-speed.js'],kw:'car stats rating top speed accel acceleration bars',body:()=>`
<p class=lead>Every car shows the same three bars: <b>Top speed</b>, <b>Accel</b> and an overall <b>Rating</b> out of 100. They appear on the Cars shop cards, in the showroom, in the garage list and on the paint screen.</p>
${H2('How the bars are worked out')}${T(['Bar','Shows','Full bar'],[
['Top speed','The car\'s top speed in mph','150 mph or more'],
['Accel','Seconds to go from standing to 20 mph','0.45 s (an empty bar is 2.1 s or slower)'],
['Rating','55% top speed bar plus 45% accel bar','100']])}
${FX('Rating = round((top speed bar × 0.55 + accel bar × 0.45) × 100)')}
<p>The acceleration time comes from the game's own driving rule, so what you read matches what you feel at the wheel. Cars gain speed fast at first and slower as they near their top speed.</p>
${H2('Notes')}${ul([
'Nothing is stored in your save. The stats are worked out from each car\'s top speed, so every car, including later ones, gets them.',
'The bars use 20 mph as the acceleration test, so slow classics still show a sensible bar.',
'The newer cars also list a 0-60 time and horsepower in the ' + L('motors-showroom','showroom') + '.'])}
${N('Compare cars before you buy: see ' + L('cars') + ' for prices and top speeds.','tip')}`});

page('drive-map','Driving map and parking','life',{e:'',sum:'Press N in the car for a route map, and how parked cars are saved.',src:['266-drive-map.js','230-parking-lots.js','218-parked-cars.js','250-country-edges.js'],kw:'drive map route marker n parking lot park bay mechanic garage turn navigation country edges',body:()=>`
<p class=lead>Press ${K('N')} while driving to open the world map. The game pauses, you tap the map to place a marker, and a blue route follows the roads from your car to the road point closest to the marker.</p>
${H2('Route guidance')}${ul([
'Press ' + K('N') + ' or Close to go back to driving. Taxi buttons are hidden while you are in a car.',
'The route appears on the map, on the minimap and as a blue ribbon on the road.',
'A chip at the top of the screen counts down, for example "Turn right in 120 m, 400 m to go", then "Straight on".',
'The route updates twice a second. It uses the road lines, so it includes the ' + L('suburbs') + '.',
'Within about 7 m of the end you get "You reached your marker." If the marker was off the road you get "You are at the road closest to your marker."'])}
${H2('Parking lots')}<p>Flat car parks with white bay lines sit beside the main roads near your home, the shops, labels, venues and landmarks. Two big ones are the City Car Park and the festival car parks either side of Park Avenue. Each shows as a blue P on the map. Some bays hold decoration cars that you cannot drive through.</p>
<p>Get out of your car inside a lot and it glides into the nearest free bay, nose in. You step out in front of it and see "Parked in the (name) lot."</p>
${H2('Parked cars')}${ul([
'A car stays exactly where you leave it, even after loading the game or flying.',
'While you are on foot, every car that is out shows as a gold car on the minimap and the map.',
'A car with no saved spot is in the garage. Take it out with Drive at Tom\'s garage.',
'The mechanic returns all your cars to the garage for $60 to $100, by how far the furthest car is. Ask on the Cars page of the computer or on the map.'])}
${H2('Land around other countries')}<p>On a ${L('world-tour','world tour')} the flat ground around each city is replaced by real land: hills, farms, forest, dunes or paddies to suit the country, a sea and coast for harbour cities, highways with traffic, farms and wind turbines or windmills that turn. You cannot walk out into it, but you see it when you land.</p>`});

page('pets-v2','Pets: names, slots and home life','life',{e:'',sum:'Own every pet, name them, equip three, and watch them roam at home.',src:['261-pets-v2.js','dev/dev-pets.js','91-shop-fronts-interiors.js'],kw:'pets name rename equip slot perk powerup bunny husky owl red panda pet menu P tag',body:()=>`
${IB('Pets','',[['Equipped at once','3'],['Open menu',K('P')],['Name length','14 letters'],['Pets','8']])}
<p class=lead>You can own every pet, but only three come with you at a time. Press ${K('P')} in the world to pick who is equipped and to rename them. Each equipped pet adds +1 song quality and has a powerup of its own.</p>
${H2('The pets and their powerups')}${T(['Pet',['Price','n'],'Powerup'],[
['Pixel Cat',[$$(200),200],'Light paws: recording a song costs 3 less energy'],
['Good Boy Dog',[$$(450),450],'Walkies: you walk and run 12% faster'],
['Polly Parrot',[$$(1000),1000],'Chatterbox: +8% streams on every song'],
['Foxy',[$$(3000),3000],'Quick feet: sprinting uses 30% less stamina'],
['Bunny',[$$(350),350],'Spring in your step: stamina comes back 60% faster'],
['Husky',[$$(600),600],'Sled dog: you sprint 20% faster'],
['Night Owl',[$$(750),750],'Night shift: +15% new followers every day'],
['Red Panda',[$$(1200),1200],'Good company: +6% income from your songs']])}
${H2('Adopting and equipping')}${ul([
'Book on the Pets page of the computer, then visit the Pet Shop. A new pet is equipped at once if a slot is free. If not, it waits at home.',
'Equip and Unequip on the Pets page or in the ' + K('P') + ' menu. When you equip a pet, a card shows its powerup.',
'Rename shows in both places. Names are up to 14 letters and are kept per pet kind. Clear the box to go back to the default name.'])}
${H2('Name tags')}<p>A small name tag floats over each equipped pet when you are within about 5 m. Tags that would overlap fade so they stay readable. A sleeping pet shows floating Zs, and a pet outside lies down after you stand still for 14 seconds (birds do not).</p>
${H2('At home')}${ul([
'Pets follow you outside. At home, downstairs or upstairs, they roam, visit pet furniture and sleep, eat or play.',
'In other buildings they wait outside.',
'Bodyguards no longer follow you into your home: they wait by the front door. See ' + L('bodyguards') + '.',
'The Pet Shop room has fish in tanks. Dogs, cats, the fox and the parrot sit loose on beds, a perch and a cat tree, with a paw rug and bowls.'])}
${N('The older, shorter page is ' + L('pets') + '.','')}`});

page('decorating','Decorating: floors and wallpaper','life',{e:'',sum:'Buy floors and wallpaper on Amazoom, then Decorate each room.',src:['263-home-decor.js','264-amazoom-more-furniture.js','246-movable-house.js'],kw:'decorate floor wallpaper lower walls paint amazoom room carpet marble planks storage best sellers movable',body:()=>`
<p class=lead>Amazoom sells 26 floor styles ($300 to $920) and 22 pixel wallpapers ($170 to $240). Each purchase covers one room. Open Storage with ${K('F')} in a room at home and press <b>Decorate</b>.</p>
${H2('Decorate this room')}<p>The menu has four tabs.</p>${T(['Tab','What it changes'],[
['Paint','The wall colour, using paint tins (see ' + L('paint') + ')'],
['Wallpaper','The upper walls'],
['Lower walls','The low walls under the window line'],
['Floor','The floor of that room']])}
${ul([
'Pick a style you own. Pick <b>Plain</b> (or <b>Original</b> for floors) to go back to what the room had.',
'Tick "Use it in every room at home" to apply a style to every room you have a spare for.',
'Painting a room with a tin covers its wallpaper.',
'The rooms are the bedroom, studio, living room, kitchen, the two back rooms and the four upstairs rooms.',
'Footsteps change to a carpet sound on a carpet floor.'])}
${H2('Single use')}<p>A style is bought as a unit, and each unit covers <b>one room</b>. It is used up when you place it, and you get it back if you pick Plain or another style for that room. If you run short, the extra rooms stay as they were. The shop tells you how many spare units you have.</p>
${H2('Floor styles')}<p>Plank floors in six woods, two herringbone, cherry parquet, white, terracotta, slate, mint and navy tile, a black and white checker, light and dark concrete, white and black marble, six carpets and a neon grid floor.</p>
${H2('More furniture')}${ul([
'Amazoom also sells dining chairs and a dining set, a round table, a console table, office and school furniture, lockers, a blackboard, a globe and more sofas and armchairs.',
'TVs come in 32, 65, 75 and 85 inch sizes and a retro CRT. They switch on like the first TV.',
'The Amazoom home page shows only best sellers. Search or tick a category to see everything.',
'Your bedroom dressing and studio gear are placed furniture too. Press ' + K('E') + ' to store them or click to move them. The desk stays fixed.'])}
${N('For placing and moving furniture, see ' + L('furniture') + '.','tip')}`});

page('sitting-idle','Sitting, idles and phone pose','life',{e:'',sum:'Sit on seats, use home furniture, and what your character does when still.',src:['253-furniture-interact.js','267-player-idle.js','268-phone-hold.js','22f-v8-home-annex-property.js'],kw:'sit seat chair idle stretch gesture furniture interact piano jukebox fridge water plant phone hold',body:()=>`
<p class=lead>Stand next to furniture at home and a prompt appears. Seats let you sit, and most other pieces do something small. If you stand still for a few seconds your character plays an idle gesture.</p>
${H2('Sitting')}${ul([
'Press the prompt on a sofa, armchair, beanbag, bench, chair or stool to sit.',
'You can only sit from the front of the seat. From behind you get "Sit from the front of the seat."',
'Press a movement key to stand. Watching TV restores energy.'])}
${H2('Furniture you can use')}${T(['Item','Action'],[
['Piano, synth, guitar stand, drums','Play a few notes or hits'],
['Turntable, vinyl shelf, jukebox','Spin a record, browse, or play. The jukebox picks one of your songs if you have any'],
['Arcade cabinet, gaming PC','Open the arcade (see ' + L('arcade') + ')'],
['Lamps, lava lamp, neon sign, fireplace','Turn on or off'],
['Fish tank, popcorn machine, espresso machine','Feed the fish, grab popcorn, make a coffee'],
['Fridge, cupboards, shelf, wardrobe, bin, mirror, clock','Short jokes, and the clock tells the time'],
['Beds','Bounce'],
['Plants, bonsai, cactus','Water them'],
['Pet bed, cat tree, perch, bowls, toy','Look after your pets (see ' + L('pets-v2') + ')']])}
<p>Switches such as lamps are not saved: they reset when the house is rebuilt.</p>
${H2('Idle gestures')}${ul([
'After about 3.5 to 5.5 seconds of standing still, your character breathes and then plays one gesture at a time: look around, stretch, arm cross, foot tap, scratch head, or weight shift.',
'There are 2.5 to 6.5 seconds between gestures, and the same one does not repeat twice in a row.',
'Any key, click, touch or movement stops it at once.',
'Idles do not play while you sit, when the phone or another activity is posing you, or if your device asks for reduced motion.',
'Other players do not see idles.'])}
${H2('Holding the phone')}<p>While your ${L('gphone','Gphone')} is open, your character raises the right arm with a small phone in hand and tilts the head down to look at it. In selfie mode the left arm is used. The pose eases back when you close the phone.</p>`});

page('shop-counters','Shop counters and shopkeepers','life',{e:'',sum:'Each shop has its own counter look, a shopkeeper who waves, and buy verbs.',src:['269-shop-counters.js','272-owner-talk.js','192-souvenir-shops.js','215-city-brand-stores.js','93-street-shops.js'],kw:'shop counter owner talk wave shopkeeper souvenir threadz gphone store motorline pawspot shield homefield street shops',body:()=>`
<p class=lead>When you talk to a shopkeeper, the buy screen is dressed as that shop instead of as a laptop. It has the shop's own colours and type, a header with its name and your balance, a Leave button and buttons that say what you do.</p>
${H2('The counters')}${T(['Shop','Counter name','Button'],[
['Motors','Motorline: performance automobiles','Buy'],
['Pet Shop','Pawspot: adoption centre','Adopt'],
['Security','Shield: close protection','Hire'],
['Property office','Homefield: estate agents','Book'],
['Threadz','Threadz: streetwear, footwear, hats','Buy'],
['Gphone store','Gphone Store','Buy']])}
<p>Prices and rules are the same as on the laptop sites. Cars get a picture of each car, as pets do. See ${L('cars')}, ${L('pets')}, ${L('bodyguards')}, ${L('homes')} and ${L('clothes')}.</p>
${H2('Shopkeepers')}${ul([
'Walk into a shop and the owner turns to you and waves for about 2.6 seconds, once per visit. This works for shops, hotel reception and venue staff.',
'Press ' + K('E') + ' and a talk box opens with a face portrait and a typed greeting that fits the trade. Its first button runs the shop\'s own action.'])}
${H2('Street shops and city stores')}${ul([
'The shops on your street (Jewellery, Property, Corner shop, Radio, Motors, Pet Shop and Security) each have a detailed shopfront and a room inside.',
'Threadz and the Gphone store have their own buildings in the city, with a pin on the map.',
'Every ' + L('tour-cities','tour city') + ' has a souvenir shop. Each country has three souvenirs of its own, plus a postcard ($4), snow globe ($18), local T-shirt ($28) and fridge magnet ($6). Souvenirs go into Storage and are placed like furniture. You can buy the same one again.'])}`});

page('mobile-controls','Phones, tablets and controllers','start',{e:'',sum:'Touch joystick and buttons, the compact phone HUD, and gamepad support.',src:['154-touch-controls.js','265-mobile-hud.js','168-gamepad.js','155-pc-responsive.js'],kw:'mobile phone tablet touch joystick gamepad controller xbox playstation hud button pad responsive',body:()=>`
<p class=lead>On a phone or tablet a joystick and buttons appear and the screen layout is compacted. A gamepad works on any device. See ${L('controls')} for the keyboard.</p>
${H2('Touch controls')}${ul([
'A joystick sits bottom left. Drag it to walk or drive.',
'Buttons bottom right send the keyboard keys: Use (E), Run (a toggle), Map (N), Phone (G), Storage (F), Pause, and Full screen.',
'The last input wins. A touch switches the game to touch mode and a key press switches it back, at any time.',
'Laptops with a touch screen stay on keyboard mode.'])}
${H2('Compact HUD')}<p>On phones and small windows, the stats, fame and minimap panels shrink. In landscape they are slim and leave the centre free. In portrait the stats and fame panels share one top row. The view is zoomed in by screen height so the player is clear. The goal card is a one-line chip: tap to open, tap again to close. While any full-screen menu is up the touch controls and chips hide.</p>
${H2('Computer screen')}<p>On touch devices and windows 760 px wide or less, the computer opens full screen. Icons are big and sit on a grid. Apps fill the screen, and one tap opens an app.</p>
${H2('Gamepad')}${T(['Situation','Controls'],[
['Walking','Left stick or D-pad to move. Hold LT or L3 to run. A interacts, X opens storage, Y the phone, View/Back the map, Start pauses'],
['Driving','Left stick steers, RT gas, LT brake, A gets out'],
['Recording, festival and tour shows','A is the hit button. X, Y, B and RB are buttons 1 to 4. D-pad sends the arrow keys'],
['Placing furniture','Left stick moves a cursor. A places or picks up. LB and RB turn. X stores. B is Done'],
['Menus and the computer','D-pad or stick moves a green focus ring. A presses, B goes back, right stick scrolls']])}
<p>While the pad is in use, prompts show pad buttons instead of keys. Touch the mouse or keyboard to switch back.</p>
${N('Nothing here is saved. If the game runs slowly on a phone, see ' + L('performance-modes') + '.','tip')}`});

page('performance-modes','Performance and graphics modes','meta',{e:'',sum:'Graphics presets, Auto, Battery Saver, phone defaults and the energy cost of moving.',src:['116-perf.js','122-graphics.js','251-zone-cull.js','210-economy-rebalance.js'],kw:'performance graphics fps low medium high best auto battery saver pixel size crowds shadows phone lag zone cull energy walking drain',body:()=>`
<p class=lead>Settings has a Graphics slider with six steps: Auto, Battery, Low, Medium, High and Best. Auto is the default. The choice is stored on your device, not in your save.</p>
${H2('Presets')}${T(['Preset','Pixel size','Frame cap','Crowds','Weather'],[
['Best','2','None','All','Full'],
['High','3','60','All','Full'],
['Medium','3','60','Half','Light'],
['Low','5','60','A quarter','Off'],
['Battery Saver','5','30','A quarter','Off']])}
<p>Bigger pixel size is faster. Lower presets also cut shadows and hide small props (Low and Battery hide any prop under 0.6 world units). Battery Saver is the lightest preset. You can also set pixel size, frame cap, crowds, weather and draw distance yourself.</p>
${H2('Auto')}${ul([
'On first run, Auto picks a level from your graphics chip, cores and memory. A normal GPU starts on High, and a desktop-class one on Best. Software or very old chips start on Low.',
'<b>Phones and tablets start lighter, on Medium at most.</b> Their presets also draw fewer shadows, props and people.',
'Auto then watches frame times. If the game runs slowly it steps down a level. If it stays smooth for several checks it steps up. It remembers the level.',
'Pick any other step to stop Auto moving you.'])}
${H2('Zone culling')}<p>The world holds about 32,000 objects. The game splits static things into zones up to 90 units across and skips drawing, and updating, every zone outside your view. People, cars, pets, lights and anything that moves are never hidden this way. It switches off while a special camera such as golf, fishing or a show is in use.</p>
${H2('Energy and moving')}<p>Walking drains energy at 0.16 per second and sprinting at 0.5. Standing still drains nothing. A full bar lasts about 10 minutes of walking or about 3 minutes of sprinting. Each level of the Energy pack in the gear shop slows the drain (see ${L('gear')}). Food tops it up (see ${L('food')}), and ${L('days')} covers energy overall.</p>`});
