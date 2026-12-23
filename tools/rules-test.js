/* Security rules test: runs the Firestore + Realtime Database rules in the Firebase emulators and checks that
   players cannot do what they must not (admin writes, other players' data, founder flags, anonymous abuse, forged friend links...).
   Runs in CI before every deploy (.github/workflows/check.yml). By hand it needs Java and a one-off install OUTSIDE the repo, in a scratch folder:
     npm i firebase-tools@13 @firebase/rules-unit-testing@3 firebase@10
     NODE_PATH=$PWD/node_modules npx firebase emulators:exec --only firestore,database --project demo-wf --config <repo>/firebase-rules/firebase.json "node <repo>/tools/rules-test.js"
   Uses fake users only (demo project), never touches the real project. Ports: Firestore 8181, Database 9191. */
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const fs=require('fs');
const RD=process.env.RULES_DIR||require('path').join(__dirname,'..','firebase-rules','current'),FSR=RD+'/firestore.rules',DBR=RD+'/database.rules.json';
const ADMIN='wE6oPZIHYifrqBFxzpPse6ripGY2';
let pass=0,fail=0;
const T=async(name,p)=>{try{await p;pass++;console.log('ok   ',name)}catch(e){fail++;console.log('FAIL ',name,'-',String(e.message).split('\n')[0])}};
(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-wf',firestore:{rules:fs.readFileSync(FSR,'utf8'),host:'127.0.0.1',port:8181},database:{rules:fs.readFileSync(DBR,'utf8'),host:'127.0.0.1',port:9191}});
 const g=uid=>env.authenticatedContext(uid,{firebase:{sign_in_provider:'google.com'}});
 const an=uid=>env.authenticatedContext(uid,{firebase:{sign_in_provider:'anonymous'}});
 const now=Date.now();
 // ---------- Firestore ----------
 const A=g('userAAAAAAAAAA1').firestore(),B=g('userBBBBBBBBBB2').firestore(),AD=g(ADMIN).firestore(),AN=an('anonxxxxxxxx3').firestore(),U=env.unauthenticatedContext().firestore();
 const room={code:'ABCDE',band:'Test',n:1,uid:'anonxxxxxxxx3',t:now};
 await T('rooms: anonymous login can NOT create',assertFails(AN.doc('rooms/ABCDE').set(room)));
 await T('rooms: unauthenticated can NOT create',assertFails(U.doc('rooms/ABCDE').set(room)));
 await T('rooms: google host can create own',assertSucceeds(A.doc('rooms/ABCDE').set({...room,uid:'userAAAAAAAAAA1'})));
 await T('rooms: google host can NOT spoof another uid',assertFails(A.doc('rooms/ABCDF').set({...room,code:'ABCDF',uid:'userBBBBBBBBBB2'})));
 await T('rooms: other player can NOT overwrite',assertFails(B.doc('rooms/ABCDE').set({...room,uid:'userBBBBBBBBBB2'})));
 await T('rooms: non-admin can NOT read',assertFails(A.doc('rooms/ABCDE').get()));
 await T('rooms: admin can read',assertSucceeds(AD.doc('rooms/ABCDE').get()));
 const prof=(extra)=>({a:'Test',h:'',bio:'hi',fame:1,lis:5,t:now,...extra});
 await T('profile: lh3.googleusercontent.com photo accepted',assertSucceeds(A.doc('profiles/userAAAAAAAAAA1').set(prof({p:'https://lh3.googleusercontent.com/a/abc=s96-c'}))));
 await T('profile: evilgoogleusercontent.com photo REFUSED',assertFails(A.doc('profiles/userAAAAAAAAAA1').set(prof({p:'https://evilgoogleusercontent.com/x.png'}))));
 await T('profile: attacker.com photo REFUSED',assertFails(A.doc('profiles/userAAAAAAAAAA1').set(prof({p:'https://attacker.com/googleusercontent.com/'}))));
 await T('profile: border id accepted',assertSucceeds(A.doc('profiles/userAAAAAAAAAA1').set(prof({pb:'holly'}))));
 await T('profile: unknown border REFUSED',assertFails(A.doc('profiles/userAAAAAAAAAA1').set(prof({pb:'<script>'}))));
 await T('profile: border on someone else REFUSED',assertFails(B.doc('profiles/userAAAAAAAAAA1').set(prof({pb:'star'}))));
 await T('profile: empty photo accepted',assertSucceeds(A.doc('profiles/userAAAAAAAAAA1').set(prof({p:''}))));
 await T('profile: write someone else\'s profile refused',assertFails(B.doc('profiles/userAAAAAAAAAA1').set(prof())));
 await T('profile: bio with <script> refused',assertFails(A.doc('profiles/userAAAAAAAAAA1').set(prof({bio:'<script>alert(1)</script>'}))));
 await T('profile: top-songs list with a 500 KB entry REFUSED',assertFails(A.doc('profiles/userAAAAAAAAAA1').set(prof({sg:['x'.repeat(500000)]}))));
 await T('profile: normal top-songs list accepted',assertSucceeds(A.doc('profiles/userAAAAAAAAAA1').set(prof({sg:['Song One|1200','Two|5']}))));
 await T('profile: self-granted founder REFUSED',assertFails(A.doc('profiles/userAAAAAAAAAA1').set(prof({founder:1}))));
 await T('profile: unauthenticated read refused',assertFails(U.doc('profiles/userAAAAAAAAAA1').get()));
 await T('profile: anonymous read refused',assertFails(AN.doc('profiles/userAAAAAAAAAA1').get()));
 const lb={a:'Test',day:1,lis:1,str:1,mon:1,fame:1,sg:1,fol:1,t:now};
 await T('leaderboard: own row accepted',assertSucceeds(A.doc('leaderboard/userAAAAAAAAAA1').set(lb)));
 await T('leaderboard: other player\'s row REFUSED',assertFails(B.doc('leaderboard/userAAAAAAAAAA1').set(lb)));
 await T('leaderboard: self-granted founder flag REFUSED',assertFails(A.doc('leaderboard/userAAAAAAAAAA1').set({...lb,f:1})));
 await T('leaderboard: fame 5000 REFUSED',assertFails(A.doc('leaderboard/userAAAAAAAAAA1').set({...lb,fame:5000})));
 await T('leaderboard: unknown extra field REFUSED',assertFails(A.doc('leaderboard/userAAAAAAAAAA1').set({...lb,admin:true})));
 await T('leaderboard: delete other\'s row REFUSED',assertFails(B.doc('leaderboard/userAAAAAAAAAA1').delete()));
 const gift={to:'userBBBBBBBBBB2',from:'WaveFern',msg:'hi',money:100,streams:0,listeners:0,t:now,claimed:false};
 await T('gifts: player can NOT create',assertFails(A.collection('gifts').doc('g1').set(gift)));
 await T('gifts: admin can create',assertSucceeds(AD.collection('gifts').doc('g1').set(gift)));
 await T('gifts: admin check needs google (anonymous w/ admin uid REFUSED)',assertFails(env.authenticatedContext(ADMIN,{firebase:{sign_in_provider:'anonymous'}}).firestore().collection('gifts').doc('g2').set(gift)));
 await T('gifts: other player can NOT read',assertFails(A.doc('gifts/g1').get()));
 await T('gifts: recipient can NOT raise the amount',assertFails(B.doc('gifts/g1').update({claimed:true,money:99999999})));
 await T('gifts: recipient can claim once',assertSucceeds(B.doc('gifts/g1').update({claimed:true})));
 await T('gifts: second claim REFUSED',assertFails(B.doc('gifts/g1').update({claimed:true})));
 await T('gifts: recipient can NOT delete',assertFails(B.doc('gifts/g1').delete()));
 await T('saves: own save write ok',assertSucceeds(A.doc('saves/userAAAAAAAAAA1').set({code:'FW4-abcdef',day:1,artist:'x',t:now})));
 await T('saves: unsigned FW1- save REFUSED',assertFails(A.doc('saves/userAAAAAAAAAA1').set({code:'FW1-abcdef',day:1,artist:'x',t:now})));
 await T('saves: write other player\'s save REFUSED',assertFails(B.doc('saves/userAAAAAAAAAA1').set({code:'FW4-abcdef',day:1,artist:'x',t:now})));
 await T('saves: read other player\'s save REFUSED',assertFails(B.doc('saves/userAAAAAAAAAA1').get()));
 await T('saves: delete other player\'s save REFUSED',assertFails(B.doc('saves/userAAAAAAAAAA1').delete()));
 await T('leaderboard: list without a limit REFUSED',assertFails(A.collection('leaderboard').get()));
 await T('leaderboard: top 25 accepted',assertSucceeds(A.collection('leaderboard').orderBy('lis','desc').limit(25).get()));
 await T('leaderboard: limit 5001 REFUSED',assertFails(A.collection('leaderboard').limit(5001).get()));
 await T('newsletter: anyone can read (console copy must match)',assertSucceeds(U.collection('newsletter').get()));
 await T('saves: list all saves as player REFUSED',assertFails(B.collection('saves').limit(10).get()));
 await T('saves: admin can read any',assertSucceeds(AD.doc('saves/userAAAAAAAAAA1').get()));
 await T('saves: admin can list (limit 100)',assertSucceeds(AD.collection('saves').limit(100).get()));
 await T('redeem: first player creates the code',assertSucceeds(A.doc('redeem/disbimpcustomcar2911').set({uid:'userAAAAAAAAAA1',t:now})));
 await T('redeem: second player REFUSED (already used)',assertFails(B.doc('redeem/disbimpcustomcar2911').set({uid:'userBBBBBBBBBB2',t:now})));
 await T('redeem: holder can NOT overwrite or delete',assertFails(A.doc('redeem/disbimpcustomcar2911').set({uid:'userAAAAAAAAAA1',t:now})));
 await T('redeem: other codes REFUSED',assertFails(A.doc('redeem/other').set({uid:'userAAAAAAAAAA1',t:now})));
 await T('founders: player can NOT self-add',assertFails(A.doc('founders/userAAAAAAAAAA1').set({a:'x',d:1,t:now})));
 const P=(h)=>({a:'Test',h,bio:'hi',fame:1,lis:5,t:now}),UD=(uid)=>({uid,t:now});
 const claim=(db,uid,name,old)=>{const b=db.batch();b.set(db.doc('usernames/'+name),UD(uid));b.set(db.doc('profiles/'+uid),P(name));if(old)b.delete(db.doc('usernames/'+old));return b.commit()};
 await T('usernames: bare create without a profile write REFUSED (anti-squat)',assertFails(A.doc('usernames/squat1').set(UD('userAAAAAAAAAA1'))));
 await T('usernames: claim free name with matching profile ok',assertSucceeds(claim(A,'userAAAAAAAAAA1','alice')));
 await T('usernames: a second name without releasing the first REFUSED (anti-squat)',assertFails(claim(A,'userAAAAAAAAAA1','alice2')));
 await T('usernames: rename that releases the old name ok',assertSucceeds(claim(A,'userAAAAAAAAAA1','alice3','alice')));
 await T('usernames: claim name for another uid REFUSED',assertFails(claim(B,'userAAAAAAAAAA1','bob')));
 await T('usernames: take an existing name REFUSED',assertFails(claim(B,'userBBBBBBBBBB2','alice3')));
 await T('usernames: claim whose profile names a different handle REFUSED',assertFails((()=>{const b=B.batch();b.set(B.doc('usernames/carol'),UD('userBBBBBBBBBB2'));b.set(B.doc('profiles/userBBBBBBBBBB2'),P('dave'));return b.commit()})()));
 await T('usernames: delete other\'s name REFUSED',assertFails(B.doc('usernames/alice3').delete()));
 await env.withSecurityRulesDisabled(async c=>{await c.firestore().doc('profiles/userCCCCCCCCCC3').set(P('legacy'))});
 await T('usernames: old profile reserving its own existing name ok (fsClaim path)',assertSucceeds(claim(g('userCCCCCCCCCC3').firestore(),'userCCCCCCCCCC3','legacy')));
 await T('newsletter: anyone can read',assertSucceeds(U.doc('newsletter/some-post').get()));
 await T('newsletter: player can NOT write',assertFails(A.doc('newsletter/some-post').set({t:'x',d:'2026-11-19',b:'x',c:now})));
 await T('newsletter: admin can write',assertSucceeds(AD.doc('newsletter/some-post').set({t:'x',d:'2026-11-19',b:'x',c:now})));
 await T('unknown collection: read+write REFUSED (even admin)',assertFails(AD.doc('secrets/x').set({a:1})));
 // ---------- Realtime Database ----------
 const dbA=g('userAAAAAAAAAA1').database(),dbB=g('userBBBBBBBBBB2').database(),dbAN=an('anonxxxxxxxx3').database(),dbU=env.unauthenticatedContext().database();
 const TS={'.sv':'timestamp'};
 await T('rtdb: root read refused',assertFails(dbA.ref('/').get()));
  // v55.52.15: nobody can store or grant themselves items, borders, money, crates or rewards in the Realtime Database (all game progress lives in the player's own save, never here)
 for(const [n,path,val] of [['inventory','inv/userAAAAAAAAAA1',{xm_tree:5}],['profile border','users/userAAAAAAAAAA1/borders',{star:1}],['currency','wallet/userAAAAAAAAAA1',999999],['crates','crates/userAAAAAAAAAA1/x',1],['rewards','rewards/userAAAAAAAAAA1',{a:1}],['inside f/p own profile','f/p/userAAAAAAAAAA1/inv',{a:1}],['inside f/u own node','f/u/userAAAAAAAAAA1/money',5]])
  await T('rtdb: google can NOT write '+n,assertFails(dbA.ref(path).set(val)));
 await T('rtdb: anonymous can NOT write presence',assertFails(dbAN.ref('f/s/anonxxxxxxxx3').set(TS)));
 await T('rtdb: google can write own presence stamp',assertSucceeds(dbA.ref('f/s/userAAAAAAAAAA1').set(TS)));
 await T('rtdb: google can NOT write another uid\'s stamp',assertFails(dbB.ref('f/s/userAAAAAAAAAA1').set(TS)));
 await T('rtdb: anonymous can NOT claim a username',assertFails(dbAN.ref().update({'f/n/squat':'anonxxxxxxxx3','f/u/anonxxxxxxxx3/t':TS})));
 await T('rtdb: google can claim a username',assertSucceeds(dbA.ref().update({'f/n/alice':'userAAAAAAAAAA1','f/u/userAAAAAAAAAA1/t':TS})));
 await T('rtdb: second claim of same username REFUSED',assertFails(dbB.ref().update({'f/n/alice':'userBBBBBBBBBB2','f/u/userBBBBBBBBBB2/t':TS})));
 await T('rtdb: claim a username for another uid REFUSED',assertFails(dbB.ref().update({'f/n/bobby':'userAAAAAAAAAA1','f/u/userBBBBBBBBBB2/t':TS})));
 await T('rtdb: read another user\'s private node refused',assertFails(dbB.ref('f/u/userAAAAAAAAAA1').get()));
 await T('rtdb: read other user\'s friend inbox refused',assertFails(dbB.ref('f/q/userAAAAAAAAAA1').get()));
 await T('rtdb: unauthenticated read of handle refused',assertFails(dbU.ref('f/n/alice').get()));
 await T('rtdb: anonymous read of handle refused',assertFails(dbAN.ref('f/n/alice').get()));
 await T('rtdb: google can read a handle',assertSucceeds(dbB.ref('f/n/alice').get()));
 await T('rtdb: forge friend link without a request REFUSED',assertFails(dbB.ref('f/l/userBBBBBBBBBB2/userAAAAAAAAAA1').set(true)));
 await T('rtdb: forge friend link on someone else\'s list REFUSED',assertFails(dbB.ref('f/l/userAAAAAAAAAA1/userBBBBBBBBBB2').set(true)));
 await T('rtdb: room create by google host (h:{u,t})',assertSucceeds(dbA.ref('r/ABCDE').set({h:{u:'userAAAAAAAAAA1',t:TS}})));
 await T('rtdb: anonymous can NOT create a room',assertFails(dbAN.ref('r/ABCDF').set({h:{u:'anonxxxxxxxx3',t:TS}})));
 await T('rtdb: room with host uid of someone else REFUSED',assertFails(dbB.ref('r/ABCDG').set({h:{u:'userAAAAAAAAAA1',t:TS}})));
 await T('rtdb: room with extra junk under h REFUSED (new)',assertFails(dbB.ref('r/ABCDH').set({h:{u:'userBBBBBBBBBB2',t:TS,junk:'x'.repeat(5000)}})));
 await T('rtdb: room code not 5 chars REFUSED',assertFails(dbB.ref('r/abc').set({h:{u:'userBBBBBBBBBB2',t:TS}})));
 await T('rtdb: non-host can NOT overwrite a room',assertFails(dbB.ref('r/ABCDE/h').set({u:'userBBBBBBBBBB2',t:TS})));
 await T('rtdb: guest can write own slot',assertSucceeds(dbB.ref('r/ABCDE/u/userBBBBBBBBBB2').set({o:1})));
 await T('rtdb: guest can NOT write another guest\'s slot',assertFails(dbB.ref('r/ABCDE/u/userAAAAAAAAAA1').set({o:1})));
 await T('rtdb: guest oversize message REFUSED',assertFails(dbB.ref('r/ABCDE/u/userBBBBBBBBBB2/m').set('x'.repeat(20001))));
 await T('rtdb: guest can NOT read other guests\' slots',assertFails(dbB.ref('r/ABCDE/u').get()));
 await T('rtdb: host can read guests\' slots',assertSucceeds(dbA.ref('r/ABCDE/u').get()));
 await T('rtdb: host can write room info i',assertSucceeds(dbA.ref('r/ABCDE/i').set({b:'Band',n:1,k:'gt'})));
 await T('rtdb: host room info with extra field REFUSED',assertFails(dbA.ref('r/ABCDE/i').set({b:'Band',n:1,k:'gt',junk:'x'.repeat(5000)})));
 await T('rtdb: guest can NOT write room info i',assertFails(dbB.ref('r/ABCDE/i').set({b:'x',n:1,k:'gt'})));
 await T('rtdb: host can write relay d/guest',assertSucceeds(dbA.ref('r/ABCDE/d/userBBBBBBBBBB2/p/fb-userAAAAAAAAAA1').set('1,2,3')));
 await T('rtdb: guest can NOT write host relay d/',assertFails(dbB.ref('r/ABCDE/d/userBBBBBBBBBB2/p/fb-userAAAAAAAAAA1').set('9,9,9')));
 // v55.52.27: the host relay d/ has a fixed shape, so it cannot carry anything else or be used as storage
 await T('rtdb: host relay c clock string ok',assertSucceeds(dbA.ref('r/ABCDE/d/userBBBBBBBBBB2/c').set('12,10.50')));
 await T('rtdb: host relay m/l/e entries ok',assertSucceeds(dbA.ref('r/ABCDE/d/userBBBBBBBBBB2').update({'m/fb-userAAAAAAAAAA1':'{"a":1}','l/fb-userAAAAAAAAAA1':'{"hair":1}','e/-Nabc123':'{"t":"x"}'})));
 await T('rtdb: host relay unknown field REFUSED',assertFails(dbA.ref('r/ABCDE/d/userBBBBBBBBBB2/inv').set({xm_tree:5})));
 await T('rtdb: host relay oversize entry REFUSED',assertFails(dbA.ref('r/ABCDE/d/userBBBBBBBBBB2/l/fb-userAAAAAAAAAA1').set('x'.repeat(4001))));
 await T('rtdb: host relay plain string in place of entries REFUSED',assertFails(dbA.ref('r/ABCDE/d/userBBBBBBBBBB2/m').set('x'.repeat(3000))));
 await T('rtdb: host relay bad guest key REFUSED',assertFails(dbA.ref('r/ABCDE/d/a-b/c').set('1')));
 await T('rtdb: no unlisted top-level key can be created',assertFails(dbA.ref('anything').set(1)));
 await T('rtdb: no unlisted key under f',assertFails(dbA.ref('f/inv').set({a:1})));
 await T('rtdb: blocked list key too short for a uid',assertFails(dbA.ref('f/b/userAAAAAAAAAA1/ab').set('x')));
 await T('rtdb: blocked list entry with a real uid ok',assertSucceeds(dbA.ref('f/b/userAAAAAAAAAA1/userBBBBBBBBBB2').set('Bob')));
 await T('rtdb: guest slot e key too long REFUSED',assertFails(dbB.ref('r/ABCDE/u/userBBBBBBBBBB2/e/'+'k'.repeat(41)).set('x')));
 await dbB.ref('r/ABCDE/u/userBBBBBBBBBB2/e/k1').set('hello');
 await T('rtdb: host can NOT write into a guest slot',assertFails(dbA.ref('r/ABCDE/u/userBBBBBBBBBB2/m').set('forged')));
 await T('rtdb: host can NOT overwrite a guest slot',assertFails(dbA.ref('r/ABCDE/u/userBBBBBBBBBB2').set({o:1})));
 await T('rtdb: host can NOT add a relay entry for a guest',assertFails(dbA.ref('r/ABCDE/u/userBBBBBBBBBB2/e/k2').set('forged')));
 await T('rtdb: host can remove a guest relay entry e/',assertSucceeds(dbA.ref('r/ABCDE/u/userBBBBBBBBBB2/e/k1').remove()));
 await T('rtdb: host can NOT replace room with guest data',assertFails(dbA.ref('r/ABCDE').set({h:{u:'userAAAAAAAAAA1',t:TS},u:{userBBBBBBBBBB2:{m:'forged'}}})));
 await T('rtdb: host can delete the room',assertSucceeds(dbA.ref('r/ABCDE').remove()));
 // v56.0.4: email/password accounts. Verified = allowed like Google; unverified = refused everywhere; never admin.
 const pw=(uid,ver)=>env.authenticatedContext(uid,{email_verified:ver,firebase:{sign_in_provider:'password'}});
 const PV=pw('userPPPPPPPPPP4',true),PU=pw('userUUUUUUUUUU5',false),PVf=PV.firestore(),PUf=PU.firestore(),PVd=PV.database(),PUd=PU.database();
 await T('email: verified account can write own save',assertSucceeds(PVf.doc('saves/userPPPPPPPPPP4').set({code:'FW4-abcdef',day:1,artist:'x',t:now})));
 await T('email: UNVERIFIED account can NOT write own save',assertFails(PUf.doc('saves/userUUUUUUUUUU5').set({code:'FW4-abcdef',day:1,artist:'x',t:now})));
 await T('email: verified account can NOT write another player\'s save',assertFails(PVf.doc('saves/userAAAAAAAAAA1').set({code:'FW4-abcdef',day:1,artist:'x',t:now})));
 await T('email: verified account is NOT admin',assertFails(PVf.doc('saves/userAAAAAAAAAA1').get()));
 await T('email: UNVERIFIED account can NOT read profiles',assertFails(PUf.doc('profiles/userAAAAAAAAAA1').get()));
 await T('rtdb: verified email account can write own presence stamp',assertSucceeds(PVd.ref('f/s/userPPPPPPPPPP4').set(TS)));
 await T('rtdb: UNVERIFIED email account can NOT write presence',assertFails(PUd.ref('f/s/userUUUUUUUUUU5').set(TS)));
 await T('rtdb: UNVERIFIED email account can NOT read friends data',assertFails(PUd.ref('f/l/userUUUUUUUUUU5').get()));
 await T('saves: player can delete their own save',assertSucceeds(A.doc('saves/userAAAAAAAAAA1').delete()));
 // ---------- Delete account (acctDelete in 86-vault-cloud.js): everything it removes must be allowed for the owner and nobody else ----------
 {const D='userDDDDDDDDDD7',E='userEEEEEEEEEE8',dd=g(D),dbD=dd.database(),fsD=dd.firestore(),dbE=g(E).database(),n7=Date.now();
 await env.withSecurityRulesDisabled(async c=>{await c.database().ref('f').update({['n/dname']:D,['n/ename']:E,['p/'+D]:{h:'dname',t:n7},['l/'+D+'/'+E]:true,['l/'+E+'/'+D]:true,['q/'+D+'/'+E]:{h:'ename',t:n7},['i/'+D+'/'+E]:{c:'ABCDE',b:'x',nm:'x',t:n7},['k/'+D+'/'+E]:{nm:'x',t:n7},['b/'+D+'/'+E]:'x',['s/'+D]:n7,['u/'+D]:{t:n7}});
  const f=c.firestore();await f.doc('profiles/'+D).set({h:'dname'});await f.doc('usernames/dname').set({uid:D,t:n7});await f.doc('leaderboard/'+D).set({a:'x'});await f.doc('saves/'+D).set({code:'FW4-x'})});
 for(const p of ['profiles/'+D,'usernames/dname','leaderboard/'+D,'saves/'+D]){await T('delete account: other player can NOT delete '+p,assertFails(B.doc(p).delete()));await T('delete account: owner deletes '+p,assertSucceeds(fsD.doc(p).delete()))}
 for(const p of ['l/'+E+'/'+D,'l/'+D+'/'+E,'q/'+D+'/'+E,'i/'+D+'/'+E,'k/'+D+'/'+E,'b/'+D,'p/'+D,'n/dname','s/'+D,'u/'+D])await T('delete account: owner deletes f/'+p,assertSucceeds(dbD.ref('f/'+p).remove()));
 // friend requests carry the sender's own username only
 const TS=require('firebase/compat/app').default.database.ServerValue.TIMESTAMP;
 await T('friend request with someone else\'s username REFUSED',assertFails(dbE.ref('f').update({['q/'+D+'/'+E]:{h:'dname2',t:TS},['s/'+E]:TS})));
 await T('friend request with your own username accepted',assertSucceeds(dbE.ref('f').update({['q/'+D+'/'+E]:{h:'ename',t:TS},['s/'+E]:TS})))}
 console.log(`\n${pass} passed, ${fail} failed`);
 await env.cleanup();process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
