/* WaveFern Wiki pages, part 4A: Leaderboard, profiles, accounts, Founder, arcade and signatures. */

page('leaderboard','Leaderboard','meta',{e:'',sum:'Seven live rankings, a podium for the top 3 and your own Top N%.',src:['dev/dev-leaderboard-v1.js','213-public-profile.js','206-founder.js'],kw:'leaderboard ranking top podium rank percent founder confetti number one first place compete',body:()=>`
${IB('Leaderboard','',[['Opens from','Main menu and pause menu'],['Categories','7'],['Listed','Top 25 per category'],['Your place','"Top N%" if you are outside the top 25'],['Refresh','Every 15 seconds while open'],['Needs','A signed-in account']])}
<p class=lead>The Leaderboard is one of the most exciting and motivating features in WaveFern. It is a live, worldwide ranking of real players across seven categories, with a podium for the top three, a burst of confetti for anyone who reaches it and a glowing banner for the player in first place. Every number on it comes from a real career: there are no fake rows.</p>
${H2('Why it is worth playing for')}
<p>Every song you release, every fan you win and every day you survive can move you up a board. Because there are seven categories, there is more than one way to shine. A player with a modest bank balance can still lead the board for songs released. A quiet, patient career can climb the board for time played. The board also shows who is just above you, so there is always a next name to chase.</p>
<p>Reaching the top three is a proper moment. The screen fills with falling confetti, and the podium cell for first place bobs up and down. Reach <b>#1</b> and the whole panel glows green and a shining banner reads that you are number one in that category. Seeing your own name at the top of a world list is a big reason to keep going.</p>
${H2('The seven categories','categories')}
${T(['Tab','What it ranks','Shown as'],[
['Time played','Your current day number','Days (for example "120 d")'],
['Listeners','Your monthly listeners','A number'],
['Streams','Your total streams, all songs','A number'],
['Money','The cash you hold right now','Dollars'],
['Fame level','Your '+'fame level','"Lv" and the level'],
['Songs released','How many songs you have released','A number'],
['Followers','Your total followers','A number']])}
<p>Use the tabs, the left and right arrow buttons or the arrow keys to change category. ${K('Esc')} goes back. Money counts what you hold, so spending it moves you down. See ${L('money')}, ${L('listeners')}, ${L('streams')} and ${L('fame')} for how those numbers grow.</p>
${H2('Reading the board','reading')}
<ul>
<li><b>Podium.</b> The top three stand on a podium, with first place in the middle and raised highest.</li>
<li><b>Top 25.</b> Places 4 to 25 are listed below the podium. Only the top 25 are listed.</li>
<li><b>Your place.</b> If you are in the top 25, your row is highlighted and the banner names the player just above you and their number. If you are outside it, your row is added at the bottom with a percentage such as "Top 8%". The percentage is worked out from how many players are on the board and how many have a higher score than you.</li>
<li><b>Banners.</b> Third place or better shows a "Top 3" banner. First place shows the glowing "number one" banner.</li>
<li><b>Profiles.</b> Tap any player to open their ${L('public-profile','public profile')}.</li>
<li><b>Founder mark.</b> A ${L('founder','Founder')} shows the small Founder emblem beside their name. The WaveFern developers show a gold DEV tag instead.</li>
</ul>
${H2('How it stays fresh','fresh')}
<p>While the board is open it reloads the category you are looking at every <b>15 seconds</b>, so numbers move without you reopening it. Your own row is sent about every 20 seconds while the game is in front of you, but only when your numbers changed (or after ten minutes). It is also sent when you open the board, switch tabs or close the page, so your place is up to date when you look.</p>
${H2('Who is on it','eligible')}
<p>You appear if all of these are true:</p>
${ul(['You are signed in with an '+L('accounts','account')+'.','You have a username, or at least an artist name.','Your career began after the full progress reset (older careers and trailer careers do not count).','You are not in the creator or loading screens.','Your career has never used test mode.'])}
${N('A career that has ever used test mode is marked for good and never posts to the board or to the public profile, even after test mode is turned off. Rows with the name "Test" are hidden, and a row with numbers no real career can reach is removed. The board stays an honest one.','warn','Test careers')}
${N('You can open the board from the main menu before you start playing, so it is easy to check how the world is doing. Reach the top three in any category to see the confetti.','tip')}`});

