/* v56.0.152: while the Gphone is open your 3D player holds it: right arm comes up, a small phone model sits in the hand,
   head tilts down to look at it, and it all eases back when the phone closes. Selfie camera uses the left arm (phCamPose raises it).
   Runs after the walk/idle arm code each frame (wraps update, outermost), blends from the current pose so walking still swings the free arm.
   Phone and pose live on P.arms/P.mesh, so outfits and rebuilds (refresh) are fine. Not synced to other players (would need a field in the 161 'st' packet). */
(function(){
 let k=0,mk=null,hd=null;
 const mkPhone=arm=>{if(arm.userData.hold)return arm.userData.hold;const g=new THREE.Group(),M=(w,h,d,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c}));return m};
  const b=M(.2,.34,.035,0x15151a),s=M(.17,.29,.01,0x7fd6ff);s.position.z=-.02;g.add(b,s);
  g.position.set(0,-.5,.02);g.visible=false;arm.add(g);arm.userData.hold=g;return g};
 const headOf=m=>m&&m.children.find(c=>c.isGroup&&Math.abs(c.position.y-1.4)<.01);
 const u0=update;update=function(dt){const r=u0.apply(this,arguments);
  try{const on=typeof mode!='undefined'&&mode=='phone'&&!!document.getElementById('ph')&&P.mesh&&P.arms&&P.arms.length==2;
   const t=on?1:0;k+=(t-k)*(1-Math.exp(-dt*9));if(Math.abs(t-k)<.004)k=t;
   if(P.mesh!==mk){mk=P.mesh;hd=headOf(mk)}
   if(k>0&&P.mesh){const self=typeof PH!='undefined'&&!!PH.camOn&&PH.cam=='self',a=P.arms[self?0:1],ph=mkPhone(a);
    const tx=self?-2.5:-1.3;a.rotation.x+=(tx-a.rotation.x)*k;a.rotation.z+=((self?-.1:.12)-a.rotation.z)*k;
    ph.rotation.x=(self?2.5:1.3)+.35;ph.visible=true;
    P.arms.forEach(o=>{if(o!==a&&o.userData.hold)o.userData.hold.visible=false});
    if(hd){hd.rotation.x=.3*k;hd.rotation.z=.08*k}}
   else if(P.arms){P.arms.forEach(o=>{if(o.userData.hold)o.userData.hold.visible=false});if(hd&&hd.rotation.x){hd.rotation.x=0;hd.rotation.z=0}}
  }catch(e){}
  return r};
})();
