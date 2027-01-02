const K_BG="../city/assets/demo6/73c96a0e6e978a805250.webp";
const K_ART={"egg":"../city/assets/demo6/7f9c77bbb44a6e8a4b48.webp","fish":"../city/assets/demo6/485af8d37a02d0be1151.webp","pork":"../city/assets/demo6/206f99dc240b8cb8c530.webp","spinach":"../city/assets/demo6/2f98f9aa24b58f91788b.webp","greens":"../city/assets/demo6/b218b3a1d985dd912c52.webp","tomato":"../city/assets/demo6/b8dcc94c7e5bd4130d26.webp","scallion":"../city/assets/demo6/d11caa7db5e53348ba56.webp","garlic":"../city/assets/demo6/4b7efe62737b4836a284.webp","chili":"../city/assets/demo6/bd596eda7d2dc173fc82.webp","oil":"../city/assets/demo6/3664bb99043563e7e8e1.webp","water":"../city/assets/demo6/2d22c76749725a6d1695.webp","salt":"../city/assets/demo6/521786c9bd0dd571d91d.webp","sugar":"../city/assets/demo6/e52885bda9fd7082fa10.webp","msg":"../city/assets/demo6/fd05711c47d64f5e3424.webp","fishsauce":"../city/assets/demo6/a836922ea3419809dba7.webp","pan":"../city/assets/demo6/77f5071b2b84aaa00870.webp","pot":"../city/assets/demo6/0ba90fa3531f35172600.webp","board":"../city/assets/demo6/42fb0bcc159d7a8a6476.webp","omelette":"../city/assets/demo6/634a600b4c13614cc87d.webp","boiled":"../city/assets/demo6/58a98a5efcaded5e6f9a.webp","stirfry":"../city/assets/demo6/dc68952abd2c1483f4fa.webp","tomatosoup":"../city/assets/demo6/30e3b03ccbeee985596d.webp","greensoup":"../city/assets/demo6/495021ddee66f15fe167.webp","braisedfish":"../city/assets/demo6/8529f71b2747a36ac454.webp","porkrim":"../city/assets/demo6/3ac4e12699a3b7097e5e.webp","failed":"../city/assets/demo6/b34dd789f07029ff3c74.webp"};
const K_FOOD={egg:['Trứng',1,48,168],fish:['Cá',3,8,72],pork:['Thịt heo',3,10,72],spinach:['Rau muống',1,18,96],greens:['Cải xanh',1,18,96],tomato:['Cà chua',1,36,120],scallion:['Hành lá',1,20,96],garlic:['Tỏi',1,96,240],chili:['Ớt',1,36,120]};
const K_SPICE={oil:'Dầu ăn',water:'Nước',salt:'Muối',sugar:'Đường',msg:'Bột ngọt',fishsauce:'Nước mắm'};
const K_MEALS={omelette:'Trứng chiên',boiled:'Trứng luộc',stirfry:'Rau muống xào tỏi',tomatosoup:'Canh cà chua trứng',greensoup:'Canh cải thịt băm',braisedfish:'Cá kho',porkrim:'Thịt rim'};
const K_PREP={whole:'Nguyên',chop:'Băm nhỏ',cut:'Cắt nhỏ',beat:'Đánh trứng'};
const K_BAG=18,K_FRIDGE=10,K_HOUR=3600000;
function kState(r,now=GameTestClock.now()){
 if(!r.kitchen||r.kitchen.v!==1){
  r.kitchen={v:1,seq:0,items:[],known:[],pending:null,last:null,satedUntil:0};
  for(const key of ['egg','egg','egg','fish','pork','spinach','greens','tomato','scallion','garlic','garlic','chili'])kAdd(r.kitchen,key,'raw','bag',now);
 }return r.kitchen;
}
function kAdd(s,key,kind,loc,now){let i={id:'k'+(++s.seq),key,kind,loc,fresh:1,lastAt:now};s.items.push(i);return i;}
function kSync(s,now=GameTestClock.now()){
 for(const i of s.items){const hours=i.kind==='meal'?(i.loc==='fridge'?48:4):K_FOOD[i.key]?.[i.loc==='fridge'?3:2]||24;i.fresh=Math.max(0,i.fresh-Math.max(0,now-i.lastAt)/(hours*K_HOUR));i.lastAt=Math.max(i.lastAt,now)}
}
function kCount(s,loc){return s.items.filter(i=>i.loc===loc).length}
function kMove(s,id,loc,now=GameTestClock.now()){kSync(s,now);const i=s.items.find(i=>i.id===id);if(s.pending||!i||!['bag','fridge'].includes(loc)||i.loc===loc)return false;if(kCount(s,loc)>=(loc==='bag'?K_BAG:K_FRIDGE))return false;i.loc=loc;return true}
function kDraftNew(){return {utensil:'',ids:[],prep:{},prepWork:{},board:null,bowl:null,stirred:0,selected:null,parts:Object.fromEntries(Object.keys(K_SPICE).map(k=>[k,0])),order:[],heat:'',minutes:10,work:0}}
function kEvaluate(s,d){
 const selected=d.ids.map(id=>s.items.find(i=>i.id===id)),bad=(reason)=>({ok:false,reason});
 if(!selected.length||selected.some(i=>!i||i.kind!=='raw'||i.loc!=='bag'||i.fresh<=0)||new Set(d.ids).size!==d.ids.length)return bad('Nguyên liệu không còn dùng được.');
 const keys=selected.map(i=>i.key),has=k=>keys.includes(k),core=[...new Set(keys.filter(k=>!['scallion','garlic','chili'].includes(k)))].sort().join(','),p=d.parts,ut=d.utensil,h=d.heat,t=d.minutes;
 const prep=(key,type)=>selected.filter(i=>i.key===key).every(i=>(d.prep[i.id]||'whole')===type);
 const pos=key=>d.order.findIndex(x=>x===key||selected.some(i=>i.id===x&&i.key===key));
 const before=(a,b)=>pos(a)>=0&&pos(b)>=0&&pos(a)<pos(b);
 const season=p.salt+p.fishsauce>=1, range=(a,b)=>t>=a&&t<=b, medium=['low','medium'].includes(h), medhigh=['medium','high'].includes(h);
 if(Object.values(p).some(x=>!Number.isInteger(x)||x<0)||p.salt+p.fishsauce>2||p.sugar>2||p.msg>1||p.oil>2||p.water>3)return bad('Gia vị hoặc lượng chất lỏng mất cân đối.');
 if(selected.length>K_MAX_INGREDIENTS||Object.keys(K_FOOD).some(k=>keys.filter(x=>x===k).length>(k==='egg'?3:2)))return bad('Quá nhiều nguyên liệu cho một phần ăn.');
 if(['scallion','garlic','chili'].some(k=>has(k)&&!prep(k,'chop')))return bad('Nguyên liệu phụ chưa được sơ chế.');
 let key='',utok=false,prepok=false,seasonok=false,orderok=false,heatok=false;
 switch(core){
 case 'egg':
  if(ut==='pot'){key='boiled';utok=true;prepok=prep('egg','whole');seasonok=p.water>=1&&!p.oil&&!p.sugar&&!p.msg&&!p.fishsauce&&!has('scallion')&&!has('garlic')&&!has('chili');orderok=true;heatok=medhigh&&range(8,15)}
  else {key='omelette';utok=ut==='pan';prepok=prep('egg','beat');seasonok=p.oil>=1&&!p.water&&season;orderok=before('oil','egg');heatok=medium&&range(3,8)}break;
 case 'spinach':key='stirfry';utok=ut==='pan';prepok=prep('spinach','cut')&&has('garlic');seasonok=p.oil>=1&&p.water<=1&&season;orderok=before('oil','spinach')&&before('garlic','spinach');heatok=medhigh&&range(3,8);break;
 case 'egg,tomato':key='tomatosoup';utok=ut==='pot';prepok=prep('tomato','cut')&&prep('egg','beat');seasonok=p.water>=1&&season;orderok=before('water','egg')&&before('tomato','egg');heatok=medhigh&&range(6,16);break;
 case 'greens,pork':key='greensoup';utok=ut==='pot';prepok=prep('greens','cut')&&prep('pork','chop');seasonok=p.water>=1&&season;orderok=before('water','greens')&&before('pork','greens');heatok=medhigh&&range(12,25);break;
 case 'fish':key='braisedfish';utok=ut==='pot';prepok=prep('fish','whole')||prep('fish','cut');seasonok=p.water>=1&&p.fishsauce>=1&&p.sugar>=1;orderok=true;heatok=medium&&range(20,40);break;
 case 'pork':key='porkrim';utok=ut==='pan';prepok=prep('pork','cut');seasonok=p.fishsauce>=1&&p.sugar>=1&&p.water<=1;orderok=!p.oil||before('oil','pork');heatok=medium&&range(14,30);break;
 default:return bad('Các nguyên liệu chính chưa tạo thành món phù hợp.');
 }
 if(!utok)return bad('Dụng cụ chưa phù hợp với món.');
 if(!prepok)return bad('Cách sơ chế chưa phù hợp.');
 if(!seasonok)return bad('Thiếu hoặc thừa gia vị, dầu hay nước.');
 if(!orderok)return bad('Trình tự cho nguyên liệu chưa phù hợp.');
 if(!heatok)return bad('Món chưa chín tới hoặc quá lửa.');if(!kCompatible(s,d))return bad('Thành phần hoặc lượng gia vị không phù hợp.');if(key==='stirfry'&&!(d.stirred>0))return bad('Rau chưa được đảo đều.');return {ok:true,key};
}
function kStart(s,d,now=GameTestClock.now()){
 kSync(s,now);
 if(s.pending||!d.utensil||!d.heat||!d.ids.length||d.board||d.bowl||d.ids.some(id=>!s.items.some(i=>i.id===id&&i.loc==='bag'&&i.kind==='raw'&&i.fresh>0)))return false;
 let outcome=kEvaluate(s,d),view=wbRecipeView(s,d);s.items=s.items.filter(i=>!d.ids.includes(i.id));s.last=null;
 s.pending={id:'cook-'+(++s.seq),started:now,finish:now+5000,outcome,view};return true;
}
function kSettle(s,now=GameTestClock.now()){
 if(!s.pending||s.pending.finish>now)return false;
 let result=s.pending.outcome,finished=s.pending.finish;s.pending=null;
 if(result.ok){let i=kAdd(s,result.key,'meal',kCount(s,'bag')<K_BAG?'bag':'fridge',finished);kSync(s,now);if(!s.known.includes(result.key))s.known.push(result.key);s.last={...result,item:i.id}}
 else s.last={...result};
 return true;
}
function kEat(s,id,now=GameTestClock.now()){kSync(s,now);let i=s.items.find(i=>i.id===id&&i.kind==='meal'&&i.fresh>0);if(!i)return false;s.items=s.items.filter(x=>x.id!==id);s.satedUntil=now+4*K_HOUR;return true}