page('public-profile','Public profile','meta',{e:'',sum:'The page other players see when they open your name.',src:['213-public-profile.js'],kw:'public profile bio username founder songs achievements joined player page',body:()=>`
${IB('Public profile','',[['Opened from','Leaderboard, Friends, a profile link'],['Bio','Up to 160 characters'],['Top songs','Your best 5 by streams'],['Achievements','8'],['Needs','A signed-in account and a username']])}
<p class=lead>Your public profile is the page other players see when they tap your name on the ${L('leaderboard')} or in ${L('friends-hub','Friends')}. It shows your artist name, @username, bio, fame level, monthly listeners and the day you joined, plus your five most streamed songs and eight achievements.</p>
${H2('What it shows')}
${T(['Section','Contents'],[
['Header','Picture, artist name, @username. A FOUNDER tag for '+'Founders and a DEV tag for WaveFern developers, plus your fame level.'],
['Bio','Your short text, up to 160 characters. It says "No bio." if you have none.'],
['Stats','Fame level, monthly listeners and the date you joined.'],
['Top songs','Your five most streamed songs with their stream counts.'],
['Band','Your band name, the instrument you play and the number of members, if you are in a band.'],
['Achievements','Eight milestones, shown as unlocked or locked.']])}
<p>A Founder profile is drawn with a green glowing border. Your ${L('profile-borders','profile border')} is laid over your picture.</p>
${H2('Achievements','achievements')}
${T(['Achievement','Unlocked when you'],[['First release','release a first song'],['Ten songs','release 10 songs'],['100K listeners','reach 100,000 monthly listeners'],['1M listeners','reach 1,000,000 monthly listeners'],['Fame level 25','reach fame level 25'],['Fame level 50','reach fame level 50'],['Joined a band','have played in a band'],['One billion streams','pass 1,000,000,000 total streams']])}
${H2('Sharing and privacy','sharing')}
<ul>
<li>Your profile is saved to the cloud from the game about every 20 seconds, so it stays in step with your leaderboard row. The numbers on a profile are the leaderboard's own numbers.</li>
<li>Opening a profile puts a link in the address bar. Send that link to a friend and it opens the same profile. Closing the profile restores the old address.</li>
<li>A career that used test mode never publishes a profile.</li>
<li>If a player has not opened the game since profiles started, you see a short message instead.</li>
</ul>
${N('Choose your username when you first sign in. See '+L('accounts')+'.','tip')}`});

page('profile-borders','Profile borders','meta',{e:'',sum:'Pixel frames for your profile picture, from Christmas crates.',src:['256-pfp-borders.js','190-pfp-styles.js'],kw:'profile border frame picture christmas crate pencil wear inventory frost holly ember aurora starlight',body:()=>`
${IB('Profile borders','',[['Borders','16'],['Tiers','5: Frost, Holly, Ember, Aurora, Starlight'],['Source','Christmas crates only'],['Worn on','Your profile page and pause-menu profile'],['Change at','Pause > Profile > pencil icon']])}
<p class=lead>A profile border is a pixel-art frame drawn around your profile picture. There are 16 of them. They only drop from the Christmas crates of the ${L('advent-calendar','advent calendar')} (and Santa's presents), so they are available during the festive season.</p>
${H2('Where they show','where')}
<p>The border appears on your ${L('public-profile','public profile')} and on the picture in your pause-menu profile. It does not appear on Spotifly, Instagrime or anywhere else in the game, which keep plain pictures. Everyone who opens your profile sees the border you wear.</p>
${H2('The 16 borders','list')}
${T(['Tier','Borders'],[
['Frost','Candy Cane Frame, Pine Garland'],
['Holly','Hot Cocoa Mug, Holly Wreath, Mistletoe, Snowflake Frame'],
['Ember','Jingle Bells, Gingerbread Trim, Ice Crystals, Twinkle Lights'],
['Aurora','Peppermint Swirl, Gift Ribbon Frame, Northern Lights, Reindeer Trail'],
['Starlight','Golden Star Crown, Santa\'s Belt']])}
<p>Rarer borders sit in higher tiers. The tier colour shows on each border in your collection. Each frame has gem-coloured corners and side centres with a light and dark edge, so it stays crisp at any size.</p>
${H2('Wearing one','wear')}
<ol style="margin:0 0 0 20px">
<li>Pause the game and open your profile.</li>
<li>Tap the pencil icon.</li>
<li>Pick a career (you have two career slots). You can only wear borders unlocked in that career.</li>
<li>Tap a border to wear it, or choose "Take it off".</li>
</ol>
<p>A new border is never worn automatically. If you win a duplicate, you simply keep a spare. You cannot change your border while playing: pause first.</p>
${N('The border you wear is checked against the career it came from. If that career is reset or deleted, the border is taken off your profile.','','Careers')}`});

