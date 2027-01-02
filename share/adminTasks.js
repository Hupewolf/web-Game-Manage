/* Admin giao task qua inbox MockAPI cùng schema với quà nguyên liệu.
   Không đổi role tài khoản. Client checks là demo, backend thật phải xác thực quyền. */
const AdminTasks = (() => {
 const TYPE='calendar_task';
 let list=null,error='',loading=false,sending=false,polling=false,draft={},apiPromise;
 const api=()=>apiPromise??=import('./accountApi.js');
 function role(u=accountNow()){const r=String(u?.role??u?.values?.role??'').trim().toLowerCase();return ['admin','tsv','csv'].includes(r)?r:'csv'}
 function isAdmin(){return role()==='admin'}
 function canReceive(u){return u?.id!=null&&String(u.id).trim()!==''&&['tsv','csv','admin'].includes(role(u))}
 const esc=safeText;
 const inbox=u=>Array.isArray(u?.inbox)?u.inbox:[];
 const timeMin=t=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return NaN;const [h,m]=t.split(':').map(Number);return h*60+m};
 function valid(entry){
  return entry?.type===TYPE&&typeof entry.id==='string'&&/^admin-task-[\w-]+$/.test(entry.id)&&typeof entry.title==='string'&&entry.title.trim().length>0&&roomValidDay(entry.date)&&Number.isInteger(entry.start)&&Number.isInteger(entry.end)&&entry.start>=0&&entry.end<=1440&&entry.start<entry.end;
 }
 function merge(owner,records,allQuests=quests){
  let changed=false;const ids=new Set();
  for(const e of records.filter(valid)){
   if(ids.has(e.id))continue;ids.add(e.id);
   const old=allQuests.find(x=>x.id===e.id),data={id:e.id,title:e.title.slice(0,120),source:'Admin · '+String(e.from?.name||'Ban quản trị').slice(0,60),type:'event',date:e.date,start:e.start,end:e.end,minutes:e.end-e.start,priority:e.priority==='high'?'high':'normal',status:old?.status==='done'?'done':'active',ic:'calendar',reward:null,objectives:[String(e.detail||'Thực hiện công việc được giao.').slice(0,1200)],detail:'Task do admin giao.',assigned:true,assignedAt:Number(e.timestamp)||0};
   if(old){if(JSON.stringify(old)!==JSON.stringify(data)){Object.assign(old,data);changed=true}}else{allQuests.push(data);changed=true}
  }
  return changed;
 }
 function clockNow(){return new Date(GameTestClock.now()).toLocaleTimeString('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',hour12:false})}
 function draftFromForm(){
  if(currentModal!=='admin-tasks')return;
  for(const k of ['target','title','detail','date','start','end','priority']){const el=document.getElementById('task-'+k);if(el)draft[k]=el.value}
 }
 function open(){
  if(!isAdmin()){notify('Chỉ admin có quyền giao task.');return}
  draft={target:'',title:'',detail:'',date:roomDay(),start:clockNow(),end:'',priority:'normal'};
  showModal('admin-tasks');loadList();
 }
 async function loadList(){
  if(!isAdmin()||loading)return;loading=true;error='';
  try{
   const a=await api();const res=await fetch(a.API_BASE,{cache:'no-store'});if(!res.ok)throw Error('Không tải được tài khoản.');
   const data=await res.json();list=(Array.isArray(data)?data:[]).filter(canReceive).map(u=>({id:String(u.id),name:String(u.name||'Cư dân'),mssv:String(u.mssv||''),role:role(u)}));
  }catch(e){error='Không tải được danh sách tài khoản. Hãy thử lại.'}
  finally{loading=false;if(currentModal==='admin-tasks'){draftFromForm();showModal('admin-tasks')}}
 }
 function panel(){
  if(!isAdmin())return header('Giao task','calendar')+'<div class="modal-body">Chỉ admin có quyền truy cập.</div>';
  const opts=(list||[]).map(u=>'<option value="'+esc(u.id)+'" '+(draft.target===u.id?'selected':'')+'>'+esc(u.name)+' · '+esc(u.mssv||'#'+u.id)+' · '+u.role.toUpperCase()+'</option>').join('');
  return header('Giao task','calendar')+'<div class="modal-body task-form"><div class="task-form-intro"><strong>Giao việc cho cư dân</strong><p>Task vào lịch cá nhân và Quest của bạn. Báo thức đúng giờ bắt đầu (giờ Việt Nam).</p></div>'+
   '<label>Người nhận<select id="task-target"><option value="">'+(loading?'Đang tải…':'Chọn tài khoản TSV, CSV hoặc Admin')+'</option>'+opts+'</select></label>'+
   (error?'<div class="task-error">'+esc(error)+' <button class="btn secondary" data-action="admin-task-retry">Tải lại</button></div>':'')+
   '<label>Tên task<input id="task-title" maxlength="120" value="'+esc(draft.title||'')+'" placeholder="Ví dụ: Họp review giao diện"></label>'+
   '<label>Nội dung / yêu cầu<textarea id="task-detail" maxlength="1200" rows="4" placeholder="Mô tả việc cần làm…">'+esc(draft.detail||'')+'</textarea></label>'+
   '<div class="task-time-grid"><label>Ngày thực hiện<input id="task-date" type="date" value="'+esc(draft.date||roomDay())+'"></label><label>Bắt đầu<input id="task-start" type="time" value="'+esc(draft.start||'')+'"></label><label>Kết thúc<input id="task-end" type="time" value="'+esc(draft.end||'')+'"></label></div>'+
   '<label>Ưu tiên<select id="task-priority"><option value="normal">Thông thường</option><option value="high" '+(draft.priority==='high'?'selected':'')+'>Cao</option></select></label>'+
   '<div class="task-form-footer"><button class="btn secondary" data-action="calendar">Về lịch</button><button class="btn" data-action="admin-task-send" '+(sending||loading?'disabled':'')+'>'+(sending?'Đang gửi…':'Giao task')+'</button></div></div>';
 }
 async function send(){
  if(!isAdmin()||sending)return;draftFromForm();const d={...draft},start=timeMin(d.start),end=timeMin(d.end);
  if(!d.target||!d.title?.trim()||!roomValidDay(d.date)||!Number.isInteger(start)||!Number.isInteger(end)||start>=end){notify('Chọn người nhận, nhập tên, ngày và giờ bắt đầu/kết thúc hợp lệ.');return}
  if(Date.parse(d.date+'T'+d.start+':00+07:00')<(d.target===String(accountNow().id)?GameTestClock.now():Date.now())-60000){notify('Hãy đặt thời gian bắt đầu từ hiện tại trở đi.');return}
  sending=true;showModal('admin-tasks');
  try{
   const a=await api(),me=accountNow(),[sender,target]=await Promise.all([a.fetchAccount(me.id),a.fetchAccount(d.target)]);
   if(role(sender)!=='admin'||!canReceive(target))throw Error('Tài khoản không có quyền gửi / nhận task.');
   const entry={id:'admin-task-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),type:TYPE,from:{id:String(sender.id),name:sender.name||'Admin'},title:d.title.trim().slice(0,120),detail:String(d.detail||'').trim().slice(0,1200),date:d.date,start,end,priority:d.priority==='high'?'high':'normal',timestamp:Date.now()};
   // Partial PUT avoids overwriting coin, role and tutorial state.
   const updated=[...inbox(target),entry],res=await a.putAccount(target.id,{inbox:updated});if(!res.ok)throw Error('Gửi thất bại, hãy thử lại.');
   const result=await res.json();if(!inbox(result).some(x=>x.id===entry.id))throw Error('MockAPI chưa lưu được task trong inbox.');
   if(String(me.id)===String(target.id)){const now=accountNow();now.inbox=inbox(result);localStorage.setItem('currentUser',JSON.stringify(now));merge(resident,[entry]);saveResident()}
   notify('Đã giao task cho '+(target.name||'cư dân')+' · '+d.date+' '+d.start);
   draft={target:d.target,title:'',detail:'',date:d.date,start:'',end:'',priority:'normal'};
   if(currentModal==='admin-tasks')showModal('calendar');
   render();
  }catch(e){notify(e.message||'Không gửi được task.');}
  finally{sending=false;if(currentModal==='admin-tasks')showModal('admin-tasks')}
 }
 async function poll(){
  if(polling||!tutorialFinished()||!accountNow().id)return;
  polling=true;
  try{
   const bankEpoch=BankUI.epoch(),a=await api(),me=accountNow(),server=await a.fetchAccount(me.id);
   if(String(accountNow().id)!==String(me.id))return;
   const latest=accountNow(),prevRole=role(latest);
   latest.role=role(server);latest.inbox=inbox(server);localStorage.setItem('currentUser',JSON.stringify(latest));
   BankUI.applyServer(server,bankEpoch);
   const changed=canReceive(server)&&merge(resident,inbox(server));
   if(changed){saveResident();notify('Lịch của bạn vừa có task mới.')}
   if(prevRole!==role(server)){
    GameTestClock.bind(resident);
    if(currentModal==='admin-tasks'&&isAdmin())draftFromForm();
    render();
   }else if(changed){
    // Update just the relevant HUD, rather than clearing a form mid-typing.
    const hud=layout.querySelector('.quest-tracker');if(hud)hud.outerHTML=tracker();
    if(currentModal==='calendar'||currentModal==='quest')showModal(currentModal);
   }
   await FriendVisits.syncOwn(server);
  }catch{}finally{polling=false}
 }
 function initial(){const u=accountNow();if(canReceive(u))merge(resident,inbox(u));const first=poll();setInterval(poll,10000);window.addEventListener('focus',poll);return first}
 function entry(){return isAdmin()?'<button class="btn task-admin-entry" data-action="admin-task-open">＋ Giao task</button>':''}
 function handle(act,b){
  if(act==='admin-task-open'){open();return true}
  if(act==='admin-task-send'){send();return true}
  if(act==='admin-task-retry'){draftFromForm();loadList();return true}
  if(act==='assigned-complete'){const x=quests.find(q=>q.id===b.dataset.id&&q.assigned);if(x){x.status='done';saveResident();ScheduleAlarm.dismiss(x.id);showModal(currentModal==='work'?'work':'quest');render();notify('Đã đánh dấu hoàn thành task.')}return true}
  return false
 }
 return {role,isAdmin,canReceive,merge,initial,poll,entry,panel,handle,valid}
})();