let kitchenScene=false,kd=kDraftNew(),kSelected=null,kNotice='',kTimer=null;
function kImg(key,cls=''){return '<img draggable="false" class="k-art '+cls+'" src="'+K_ART[key]+'" alt="">'}
function kLabel(key){return K_FOOD[key]?.[0]||K_MEALS[key]||K_SPICE[key]||key}
function kS(){const s=kState(resident);kSync(s);if(kSettle(s)){kd=kDraftNew();saveResident();}return s}
function kBtn(label,act,attrs='',cls=''){return '<button type="button" class="k-btn '+cls+'" data-action="'+act+'" '+attrs+'>'+label+'</button>'}
function kHead(title,desc){return '<header class="k-head"><div><h2 id="modalTitle">'+title+'</h2><p>'+desc+'</p></div><button class="k-close" data-action="close" aria-label="Đóng">×</button></header>'}
function kNote(){return kNotice?'<div class="k-notice" role="status">'+safeText(kNotice)+'</div>':''}
function kRefresh(mode=currentModal){saveResident();if(mode?.startsWith('kitchen-'))showModal(mode)}
function renderKitchen(){
 kS();stage.className='stage cozy kitchen-scene city-map-preview'+(night?' night':'');document.getElementById('room-bg').style.backgroundImage='url("'+(night?K_NIGHT_BG:K_BG)+'")';
 const spot=(x,y,w,h,label,act)=>'<button type="button" class="k-object-hotspot" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px" data-action="'+act+'" aria-label="'+label+'"><span>'+label+'</span></button>';
 layout.innerHTML=roomHeader()+spot(223,280,273,627,'Tủ lạnh','kitchen-fridge')+spot(970,500,308,121,'Nấu ăn','kitchen-cook')+spot(1328,627,250,277,'Máy giặt','kitchen-washer')+spot(1613,199,282,665,'Về phòng','kitchen-room');
 worldLocalEnter("kitchen");layout.insertAdjacentHTML('beforeend','<button class="coastal-kitchen-bag" data-action="kitchen-bag">'+icon('shop')+' Túi đồ</button><button class="coastal-kitchen-back" data-action="kitchen-room">'+icon('home')+' Về phòng</button>');if(currentModal)showModal(currentModal);saveResident()
}
function kFresh(i){return i.fresh<=0?'Hỏng':i.fresh<.3?'Sắp hỏng':i.fresh<.65?'Còn dùng được':'Tươi'}
function kItem(i,mode){const chosen=(mode==='cook'?kd.selected===i.id:kSelected===i.id),prepped=mode==='cook'&&kd.prep[i.id];return '<button class="k-item '+(chosen?'selected ':'')+(i.fresh<=0?'spoiled':'')+'" draggable="'+(i.fresh>0||mode!=='cook')+'" data-kdrag="item:'+i.id+'" data-action="'+(mode==='cook'?'kitchen-select':'kitchen-storage-select')+'" data-id="'+i.id+'" title="'+kLabel(i.key)+' · '+kFresh(i)+'">'+kImg(i.key)+'<strong>'+safeText(i.species?fishKind(i.species)?.name||kLabel(i.key):kLabel(i.key))+'</strong><small>'+(prepped?K_PREP[prepped]:kFresh(i))+'</small><span class="k-fresh"><i style="width:'+Math.round(i.fresh*100)+'%"></i></span></button>'}
function kStorage(s){let i=s.items.find(i=>i.id===kSelected),items=loc=>s.items.filter(i=>i.loc===loc).map(i=>kItem(i,'store')).join('')||'<div class="k-empty">Chưa có đồ</div>';
 return kHead('Túi đồ & tủ lạnh','Kéo thả hoặc chọn thực phẩm để chuyển chỗ. Mỗi ô chứa một phần.') +kNote()+coastalFridgeLink()+'<div class="k-storage"><section class="k-pane" data-kdrop="bag"><h3>Túi đồ <span>'+kCount(s,'bag')+'/'+K_BAG+'</span></h3><div class="k-inventory">'+items('bag')+'</div></section><section class="k-pane fridge" data-kdrop="fridge"><h3>Tủ lạnh <span>'+kCount(s,'fridge')+'/'+K_FRIDGE+'</span></h3><div class="k-inventory">'+items('fridge')+'</div></section></div><div class="k-bottom">'+(i?'<div><strong>'+kLabel(i.key)+'</strong> · '+kFresh(i)+' <small>('+Math.round(i.fresh*100)+'%)</small></div><div class="k-actions">'+kBtn(i.loc==='bag'?'Cất vào tủ lạnh':'Lấy ra túi','kitchen-move','data-id="'+i.id+'" data-loc="'+(i.loc==='bag'?'fridge':'bag')+'"')+(i.kind==='meal'&&i.fresh>0?kBtn('Ăn','kitchen-eat','data-id="'+i.id+'"','primary'):'')+kBtn('Bỏ đi','kitchen-discard','data-id="'+i.id+'"','danger')+'</div>':'<small>Thực phẩm giảm độ tươi theo thời gian thực trong game. Làm lạnh chỉ làm chậm, không làm mới.</small>')+'</div><footer class="k-foot">'+kBtn('Nấu ăn','kitchen-cook','','primary')+'</footer>'}