page('friends-hub','Friends hub','meta',{e:'',sum:'Your friends list, requests, nudges and notifications.',src:['216-friends-hub.js','161-multiplayer.js'],kw:'friends hub nudge request online offline notification invite band',body:()=>`
${IB('Friends hub','',[['Opens from','Friends icon, top left of the main menu'],['Tabs','Friends, Requests'],['Needs','A signed-in account'],['Nudge cooldown','5, 10 or 30 minutes']])}
<p class=lead>The Friends hub is a panel on the main menu that lists your friends in alphabetical order, split into Online and Offline. Tap a friend to see their profile, nudge them to play or join their band room.</p>
${H2('The panel','panel')}
<ul>
<li><b>Friends tab.</b> Two collapsible lists, Online and Offline. A friend in a ${L('band-rooms','band room')} shows as "In a band room".</li>
<li><b>Requests tab.</b> Friend requests with Accept and Deny. A red number on the main-menu icon counts anything waiting.</li>
<li><b>Add or manage friends.</b> Add someone by their username (3 to 16 letters, numbers or underscores).</li>
<li>Tap a friend to open a small card: <b>Profile</b> (their ${L('public-profile')}), <b>Nudge to play</b>, and <b>Join band</b> if they are in a room you can join.</li>
</ul>
${H2('Nudges','nudges')}
<p>A nudge sends your friend a notification that you want to play together. They hear a ping and see a message. If their browser tab is hidden, its icon gets a red dot and the title says who nudged them, for 8 seconds. Nudges to the same friend are limited so nobody is spammed.</p>
${T(['Nudges to one friend (per day)','Wait before the next'],[['0 or 1','5 minutes'],['2 or 3','10 minutes'],['4 or more','30 minutes']])}
<p>The count resets after a day without a nudge. A nudge is cleared after 24 hours.</p>
${H2('Notifications','notifications')}
<p>Your own profile has a Notifications section with friend requests, band invites and nudges. Requests and invites have Accept and Deny. Nudges have Dismiss. A band invite is only shown for 10 minutes. A request from a WaveFern developer is labelled with a DEV tag and sits at the top.</p>
${N('The hub needs a signed-in '+L('accounts','account')+'. If it cannot connect, it tells you and offers a retry.','tip')}`});

