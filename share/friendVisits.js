/* Read-only room visits. Only a small public room snapshot and help messages
   travel through the existing MockAPI inbox, never private inventory/documents. */
const FriendVisits=(()=>{
 const PUBLIC='room_public_v1',HELP='room_help_v1',DAY=86400000;
 let list=[],loading=false,listError='',filter='',visit=null,entering=false,enteringId='',helping=false,refreshing=false;
 let apiPromise,feedUntil=0;
 const api=()=>apiPromise??=import('./accountApi.js');
 const inbox=u=>Array.isArray(u?.inbox)?u.inbox:[];
 const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
 const idOf=u=>String(u?.id??'');
 const userId=()=>idOf(accountNow());
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,Math.floor(Number(n)||0)));
 const goodDate=d=>roomValidDay(d);
 const token=t=>typeof t==='string'&&/^[-a-z0-9]{5,80}$/.test(t);
 const roomEntry=(records,id)=>records.filter(x=>x?.type===PUBLIC&&String(x.ownerId)===id&&x.room&&typeof x.room==='object').sort((a,b)=>(Number(b.updatedAt)||0)-(Number(a.updatedAt)||0))[0]||null;
 function offsetOf(room){return clamp(room?.offsetDays,0,36500)}
 function nowFor(room){return Date.now()+offsetOf(room)*DAY}
 function dayFor(room){return GameTestClock.day(nowFor(room))}
 function cleanFish(raw,day){
  const f=raw||{};
  return {publicId:token(f.publicId)?f.publicId:'unavailable',alive:f.alive!==false,startedOn:goodDate(f.startedOn)?f.startedOn:day,last:goodDate(f.last)?f.last:'',diedOn:goodDate(f.diedOn)?f.diedOn:'',days:clamp(f.days,0,100000)};
 }
 function snapshot(owner=resident){
  const d=RoomCleaning.state(owner),l=lifeState(owner);
  const equipped=skinState(owner).equipped;
  return {skins:Object.fromEntries(SKIN_SLOTS.map(s=>[s.id,equipped[s.id]||'original'])),fish:cleanFish(l.fish,roomDay()),plantDays:clamp(l.plant.days,0,100000),
   trash:d.trash.map(slot=>({slot,uid:d.tokens[slot]})),offsetDays:GameTestClock.offset(),night:!!night,timeMode:sceneTimeMode==='realtime'?'realtime':'fixed'};
 }
 function validHelp(e,id){
  return e&&e.type===HELP&&typeof e.id==='string'&&/^room-help-[a-z0-9-]{5,95}$/.test(e.id)&&String(e.toId)===id&&String(e.fromId||'')!==id&&!!e.fromId&&token(e.token)&&Number.isFinite(e.at)&&
   (e.kind==='feed'&&goodDate(e.day)||e.kind==='clean'&&Number.isInteger(e.slot)&&e.slot>=0&&e.slot<8);
 }
 function helpEvents(records,id){return records.filter(e=>validHelp(e,id)).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))}
 // A valid feed from before a locally computed missed-day death may arrive later.
 // Replaying in date order recovers only the same pair of fish and only a day
 // on which the fish was actually still alive. Never revive a genuinely dead pair.
 function applyHelp(owner,e,day=roomDay(),now=GameTestClock.now()){
  if(e.kind==='clean'){
   const d=RoomCleaning.state(owner,now);
   return d.tokens[e.slot]===e.token&&RoomCleaning.discard(owner,e.slot,now);
  }
  const f=lifeState(owner,day).fish;
  if(f.publicId!==e.token||e.day>day||e.day<f.startedOn||f.last&&f.last>=e.day)return false;
  const prior=goodDate(f.last)&&f.last>=f.startedOn?GameTestClock.dayIndex(f.last):GameTestClock.dayIndex(f.startedOn)-1;
  if(GameTestClock.dayIndex(e.day)-prior>GAME_TEST_CONFIG.FISH_MISSED_DAYS)return false;
  if(!f.alive&&(!goodDate(f.diedOn)||e.day>=f.diedOn))return false;
  f.alive=true;f.diedOn='';f.last=e.day;f.days=Math.min(100000,f.days+1);return true;
 }
 function applyIncoming(records){
  if(!tutorialFinished())return {changed:false,handled:[]};
  const id=userId(),owner=resident,seen=new Set(Array.isArray(owner.friendHelpSeen)?owner.friendHelpSeen:[]);
  let changed=false,count=0;const handled=[];
  for(const e of helpEvents(records,id)){
   handled.push(e.id);
   if(seen.has(e.id))continue;
   seen.add(e.id);
   if(applyHelp(owner,e)){changed=true;count++}
  }
  if(handled.length){
   owner.friendHelpSeen=[...seen].slice(-500);
   if(lifeReconcileFish(owner))changed=true;
   saveResident();
  }
  if(changed){
   if(sceneName()==='room'&&!skinUI.editing){
    RoomCleaning.paint();lifeMount();
    if(currentModal==='room-life-fish')showModal(currentModal);
   }
   if(count)notify('Bạn bè vừa giúp chăm sóc phòng của bạn!');
  }
  return {changed,handled}
 }
 async function syncOwn(server){
  if(!tutorialFinished()||idOf(server)!==userId())return;
  const id=userId(),records=inbox(server),result=applyIncoming(records),room=snapshot(),old=roomEntry(records,id);
  if(!result.handled.length&&old&&JSON.stringify(old.room)===JSON.stringify(room))return;
  const a=await api(),next=records.filter(x=>!(x?.type===PUBLIC&&String(x.ownerId)===id)&&!result.handled.includes(x?.id));
  const pub={id:'room-public-'+id,type:PUBLIC,ownerId:id,updatedAt:Date.now(),room};
  next.push(pub);
  const res=await a.putAccount(id,{inbox:next});
  if(!res.ok)throw Error('Chưa đồng bộ được phòng.');
  const saved=await res.json();
  if(JSON.stringify(roomEntry(inbox(saved),id)?.room)!==JSON.stringify(room))throw Error('MockAPI chưa lưu được phòng.');
  if(userId()===id){const u=accountNow();u.inbox=inbox(saved);localStorage.setItem('currentUser',JSON.stringify(u))}
 }
 // Only retain whitelisted fields. Never retain a friend's entire account object.
 function accountCard(u){const id=idOf(u);return {id,name:String(u?.name||u?.username||'Cư dân BCN').slice(0,80),published:!!roomEntry(inbox(u),id)}}
 function readView(u){
  const id=idOf(u),pub=roomEntry(inbox(u),id),raw=pub?.room||{},now=nowFor(raw),day=GameTestClock.day(now);
  const fish=cleanFish(raw.fish,day),safeTrash=Array.isArray(raw.trash)?raw.trash.filter(x=>x&&Number.isInteger(x.slot)&&x.slot>=0&&x.slot<8&&token(x.uid)).slice(0,GAME_TEST_CONFIG.DIRT_MAX):[];
  const owner={roomLife:{plant:{days:clamp(raw.plantDays,0,100000),last:''},fish},roomClean:{trash:[...new Set(safeTrash.map(x=>x.slot))],tokens:Object.fromEntries(safeTrash.map(x=>[x.slot,x.uid])),checkedAt:now},roomSkins:{equipped:Object.fromEntries(SKIN_SLOTS.map(s=>[s.id,skinVariant(s.id,raw.skins?.[s.id])?raw.skins[s.id]:'original']))}};
  if(pub){
   for(const e of helpEvents(inbox(u),id))applyHelp(owner,e,day,now);
   lifeReconcileFish(owner,day);
  }
  RoomCleaning.state(owner,now);
  const offsetDays=offsetOf(raw),timeMode=raw.timeMode==='fixed'?'fixed':'realtime';
  const dark=timeMode==='fixed'?!!raw.night:realSceneNight(Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',hourCycle:'h23'}).format(now)));
  // stable key avoids needless rerender on heartbeat.
  const key=JSON.stringify([pub?.updatedAt||0,owner.roomLife,owner.roomClean.trash,owner.roomClean.tokens,owner.roomSkins,day,dark]);
  return {id,name:accountCard(u).name,published:!!pub,updatedAt:Number(pub?.updatedAt)||0,offsetDays,timeMode,night:dark,state:owner,day,key}
 }
 function active(){return !!visit}
 function viewState(){return visit?.state||null}
 function targetNow(){return visit?Date.now()+visit.offsetDays*DAY:Date.now()}
 function canHelp(){return !!visit?.published&&!helping}
 function results(){
  if(loading)return '<div class="friends-empty">Đang tìm cư dân…</div>';
  if(listError)return '<div class="friends-empty">'+safeText(listError)+'<button class="btn secondary" data-action="friend-retry">Thử lại</button></div>';
  const query=filter.trim().toLocaleLowerCase('vi-VN'),rows=list.filter(x=>!query||x.name.toLocaleLowerCase('vi-VN').includes(query));
  if(!rows.length)return '<div class="friends-empty">'+(query?'Không tìm thấy cư dân phù hợp.':'Chưa có cư dân nào khác.')+'</div>';
  return rows.map(x=>'<button class="friend-card" data-action="friend-visit" data-id="'+safeText(x.id)+'" '+(entering?'disabled':'')+'><span class="friend-card-avatar">'+icon('user')+'</span><span class="friend-card-copy"><strong data-friend-name>'+safeText(x.name)+'</strong><small>'+(x.published?'Có phòng để tham quan':'Phòng nguyên bản · chưa đồng bộ')+'</small></span><span class="friend-card-enter">'+(enteringId===x.id?'Đang vào…':'Thăm phòng')+' '+icon('chevron')+'</span></button>').join('')
 }
 function panel(){return header('Thăm bạn bè','user')+'<div class="friends-body"><div class="friends-search">'+icon('user')+'<input id="friends-search" value="'+safeText(filter)+'" placeholder="Tìm cư dân theo tên…" aria-label="Tìm cư dân theo tên" autocomplete="off"></div><div class="friends-list" id="friend-results">'+results()+'</div></div>'}
 function updateList(){if(currentModal==='friends')document.getElementById('friend-results')&&(document.getElementById('friend-results').innerHTML=results())}
 async function load(){
  if(loading)return;loading=true;listError='';updateList();
  try{const a=await api(),res=await fetch(a.API_BASE,{cache:'no-store'});if(!res.ok)throw Error('Không tải được danh sách cư dân.');const users=await res.json();list=(Array.isArray(users)?users:[]).filter(u=>idOf(u)&&idOf(u)!==userId()).map(accountCard).sort((a,b)=>a.name.localeCompare(b.name,'vi'))}
  catch(e){listError='Không tải được danh sách cư dân. Hãy thử lại.'}
  finally{loading=false;updateList()}
 }
 function open(){
  if(sceneName()!=='city'||!tutorialFinished())return;
  list=[];filter='';listError='';showModal('friends');load()
 }
 function assets(v){
  const out=[v.night?IMG_NIGHT:IMG_DAY,LIFE_ASSETS.aquarium.url,LIFE_ASSETS.goldfish.url,LIFE_ASSETS.bluefish.url,LIFE_ASSETS.bud.url,LIFE_ASSETS.bloom.url,PET_SPRITES[v.night?'sleep':'sit'].url];
  out.push(...coastalRoomSkinAssets(v.state,v.night));
  return out;
 }
 async function enter(id){
  if(entering||sceneName()!=='city'||currentModal!=='friends'||!list.some(x=>x.id===id)||id===userId())return;
  entering=true;enteringId=id;updateList();
  try{
   const a=await api(),u=await a.fetchAccount(id);if(idOf(u)!==id)throw Error('Không tìm thấy cư dân.');
   if(currentModal!=='friends'||sceneName()!=='city')return;
   const v=readView(u);
   await SceneTransition.run(assets(v),()=>{
    if(currentModal!=='friends'||sceneName()!=='city')return false;
    closeModal();WindowScene.reset();ambientLeave();RoomCleaning.reset();visit=v;feedUntil=0;render();
    document.title='BCN City — Thăm phòng '+v.name;return true
   })
  }catch(e){notify(e.message||'Không vào được phòng.')}
  finally{entering=false;enteringId='';updateList()}
 }
 function leave(){visit=null;feedUntil=0;RoomCleaning.reset()}
 function renderRoom(){
  if(!visit)return;
  const v=visit,owner=v.state,f=owner.roomLife.fish,isFed=f.last>=v.day,enabled=v.published&&!helping&&f.publicId!=='unavailable'&&f.alive&&!isFed;
  ambientLeave();
  stage.className='stage cozy friend-room-scene'+(v.night?' night':'');
  document.getElementById('room-bg').style.backgroundImage='url("'+(v.night?IMG_NIGHT:IMG_DAY)+'")';
  const skin=coastalFriendSkins(owner,v.night);
  const cat=PET_SPRITES[v.night?'sleep':'sit'];
  layout.innerHTML='<div class="friend-art" aria-hidden="true">'+skin+lifeBloomWorld(lifePlantStage(owner.roomLife.plant.days))+'<img class="friend-pet '+(v.night?'sleeping':'')+'" src="'+cat.url+'" alt="" draggable="false"><div class="friend-aquarium">'+lifeTank('compact',owner,performance.now()<feedUntil)+'</div></div>'+
   '<header class="friend-visit-head"><span class="friend-head-avatar">'+icon('user')+'</span><div><strong data-friend-name>Phòng của '+safeText(v.name)+'</strong><small>Chế độ tham quan</small></div></header>'+
   '<button class="friend-return" data-action="friend-leave">'+icon('map')+' Về thành phố</button>'+
   (!v.published?'<div class="friend-preview-note">Phòng nguyên bản · chủ phòng chưa mở bản game mới để đồng bộ.</div>':'')+
   RoomCleaning.html(owner,true,v.published)+
   '<button class="friend-feed" data-action="friend-feed" '+(enabled?'':'disabled')+' aria-label="'+(f.alive?(isFed?'Cá đã được cho ăn hôm nay':'Cho cá ăn giúp'):'Bể cá trống')+'">'+(f.alive?(isFed?icon('check'):LIFE_ICONS.feed):icon('home'))+'<span>'+(f.alive?(isFed?'Đã cho ăn hôm nay':v.published?'Cho cá ăn giúp':'Chưa đồng bộ'): 'Bể cá trống')+'</span></button>';
  if(currentModal)showModal(currentModal)
 }
 async function refresh(){
  if(!visit||helping||refreshing||RoomCleaning.dragging())return;
  refreshing=true;const id=visit.id;
  try{const a=await api(),u=await a.fetchAccount(id);if(!visit||visit.id!==id||helping||RoomCleaning.dragging())return;const next=readView(u);if(next.key!==visit.key){RoomCleaning.reset();visit=next;renderRoom()}}
  catch{}finally{refreshing=false}
 }
 async function help(kind,slot){
  if(!canHelp())return;
  const id=visit.id,desired=kind==='feed'?visit.state.roomLife.fish.publicId:visit.state.roomClean.tokens[slot];
  if(!token(desired)||desired==='unavailable')return;
  helping=true;
  try{
   const a=await api(),u=await a.fetchAccount(id),fresh=readView(u);
   if(!visit||visit.id!==id||!fresh.published)return;
   const f=fresh.state.roomLife.fish;
   if(kind==='feed'&&(!f.alive||f.last>=fresh.day||f.publicId!==desired)||kind==='clean'&&fresh.state.roomClean.tokens[slot]!==desired){
    visit=fresh;RoomCleaning.reset();renderRoom();notify(kind==='feed'?'Cá đã được cho ăn hoặc bể đã thay đổi.':'Mẩu rác này đã được dọn.');return
   }
   const entry={id:'room-help-'+uid(),type:HELP,toId:id,fromId:userId(),kind,token:desired,at:Date.now(),...(kind==='feed'?{day:fresh.day}:{slot})};
   const res=await a.putAccount(id,{inbox:[...inbox(u),entry]});if(!res.ok)throw Error('Chưa gửi được trợ giúp.');
   const saved=await res.json();
   if(!inbox(saved).some(x=>x.id===entry.id))throw Error('Chưa xác nhận được trợ giúp. Hãy tải lại phòng.');
   if(!visit||visit.id!==id)return;
   visit=readView(saved);
   if(kind==='feed'){feedUntil=performance.now()+5500;renderRoom();notify('Đã cho cá của bạn ăn giúp!')}
   else {RoomCleaning.animateDiscard(slot);notify('Đã dọn một mẩu rác giúp bạn!')}
  }catch(e){notify(e.message||'Không gửi được trợ giúp.');if(visit?.id===id){RoomCleaning.reset();helping=false;RoomCleaning.paint()}}
  finally{helping=false;if(visit?.id===id){const f=visit.state.roomLife.fish;const btn=layout.querySelector('.friend-feed');if(btn)btn.disabled=!visit.published||f.publicId==='unavailable'||!f.alive||f.last>=visit.day}}
 }
 function clean(slot){return help('clean',slot)}
 function handle(act,b){
  if(act==='friend-open'){open();return true}
  if(act==='friend-retry'){load();return true}
  if(act==='friend-visit'){enter(b.dataset.id);return true}
  if(!active())return false;
  if(act==='friend-leave'){moveScene('city');return true}
  if(act==='friend-feed'){help('feed');return true}
  if(act==='trash-bin'){RoomCleaning.bin();return true}
  if(act==='close'||act==='home'){if(currentModal)dismissModal();return true}
  // Other game controls must never modify a friend's room or impersonate them.
  return true
 }
 document.addEventListener('input',e=>{if(e.target.id==='friends-search'){filter=e.target.value;updateList()}});
 function init(){setInterval(refresh,10000)}
 return {active,viewState,targetNow,canHelp,renderRoom,leave,handle,panel,clean,init,syncOwn,applyIncoming,snapshot,readView,applyHelp,validHelp,helpEvents,refresh}
})();