const K_WB_BG="../city/assets/demo6/1cdc5b566a133a0f0fda.webp";
const K_WB_ART={"board":"../city/assets/demo6/dd17a6d0b20b3518ecdf.webp","knife":"../city/assets/demo6/f61685e2f3a5bd61928d.webp","stove":"../city/assets/demo6/3de97b718133d3db25d1.webp","bowl":"../city/assets/demo6/9bfaf173f2eee6141e33.webp","pot-empty":"../city/assets/demo6/602c50b03f572d9a67a3.webp","pot-water":"../city/assets/demo6/6c913d6b10f934b82f24.webp","pot-oil":"../city/assets/demo6/41f43d99fde1c9f4cbcf.webp","bowl-egg":"../city/assets/demo6/43c4ea91fe97ec653e46.webp","pan-empty":"../city/assets/demo6/5ad53caaa39b5a5e7054.webp","pan-water":"../city/assets/demo6/9f4831c90fe74613ce63.webp","pan-oil":"../city/assets/demo6/3c26e366b85ec9c0bab8.webp","flame":"../city/assets/demo6/2d3e2cb82cd665ac6389.webp","fish-cut":"../city/assets/demo6/0088990f871b51a353e4.webp","pork-cut":"../city/assets/demo6/fe0ac0d4fcd258182569.webp","pork-chop":"../city/assets/demo6/c52d242e38941dbbd95a.webp","spinach-cut":"../city/assets/demo6/cf69e5c361b9990b1b84.webp","greens-cut":"../city/assets/demo6/49d6da68d7c8f86e017c.webp","tomato-cut":"../city/assets/demo6/c32110f38c73f4316648.webp","scallion-chop":"../city/assets/demo6/dfb20bd35bd6e3fcd4bd.webp","garlic-chop":"../city/assets/demo6/4b41c7126fa516ffd92b.webp","chili-chop":"../city/assets/demo6/ddd012f7f7e8ef2e364d.webp","egg-beat":"../city/assets/demo6/01c15fdff25b4dfa3162.webp","whisk":"../city/assets/demo6/fdb1c750642601d6b840.webp","spatula":"../city/assets/demo6/4ccb585d3428b33a8271.webp","plate":"../city/assets/demo6/48cbe84bbcd0a6bda7a0.webp","spoon":"../city/assets/demo6/9fe945ee64e4ba2bb60b.webp"};
// Immersive close-up cooking station. One gesture model for mouse, pen and touch.
let wbSelected='',wbFx='',wbDrag=null,wbCutMode='cut';
const WB_HEAT=['','low','medium','high'],WB_HEAT_LABEL=['Tắt','Lửa nhỏ','Lửa vừa','Lửa to'];
const WB_PREP_IMG={fish:'fish-cut',pork:'pork-cut',spinach:'spinach-cut',greens:'greens-cut',tomato:'tomato-cut',scallion:'scallion-chop',garlic:'garlic-chop',chili:'chili-chop',egg:'egg-beat'};
function wbSrc(key){return K_WB_ART[key]||K_ART[key]}
function wbImg(key,cls='',alt=''){return '<img class="wb-art '+cls+'" src="'+wbSrc(key)+'" alt="'+safeText(alt)+'" draggable="false">'}
function wbPrepKey(i,prep){return prep==='chop'&&i.key==='pork'?'pork-chop':prep&&prep!=='whole'?(WB_PREP_IMG[i.key]||i.key):i.key}
function wbItemLabel(i,prep){return kLabel(i.key)+(prep&&prep!=='whole'?' · '+K_PREP[prep]:'')}
function wbDragBtn(token,key,label,cls='',extra=''){return '<button type="button" class="wb-draggable '+cls+(wbSelected===token?' wb-selected':'')+'" data-wb-drag="'+token+'" data-wb-tip="'+safeText(label)+'" aria-label="'+safeText(label)+'" '+extra+'>'+wbImg(key,'',label)+'</button>'}
function wbTargetLabel(label,sub=''){return ''}
function wbTargetBtn(target,label){return '<button type="button" class="wb-target-button" data-wb-target="'+target+'" data-wb-tip="'+safeText(label)+'" aria-label="'+safeText(label)+'">+</button>'}
function wbReady(){return !!(kd.utensil&&kd.heat&&kd.ids.length&&!kd.board&&!kd.bowl)}
function wbVesselKey(view){let u=view.utensil;if(!u)return 'stove';return u+(view.parts?.water>0?'-water':view.parts?.oil>0?'-oil':'-empty')}
function wbRecipeView(s,d){return {utensil:d.utensil,heat:d.heat,minutes:d.minutes,parts:{...d.parts},ingredients:d.ids.map(id=>{let i=s.items.find(x=>x.id===id);return i?{id,key:i.key,prep:d.prep[id]||'whole'}:null}).filter(Boolean),stirred:d.stirred||0}}
function wbShelf(view,locked){
 return '<div class="wb-rack">'+['pot','pan'].map(u=>'<div class="wb-rack-slot '+(view.utensil===u?'equipped':'')+'" '+(view.utensil===u?'data-wb-tip="Đang đặt trên bếp"':'')+'>'+(view.utensil===u?'':locked?wbImg(u+'-empty'):wbDragBtn('vessel:'+u,u+'-empty',u==='pot'?'Nồi':'Chảo'))+'</div>').join('')+'</div>'
}
function wbSpices(view,locked){
 return '<div class="wb-pantry"><div class="wb-pantry-row">'+Object.entries(K_SPICE).map(([key,name])=>'<div class="wb-spice">'+(locked?wbImg(key):wbDragBtn('spice:'+key,key,name+(view.parts?.[key]?' · Đã thêm '+view.parts[key]+' phần':'')))+(view.parts?.[key]?'<b class="wb-dose" aria-hidden="true">'+view.parts[key]+'</b>':'')+'</div>').join('')+'</div></div>'
}
function wbBoard(s,locked){
 const i=locked?null:s.items.find(i=>i.id===kd.board),prep=i?kd.prep[i.id]:'',work=i?kd.prepWork[i.id]:null;
 const mode=i?.key==='pork'?wbCutMode:['garlic','scallion','chili'].includes(i?.key)?'chop':'cut';
 return '<div class="wb-board wb-drop" data-wb-drop="board" data-wb-tip="Thớt · '+(i?'Kéo dao qua nguyên liệu':'Đặt nguyên liệu lên thớt')+'" tabindex="0" aria-label="Thớt sơ chế">'+wbImg('board','wb-board-art')+(i?'<div class="wb-board-food '+(wbFx==='board'?'wb-chop-fx':'')+'">'+wbDragBtn('item:'+i.id,wbPrepKey(i,prep),wbItemLabel(i,prep))+'</div>':'')+(i&&!locked?'<div class="wb-board-status">'+(i.key==='pork'?'<div class="wb-cut-toggle">'+wbIconBtn('▤','kitchen-wb-cut','Cắt lát','data-id="cut"',mode==='cut'?'active':'')+wbIconBtn('▦','kitchen-wb-cut','Băm nhỏ','data-id="chop"',mode==='chop'?'active':'')+'</div>':'')+'<span class="wb-prep-dots" data-wb-tip="'+(prep===mode?'Đã sơ chế':'Kéo dao qua nguyên liệu')+'">'+[1,2,3].map(n=>'<i class="'+((prep===mode||work?.mode===mode&&work.n>=n)?'done':'')+'"></i>').join('')+'</span></div>':'')+(!locked?wbTargetBtn('board','Đặt lên thớt'):'')+'</div>'
}
function wbBowl(s,locked){
 const i=locked?null:s.items.find(i=>i.id===kd.bowl),p=i?kd.prep[i.id]:'',n=i?kd.prepWork[i.id]?.n||0:0;
 return '<div class="wb-bowl wb-drop '+(wbFx==='bowl'?'wb-whisk-fx':'')+'" data-wb-drop="bowl" data-wb-tip="Bát đánh trứng" tabindex="0" aria-label="Bát đánh trứng">'+wbImg(p==='beat'?'bowl-egg':'bowl','wb-bowl-art')+(i?'<div class="wb-bowl-food '+(p==='beat'?'wb-mixed-egg':'')+'">'+wbDragBtn('item:'+i.id,p==='beat'?'bowl-egg':'egg',wbItemLabel(i,p))+'</div><span class="wb-prep-dots">'+[1,2,3].map(x=>'<i class="'+(n>=x?'done':'')+'"></i>').join('')+'</span>':'')+(!locked?wbTargetBtn('bowl','Đặt vào bát'):'')+'</div>'
}
function wbStove(view,locked){
 const h=Math.max(0,WB_HEAT.indexOf(view.heat)),u=view.utensil,ing=view.ingredients||[],liquid=view.parts?.water?'water':view.parts?.oil?'oil':'none';
 const label=u?(u==='pot'?'Nồi':'Chảo')+' · '+ing.length+'/'+K_MAX_INGREDIENTS+' phần'+(liquid==='water'?' · Có nước':liquid==='oil'?' · Có dầu':''):'Bếp ga · Kéo nồi hoặc chảo lên kiềng';
 return '<div class="wb-stove wb-drop '+(wbFx==='stove'?'wb-stove-fx':wbFx==='stir'?'wb-stir-fx':'')+'" data-wb-drop="stove" data-wb-tip="'+safeText(label)+'" data-heat="'+h+'" data-liquid="'+liquid+'" tabindex="0" aria-label="'+safeText(label)+'">'+wbImg('stove','wb-stove-art')+'<div class="wb-flame">'+wbImg('flame')+'</div>'+(u?'<div class="wb-vessel '+u+'">'+wbImg(wbVesselKey(view),'wb-vessel-art')+(view.parts?.water&&view.parts?.oil?'<div class="wb-oil-glints"><i></i><i></i><i></i></div>':'')+'<div class="wb-vessel-food">'+ing.slice(0,K_MAX_INGREDIENTS).map((i,n)=>'<div class="wb-particle" style="--i:'+n+';--r:'+((n%3-1)*12)+'deg">'+(locked?(i.key==='egg'&&i.prep==='beat'?'<span class="wb-egg-puddle"></span>':wbImg(wbPrepKey(i,i.prep))):'<button type="button" class="wb-draggable wb-placed" data-wb-drag="placed:'+i.id+'" data-wb-tip="'+safeText(wbItemLabel(i,i.prep)+' · Kéo về túi để lấy ra')+'" aria-label="'+safeText('Lấy '+kLabel(i.key)+' ra khỏi nồi/chảo')+'">'+(i.key==='egg'&&i.prep==='beat'?'<span class="wb-egg-puddle" data-wb-ghost="bowl-egg"></span>':wbImg(wbPrepKey(i,i.prep)))+'</button>')+'</div>').join('')+'</div><div class="wb-bubbles"><i></i><i></i><i></i><i></i><i></i></div><div class="wb-steam"><i></i><i></i><i></i></div></div><span class="wb-capacity" data-wb-tip="'+ing.length+'/'+K_MAX_INGREDIENTS+' phần nguyên liệu">'+Array.from({length:K_MAX_INGREDIENTS},(_,n)=>'<i class="'+(n<ing.length?'done':'')+'"></i>').join('')+'</span>':'')+(!locked?'<button type="button" class="wb-knob-hit" data-wb-knob data-wb-tip="'+WB_HEAT_LABEL[h]+' · Xoay núm ga" aria-label="Xoay núm ga"><i></i></button>'+wbTargetBtn('stove',u?'Cho vào dụng cụ':'Đặt dụng cụ'):'')+'</div>'
}
function wbControls(view,locked,s){
 const h=Math.max(0,WB_HEAT.indexOf(view.heat));
 if(locked){let p=s.pending;return '<div class="wb-controls wb-cooking-status" data-wb-tip="Đang nấu · '+view.minutes+' phút"><span class="wb-time-number">'+view.minutes+'′</span><progress id="k-progress" max="100" value="'+Math.max(0,Math.min(100,(GameTestClock.now()-p.started)/50))+'"></progress></div>'}
 return '<div class="wb-controls">'+wbIconBtn('↶','kitchen-wb-undo','Hoàn tác lần thêm gần nhất',kd.order.length?'':'disabled')+wbIconBtn('⟳','kitchen-reset','Chuẩn bị lại')+'<div class="wb-control wb-heat-control" data-wb-tip="'+WB_HEAT_LABEL[h]+'"><span class="wb-heat-glyph">♨</span><input type="range" id="wb-heat" min="0" max="3" step="1" value="'+h+'" aria-label="Mức lửa bếp ga" aria-valuetext="'+WB_HEAT_LABEL[h]+'"></div><div class="wb-control wb-clock-control" data-wb-tip="Thời gian nấu · '+view.minutes+' phút">'+icon('clock')+'<input type="range" id="wb-time" min="1" max="45" value="'+view.minutes+'" aria-label="Thời gian nấu"><b class="wb-time-number" id="wb-time-label">'+view.minutes+'′</b></div>'+wbIconBtn('▶','kitchen-start','Tua nhanh quá trình nấu','id="wb-cook-start" '+(wbReady()?'':'disabled'),'wb-start')+'</div>'
}
function wbTray(s,locked){
 let bag=s.items.filter(i=>i.loc==='bag'&&i.kind==='raw'&&!kd.ids.includes(i.id)&&i.id!==kd.board&&i.id!==kd.bowl);
 return '<footer class="wb-tray" data-wb-drop="bag" aria-label="Túi nguyên liệu"><div class="wb-inventory">'+(bag.length?bag.map(i=>'<div class="wb-slot '+(i.fresh<=0?'spoiled':'')+'" data-wb-tip="'+safeText(wbItemLabel(i,kd.prep[i.id])+' · '+kFresh(i))+'">'+wbDragBtn('item:'+i.id,wbPrepKey(i,kd.prep[i.id]),wbItemLabel(i,kd.prep[i.id])+' · '+kFresh(i),'',i.fresh<=0?'disabled':'')+'</div>').join(''):'<div class="wb-empty" data-wb-tip="Túi đồ trống">—</div>')+'</div><div class="wb-tray-tools">'+wbIconBtn('❄','kitchen-fridge','Tủ lạnh')+wbIconBtn(icon('book'),'kitchen-book','Sổ món ăn')+'</div></footer>'
}
function wbResult(s){
 const i=s.items.find(i=>i.id===s.last.item),desc=s.last.ok?(K_MEALS[s.last.key]+' · '+(i?'Đã đặt vào '+(i.loc==='fridge'?'tủ lạnh':'túi đồ'):'Đã sử dụng')):s.last.reason+' · Nguyên liệu đã sử dụng không được hoàn lại';
 return '<div class="wb-result"><div class="wb-plate" data-wb-tip="'+safeText(desc)+'" tabindex="0">'+kImg(s.last.ok?s.last.key:'failed')+'<span class="wb-result-mark '+(s.last.ok?'ok':'bad')+'" data-wb-tip="'+safeText(desc)+'">'+(s.last.ok?'✓':'!')+'</span></div><div class="wb-result-actions">'+(i&&i.fresh>0?wbIconBtn('🍴','kitchen-eat','Ăn ngay','data-id="'+i.id+'"','wb-start')+wbIconBtn('❄','kitchen-result-store',i.loc==='fridge'?'Mở tủ lạnh':'Cất vào tủ lạnh','data-id="'+i.id+'"'):'')+wbIconBtn('⟳','kitchen-new','Nấu món khác','','wb-start')+'</div>'+(kNotice?'<div class="wb-toast" role="status">'+safeText(kNotice)+'</div>':'')+'</div>'
}
function kCook(s){
 const valid=id=>s.items.some(i=>i.id===id&&i.loc==='bag'&&i.kind==='raw'&&i.fresh>0);
 if(!s.pending&&!s.last){const invalid=kd.ids.some(id=>!valid(id))||kd.board&&!valid(kd.board)||kd.bowl&&!valid(kd.bowl);kd.ids=kd.ids.filter(valid);kd.order=kd.order.filter(x=>x in K_SPICE||valid(x));if(kd.board&&!valid(kd.board))kd.board=null;if(kd.bowl&&!valid(kd.bowl))kd.bowl=null;if(invalid)kNotice='Một số nguyên liệu không còn dùng được.'}
 const locked=!!s.pending,view=locked?(s.pending.view||{utensil:'pot',parts:{},heat:'medium',minutes:10,ingredients:[]}):wbRecipeView(s,kd);
 return '<section class="wb-wrap" style="--wb-bg:url(&quot;'+K_WB_BG+'&quot;)" aria-label="Bàn bếp tương tác"><header class="wb-header"><h2 class="wb-sr-only" id="modalTitle">Bếp của tôi</h2><button type="button" class="wb-close" data-action="close" data-wb-tip="Đóng bếp" aria-label="Đóng bếp">×</button></header>'+(s.last&&!locked?wbResult(s):'<main class="wb-counter">'+wbShelf(view,locked)+wbSpices(view,locked)+wbBoard(s,locked)+(!locked?wbDragBtn('tool:knife','knife','Dao · Kéo qua nguyên liệu trên thớt','wb-knife')+wbDragBtn('tool:whisk','whisk','Phới · Kéo qua bát trứng','wb-whisk')+wbDragBtn('tool:spatula','spatula','Xẻng · Đảo nguyên liệu','wb-spatula'):'')+wbBowl(s,locked)+wbStove(view,locked)+wbControls(view,locked,s)+(kNotice?'<div class="wb-toast" role="status">'+safeText(kNotice)+'</div>':'')+'</main>'+(locked?'<footer class="wb-tray wb-tray-locked" aria-hidden="true"></footer>':wbTray(s,locked)))+'</section>';
}
function wbClearSelection(){wbSelected='';document.querySelectorAll('.wb-selected').forEach(x=>x.classList.remove('wb-selected'))}
function wbSetSelection(token){wbSelected=wbSelected===token?'':token;document.querySelectorAll('[data-wb-drag]').forEach(x=>x.classList.toggle('wb-selected',x.dataset.wbDrag===wbSelected));let h=document.querySelector('.wb-gesture-hint');if(h)h.textContent=wbSelected?'Đã chọn · Bấm nơi cần sử dụng':'Kéo thả trực tiếp · Có thể bấm để chọn';}
function wbPrep(tool,strokes,s){
 let id=tool==='knife'?kd.board:kd.bowl,i=s.items.find(x=>x.id===id);
 if(!i){kNotice=tool==='knife'?'Hãy đặt nguyên liệu lên thớt trước.':'Hãy đặt trứng vào bát trước.';return false}
 let mode=tool==='whisk'?'beat':i.key==='pork'?wbCutMode:['scallion','garlic','chili'].includes(i.key)?'chop':'cut';
 if(kd.prep[id]===mode){kNotice='Nguyên liệu đã được sơ chế.';return false}
 let w=kd.prepWork[id],n=Math.min(3,(w?.mode===mode?w.n:0)+Math.max(1,strokes));kd.prepWork[id]={mode,n};
 if(n===3){kd.prep[id]=mode;kNotice=K_FOOD[i.key][0]+' · '+K_PREP[mode]}
 wbFx=tool==='whisk'?'bowl':'board';return true;
}
function wbApply(token,target,strokes=1){
 if(currentModal!=='kitchen-cook')return false;
 const s=kS();if(s.pending||s.last)return false;
 let [type,id]=token.split(':');kNotice='';wbFx='';let done=false;
 if(type==='placed'){if(target==='bag'){done=wbRemoveIngredient(id);if(done)wbFx='stove'}else kNotice='Kéo nguyên liệu về túi để lấy ra.';}else if(type==='item'){
  const i=s.items.find(x=>x.id===id&&x.loc==='bag'&&x.kind==='raw'&&x.fresh>0);
  if(!i||kd.ids.includes(id)){kNotice='Nguyên liệu không còn dùng được.'}
  else if(target==='board'){
   if(i.key==='egg')kNotice='Trứng có thể cho vào bát đánh hoặc nồi.';
   else if(kd.board&&kd.board!==id)kNotice='Thớt đang có nguyên liệu.';
   else if(kd.bowl===id)kNotice='Nguyên liệu đang ở trong bát.';
   else{kd.board=id;wbCutMode='cut';done=true}
  }else if(target==='bowl'){
   if(i.key!=='egg')kNotice='Bát dùng để đánh trứng.';
   else if(kd.bowl&&kd.bowl!==id)kNotice='Bát đang có trứng.';
   else{kd.bowl=id;done=true}
  }else if(target==='stove'){
   done=kAddDraft(id);if(done){if(kd.bowl===id)kd.bowl=null;kd.stirred=0;wbFx='stove'}
  }else if(target==='bag'){if(kd.board===id){kd.board=null;done=true}if(kd.bowl===id){kd.bowl=null;done=true}}
 }else if(type==='vessel'&&target==='stove'){
  if(kd.utensil&&kd.utensil!==id&&(kd.ids.length||Object.values(kd.parts).some(Boolean)))kNotice='Nồi hoặc chảo đang có nguyên liệu. Hãy chuẩn bị lại nếu muốn đổi.';
  else{kd.utensil=id;done=true}
 }else if(type==='spice'&&target==='stove'){
  let n=kd.parts[id];kSpice(id,1);done=kd.parts[id]>n;if(done)wbFx='stove';else if(!kNotice)kNotice='Đã đạt lượng tối đa.';
 }else if(type==='tool'){
  if(id==='knife'&&target==='board')done=wbPrep(id,strokes,s);
  else if(id==='whisk'&&target==='bowl')done=wbPrep(id,strokes,s);
  else if(id==='spatula'&&target==='stove'){if(!kd.utensil||!kd.ids.length)kNotice='Chưa có nguyên liệu để đảo.';else{kd.stirred=(kd.stirred||0)+strokes;wbFx='stir';kNotice='Đã đảo đều nguyên liệu.';done=true}}
 }
 if(!done&&!kNotice)kNotice='Dụng cụ hoặc nguyên liệu không phù hợp với vị trí này.';
 wbSelected='';kRefresh();wbFx='';return done;
}
function wbUpdateControls(){
 const h=Math.max(0,WB_HEAT.indexOf(kd.heat));let e=document.querySelector('.wb-stove');if(e)e.dataset.heat=h;
 e=document.querySelector('[data-wb-knob]');if(e)e.dataset.wbTip=WB_HEAT_LABEL[h]+' · Xoay núm ga';
 e=document.querySelector('.wb-heat-control');if(e)e.dataset.wbTip=WB_HEAT_LABEL[h];
 e=document.getElementById('wb-heat');if(e){e.value=h;e.setAttribute('aria-valuetext',WB_HEAT_LABEL[h])}
 e=document.querySelector('.wb-clock-control');if(e)e.dataset.wbTip='Thời gian nấu · '+kd.minutes+' phút';
 e=document.getElementById('wb-time-label');if(e)e.textContent=kd.minutes+'′';
 e=document.getElementById('wb-cook-start');if(e)e.disabled=!wbReady()
}
function wbCanDrop(token,target){let type=token.split(':')[0],id=token.split(':')[1];return type==='placed'?target==='bag':type==='item'?['board','bowl','stove','bag'].includes(target):type==='vessel'||type==='spice'?target==='stove':id==='knife'?target==='board':id==='whisk'?target==='bowl':id==='spatula'?target==='stove':false}
function wbDragEnd(){
 if(!wbDrag)return;wbDrag.ghost?.remove();wbDrag.el?.classList.remove('wb-being-dragged');document.querySelectorAll('.wb-hover').forEach(e=>e.classList.remove('wb-hover'));wbDrag=null;
}
document.addEventListener('pointerdown',e=>{
 if(currentModal!=='kitchen-cook'||e.button!==0)return;let el=e.target.closest('[data-wb-drag]');if(!el||el.disabled||!el.closest('.wb-wrap'))return;
 if(kState(resident).pending||kState(resident).last)return;
 e.preventDefault();wbDragEnd();let r=el.getBoundingClientRect(),img=el.querySelector('img'),nw=img?.naturalWidth||r.width,nh=img?.naturalHeight||r.height,fit=Math.min(r.width/nw,r.height/nh);let renderedW=nw*fit,renderedH=nh*fit;
 wbDrag={pointer:e.pointerId,el,token:el.dataset.wbDrag,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,dist:0,moving:false,scale:Math.max(.35,stage.getBoundingClientRect().width/1920),ghost:null,hit:null,w:renderedW,h:renderedH};
 try{el.setPointerCapture(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 const d=wbDrag;if(!d||e.pointerId!==d.pointer)return;
 if(!d.moving&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>6){d.moving=true;let src=d.el.querySelector('img')?.src||wbSrc(d.el.querySelector('[data-wb-ghost]')?.dataset.wbGhost||'');if(src){let im=document.createElement('img');im.src=src;im.className='wb-ghost';im.style.width=Math.max(1,d.w)+'px';im.style.height=Math.max(1,d.h)+'px';document.body.appendChild(im);d.ghost=im}d.el.classList.add('wb-being-dragged')}
 if(!d.moving)return;e.preventDefault();
 if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'}
 let drop=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-wb-drop]');let ok=drop&&wbCanDrop(d.token,drop.dataset.wbDrop);
 let was=d.hit;if(d.hit!==drop){d.hit?.classList.remove('wb-hover');if(ok)drop.classList.add('wb-hover');d.hit=ok?drop:null;}
 if(ok&&was===drop&&d.token.startsWith('tool:'))d.dist+=Math.hypot(e.clientX-d.lastX,e.clientY-d.lastY)/d.scale;
 d.lastX=e.clientX;d.lastY=e.clientY;
},{passive:false});
document.addEventListener('pointerup',e=>{
 const d=wbDrag;if(!d||d.pointer!==e.pointerId)return;e.preventDefault();const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-wb-drop]')?.dataset.wbDrop,token=d.token,moving=d.moving,strokes=Math.min(3,Math.max(1,Math.floor(d.dist/75)+1));wbDragEnd();
 if(moving){if(target)wbApply(token,target,strokes);else wbClearSelection()}
 else{let drop=d.el.closest('[data-wb-drop]')?.dataset.wbDrop;if(wbSelected&&wbSelected!==token&&drop&&wbCanDrop(wbSelected,drop))wbApply(wbSelected,drop);else wbSetSelection(token)}
});
document.addEventListener('pointercancel',wbDragEnd);
document.addEventListener('click',e=>{
 if(currentModal!=='kitchen-cook'||!e.target.closest('.wb-wrap'))return;
 let target=e.target.closest('[data-wb-target]');if(target&&wbSelected){e.preventDefault();wbApply(wbSelected,target.dataset.wbTarget);return}
 let el=e.target.closest('[data-wb-drag]');if(el){if(e.detail===0&&!el.disabled)wbSetSelection(el.dataset.wbDrag);return}
 let drop=e.target.closest('[data-wb-drop]');if(drop&&wbSelected&&!e.target.closest('button,input'))wbApply(wbSelected,drop.dataset.wbDrop);
});
document.addEventListener('keydown',e=>{if(currentModal!=='kitchen-cook')return;if(e.key==='Escape'){wbDragEnd();wbClearSelection()}if((e.key==='Enter'||e.key===' ')&&wbSelected&&e.target.matches('[data-wb-drop]')){e.preventDefault();wbApply(wbSelected,e.target.dataset.wbDrop)}});
document.addEventListener('input',e=>{if(currentModal!=='kitchen-cook')return;if(e.target.id==='wb-heat'){kd.heat=WB_HEAT[Number(e.target.value)]||'';wbUpdateControls()}else if(e.target.id==='wb-time'){kd.minutes=Number(e.target.value);wbUpdateControls()}});