page('accounts','Accounts and sign-in','meta',{e:'',sum:'Google or email sign-in, cloud saves and your username.',src:['86-google-signin.js','86-vault-cloud.js','217-name-upload-ui.js','208-onboarding.js'],kw:'account sign in google email password username cloud save verify reset display name',body:()=>`
${IB('Accounts','',[['Sign in with','Google, or email and password'],['Password','8 or more characters'],['Cloud save','Sent about every 90 seconds'],['Username','3 to 16 letters, numbers or _'],['Username change','Once every 30 days'],['Display name change','Once every 7 days']])}
<p class=lead>An account is optional. Without one, your careers stay in this browser. Sign in with Google, or with an email and password, and your career is also saved to the cloud so you can carry on from any device. An account is also needed for the ${L('leaderboard')}, ${L('friends-hub','Friends')} and your ${L('public-profile','public profile')}.</p>
${H2('Signing in','signin')}
<ul>
<li><b>Google.</b> Choose Continue with Google. If the pop-up is blocked, the game switches to a full-page sign-in.</li>
<li><b>Email.</b> Choose Create account, type an email and a password of at least 8 characters. WaveFern emails you a link. Open it and the screen finishes on its own. Until the email is verified, an email account is held at the Check your email screen, where you can resend the link.</li>
<li><b>Forgot password.</b> Enter your email and a reset link is sent. This also lets a Google player add a password. Both ways reach the same account if the email matches.</li>
<li><b>Sign out.</b> Asks first, saves your cloud career, then signs out. Nothing is deleted: the cloud save and the careers on this device stay.</li>
</ul>
${H2('Cloud saves','cloud')}
<p>While you play, your career is pushed to the cloud about every 90 seconds, and when you sign out. Signing in loads that account's own careers on this device, so one account's save never lands in another's. A cloud save that is empty or unreadable is never loaded: your device keeps its career and uploads it instead. See ${L('saves')} for save codes and slots.</p>
${H2('Username and display name','username')}
<p>The first time an account signs in with no username, a box asks for two names.</p>
${T(['Name','Rules','Can change'],[['Username','3 to 16 lower-case letters, numbers or _, with at least one letter. One owner per name, first come first served.','Once every 30 days'],['Display name','2 to 24 characters from letters, numbers, space and . _ \' - , with no leading or trailing spaces.','Once every 7 days']])}
<p>The username is how friends find you and appears on the leaderboard and your profile. Keep your real name out of it. Names that copy WaveFern or its staff are refused, and public names go through a profanity filter.</p>
${H2('Choosing your artist name','artist-name')}
<p>When you start a career you also choose an artist name of 2 to 24 characters. A "Roll a name" button and idea chips suggest names, and a preview shows how your artist page will look.</p>`});

page('founder','Founder','meta',{e:'',sum:'Cosmetic rewards for players from before the fresh start.',src:['206-founder.js','209-founder-cloud.js'],kw:'founder mark bomber cap plaque day one light legacy fresh start cosmetic',body:()=>`
${IB('Founder','',[['Who','Players from before the fresh start'],['Can be earned now','No'],['Rewards','Mark, title, Bomber, Cap, plaque, light'],['Type','Cosmetic only']])}
<p class=lead>Founder is a thank-you for everyone who played before the fresh start. It can never be earned again: it is not sold, nothing hands it out and a career started after the cutover gets none. Everything in it is cosmetic.</p>
${H2('What a Founder has','rewards')}
${T(['Reward','What it is'],[
['Founder mark','A small 13 by 13 pixel emblem with a slow sheen, next to your name on your artist page, the pause menu, the title screen and career select, band panels and band chat, and on the '+L('leaderboard')+'.'],
['Founder title','"Founder", with the day you had reached before the reset.'],
['Founder Bomber','An ink-black jacket with a green foil fern on the back and a foil mark on the chest. The foil glows slowly.'],
['Founder Cap','A matching cap with the mark on the front.'],
['Founder plaque and Day One light','Two studio pieces for your house. They arrive in Storage.']])}
<p>Each piece is granted once, so selling or storing one does not give you another. Nothing is worn or placed for you: the jacket and cap are only added to your wardrobe. See ${L('clothes')} and ${L('furniture')}.</p>
${H2('Public profile and board','public')}
<p>A Founder's ${L('public-profile','public profile')} gets a green glowing border and a FOUNDER tag, and the Founder emblem shows beside their leaderboard name.</p>
${H2('Keeping your Founder status','cloud')}
<p>Founder status is remembered on your device. For Google players it is also kept in a cloud list that only the game's admin can write. When you sign in after the fresh start, the game reads your own entry, and if you are listed, your Founder claim is added to this device and any career without Founder status is given it. So clearing site data or switching device does not lose it. Players who never signed in cannot be listed in the cloud, so their claim stays on their device.</p>
${N('You cannot give yourself Founder. The cloud list can only be written by the admin.','warn')}`});

