/* Tài liệu học theo tài khoản, lưu file Blob trong IndexedDB (không dùng localStorage). */
const LearningShelf=(()=>{
 let dbPromise,entries=[],busy=false,err='';
 let ownerId='';
 const MAX_FILE_SIZE=25*1024*1024;
 const owner=()=>String(accountNow().id||'guest');
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
   const req=indexedDB.open('bcn-learning-shelf-v1',1);
   req.onupgradeneeded=()=>{const store=req.result.createObjectStore('documents',{keyPath:'id'});store.createIndex('owner','owner')};
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });return dbPromise;
 }
 async function request(mode,fn){
  const database=await db();
  return new Promise((resolve,reject)=>{
   const tx=database.transaction('documents',mode),r=fn(tx.objectStore('documents'));let result;
   r.onsuccess=()=>{result=r.result};r.onerror=()=>reject(r.error);tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Giao dịch bị hủy.'));
  })
 }
 function validLink(raw){try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function id(){return owner()+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)}
 async function load(){entries=await request('readonly',s=>s.index('owner').getAll(owner()));entries.sort((a,b)=>b.at-a.at)}
 function repaint(){if(currentModal==='room-learning')showModal('room-learning')}
 async function open(){
  if(!tutorialFinished()||sceneName()!=='room')return;
  ownerId=owner();entries=[];err='';busy=true;showModal('room-learning');
  try{await load()}catch{err='Không mở được kho tài liệu trên trình duyệt này.'}finally{busy=false;repaint()}
 }
 const fmt=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
 function panel(){
  const docs=entries.map(e=>'<article class="learning-card"><span class="learning-card-icon">'+icon(e.kind==='link'?'book':'folder')+'</span><div><strong>'+safeText(e.name)+'</strong><small>'+safeText(e.kind==='link'?e.url:fmt(e.size)+' · '+e.filename)+'</small></div><div class="learning-card-actions">'+(e.kind==='link'&&validLink(e.url)?'<a href="'+safeText(validLink(e.url))+'" target="_blank" rel="noopener noreferrer">Mở link</a>':'<button data-action="learning-download" data-id="'+safeText(e.id)+'">Tải xuống</button>')+'<button class="learning-delete" data-action="learning-delete" data-id="'+safeText(e.id)+'" aria-label="Xóa '+safeText(e.name)+'">'+icon('close')+'</button></div></article>').join('');
  return header('Tài liệu học','book')+'<div class="learning-content"><section class="learning-add"><h3>Lưu tài liệu mới</h3><label>Tên tài liệu (không bắt buộc)<input id="learning-title" maxlength="120" placeholder="Ví dụ: JavaScript căn bản"></label><label>Đường dẫn<input id="learning-url" type="url" placeholder="https://..."></label><button class="btn" data-action="learning-save-link" '+(busy?'disabled':'')+'>Lưu link</button><div class="learning-or">Hoặc thêm tệp học tập</div><label class="learning-file"><input id="learning-file" type="file" multiple><span>Chọn file từ máy (tối đa 25 MB mỗi file)</span></label><button class="btn secondary" data-action="learning-save-file" '+(busy?'disabled':'')+'>Lưu file đã chọn</button><p class="learning-note">Tài liệu và tệp được lưu trên trình duyệt này, riêng theo tài khoản.</p>'+(err?'<p class="task-error">'+safeText(err)+'</p>':'')+'<button class="btn secondary" data-action="learning-back">Về kệ sách</button></section><section class="learning-list"><div class="learning-list-head"><h3>Tủ tài liệu</h3><span>'+entries.length+' tài liệu</span></div><div class="learning-scroll">'+(busy?'<p>Đang xử lý…</p>':docs||'<div class="learning-empty">'+icon('book')+'<p>Chưa có tài liệu được lưu.</p></div>')+'</div></section></div>';
 }
 async function add(kind){
  if(busy||ownerId!==owner())return;
  const name=(document.getElementById('learning-title')?.value||'').trim();
  const url=validLink((document.getElementById('learning-url')?.value||'').trim());
  const files=[...(document.getElementById('learning-file')?.files||[])];
  if(kind==='link'&&!url){notify('Nhập link http hoặc https hợp lệ.');return}
  if(kind==='file'&&(!files.length||files.some(f=>f.size>MAX_FILE_SIZE))){notify('Hãy chọn tệp, mỗi tệp tối đa 25 MB.');return}
  busy=true;err='';repaint();
  try{
   if(kind==='link')await request('readwrite',s=>s.put({id:id(),owner:owner(),kind:'link',name:name||new URL(url).hostname,url,at:Date.now()}));
   else for(const f of files)await request('readwrite',s=>s.put({id:id(),owner:owner(),kind:'file',name:name&&files.length===1?name:f.name,filename:f.name,size:f.size,blob:f,at:Date.now()}));
   await load();notify('Đã lưu tài liệu.');
  }catch(e){err='Không lưu được. Có thể bộ nhớ trình duyệt đã đầy.';try{await load()}catch{}}
  finally{busy=false;repaint()}
 }
 async function remove(id){if(busy||!entries.some(e=>e.id===id))return;try{await request('readwrite',s=>s.delete(id));await load();repaint();notify('Đã xóa tài liệu khỏi kệ.')}catch{notify('Không xóa được tài liệu.')}}
 function download(id){const e=entries.find(e=>e.id===id&&e.kind==='file');if(!e||!e.blob)return;const url=URL.createObjectURL(e.blob),a=document.createElement('a');a.href=url;a.download=e.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 function handle(act,b){
  if(act==='room-learning'){open();return true}
  if(act==='learning-back'){roomSelected='bookshelf';roomPage='inspect';showModal('room-object');return true}
  if(act==='learning-save-link'){add('link');return true}
  if(act==='learning-save-file'){add('file');return true}
  if(act==='learning-delete'){remove(b.dataset.id);return true}
  if(act==='learning-download'){download(b.dataset.id);return true}
  return false
 }
 return {handle,panel,validLink}
})();
