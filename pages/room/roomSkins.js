/* Local, authored room skins. Geometry, fixed furniture and gameplay are unchanged. */
const SKIN_SLOT_ORDER=['bed','desk','chair','rug','lotus','door','wardrobe','bookshelf','drawer','plant','vine','curtain','computer','calendar','sidetable'];
const SKIN_SLOTS=SKIN_SLOT_ORDER.filter(id=>ROOM_SKIN_ASSETS[id]?.variants?.length).map(id=>ROOM_SKIN_ASSETS[id]);
const skinUI={editing:false,slot:null,panel:null,filter:'all',draft:null,preview:'auto',confirm:false,paintKey:'',focus:null};
function skinSlot(id){return SKIN_SLOTS.find(s=>s.id===id)}
function skinSet(id){return ROOM_SKIN_SETS.find(s=>s.id===id)}
function skinVariant(slot,id){return skinSlot(slot)?.variants.find(s=>s.id===id)}
function skinCanUse(){return style==='cozy'&&!cityScene&&!academyScene&&!marketScene&&!enterpriseScene&&!templeScene&&!kitchenScene&&!beachScene&&!FriendVisits.active()}
function skinState(state=resident){
 const previous=state.roomSkins&&typeof state.roomSkins==='object';
 const saved=previous?state.roomSkins:{};
 if(!saved.equipped||typeof saved.equipped!=='object')saved.equipped={};
 for(const id of Object.keys(saved.equipped))if(!skinSlot(id))delete saved.equipped[id];
 const starter=null; // keep the original room for new and migrated accounts
 for(const slot of SKIN_SLOTS){
  if(saved.equipped[slot.id]!=='original'&&!skinVariant(slot.id,saved.equipped[slot.id]))
   saved.equipped[slot.id]=starter?.items[slot.id]||'original';
 }
 state.roomSkins=saved;return saved
}
function skinConfig(){return skinUI.editing?skinUI.draft:skinState().equipped}
function skinCloned(){return Object.fromEntries(SKIN_SLOTS.map(s=>[s.id,skinConfig()[s.id]||'original']))}
function skinDirty(){return skinUI.editing&&SKIN_SLOTS.some(s=>skinUI.draft[s.id]!==skinState().equipped[s.id])}
function skinStart(){if(!skinCanUse()||!SKIN_SLOTS.length||skinUI.editing)return false;
 Object.assign(skinUI,{editing:true,slot:null,panel:null,filter:'all',draft:{...skinState().equipped},preview:'auto',confirm:false});
 closeModal();render();return true
}
function skinReset(){Object.assign(skinUI,{editing:false,slot:null,panel:null,filter:'all',draft:null,confirm:false,preview:'auto'})}
function skinEnd(){skinReset();render();layout.querySelector('[data-action="skin-open"]')?.focus?.({preventScroll:true})}
function skinSelect(id){if(!skinUI.editing||!skinSlot(id))return false;
 if(skinUI.panel!=='slot'||skinUI.slot!==id)skinUI.filter='all';
 skinUI.slot=id;skinUI.panel='slot';skinRefreshEditor('skin-panel-close','',false);return true
}
function skinChoose(id){if(!skinUI.editing||skinUI.panel!=='slot'||!(id==='original'||skinVariant(skinUI.slot,id)))return false;
 skinUI.draft[skinUI.slot]=id;skinRefreshEditor('skin-choice',id,true);return true
}
function skinApplySet(id){if(!skinUI.editing)return false;const set=skinSet(id);if(!set)return false;
 for(const s of SKIN_SLOTS){const v=set.items[s.id]||'original';if(v!=='original'&&!skinVariant(s.id,v))return false}
 for(const s of SKIN_SLOTS)skinUI.draft[s.id]=set.items[s.id]||'original';
 skinRefreshEditor('skin-set-choice',id,true);return true
}
function skinSetSelected(set){return SKIN_SLOTS.every(s=>(skinUI.draft[s.id]||'original')===(set.items[s.id]||'original'))}
function skinClosePanel(){if(!skinUI.editing)return;const slot=skinUI.slot;
 skinUI.slot=null;skinUI.panel=null;skinUI.filter='all';skinRefreshEditor(slot?'skin-slot':'skin-sets',slot||'',false)}
