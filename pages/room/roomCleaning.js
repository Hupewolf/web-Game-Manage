/* Rác sinh theo đồng hồ game, tối đa 4 chiếc. Giữ dữ liệu roomClean cũ để migrate. */
const RoomCleaning = (() => {
 const spots=[[765,923,-16],[1215,948,27],[1481,838,-12],[580,910,39],[1058,911,-25],[1546,888,12],[900,850,20],[1376,881,-30]];
 let picked=null,drag=null,fxTimer=0;
 const token=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
 const validToken=t=>typeof t==='string'&&/^[a-z0-9-]{5,80}$/.test(t);
 function viewing(){return typeof FriendVisits!=='undefined'&&FriendVisits.active()}
 function visibleOwner(){return viewing()?FriendVisits.viewState():resident}
 function visibleNow(){return viewing()?FriendVisits.targetNow():GameTestClock.now()}
 function interactive(){return viewing()?FriendVisits.canHelp():sceneName()==='room'}
 function state(owner,now=GameTestClock.now()){
  let d=owner.roomClean;
  if(!d||typeof d!=='object')d=owner.roomClean={level:0,checkedAt:now};
  if(!Array.isArray(d.trash)){
   d.trash=Array.from({length:Math.max(0,Math.min(GAME_TEST_CONFIG.DIRT_MAX,Math.floor(Number(d.level)||0)))},(_,i)=>i);
  }
  d.trash=[...new Set(d.trash.filter(i=>Number.isInteger(i)&&i>=0&&i<spots.length))].slice(0,GAME_TEST_CONFIG.DIRT_MAX);
  d.level=d.trash.length;
  const old=d.tokens&&typeof d.tokens==='object'?d.tokens:{};d.tokens=Object.fromEntries(d.trash.map(id=>[id,validToken(old[id])?old[id]:token()]));
  if(!Number.isFinite(d.checkedAt)||d.checkedAt>now)d.checkedAt=now;
  return d;
 }
 function accrue(owner,now=GameTestClock.now()){
  const d=state(owner,now),old=d.level,step=Math.max(1,GAME_TEST_CONFIG.DIRT_INTERVAL_MS),count=Math.max(0,Math.floor((now-d.checkedAt)/step));
  if(count){for(let i=0;i<Math.min(count,GAME_TEST_CONFIG.DIRT_MAX-old);i++){const free=spots.map((_,j)=>j).filter(j=>!d.trash.includes(j));const id=free[Math.floor(Math.random()*free.length)];d.trash.push(id);d.tokens[id]=token()}d.checkedAt+=count*step}
  d.level=d.trash.length;return {level:d.level,changed:d.level!==old};
 }
 function discard(owner,id,now=GameTestClock.now()){
  const d=state(owner,now);if(!d.trash.includes(id))return false;
  d.trash=d.trash.filter(x=>x!==id);delete d.tokens[id];d.level=d.trash.length;d.checkedAt=now;return true;
 }
 function pieces(d,enabled=true){return d.trash.map(id=>{const [x,y,r]=spots[id];return '<button type="button" class="room-trash-piece paper-'+id%3+(picked===id?' picked':'')+'" data-trash="'+id+'" '+(enabled?'':'disabled')+' aria-label="Nhặt rác '+(id+1)+'" style="left:'+x+'px;top:'+y+'px;--turn:'+r+'deg"><img src="'+TRASH_ART[['paper','can','wrapper'][id%3]]+'" alt="" draggable="false"></button>'}).join('')}
 function html(owner=resident,visitor=false,enabled=true){
  if(!visitor&&!tutorialFinished())return '';
  if(!visitor)accrue(owner);
  const d=state(owner,visitor?visibleNow():GameTestClock.now());
  return '<div class="room-trash-layer"><div class="room-trash-pieces">'+pieces(d,enabled)+'</div><button class="room-trash-bin" data-action="trash-bin" '+(enabled?'':'disabled')+' aria-label="Thùng rác, '+d.level+' mẩu rác"><img src="'+TRASH_ART.bin+'" alt="" draggable="false"></button></div>';
 }
 function paint(){
  const layer=layout.querySelector('.room-trash-layer');if(drag&&drag.el.isConnected===false){drag=null;picked=null}if(!layer||drag)return;
  const owner=visibleOwner();if(!owner)return;const d=state(owner,visibleNow());if(!d.trash.includes(picked))picked=null;
  layer.querySelector('.room-trash-pieces').innerHTML=pieces(d,interactive());
  layer.querySelector('.room-trash-bin').setAttribute('aria-label','Thùng rác, '+d.level+' mẩu rác');
  layer.classList.toggle('has-picked',picked!==null);
 }
 function tick(){if(!tutorialFinished())return;const d=accrue(resident);if(d.changed){saveResident();if(!viewing())paint()}}
 function animateDiscard(id){
  const box=layout.querySelector('.room-trash-layer'),piece=box?.querySelector('[data-trash="'+id+'"]'),bin=box?.querySelector('.room-trash-bin');
  picked=null;
  if(piece&&bin){
   const from=piece.getBoundingClientRect(),to=bin.getBoundingClientRect(),s=stage.getBoundingClientRect().width/1920||1;
   piece.classList.remove('picked');piece.classList.add('throwing');piece.style.setProperty('--throw-x',(to.left+to.width/2-from.left-from.width/2)/s+'px');piece.style.setProperty('--throw-y',(to.top+to.height*.18-from.top-from.height/2)/s+'px');
   bin.classList.add('catching');clearTimeout(fxTimer);fxTimer=setTimeout(()=>{bin.classList.remove('catching');paint()},320);
   box.classList.remove('has-picked');
  }else paint();
 }
 function throwPiece(id){
  if(viewing()){
   if(!FriendVisits.canHelp())return false;
   FriendVisits.clean(id);return true;
  }
  if(sceneName()!=='room'||!tutorialFinished()||!discard(resident,id))return false;
  saveResident();animateDiscard(id);return true
 }
 function bin(){if(picked!==null)throwPiece(picked);else notify('Nhặt hoặc kéo một mẩu rác vào thùng nhé.')}
 function isBin(x,y){const r=layout.querySelector('.room-trash-bin')?.getBoundingClientRect();return !!r&&x>=r.left-12&&x<=r.right+12&&y>=r.top-18&&y<=r.bottom+12}
 document.addEventListener('pointerdown',e=>{
  const el=e.target.closest?.('[data-trash]');if(!el||el.disabled||e.button!==0||!tutorialFinished()||currentModal||skinUI.editing||!interactive())return;
  const id=Number(el.dataset.trash);if(!state(visibleOwner(),visibleNow()).trash.includes(id))return;
  e.preventDefault();picked=id;const p=stage.getBoundingClientRect();drag={id,el,pointer:e.pointerId,x:e.clientX,y:e.clientY,s:p.width/1920||1,moved:false};
  el.classList.add('picked');el.setPointerCapture?.(e.pointerId);
  layout.querySelector('.room-trash-layer')?.classList.add('has-picked')
 });
 document.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  const dx=(e.clientX-drag.x)/drag.s,dy=(e.clientY-drag.y)/drag.s;if(Math.hypot(dx,dy)>8)drag.moved=true;
  if(!drag.moved)return;
  drag.el.classList.add('dragging');drag.el.style.setProperty('--dx',dx+'px');drag.el.style.setProperty('--dy',dy+'px');
  layout.querySelector('.room-trash-bin')?.classList.toggle('over',isBin(e.clientX,e.clientY));
 });
 function finish(e,cancel=false){
  if(!drag||drag.pointer!==e.pointerId)return;
  const d=drag;drag=null;layout.querySelector('.room-trash-bin')?.classList.remove('over');
  if(!cancel&&d.moved&&isBin(e.clientX,e.clientY)){throwPiece(d.id);return}
  if(cancel||d.moved)picked=null;paint();
 }
 document.addEventListener('pointerup',e=>finish(e));document.addEventListener('pointercancel',e=>finish(e,true));
 document.addEventListener('click',e=>{const el=e.target.closest?.('[data-trash]');if(!el||el.disabled||e.detail!==0||!interactive())return;picked=Number(el.dataset.trash);paint()});
 function reset(){picked=null;drag=null;clearTimeout(fxTimer)}
 function dragging(){return !!drag}
 return {state,accrue,discard,html,tick,bin,paint,animateDiscard,reset,dragging,validToken}
})();