let wbKnobDrag=null;
function wbHeatSet(v){kd.heat=WB_HEAT[Math.max(0,Math.min(3,Math.round(v)))]||'';wbUpdateControls()}
document.addEventListener('pointerdown',e=>{let knob=e.target.closest('[data-wb-knob]');if(!knob||currentModal!=='kitchen-cook'||kState(resident).pending||kState(resident).last||e.button!==0)return;e.preventDefault();wbKnobDrag={id:e.pointerId,x:e.clientX,y:e.clientY,start:Math.max(0,WB_HEAT.indexOf(kd.heat)),moved:false,scale:Math.max(.35,stage.getBoundingClientRect().width/1920)};try{knob.setPointerCapture(e.pointerId)}catch{}});
document.addEventListener('pointermove',e=>{let d=wbKnobDrag;if(!d||d.id!==e.pointerId)return;e.preventDefault();let dx=(e.clientX-d.x)/d.scale,dy=(d.y-e.clientY)/d.scale,delta=Math.abs(dx)>=Math.abs(dy)?dx:dy;if(Math.abs(delta)>6)d.moved=true;if(d.moved)wbHeatSet(d.start+Math.round(delta/36))},{passive:false});
document.addEventListener('pointerup',e=>{let d=wbKnobDrag;if(!d||d.id!==e.pointerId)return;e.preventDefault();if(!d.moved)wbHeatSet((d.start+1)%4);wbKnobDrag=null});
document.addEventListener('pointercancel',()=>{wbKnobDrag=null});
document.addEventListener('click',e=>{if(e.detail===0&&e.target.closest('[data-wb-knob]')&&currentModal==='kitchen-cook')wbHeatSet((Math.max(0,WB_HEAT.indexOf(kd.heat))+1)%4)});

