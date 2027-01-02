/* Shared weather, beach catch routing and local food economy. No account
   credentials or private kitchen inventory are added to a public room. */
const COASTAL_CONFIG=Object.freeze({fishPrices:{sardine:2,mackerel:3,bream:5,grouper:8},catchFreshHours:8});
const fishKind=id=>FISH_SPECIES.find(x=>x.id===id);
const fishPrice=id=>COASTAL_CONFIG.fishPrices[id]||0;
function catchFresh(item,now=GameTestClock.now()){return Math.max(0,1-Math.max(0,now-item.at)/(COASTAL_CONFIG.catchFreshHours*K_HOUR))}
function coastalCatchMove(id,where,owner=resident,now=GameTestClock.now()){
 const f=fishState(owner),i=f.bucket.findIndex(x=>x.id===id),item=f.bucket[i];
 if(i<0||!fishKind(item.kind))return {ok:false,reason:'missing'};
 if(where==='discard'){if(catchFresh(item,now)>0)return {ok:false,reason:'fresh'};f.bucket.splice(i,1);return {ok:true}}
 if(catchFresh(item,now)<=0)return {ok:false,reason:'spoiled'};
 if(where==='sell'){
  const key='beach-sale-'+item.id;if(owner.ledger.some(t=>t.id===key))return {ok:false,reason:'duplicate'};
  const amount=fishPrice(item.kind);
  owner.ledger.push({id:key,label:'Tiệm Mộc · Bán '+fishKind(item.kind).name,amount,postedAt:now});
  f.bucket.splice(i,1);return {ok:true,amount};
 }
 if(where==='fridge'){
  const s=kState(owner,now);kSync(s,now);if(kCount(s,'fridge')>=K_FRIDGE)return {ok:false,reason:'full'};
  const raw=kAdd(s,'fish','raw','fridge',now);raw.species=item.kind;raw.fresh=catchFresh(item,now);
  f.bucket.splice(i,1);return {ok:true,item:raw};
 }
 return {ok:false,reason:'invalid'};
}
function coastalShopLinks(){return '<div class="coastal-shop-links">'+marketBtn('Bán cá đã câu ('+fishState().bucket.length+')','coastal-sell','secondary')+marketBtn('Mua nguyên liệu nấu ăn','coastal-groceries','secondary')+'</div>'}
function coastalFridgeLink(){return '<div class="coastal-fridge-link">'+kBtn('Cá vừa câu · '+fishState().bucket.length+' con','coastal-store','','primary')+'</div>'}
function coastalRoomEntry(){return '<button class="coastal-room-entry" data-action="kitchen-enter" title="Vào bếp" aria-label="Vào bếp"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h15a2 2 0 0 1 2 2v2a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM20 12l3-2M8 8c-2-2 2-3 0-5m6 5c-2-2 2-3 0-5"/></svg> <span>Vào bếp</span></button>'}
function coastalRoomSkinAssets(owner,dark){
 const phase=dark?'night':'day',config=skinState(owner).equipped;return [ROOM_CLEAN_ART[phase].src,...ROOM_SKIN_DRAW_ORDER.map(id=>{const slot=ROOM_SKIN_ASSETS[id],choice=config[id]||'original';return (choice==='original'?slot?.default:skinVariant(id,choice))?.[phase]})].filter(Boolean)
}
function coastalFriendSkins(owner,dark){
 const phase=dark?'night':'day',plate=ROOM_CLEAN_ART[phase];
 const img=(url,rect)=>{const [x,y,w,h]=rect;return '<img class="friend-skin" src="'+url+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px" alt="" draggable="false">'};
 return img(plate.src,plate.rect)+ROOM_SKIN_DRAW_ORDER.map(id=>{const slot=ROOM_SKIN_ASSETS[id],choice=owner.roomSkins.equipped[id]||'original',art=choice==='original'?slot?.default:skinVariant(id,choice);return art?img(art[phase],art.rect):''}).join('');
}
function coastalModal(mode){
 const sell=mode==='coastal-sell',buy=mode==='coastal-groceries';
 if(buy)return kHead('Nguyên liệu tại Tiệm Mộc','Mỗi lần mua một phần, chuyển vào túi đồ.')+'<div class="coastal-catch-grid">'+Object.entries(K_FOOD).filter(([key])=>key!=='fish').map(([key,p])=>'<article>'+kImg(key)+'<strong>'+p[0]+'</strong>'+kBtn(p[1]+' BCN · Mua','coastal-buy','data-id="'+key+'"','primary')+'</article>').join('')+'</div><div class="k-foot">'+kBtn('Về quầy Tiệm Mộc','market-menu')+'</div>';
 const s=fishState(),empty=s.bucket.length===0;
 return kHead(sell?'Bán cá tại Tiệm Mộc':'Cất cá vào tủ lạnh',sell?'Cô Hạnh thu mua cá biển tươi. Số dư: '+walletBalance()+' BCN.':'Tủ lạnh còn '+(K_FRIDGE-kCount(kS(),'fridge'))+' chỗ. Cá vẫn giảm độ tươi theo thời gian.')+'<div class="coastal-catch-grid">'+(empty?'<p>Chưa có cá trong thùng. Hãy ghé Bãi biển An Hải để câu cá.</p>':s.bucket.map(item=>{const p=fishKind(item.kind);if(!p)return '';const fresh=catchFresh(item);return '<article><img src="'+FISH_ART[item.kind]+'" alt=""><strong>'+p.name+'</strong><small>'+(fresh>0?'Độ tươi '+Math.ceil(fresh*100)+'%':'Cá đã hỏng')+'</small>'+kBtn(fresh<=0?'Bỏ cá hỏng':sell?'Bán · +'+fishPrice(item.kind)+' BCN':'Cất tủ lạnh','coastal-catch','data-id="'+safeText(item.id)+'" data-where="'+(fresh<=0?'discard':sell?'sell':'fridge')+'"','primary')+'</article>'}).join(''))+'</div><footer class="k-foot">'+kBtn(sell?'Về quầy Tiệm Mộc':'Mở tủ lạnh',sell?'market-menu':'kitchen-fridge')+'</footer>';
}
function handleCoastalAction(act,b){
 if(act==='coastal-go-sell'||act==='coastal-go-fridge'){
  if(!beachScene||!beachFishing||!fishBucketOpen)return true;
  const sell=act==='coastal-go-sell';moveScene(sell?'market':'kitchen',{open:sell?'coastal-sell':'coastal-store'});return true
 }
 if(act==='coastal-sell'||act==='coastal-groceries'){
  if(!marketScene||marketService!=='grocery')return true;showModal(act);return true
 }
 if(act==='coastal-store'){if(kitchenScene)showModal(act);return true}
 if(act==='coastal-catch'){
  if(!['coastal-sell','coastal-store'].includes(currentModal))return true;
  const where=b.dataset.where,allowed=where==='discard'||where==='sell'&&marketScene&&currentModal==='coastal-sell'||where==='fridge'&&kitchenScene&&currentModal==='coastal-store';
  if(!allowed)return true;const result=coastalCatchMove(b.dataset.id,where);
  if(!result.ok){notify(result.reason==='full'?'Tủ lạnh đã đầy.':result.reason==='spoiled'?'Cá đã hỏng.':'Không thể chuyển cá.');showModal(currentModal);return true}
  const mode=currentModal;saveResident();render();if(currentModal!==mode)showModal(mode);
  notify(where==='sell'?'Đã bán cá · +'+result.amount+' BCN':where==='fridge'?'Đã cất cá vào tủ lạnh.':'Đã bỏ cá hỏng.');return true
 }
 if(act==='coastal-buy'){
  if(!marketScene||marketService!=='grocery'||currentModal!=='coastal-groceries')return true;
  const key=b.dataset.id,food=K_FOOD[key];if(!food||key==='fish')return true;
  const s=kS(),price=food[1];if(walletBalance()<price){notify('Không đủ BCN.');return true}if(kCount(s,'bag')>=K_BAG||s.pending){notify('Túi đầy hoặc bếp đang nấu.');return true}
  const item=kAdd(s,key,'raw','bag',GameTestClock.now());resident.ledger.push({id:'kitchen-purchase-'+item.id,label:'Tiệm Mộc · '+food[0],amount:-price,postedAt:GameTestClock.now()});saveResident();render();notify('Đã mua '+food[0]+'.');return true
 }
 if(['kitchen-enter','kitchen-room','kitchen-exit','beach-enter','beach-exit','beach-fish','fish-back'].includes(act))return false;
 if(act.startsWith('kitchen-'))return handleKitchenAction(act,b);
 if(act.startsWith('fish-')||act.startsWith('beach-'))return handleBeachAction(act,b);
 return false
}
/* Weather is shared even when the original room animation has stopped. */
let coastalLocalCanvas=null,coastalRainArt=null,coastalWet=null,coastalEviction=false;
function worldRainLocked(){return ambientWeatherIsWet()}
function worldBeachLeaveRain(){
 if(!beachScene||!worldRainLocked()||coastalEviction)return false;
 coastalEviction=true;fishCancel();
 SceneTransition.whenIdle().then(()=>{if(beachScene&&worldRainLocked())return moveScene('city').then(ok=>{if(ok)notify('Trời mưa, bãi biển đã đóng cửa. Bạn đã trở về bản đồ.')})}).finally(()=>{coastalEviction=false});
 return true
}
function worldLocalEnter(scene){
 if(scene!=='kitchen'&&scene!=='academy')return;
 if(!coastalLocalCanvas){coastalLocalCanvas=ambientMakeCanvas(1920,1080);coastalLocalCanvas.className='local-weather-canvas';coastalLocalCanvas.setAttribute('aria-hidden','true');document.getElementById('room-bg').after(coastalLocalCanvas)}
 if(!coastalRainArt){coastalRainArt=document.createElement('div');coastalRainArt.className='kitchen-rain-art';coastalRainArt.style.backgroundImage='url("'+K_RAIN_BG+'")';coastalRainArt.setAttribute('aria-hidden','true');document.getElementById('room-bg').after(coastalRainArt)}
 worldWeatherCheck(ambientRuntime.weather.value);
}
const K_GLASS=[[[538,241],[688,241],[688,511],[646,511],[646,471],[603,471],[603,511],[538,511]],[[709,242],[847,242],[847,435],[813,435],[791,458],[781,511],[709,511]]];
const AC_GLASS=[[[77,208],[293,156],[293,515],[222,545],[77,579]],[[314,165],[414,222],[414,504],[314,527]],[[435,231],[497,263],[497,413],[435,438]],[[314,49],[414,109],[414,208],[314,151]],[[435,129],[496,218],[496,250],[435,219]]];
function worldLocalPaint(amount){
 const canvas=coastalLocalCanvas;if(!canvas)return;
 const kitchen=stage.classList.contains('kitchen-scene'),academy=stage.classList.contains('academy-scene');
 if(!kitchen&&!academy)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,1920,1080);
 if(amount<=.002)return;
 ctx.save();ctx.beginPath();for(const poly of kitchen?K_GLASS:AC_GLASS){poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}ctx.clip();
 const bounds=kitchen?[505,210,360,390]:[65,25,455,560], [x0,y0,w,h]=bounds;
 ctx.fillStyle=night?'#6583ad':'#91a5ac';ctx.globalAlpha=amount*.22;ctx.fillRect(x0,y0,w,h);
 const sec=performance.now()/1000;ctx.strokeStyle=night?'#c9e8ff':'#f1fbff';ctx.lineCap='round';
 for(let i=0;i<(kitchen?83:130);i++){const p=(i*71.23)%w,fall=(i*47.19+sec*(160+i%7*31))%h,x=x0+p+fall*.045,y=y0+fall,len=10+i%13;ctx.globalAlpha=amount*(.17+(i%5)*.06);ctx.lineWidth=i%6===0?1.8:1.1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len*.10,y+len);ctx.stroke()}
 ctx.restore();
}
function worldWeatherCheck(amount){
 const wet=worldRainLocked(),city=stage.classList.contains('city'),pin=city?layout.querySelector('.city-pin[data-id="beach"]'):null;
 if(pin&&pin.dataset.rain!==String(wet)){
  pin.dataset.rain=String(wet);pin.classList.toggle('beach-closed',wet);pin.setAttribute('aria-label',wet?'Bãi biển đóng cửa vì trời mưa':'Bãi biển An Hải');const label=pin.querySelector('.city-pin-label');if(label)label.innerHTML=(wet?TEMPLE_ICON.lock+' Bãi biển · Mưa':'Bãi biển');
  if(citySelection==='beach'){const panel=layout.querySelector('.city-info');if(panel){panel.outerHTML=cityInfo(cityLocation('beach'))}}
 }
 if(beachScene&&wet)worldBeachLeaveRain();
 if(coastalRainArt)coastalRainArt.style.opacity=String(night?0:amount);
 coastalWet=wet;
}
function coastalWeatherTick(){
 if(document.hidden)return;
 if(!ambientRuntime.active)ambientWeatherUpdate(performance.now(),ambientMotion());
 if(stage.classList.contains('kitchen-scene')||stage.classList.contains('academy-scene'))worldLocalPaint(ambientRuntime.weather.value);
}
setInterval(coastalWeatherTick,100);
