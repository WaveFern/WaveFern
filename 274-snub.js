/* ---------- v56.0.x: bigger artists snub unknown players ----------
   When you start a chat (startChat) with an artist whose monthly listeners are far above yours, they answer your first text with a put-down
   ("who are you?") instead of an offer (never before you text them). Tier 1 (3x to 10x your size): a cool first line, then chat goes on as normal.
   Tier 2 (10x to 60x) and 3 (60x+): the opener is a snub and every reply you send gets another one, until you grow
   under the 10x gap (or they stop answering after 3 snubs). Famous players (small gap) are not touched.
   Saved fields: m.snub (tier at first contact), m.sn (snubs sent). Old saves have neither. */
(function(){
if(typeof startChat!='function'||typeof reply!='function')return;
const T1=[['who are you?','sorry, do I know you?','I do not think we have met. who is this?','er, who are you again?','have we met? I get a lot of messages.'],
 ['who are you?? never heard of you.','you want a collab with me? who even are you?','{lis} listeners? that is cute. no thanks.','I do not do collabs with people I have never heard of.','lol who gave you my inbox?']],
 T2=['come back when people know your name.','you are really out here messaging me with {lis} listeners?','my manager would laugh at this one.','seen. do not message me again.','not a chance. do some shows first.','who are you, again? genuinely.'],
 T3=['who are you?','I do not know you and I do not want to.','wow. the confidence. no.','who let you in my DMs?','my cat has more listeners than you. bye.'],
 OP=[['hey. who are you?','sorry, do I know you? {lis} listeners and you are messaging me?'],
 ['who are you?? how did you get my messages.','{lis} listeners? come back when you have a real following.','lol. who are you, exactly?']];
const gap=a=>{const L=Math.max(S.listeners||0,1);return(a[2]||1)/L},tier=g=>g>=60?3:g>=10?2:g>=3?1:0,
 say1=(m,l)=>{const a=ART[m.a];m.log.push({f:'a',t:deco(a,fill(pick(l),ctxOf(m))),d:S.day});m.unread=1};
{const sc=startChat;startChat=function(i){const r=sc.apply(this,arguments);try{const a=ART[i],m=S.msgs[S.msgs.length-1];
 if(m&&m.a===i&&a&&(S.listeners||0)<1e9){const t=tier(gap(a));if(t){m.snub=t;m.sn=0;m.want=0;pcR()}}}catch(e){console.error('snub',e)}return r}}
/* v56.0.x: they stay quiet until you text them; their put-down is the automatic answer to your first message */
{const rp=reply;reply=function(m,t){try{if(m&&m.a!==undefined&&!m.blocked&&m.snub&&m.state==0&&Array.isArray(m.log)){
 const g=gap(ART[m.a]),n=m.sn||0;
 if(n==0&&g>=3){m.sn=1;m.want=0;m.stage=0;say1(m,g<10?T1[0]:OP[g>=60?1:0]);return}
 if(g>=10){m.sn=n+1;m.want=0;m.stage=0;
  if(m.sn<=3){say1(m,m.sn==2?T1[1]:(g>=60?T3:T2))}
  return}}}catch(e){console.error('snub reply',e)}return rp.apply(this,arguments)}}
})();