function kitchenModal(mode){const s=kS();if(mode==='kitchen-cook')return kCook(s);if(['kitchen-fridge','kitchen-bag'].includes(mode))return kStorage(s);if(mode==='kitchen-book')return kHead('Sổ tay món ăn','Mỗi món ghi lại một lần bạn tự khám phá thành công.')+'<div class="k-book">'+Object.keys(K_MEALS).map(key=>s.known.includes(key)?'<article>'+kImg(key)+'<strong>'+K_MEALS[key]+'</strong></article>':'<article class="unknown"><span>?</span><strong>Chưa khám phá</strong></article>').join('')+'</div><footer class="k-foot">'+kBtn('Về bếp','kitchen-cook','','primary')+'</footer>';if(mode==='kitchen-exit')return kHead('Cửa ra vào','Bạn muốn đi đâu?')+'<div class="k-simple">'+kBtn('Về phòng','kitchen-room','','primary')+kBtn('Ra phố','map')+'</div>';return kHead('Máy giặt','Máy giặt nhỏ gọn, đặt ngay dưới mặt bếp để tiết kiệm không gian.')+'<div class="k-simple"><p>Thiết bị giặt của căn hộ. Chưa có nhu cầu giặt đồ trong phiên bản này.</p>'+kBtn('Đóng','close','','primary')+'</div>'}
function kitchenAfterRender(mode){clearInterval(kTimer);modal.classList.toggle('wb-shell',mode==='kitchen-cook');modal.classList.toggle('k-small',['kitchen-exit','kitchen-washer'].includes(mode));if(mode==='kitchen-cook'&&kState(resident).pending){clearInterval(kTimer);kTimer=setInterval(()=>{let s=kState(resident);if(kSettle(s)){clearInterval(kTimer);saveResident();kd=kDraftNew();if(currentModal==='kitchen-cook')showModal('kitchen-cook');return}let p=document.getElementById('k-progress');if(p&&s.pending)p.value=Math.max(0,Math.min(100,(GameTestClock.now()-s.pending.started)/50));},90)}}
function kAddDraft(id){let s=kS(),i=s.items.find(i=>i.id===id);if(!kd.utensil){kNotice='Hãy chọn nồi hoặc chảo trước.';return false}if(!i||i.loc!=='bag'||i.fresh<=0||i.kind!=='raw'||kd.ids.includes(id))return false;if(kd.ids.length>=K_MAX_INGREDIENTS){kNotice='Dụng cụ đã đủ 3 phần nguyên liệu.';return false}if(!kCompatible(s,kd,id)){kNotice='Không thể thêm nguyên liệu này vào dụng cụ hiện tại.';return false}kd.ids.push(id);kd.order.push(id);if(kd.board===id)kd.board=null;if(kd.bowl===id)kd.bowl=null;kd.selected=null;return true}
function kBoard(id){let i=kS().items.find(i=>i.id===id);if(!i||i.loc!=='bag'||i.kind!=='raw'||i.fresh<=0||kd.ids.includes(id))return false;if(kd.board&&kd.board!==id){kNotice='Thớt đang có nguyên liệu. Hãy hoàn tất hoặc trả vào túi.';return false}kd.board=id;kd.selected=null;return true}
function kSpice(key,delta){if(!kd.utensil){kNotice='Hãy chọn nồi hoặc chảo trước.';return false}if(!(key in kd.parts))return false;if(delta>0){if(!kCompatible(kS(),kd,null,key)){kNotice='Không thể thêm lượng gia vị này.';return false}kd.parts[key]++;kd.order.push(key);return true}if(delta<0&&kd.parts[key]>0){kd.parts[key]--;let i=kd.order.lastIndexOf(key);if(i>=0)kd.order.splice(i,1);return true}return false}
function handleKitchenAction(act,b){
 if(['map','city-home','academy-enter','market-enter','temple-enter','academy-map','market-map'].includes(act)){kitchenScene=false;return false}
 if(!act.startsWith('kitchen-'))return false;
 if(!kitchenScene)return true;
 const s=kS(),id=b.dataset.id,open=mode=>{showModal(mode);saveResident()};kNotice='';
 switch(act){
 case 'kitchen-enter':if(!resident.claimed)return true;kitchenScene=true;cityScene=academyScene=marketScene=templeScene=false;closeModal();render();break;
 case 'kitchen-room':kitchenScene=false;closeModal();render();break;
 case 'kitchen-cook':if(!kitchenScene){kitchenScene=true;cityScene=academyScene=marketScene=templeScene=false;closeModal();render()}open(act);break;
 case 'kitchen-exit':kitchenScene=false;closeModal();render();break;
 case 'kitchen-washer':case 'kitchen-book':case 'kitchen-fridge':case 'kitchen-bag':open(act);break;
 case 'kitchen-select':if(s.items.find(i=>i.id===id)?.fresh>0)kd.selected=id;kRefresh();break;
 case 'kitchen-storage-select':kSelected=id;kRefresh();break;
 case 'kitchen-move':if(s.pending){kNotice='Bếp đang nấu. Vui lòng đợi một chút.'}else if(kd.ids.includes(id)||kd.board===id||kd.bowl===id){kNotice='Nguyên liệu đang được chuẩn bị ở bếp.'}else if(!kMove(s,id,b.dataset.loc))kNotice='Không đủ chỗ chứa hoặc món đã được chuyển.';kRefresh();break;
 case 'kitchen-discard':if(kd.ids.includes(id)||kd.board===id||kd.bowl===id)kNotice='Nguyên liệu đang được chuẩn bị tại bếp.';else if(s.items.some(i=>i.id===id)&&confirm('Bỏ phần thực phẩm này?')){s.items=s.items.filter(i=>i.id!==id);kSelected=null}kRefresh();break;
 case 'kitchen-utensil':if(['pot','pan'].includes(id))kd.utensil=id;kRefresh();break;
 case 'kitchen-board':kBoard(kd.selected);kRefresh();break;
 case 'kitchen-prep':if(kd.board&&K_PREP[id]&&kd.prep[kd.board]!==id){const w=kd.prepWork[kd.board];const n=w?.mode===id?Math.min(3,w.n+1):1;kd.prepWork[kd.board]={mode:id,n};if(n===3)kd.prep[kd.board]=id;}kRefresh();modal.querySelector('.k-board-art')?.animate?.([{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],{duration:170});break;
 case 'kitchen-unboard':kd.board=null;kRefresh();break;
 case 'kitchen-add-board':kAddDraft(kd.board);kRefresh();break;
 case 'kitchen-add':kAddDraft(kd.selected);kRefresh();break;
 case 'kitchen-remove':wbRemoveIngredient(id);kRefresh();break;
 case 'kitchen-wb-undo':wbUndo();wbClearSelection();kRefresh();break;
 case 'kitchen-spice':kSpice(id,Number(b.dataset.delta));kRefresh();break;
 case 'kitchen-heat':if(['low','medium','high'].includes(id))kd.heat=id;kRefresh();break;
 case 'kitchen-wb-cut':wbCutMode=id==='chop'?'chop':'cut';kRefresh();break;
 case 'kitchen-reset':kd=kDraftNew();wbClearSelection();kRefresh();break;
 case 'kitchen-start':if(kCount(s,'bag')>=K_BAG&&kd.ids.length===0){kNotice='Túi đã đầy.'}else if(!kStart(s,kd))kNotice='Kiểm tra dụng cụ, nguyên liệu, mức lửa và thớt.';kRefresh();break;
 case 'kitchen-new':s.last=null;kd=kDraftNew();wbClearSelection();kRefresh('kitchen-cook');break;
 case 'kitchen-eat':if(kEat(s,id)){kNotice='Đã thưởng thức bữa ăn. Bạn no bụng trong 4 giờ game.';kSelected=null;notify('Bữa ăn ngon lành!')}else kNotice='Món này đã hỏng hoặc không còn.';kRefresh();break;
 case 'kitchen-result-store':if(kMove(s,id,'fridge')){kNotice='Đã cất vào tủ lạnh.';kRefresh()}else if(s.items.find(i=>i.id===id)?.loc==='fridge'){kSelected=id;open('kitchen-fridge')}else{kNotice='Tủ lạnh đã đầy.';kRefresh()}break;
 }
 return true
}
document.addEventListener('input',e=>{if(e.target.id==='k-time'){kd.minutes=Number(e.target.value);document.getElementById('k-time-text').textContent=kd.minutes+' phút'}});
document.addEventListener('dragstart',e=>{let el=e.target.closest('[data-kdrag]');if(!el)return;e.dataTransfer.setData('text/plain',el.dataset.kdrag);e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{let el=e.target.closest('[data-kdrop]');if(el&&currentModal?.startsWith('kitchen-')){e.preventDefault();el.classList.add('k-over');e.dataTransfer.dropEffect='move'}});
document.addEventListener('dragleave',e=>{let el=e.target.closest('[data-kdrop]');if(el&&!el.contains(e.relatedTarget))el.classList.remove('k-over')});
document.addEventListener('drop',e=>{let el=e.target.closest('[data-kdrop]');if(!el||!currentModal?.startsWith('kitchen-'))return;e.preventDefault();document.querySelectorAll('.k-over').forEach(x=>x.classList.remove('k-over'));let [type,id]=e.dataTransfer.getData('text/plain').split(':'),loc=el.dataset.kdrop,s=kS();kNotice='';if(type==='spice'&&loc==='cook')kSpice(id,1);else if(type==='item'&&loc==='board')kBoard(id);else if(type==='item'&&loc==='cook')kAddDraft(id);else if(type==='item'&&['bag','fridge'].includes(loc)){if(kd.ids.includes(id)||kd.board===id||kd.bowl===id)kNotice='Nguyên liệu đang được chuẩn bị tại bếp.';else if(s.items.find(i=>i.id===id)?.loc!==loc&&!kMove(s,id,loc))kNotice='Không đủ chỗ chứa.';kSelected=id}kRefresh()});

// Recipe compatibility is private: no recipe or ingredient hints are surfaced.
const K_MAX_INGREDIENTS=3;
const K_COMPAT=[
 {ut:'pot',raw:{egg:3},sp:{water:3,salt:1}},
 {ut:'pan',raw:{egg:3,scallion:1,chili:1,garlic:1},sp:{oil:2,salt:1,fishsauce:1,msg:1,sugar:1}},
 {ut:'pan',raw:{spinach:2,garlic:1,chili:1},sp:{oil:2,water:1,salt:1,fishsauce:1,msg:1,sugar:1}},
 {ut:'pot',raw:{tomato:2,egg:2,scallion:1},sp:{water:3,oil:1,salt:1,fishsauce:1,msg:1,sugar:1}},
 {ut:'pot',raw:{greens:2,pork:2,scallion:1,garlic:1},sp:{water:3,oil:1,salt:1,fishsauce:1,msg:1,sugar:1}},
 {ut:'pot',raw:{fish:2,garlic:1,chili:1,scallion:1},sp:{water:3,oil:1,salt:1,fishsauce:2,sugar:2,msg:1}},
 {ut:'pan',raw:{pork:2,garlic:1,chili:1,scallion:1},sp:{water:1,oil:2,salt:1,fishsauce:2,sugar:2,msg:1}}
];
function kCompatible(s,d,extraId=null,extraSpice=null){
 const ids=extraId?[...d.ids,extraId]:d.ids;
 if(!d.utensil||ids.length>K_MAX_INGREDIENTS||new Set(ids).size!==ids.length)return false;
 const raw={},parts={...d.parts};if(extraSpice)parts[extraSpice]=(parts[extraSpice]||0)+1;
 if((parts.salt||0)+(parts.fishsauce||0)>2)return false;
 for(const id of ids){let i=s.items.find(x=>x.id===id&&x.loc==='bag'&&x.kind==='raw'&&x.fresh>0);if(!i)return false;raw[i.key]=(raw[i.key]||0)+1}
 return K_COMPAT.some(r=>r.ut===d.utensil&&Object.entries(raw).every(([key,n])=>n<=(r.raw[key]||0))&&Object.entries(parts).every(([key,n])=>n<=(r.sp[key]||0)))
}
function wbRemoveIngredient(id){
 if(kState(resident).pending||kState(resident).last||!kd.ids.includes(id))return false;
 kd.ids=kd.ids.filter(x=>x!==id);kd.order=kd.order.filter(x=>x!==id);kd.stirred=0;return true
}
function wbUndo(){
 if(kState(resident).pending||kState(resident).last)return false;
 const id=kd.order.at(-1);if(!id)return false;
 if(id in K_SPICE){kd.parts[id]=Math.max(0,kd.parts[id]-1);kd.order.pop();kd.stirred=0;return true}
 return wbRemoveIngredient(id);
}
function wbIconBtn(glyph,action,label,attrs='',cls=''){return '<button type="button" class="wb-icon-btn '+cls+'" data-action="'+action+'" data-wb-tip="'+safeText(label)+'" aria-label="'+safeText(label)+'" '+attrs+'>'+glyph+'</button>'}
let wbTipEl=null,wbTipTarget=null;
function wbHideTip(){if(wbTipEl)wbTipEl.hidden=true;wbTipTarget=null}
function wbShowTip(el,x,y){
 if(!el||!el.dataset.wbTip||wbDrag||wbKnobDrag)return;
 if(!wbTipEl){wbTipEl=document.createElement('div');wbTipEl.className='bcn-hover-tip';wbTipEl.setAttribute('role','tooltip');document.body.appendChild(wbTipEl)}
 wbTipTarget=el;wbTipEl.textContent=el.dataset.wbTip;wbTipEl.hidden=false;
 const box=wbTipEl.getBoundingClientRect(),left=Math.max(8,Math.min(window.innerWidth-box.width-8,x-box.width/2)),top=y-box.height-14>5?y-box.height-14:Math.min(window.innerHeight-box.height-5,y+20);
 wbTipEl.style.left=left+'px';wbTipEl.style.top=top+'px'
}
function wbTipAllowed(){return currentModal==='kitchen-cook'}
document.addEventListener('pointerover',e=>{if(!wbTipAllowed()||e.pointerType==='touch')return;const el=e.target.closest('[data-wb-tip]');if(el?.closest('.wb-wrap'))wbShowTip(el,e.clientX,e.clientY)});
document.addEventListener('pointerout',e=>{const el=e.target.closest('[data-wb-tip]');if(el&&el===wbTipTarget&&!el.contains(e.relatedTarget))wbHideTip()});
document.addEventListener('pointermove',e=>{if(wbTipTarget&&wbTipAllowed()&&!wbDrag&&!wbKnobDrag)wbShowTip(wbTipTarget,e.clientX,e.clientY)});
document.addEventListener('pointerdown',wbHideTip);
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-wb-tip]');if(wbTipAllowed()&&el?.closest('.wb-wrap')){const r=el.getBoundingClientRect();wbShowTip(el,r.left+r.width/2,r.top)}});
document.addEventListener('focusout',wbHideTip);