page('redeem-code','Redeem code','meta',{e:'',sum:'The Settings box for gift codes that unlock a one-off reward.',src:['dev/dev-redeem-v1.js'],kw:'redeem code gift unlock settings save disbimp car',body:()=>`
${IB('Redeem code','',[['Where','Settings > Save > Redeem code'],['Needs','A career and a signed-in account'],['Limit','Each code works once, for one account']])}
<p class=lead>Settings has a Redeem code box for gift codes. Each code works once, for one account. At the moment it unlocks a single custom car, the Disbimp, which is not sold in any shop.</p>
${H2('How to use it','use')}
<ol style="margin:0 0 0 20px">
<li>Start or continue a career. The box does not work from a bare menu.</li>
<li>Make sure you are signed in. See ${L('accounts')}.</li>
<li>Open ${L('settings')}, choose the Save tab and find Redeem code.</li>
<li>Type the code and press Enter or the button.</li>
</ol>
<p>The code box is separate from the save-code box: a code typed into the save-code box does nothing.</p>
${H2('What happens','result')}
${T(['Message','Meaning'],[
['Type a code first.','The box was empty.'],
['That code is not valid.','The code was not recognised.'],
['Sign in to your WaveFern account first.','Codes are tied to an account.'],
['Code accepted!','The reward is added and your cloud save is updated.'],
['That code has already been used.','Someone else claimed it first.'],
['This code is yours.','You claimed it earlier, and the reward is given back if it was missing from your save.']])}
<p>The reward goes straight into your save. For the car, it appears in your garage. See ${L('cars')}.</p>
${N('A code is claimed by the first signed-in player to use it and never again, so keep it to yourself until you use it.','tip')}`});

page('arcade','Arcade','life',{e:'',sum:'Two pixel games at the arcade cabinet and the gaming PC.',src:['252-arcade.js','253-furniture-interact.js'],kw:'arcade fern flap fern quest cabinet gaming pc game best score platformer',body:()=>`
${IB('Arcade','',[['Games','Fern Flap, Fern Quest'],['Play at','Arcade cabinet, gaming PC, tour-city arcade rooms'],['Fern Quest','4 worlds, 3 hearts'],['Scores','Saved with your career']])}
<p class=lead>The arcade is two retro pixel games in one screen: Fern Flap and Fern Quest. Use the arcade cabinet or the gaming PC in your home (see ${L('furniture')}), or the arcade room in a tour city (see ${L('tour-cities')}).</p>
${H2('Fern Flap','flap')}
<p>A flap-through-the-pipes game. Tap to flap, slip through the gaps and keep your score going. Your best score is saved.</p>
${H2('Fern Quest','quest')}
<p>A platformer with hearts, gems and a double jump. You start with 3 hearts. Collect gems and reach the end of each world. A world clear awards one to three stars by how many gems you gathered (at least half for two stars, 90% for three) and adds a time bonus. Lose all hearts and you can restart the world.</p>
${T(['World','Theme'],[['1 Leafy Meadow','Daylight hills'],['2 Crystal Caves','Glowing cave'],['3 Sunset Cliffs','Dusk'],['4 Moon Temple','Night']])}
${H2('Controls','controls')}
<p>${K('Left')} ${K('Right')} (or ${K('A')} ${K('D')}) move, ${K('Space')} jumps (press twice for a double jump), ${K('Shift')} runs and ${K('Down')} drops. ${K('Esc')} goes back to the arcade menu, and again to leave. You can also use taps on touch screens.</p>
${H2('Scores','scores')}
<p>Best scores for each game and your unlocked worlds are saved with your career, so they follow your account across devices. While the arcade is open, the 3D world behind it is drawn at a lower frame rate to keep things smooth.</p>`});

