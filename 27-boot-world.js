/* ---------- boot, part 1: build the world ----------
   Boot is five files in a row (27-boot-world, 27-boot-city, 27-boot-mesh, 27-boot-cars, 27-boot) so the browser can draw the loading screen between them
   instead of freezing for one long step. Order matters; nothing else may load between them.
   v41.1.0: each build step runs on its own, so one broken part of the world is logged (and named in the warning bar)
   instead of stopping the whole game from starting. Without the 3D library nothing can be built, so that still fails loudly. */
if(typeof THREE=='undefined'||typeof scene=='undefined')throw new Error('3D engine did not start');
function bootSteps(list){list.forEach(([f,run])=>{try{run()}catch(e){fwSoftErr(e,f)}})}
bootSteps([['buildHouse',()=>buildHouse()],['buildHouseX',()=>buildHouseX()],['buildWorld',()=>buildWorld()],['buildHomes',()=>buildHomes()],['buildInteriors',()=>buildInteriors()],['buildNPCs',()=>buildNPCs()]]);
