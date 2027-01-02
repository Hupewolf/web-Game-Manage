const assert=require('assert');const fs=require('fs');const vm=require('vm');const base=require('path').resolve(__dirname,'..');process.chdir(base);
class ClassList{
 constructor(owner){this.owner=owner}
 set(){return new Set(this.owner.className.split(/\s+/).filter(Boolean))}
 add(...s){let t=this.set();s.forEach(x=>t.add(x));this.owner.className=[...t].join(' ')}
 remove(...s){let t=this.set();s.forEach(x=>t.delete(x));this.owner.className=[...t].join(' ')}
 contains(x){return this.set().has(x)}
 toggle(x,force){const n=force===undefined?!this.contains(x):force;n?this.add(x):this.remove(x);return n}
}
const no=()=>{};const grad={addColorStop:no};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:()=>({width:100})},{get:(t,k)=>t[k]||no,set:(t,k,v)=>(t[k]=v,true)});
class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.className='';this.classList=new ClassList(this);this.dataset={};this.style={setProperty:no,getPropertyValue:()=>'',removeProperty:no};this._html='';this.children=[];this.offsetWidth=400;this.offsetHeight=100;this.offsetTop=0;this.textContent='';this.isConnected=true;this.value='';this.hidden=false;this.inert=false}
 set innerHTML(v){this._html=v;this.children=[]}
 get innerHTML(){return this._html}
 append(...e){this.children.push(...e)} appendChild(e){this.append(e);return e} after(...e){this.append(...e)} remove(){this.isConnected=false}
 setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]} removeAttribute(k){delete this[k]}
 querySelector(q){return null} querySelectorAll(){return []} addEventListener(){} removeEventListener(){} focus(){} matches(){return false} closest(){return null} getContext(){return ctx} getBoundingClientRect(){return {width:1920,height:1080,left:0,top:0,right:1920,bottom:1080}} insertAdjacentHTML(_,h){this._html+=h} play(){return Promise.resolve()} pause(){} animate(){} contains(){return true}
}
const elements=new Map();function get(id){if(!elements.has(id))elements.set(id,new Elem(id==='fish-water'?'canvas':'div'));return elements.get(id)}
const handlers=new Map();const doc={getElementById:get,body:new Elem('body'),documentElement:new Elem('html'),addEventListener:(type,fn)=>{if(!handlers.has(type))handlers.set(type,[]);handlers.get(type).push(fn)},removeEventListener:no,dispatchEvent:no,querySelector:q=>q.startsWith('#')?get(q.slice(1)):null,querySelectorAll:()=>[],createElement:t=>new Elem(t),hidden:false,visibilityState:'visible',baseURI:'http://localhost/pages/room/room.html'};
doc.body.dataset.page='room';const account={id:'mock-tsv',name:'Nhân',role:'tsv',values:{coin:200},has_completed_tutorial:true,tutorial_step:3,has_claimed_beginner_reward:true,inbox:[]};
let ls=new Map([['currentUser',JSON.stringify(account)],['isLoggedIn','true']]);
const localStorage={getItem:k=>ls.get(k)||null,setItem:(k,v)=>ls.set(k,v),removeItem:k=>ls.delete(k)};
let frame=0;const st={console,document:doc,localStorage,URL,URLSearchParams,location:{search:'',href:'http://localhost/pages/room/room.html',pathname:'/pages/room/room.html',replace:no},history:{pushState:no},navigator:{},performance:{now:()=>1000},setTimeout:()=>1,clearTimeout:no,setInterval:()=>1,clearInterval:no,requestAnimationFrame:()=>++frame,cancelAnimationFrame:no,requestIdleCallback:no,MutationObserver:class{observe(){}},Image:class{constructor(){this.complete=true;this.naturalWidth=100}set src(x){this._src=x}get src(){return this._src}},Audio:class extends Elem{},matchMedia:()=>({matches:false,addEventListener:no}),CustomEvent:class{},addEventListener:no,removeEventListener:no,confirm:()=>true,innerWidth:1920,innerHeight:1080,fetch:()=>Promise.reject(Error('mock offline')),assert};st.window=st;st.PLAYER={id:account.id,today:'2027-01-02'};
const context=vm.createContext(st);
const html=fs.readFileSync('pages/room/room.html','utf8');
for(const m of html.matchAll(/<script src="([^"]+)"/g)){if(m[1].includes('player.js')||m[1].includes('gameStart.js'))continue;const p=require('path').resolve(base,'pages/room',m[1]);try{vm.runInContext(fs.readFileSync(p,'utf8'),context,{filename:p})}catch(e){console.error('loading',p);throw e}}
function test(code){return vm.runInContext(code,context)}
function clickAction(action,data={}){
 const b=new Elem('button');b.dataset={action,...data};
 // Simulate the same delegated click handlers used by the actual page, not a direct call to osGo.
 b.closest=q=>q==='button, .member-card[data-action]'?b:null;
 const event={target:b,detail:1,preventDefault:no,stopPropagation:no};
 for(const fn of handlers.get('click')||[])fn(event);
}
test("restoreResident();GameTestClock.bind(resident);DEMO_TODAY=roomDay(); syncAccountToDemo(); roomState(resident);lifeState(resident);usideInit(resident);mobileInit(resident);marketInit(resident,marketDate());");
test(`
// Calendar role regression: CSV can receive and see tasks, but cannot assign.
{
 const saved=localStorage.getItem('currentUser'),user=JSON.parse(saved);
 for(const role of ['admin','tsv','csv']){
  const u={...user,role};localStorage.setItem('currentUser',JSON.stringify(u));
  assert(AdminTasks.canReceive(u));assert.equal(AdminTasks.isAdmin(),role==='admin');
  assert.equal(AdminTasks.entry().includes('admin-task-open'),role==='admin');
 }
 assert(AdminTasks.canReceive({id:'nested',values:{role:'CSV'}}));assert(!AdminTasks.canReceive(null));assert(!AdminTasks.canReceive({role:'csv'}));
 const task={type:'calendar_task',id:'admin-task-csv-test',title:'Task của CSV',date:'2027-01-02',start:600,end:660,detail:'Kiểm thử lịch',from:{name:'Admin'},timestamp:123};
 const received=[];assert(AdminTasks.merge({},[task],received));assert.equal(received[0].title,task.title);assert(received[0].assigned);
 assert.equal(ScheduleAlarm.due(received,ScheduleAlarm.when(received[0]),[]).length,1);
 assert.equal(ScheduleAlarm.due(received,ScheduleAlarm.when(received[0]),[task.id]).length,0);
 localStorage.setItem('currentUser',saved);
 assert.equal(TEMPLE_AUDIO,'../city/assets/chuongchua.mp3');
}
console.log('PASS CSV task permissions, calendar merge, scheduled alarm and temple sound route');
assert.equal(SKIN_SLOTS.length,15);assert.equal(ROOM_SKIN_SETS.length,18);assert.equal(SKIN_SLOTS.reduce((n,x)=>n+x.variants.length,0),260);
for(const set of ROOM_SKIN_SETS)for(const [slot,id] of Object.entries(set.items))assert(slot==='foregroundplant'||id==='original'||skinVariant(slot,id),slot+' '+id);
assert(skinVariant('bed','bed-new'));assert(skinVariant('desk','desk-new'));
skinState().equipped.bed='bed-new';assert.equal(skinState().equipped.bed,'bed-new');
console.log('PASS all demo skin IDs and sets, legacy skin preserved');
assert(RoomCleaning.html().includes(TRASH_ART.bin));assert(!RoomCleaning.html().includes('bin-mouth'));const d=RoomCleaning.state(resident);d.trash=[0,1,2];d.tokens={};const trash=RoomCleaning.html();for(const key of ['paper','can','wrapper'])assert(trash.includes(TRASH_ART[key]));
console.log('PASS demo bin and three litter assets');
const fs0=fishState();
const picked=fishPick(fs0,()=>0.42);assert.equal(picked.opts.length,12);assert.equal(picked.opts.filter(x=>x.correct).length,picked.question.correct.length);
let round={phase:'bite',deadline:1000,opts:picked.opts,question:picked.question,selected:new Set()};
assert.equal(fishAnswerResult(round,picked.opts.find(x=>!x.correct).id,500),'wrong');
assert.equal(fishAnswerResult(round,picked.opts[0].id,1000),'timeout');
for(const opt of round.opts.filter(x=>x.correct)){const result=fishAnswerResult(round,opt.id,500);assert(['correct','success'].includes(result))}
assert.equal(round.selected.size,round.question.correct.length);
console.log('PASS fishing quiz correct/wrong/timeout');
const foodOwner={ledger:[]};const f=fishState(foodOwner),now=GameTestClock.now();
const caught=fishAward(f,'grouper',now),cash=coastalCatchMove(caught.id,'sell',foodOwner,now);
assert(cash.ok&&cash.amount===8&&f.bucket.length===0&&foodOwner.ledger.length===1);
assert(!coastalCatchMove(caught.id,'sell',foodOwner,now).ok);
const a=fishAward(f,'mackerel',now),b=coastalCatchMove(a.id,'fridge',foodOwner,now+3600000);
assert(b.ok&&b.item.loc==='fridge'&&b.item.key==='fish'&&b.item.species==='mackerel'&&b.item.fresh===.875);assert(!coastalCatchMove(a.id,'sell',foodOwner,now).ok);
const s=kState(foodOwner,now);while(kCount(s,'fridge')<K_FRIDGE)kAdd(s,'egg','raw','fridge',now);
const full=fishAward(f,'bream',now);assert.equal(coastalCatchMove(full.id,'fridge',foodOwner,now).reason,'full');assert(f.bucket.some(x=>x.id===full.id));
assert.equal(coastalCatchMove(full.id,'sell',foodOwner,now+9*K_HOUR).reason,'spoiled');assert(coastalCatchMove(full.id,'discard',foodOwner,now+9*K_HOUR).ok);
console.log('PASS sale once, fridge preserves species and freshness, full/spoiled handling');
assert(kMove(s,b.item.id,'bag',now+3600000));const draft=kDraftNew();
draft.utensil='pot';draft.ids=[b.item.id];draft.order=[b.item.id,'water','fishsauce','sugar'];draft.parts.water=1;draft.parts.fishsauce=1;draft.parts.sugar=1;draft.heat='medium';draft.minutes=25;
assert.deepEqual(kEvaluate(s,draft),{ok:true,key:'braisedfish'});assert(kStart(s,draft,now+3600000));assert(!s.items.some(x=>x.id===b.item.id));assert(!kSettle(s,now+3600001));assert(kSettle(s,now+3605001));assert(s.known.includes('braisedfish'));assert(s.items.some(x=>x.key==='braisedfish'&&x.kind==='meal'));
console.log('PASS caught fish cooked into braised fish and stored exactly once');
ambientRuntime.weather.mode='manual';ambientRuntime.weather.target=1;assert(worldRainLocked());assert(cityInfo(cityLocation('beach')).includes('Đóng cửa vì trời mưa'));ambientRuntime.weather.target=0;assert(!worldRainLocked());assert(cityInfo(cityLocation('beach')).includes('beach-enter'));
console.log('PASS beach locked by manual rain');
assert(coastalFriendSkins(resident,false).includes(skinVariant('bed','bed-new').day));assert(coastalRoomSkinAssets(resident,true).includes(skinVariant('bed','bed-new').night));
console.log('PASS visit skin consistency');
`);
(async()=>{
 // Use actual synchronous render logic but stub image transition for deterministic tests.
 test("SceneTransition.run=async (urls,fn)=>fn();SceneTransition.warmIdle=()=>{};SceneTransition.whenIdle=()=>Promise.resolve();ambientEnter=()=>{};skinPaint=()=>{};lifeMount=()=>{};petMount=()=>{};");
 await test("moveScene('city')");test("assert.equal(sceneName(),'city');assert(layout.innerHTML.includes('Bãi biển'))");
 await test("moveScene('beach')");test("assert.equal(sceneName(),'beach');assert(layout.innerHTML.includes('beach-fish'))");
 await test("moveScene('fishing')");test("assert.equal(sceneName(),'fishing');assert(layout.innerHTML.includes('fish-cast')||document.getElementById('fish-panel').innerHTML.includes('fish-cast'));fishRound={phase:'success'};fishBucket();assert(document.getElementById('fish-bucket-slot').innerHTML.includes('coastal-go-fridge'))");
 await test("moveScene('kitchen',{open:'coastal-store'})");test("assert.equal(sceneName(),'kitchen');assert.equal(currentModal,'coastal-store');assert(modal.innerHTML.includes('Cất cá vào tủ lạnh'));assert(layout.innerHTML.includes('kitchen-cook'));showModal('kitchen-fridge');assert(modal.innerHTML.includes('Túi đồ'));showModal('kitchen-cook');assert(modal.innerHTML.includes('wb-wrap'));");
 await test("moveScene('market',{open:'coastal-sell'})");test("assert.equal(sceneName(),'market');assert.equal(currentModal,'coastal-sell');assert(modal.innerHTML.includes('Bán cá tại Tiệm Mộc'));showModal('market-counter');assert(modal.innerHTML.includes('coastal-sell'));");
 await test("moveScene('academy')");test("assert.equal(sceneName(),'academy');night=true;render();assert(document.getElementById('room-bg').style.backgroundImage.includes(ACADEMY_NIGHT_BG));");
 test("ambientRuntime.weather.target=1");assert.equal(await test("moveScene('beach')"),false);test("assert.equal(sceneName(),'academy');ambientRuntime.weather.target=0;");
 await test("moveScene('room')");test("assert.equal(sceneName(),'room');assert(layout.innerHTML.includes('kitchen-enter'));assert(skinStart());assert(skinUI.editing);assert(skinApplySet('ocean'));assert(skinUI.draft.bed==='bed-ocean');skinSave();assert(skinState().equipped.bed==='bed-ocean')");
 console.log('PASS actual render/scene routing, modals, weather guard and skin set save');
 // Regression: kitchen appears exactly once in the footer, never in the door panel.
 test(`const roomHtml=roomGameplay();assert(roomHtml.indexOf('data-action="kitchen-enter"')>roomHtml.indexOf('class="ri-room-footer"'));assert.equal((roomHtml.match(/data-action="kitchen-enter"/g)||[]).length,1);`);
 clickAction('room-inspect',{id:'door'});test("assert.equal(currentModal,'room-object');assert(!modal.innerHTML.includes('kitchen-enter'));");clickAction('close');
 clickAction('room-inspect',{id:'computer'});test("assert.equal(currentModal,'room-object');assert(modal.innerHTML.includes('Mở BCN OS'));");
 test("window.innerWidth=1600;window.innerHeight=760;const valuesOnOpen={};stage.style.setProperty=(k,v)=>valuesOnOpen[k]=v;");clickAction('work');test("assert(Math.abs(parseFloat(valuesOnOpen['--visible-height'])-1000/(2200/1920))<.001);assert.equal(currentModal,'work');assert(modal.classList.contains('pc-shell'));assert(overlay.classList.contains('pc-open'));assert(modal.innerHTML.includes('os-dock'));");
 clickAction('os-drawer');test("assert(osDrawer);assert(modal.innerHTML.includes('os-drawer-grid'));");clickAction('os-app',{id:'settings'});test("assert.equal(pcRoute,'settings');assert(modal.innerHTML.includes('os-window'));");clickAction('close');test("assert.equal(currentModal,null);assert(!overlay.classList.contains('pc-open'));");
 clickAction('kitchen-enter');await new Promise(setImmediate);test("assert.equal(sceneName(),'kitchen');");clickAction('kitchen-room');await new Promise(setImmediate);test("assert.equal(sceneName(),'room');");
 console.log('PASS delegated clicks: inspect computer → open PC → drawer → settings → return; kitchen only in footer and enters correctly');
 test(`goPC('desktop');assert.equal(currentModal,'work');assert(modal.innerHTML.includes('os-dock'));assert(modal.innerHTML.includes('Nhân'));assert(modal.innerHTML.includes('os-wallpaper'));assert(handleOSAction('os-drawer',{dataset:{}}));assert(modal.innerHTML.includes('os-drawer-grid'));
 for(const app of OS_APPS){osGo(app.id);assert(modal.innerHTML.includes('os-window'));assert(modal.innerHTML.includes(app.label),app.id)}
 osGo('calendar');assert(modal.innerHTML.includes('cal-grid'));osGo('market');assert(modal.innerHTML.includes('market-frame'));
 const j=freelanceJobs[0];osGo('detail',j.id);assert(modal.innerHTML.includes(j.title));osGo('focus');assert(modal.innerHTML.includes('os-focus-time'));handleOSAction('os-focus-duration',{dataset:{id:'50'}});assert.equal(osState().focus.duration,50);assert(osEscape());assert.equal(pcRoute,'desktop');assert(osEscape());assert.equal(currentModal,null);
 assert(fishRodAngle('casting',170)>10);assert(fishRodAngle('casting',410)<-10);assert.equal(fishRodAngle('casting',900),0);const [x,y]=fishRodTip('waiting',0);assert.equal(x,FISH_ROD_TIP.rod[0]);assert.equal(y,FISH_ROD_TIP.rod[1]);
 const resizeVars={};stage.style.setProperty=(k,v)=>resizeVars[k]=v;stage.style.getPropertyValue=k=>resizeVars[k]||'';
 // Use the user's original resize formula for both the game and the desktop.
 for(const [vw,vh] of [[1920,1080],[1600,760],[1366,650],[2560,800],[3440,1440],[800,1000]]){
  window.innerWidth=vw;window.innerHeight=vh;resizeGame();const bw=parseFloat(document.querySelector('#web').style.width),bh=parseFloat(document.querySelector('#web').style.height),visible=parseFloat(resizeVars['--visible-height']),cut=parseFloat(resizeVars['--cut']);
  assert(Math.abs(visible-bh/(bw/1920))<.0001);assert(Math.abs(visible+2*cut-1080)<.0001);assert(Math.abs(Number(resizeVars['--fit'])*1080-visible)<.0001);assert(visible>0&&visible<=1080.001)
 }
 window.innerWidth=1600;window.innerHeight=760;resizeGame();assert.equal(document.querySelector('#web').style.width,'2200px');assert.equal(document.querySelector('#web').style.height,'1000px');
 window.innerWidth=1920;window.innerHeight=1080;resizeGame();assert.equal(resizeVars['--visible-height'],'1080px');
 // Exercise the real desktop animation path which the original mocked DOM skipped.
 goPC('desktop');const wallpaper=new (modal.constructor)(),rainCanvas=new (modal.constructor)('canvas'),weather=new (modal.constructor)(),clock=new (modal.constructor)(),date=new (modal.constructor)();
 wallpaper.querySelector=q=>q==='canvas'?rainCanvas:null;
 const oldQuery=modal.querySelector;modal.querySelector=q=>({'.os-wallpaper':wallpaper,'.os-weather-read':weather,'.os-clock strong':clock,'.os-clock small':date}[q]||null);
 night=true;ambientRuntime.weather.mode='manual';ambientRuntime.weather.target=1;ambientRuntime.weather.value=.6;assert(osRefreshWallpaper(4000));assert.equal(rainCanvas.dataset.active,'1');assert.equal(weather.dataset.wet,'true');assert(wallpaper.classList.contains('night'));
 pcRoute='workspace';assert(osRefreshWallpaper(5000));assert.equal(rainCanvas.dataset.active,'0');modal.querySelector=oldQuery;ambientRuntime.weather.target=0;closeModal();
 // Data from an older local save with a missing deadline must not break the desktop.
 const broken={id:'legacy-test',title:'Old job',source:'Old save',status:'active',type:'flex',minutes:30};quests.push(broken);
 assert(osWorkItems().some(x=>x.id===broken.id&&x.date===''));goPC('desktop');assert(modal.innerHTML.includes('os-dock'));assert(!modal.innerHTML.includes('Không mở được ứng dụng này'));quests.splice(quests.indexOf(broken),1);closeModal();
`);
 console.log('PASS BCN OS desktop, all eight apps, dock, job, calendar, focus, escape, resize, animation and legacy save');
 const pcCSS=fs.readFileSync('pages/room/pcOS.css','utf8'),trashCSS=fs.readFileSync('pages/room/roomCleaning.css','utf8'),shared=fs.readFileSync('pages/city/city-scene.css','utf8');
 assert(pcCSS.includes('width:100%;height:var(--visible-height,100%);max-width:none;max-height:none;flex:none;scale:1'));
 assert(pcCSS.includes('--visible-height'));assert(!shared.includes(':is(.pc-shell,'));
 assert(fs.existsSync('pages/city/assets/3e272f8c43.jpg'));assert(pcCSS.includes('url("../city/assets/3e272f8c43.jpg")'));
 assert(trashCSS.includes('width:68px;height:49px'));assert(trashCSS.includes('left:1428px;top:723px'));
 console.log('PASS stylesheet targets and wallpaper asset');

})().catch(e=>{console.error(e);process.exitCode=1});