page('minigames','Song minigames','music',{e:'',sum:'The short games that decide how good a recorded song is.',src:['220-minigames.js','34-studio-minigames.js','219-gear-tiers.js'],kw:'minigame beat lyrics mix echo build it studio level record song quality',body:()=>`
<p class=lead>Recording a song is a short run of minigames. Your score in them adds to the song's quality. Five minigames exist, and your Studio Level decides how many you can meet and how many each song uses. See ${L('recording')} and ${L('song-quality')}.</p>
${H2('The five games','games')}
${T(['Game','How it works'],[
['Beat','A timing bar. Hit the beats: 6 hits, and a true 100% needs all of them perfect.'],
['Lyrics','Pick the word that rhymes with the one shown, with keys 1 to 3 or by tapping. Four lines, 7 seconds each.'],
['Mix','Hold Space or hold click to raise the level, let go to drop it. Keep it inside the moving green band for 6 seconds.'],
['Echo','Watch the pads light up, then tap them in the same order. Two rounds, the second one longer.'],
['Build It','Mash Space or tap to fill the meter before time runs out. Two builds.']])}
<p>Beat, Lyrics and Mix always come first, in that order. Any extra games are added after them in random order. The difficulty is the same at every level.</p>
${H2('Studio Level','studio-level')}
${T(['Studio Level','Name','Games unlocked','Games per song','Max quality bonus'],[
['1','Bedroom Setup',3,3,'+0'],['2','Home Studio',3,3,'+4'],['3','Project Studio',4,3,'+9'],['4','Pro Studio',4,4,'+15'],['5','Commercial Studio',5,4,'+22'],['6','Legendary Studio',5,5,'+30']])}
<p>Your Studio Level comes from your gear. See ${L('gear')}.</p>
${H2('Scoring','score')}
<p>Each game gives a score from 0 to 100%. The average of your games is multiplied by your level's maximum bonus and added to the song's quality, rounded. If every game is a true 100%, the result is marked Perfect.</p>
${FX('quality bonus = round(average score × max bonus)')}
${N('A higher Studio Level means more games per song, but it also raises the ceiling, so it pays to upgrade.','tip')}`});

page('signature','Signatures and autographs','life',{e:'',sum:'Draw your own signature, then sign for fans and get paid.',src:['232-signature-game.js','235-my-signature.js','236-signature-pixel.js','234-street-autograph.js'],kw:'signature autograph sign fan draw paper poster ticket cap album shirt vinyl cd label hq tip',body:()=>`
<p class=lead>You draw your own signature once, then it is used for every autograph. Fans hand you paper, posters, tickets, caps, albums, shirts, vinyl records and CDs to sign, and the closer your drawing is to your saved signature, the more you earn.</p>
${H2('Your signature','mine')}
<p>The first time you open Label HQ you must draw your signature with a mouse, finger or stylus. It is saved with your career. The Redraw button in the Vinyl and CD tab replaces it. While you sign later, a dashed green outline of your saved signature is drawn in the box to copy. See ${L('labels')}.</p>
${H2('Signing for fans','fans')}
<p>Every later signing is scored from 0 to 100% against your saved one. Size and position do not matter. The shape does. Scribbles score low and a neat copy scores high.</p>
${T(['Where','Items','Pay'],[
['Street fans','Paper, poster, ticket, album, and a vinyl or CD once you have pressed one','A tip scaled from ×0.6 for a scribble to ×1.4 for a neat signature'],
['Festival sets and tour shows','Any of the eight items','A fee for each item'],
['Pressed vinyl and CD','Records you press','A fee for each item']])}
${FX('fee per item = $10 × (1 + 0.35 × Fame Level) × similarity')}
<p>On the street, about half of the fans ask for an autograph, and the rest just tip. If you have no signature yet, fans only tip. Skipping the item sends the fan away with no tip. Street signings are paid by the tip, not the fee. See ${L('fans')} for tips and thieves, and ${L('festival')} and ${L('tour-shows')} for autographs after a set.</p>
${H2('Pixel style','pixel')}
<p>Each item is drawn as flat pixel art and the ink lands in chunky pixels, so the signature looks like part of the game. The signature is still recorded with full precision.</p>`});