function skinSave(){if(!skinUI.editing)return false;const saved=skinState();for(const s of SKIN_SLOTS)saved.equipped[s.id]=skinUI.draft[s.id]||'original';saveResident();skinEnd();notify('Đã lưu nội thất của bạn.');return true}
function skinRefreshEditor(action,id,keepScroll=true){const old=layout.querySelector('.skin-card-list');const scroll=keepScroll?old?.scrollTop||0:0;
 render();const list=layout.querySelector('.skin-card-list');if(list)list.scrollTop=scroll;
 if(action){const selector='[data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':'');layout.querySelector(selector)?.focus?.({preventScroll:true})}
}
function skinPaint(){
 const can=skinCanUse(),config=can?skinConfig():{},key=can?SKIN_SLOTS.map(s=>config[s.id]||'original').join('|'):'';
 const r=ambientRuntime;if(!r.root)return;
 const img=(source,rect,extra='')=>{const [x,y,w,h]=rect;return '<img class="skin-local-art" '+extra+' src="'+source+'" alt="" aria-hidden="true" draggable="false" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;">'};
 if(skinUI.paintKey!==key||r.scenes.some(s=>s.skinLayer&&!s.skinLayer.dataset.ready)){
  for(const scene of r.scenes){if(!scene.skinLayer||!scene.cleanLayer)continue;
   const phase=scene.night?'night':'day',plate=ROOM_CLEAN_ART[phase];
   scene.cleanLayer.innerHTML=can?img(plate.src,plate.rect,'data-skin-plate="clean"'):'';
   scene.skinLayer.innerHTML=can?ROOM_SKIN_DRAW_ORDER.map(id=>{
    const fixed=id==='foregroundplant',slot=fixed?ROOM_SKIN_ASSETS[id]:skinSlot(id);if(!slot)return '';
    const choice=fixed?'original':config[id]||'original',a=choice==='original'?slot.default:skinVariant(id,choice);
    if(!a)return '';
    return img(a[phase],a.rect,'data-skin-slot="'+id+'" data-skin-variant="'+choice+'"')
   }).join(''):'';scene.skinLayer.dataset.ready='1'
  }
  skinUI.paintKey=key;
 }
 if(can&&skinUI.editing){const n=skinUI.preview==='auto'?night:skinUI.preview==='night';r.root.classList.toggle('is-night',n);stage.classList.toggle('night',n)}
}
function skinEntry(){if(!SKIN_SLOTS.length)return '';return '<button class="skin-entry" data-action="skin-open" aria-label="Nội thất" title="Đổi skin nội thất"><span class="skin-entry-glyph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M4 11a2 2 0 0 0-2 2v5h20v-5a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v5H8v-5a2 2 0 0 0-2-2H4Zm1 7v3m14-3v3"/></svg></span><span>Nội thất</span></button>'}
function skinSetOrder(id){const i=ROOM_SKIN_SETS.findIndex(s=>s.id===id);return i<0?99:i}
function skinFilter(group){return skinUI.filter==='all'||skinUI.filter===group}
function skinCatalog(){
 if(!skinUI.panel)return '';
 const setMode=skinUI.panel==='sets',slot=skinSlot(skinUI.slot);
 if(!setMode&&!slot)return '';
 const items=setMode?ROOM_SKIN_SETS.filter(s=>skinFilter(s.group)):[{id:'original',name:'Nguyên bản',description:'Mẫu gốc của căn phòng',thumb:slot.originalThumb,set:'standard',group:'basic'},...slot.variants].filter(a=>skinFilter(a.group||'basic')).sort((a,b)=>skinSetOrder(a.set)-skinSetOrder(b.set));
 const chosen=slot?skinUI.draft[slot.id]||'original':'';
 const cards=items.map(a=>{
  const active=setMode?skinSetSelected(a):a.id===chosen, set=setMode?a:skinSet(a.set),action=setMode?'skin-set-choice':'skin-choice';
  return '<button class="skin-card '+(active?'selected':'')+'" data-action="'+action+'" data-id="'+a.id+'" aria-pressed="'+active+'"><span class="skin-card-image"><img loading="lazy" src="'+a.thumb+'" alt="" draggable="false">'+(active?'<span class="skin-card-check">'+icon('check')+'</span>':'')+'</span><span class="skin-card-copy"><strong>'+safeText(setMode?a.name:a.id==='original'?'Nguyên bản':a.name)+'</strong><small>'+safeText(active?'Đang chọn':set?.group==='basic'?'Cấp '+(set.tier||2):a.set==='legacy'?'Mẫu cũ':'Bộ concept')+'</small></span></button>'
 }).join('');
 const filters='<div class="skin-filter" role="group" aria-label="Loại skin">'+[['all','Tất cả'],['basic','Cơ bản'],['event','Concept']].map(([id,label])=>'<button data-action="skin-filter" data-id="'+id+'" aria-pressed="'+(skinUI.filter===id)+'">'+label+'</button>').join('')+'</div>';
 return '<aside class="skin-catalog '+(setMode?'skin-sets-catalog':('skin-item-catalog'+(slot.hit[0]>=950?' skin-catalog-left':'')))+'" aria-label="'+(setMode?'Bộ skin':safeText(slot.name))+'"><div class="skin-catalog-title"><div><h2>'+safeText(setMode?'Bộ skin':slot.name)+'</h2><p>'+(setMode?'Chọn để xem thử cả phòng':items.length+' mẫu nội thất')+'</p></div><button class="skin-catalog-close" data-action="skin-panel-close" aria-label="Đóng bảng skin">'+icon('close')+'</button></div>'+filters+'<div class="skin-card-list">'+(cards||'<p class="skin-empty">Không có mẫu trong nhóm này.</p>')+'</div><div class="skin-catalog-footer"><span>Demo · chưa trừ Ucoin</span>'+(setMode?'<button class="skin-reset" data-action="skin-reset">Khôi phục nguyên bản</button>':'<button class="skin-reset" data-action="skin-panel-close">Xong</button>')+'</div></aside>';
}
function skinEditor(){
 const header='<header class="skin-top"><div class="skin-heading"><button class="skin-back" data-action="skin-exit" aria-label="Thoát chỉnh sửa">'+icon('chevron')+'</button><div><h1>Nội thất</h1><p>Bấm vào món đồ muốn thay skin</p></div></div><div class="skin-phase" aria-label="Ánh sáng xem trước">'+[['auto','Thực tế'],['day','Ngày'],['night','Đêm']].map(([id,label])=>'<button data-action="skin-phase" data-id="'+id+'" aria-pressed="'+(skinUI.preview===id)+'">'+label+'</button>').join('')+'</div><div class="skin-actions"><button class="skin-secondary skin-sets-button" data-action="skin-sets" aria-pressed="'+(skinUI.panel==='sets')+'">'+icon('home')+' Bộ skin</button><button class="skin-secondary" data-action="skin-exit">Thoát</button><button class="skin-primary" data-action="skin-save">'+icon('check')+' Lưu thay đổi</button></div></header>';
 const hits=SKIN_SLOTS.flatMap(s=>[s.hit,...(s.extraHits||[])].map(([x,y,w,h],i)=>{const active=skinUI.panel==='slot'&&s.id===skinUI.slot;return '<button class="skin-hit '+(active?'active':'')+'" data-action="skin-slot" data-id="'+s.id+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;z-index:'+s.z+';" aria-label="Chọn '+safeText(s.name)+'" aria-pressed="'+active+'" '+(i?'tabindex="-1"':'')+'><span>'+safeText(s.name)+'</span></button>'})).join('');
 const confirm=skinUI.confirm?'<div class="skin-confirm-overlay"><section class="skin-confirm" role="dialog" aria-modal="true" aria-label="Thay đổi chưa lưu"><h2>Thoát chỉnh sửa?</h2><p>Bạn có thay đổi chưa lưu.</p><div><button class="skin-primary" data-action="skin-save">Lưu</button><button class="skin-secondary" data-action="skin-discard">Hủy thay đổi</button><button class="skin-secondary" data-action="skin-continue">Tiếp tục chỉnh</button></div></section></div>':'';
 return '<section class="skin-editor" aria-label="Chỉnh sửa nội thất">'+header+'<div class="skin-hit-area">'+hits+'</div>'+skinCatalog()+confirm+'</section>'
}
function skinHandle(action,b){
 if(!action.startsWith('skin-'))return false;
 if(action==='skin-open'){skinStart();return true}
 if(!skinUI.editing)return true;const id=b.dataset.id;
 if(action==='skin-slot')skinSelect(id);
 else if(action==='skin-choice')skinChoose(id);
 else if(action==='skin-sets'){if(skinUI.panel==='sets')skinClosePanel();else{skinUI.slot=null;skinUI.panel='sets';skinUI.filter='all';skinRefreshEditor('skin-panel-close','',false)}}
 else if(action==='skin-set-choice'&&skinUI.panel==='sets')skinApplySet(id);
 else if(action==='skin-panel-close')skinClosePanel();
 else if(action==='skin-filter'&&['all','basic','event'].includes(id)){skinUI.filter=id;skinRefreshEditor('skin-filter',id,false)}
 else if(action==='skin-phase'&&['auto','day','night'].includes(id)){skinUI.preview=id;skinRefreshEditor('skin-phase',id,true)}
 else if(action==='skin-save')skinSave();
 else if(action==='skin-exit'){if(skinDirty()){skinUI.confirm=true;skinRefreshEditor()}else skinEnd()}
 else if(action==='skin-continue'){skinUI.confirm=false;skinRefreshEditor()}
 else if(action==='skin-discard')skinEnd();
 else if(action==='skin-reset'){for(const s of SKIN_SLOTS)skinUI.draft[s.id]='original';skinRefreshEditor()}
 return true
}
function skinEscape(){if(!skinUI.editing)return false;skinHandle(skinUI.confirm?'skin-continue':skinUI.panel?'skin-panel-close':'skin-exit',{dataset:{}});return true}
