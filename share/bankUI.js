/* BCN Bank: read the real account list and journal interrupted transfers. */
const BankUI=(()=>{
 const apiURL=new URL('../../share/accountApi.js',document.baseURI);
 let peers=[],loaded=false,loading=false,error='',busy=false,epoch=0,owner='',lastLoad=0;
 const me=()=>String(accountNow().id||'');
 const coin=u=>{const n=Number(u?.values?.coin??u?.coin??0);return Number.isSafeInteger(n)&&n>=0?n:0};
 const journalKey=()=> 'bcn-bank-pending:'+me();
 function order(){try{return JSON.parse(localStorage.getItem(journalKey())||'null')}catch{return null}}
 function store(o){if(o)localStorage.setItem(journalKey(),JSON.stringify(o));else localStorage.removeItem(journalKey())}
 function state(){if(owner!==me()){owner=me();peers=[];loaded=false;loading=false;error='';lastLoad=0}return {peers,loaded,loading,error,busy,pending:order()}}
 function available(){const n=coin(accountNow());return Math.min(n,Math.max(0,walletBalance()))}
 const txs=u=>Array.isArray(u?.transactions)?u.transactions:[];
 function applyServer(server,expected=epoch,force=false){
  if(String(server?.id)!==me()||(!force&&(expected!==epoch||busy)))return;
  const account=accountNow(),before=coin(account),changed=before!==coin(server);
  const historyChanged=JSON.stringify(txs(account))!==JSON.stringify(txs(server));
  if(changed||historyChanged){
   account.values={...(account.values||{}),coin:coin(server)};if(Object.hasOwn(account,'coin'))account.coin=coin(server);
   account.transactions=txs(server);localStorage.setItem('currentUser',JSON.stringify(account));syncAccountToDemo();saveResident();
   layout.querySelectorAll('.money,.concept-wallet b').forEach(el=>{el.textContent=walletBalance()+' BCN'});
  }
  const p=txs(server).find(t=>t.type==='send'&&t.status==='pending'&&t.transferId&&t.peerId);
  if(!order()&&p)store({senderId:me(),recipientId:String(p.peerId),id:p.transferId,amount:Number(p.amount),note:p.note||'',at:Number(p.timestamp)||Date.now()});
  if(changed||historyChanged)refreshView();
 }
 function refreshView(){if(currentModal!=='phone-app')return;if(mobileRoute==='transfer'){if(document.getElementById('mobTo'))mobileUpdateForm()}else if(['bank','history','ranks','txn','pending'].includes(mobileRoute))showModal('phone-app')}
 function directoryUI(){if(currentModal==='phone-app'&&['transfer','bank','ranks'].includes(mobileRoute)){if(mobileRoute==='transfer'&&document.getElementById('mobTo'))mobileUpdateForm();showModal('phone-app')}}
 async function load(force=false){
  state();if(busy||loading||!me()||(!force&&loaded&&Date.now()-lastLoad<15000))return;
  const id=me(),stamp=epoch;loading=true;error='';directoryUI();
  try{
   const api=await import(apiURL.href),users=await api.fetchAccounts();
   if(id!==me()||stamp!==epoch)return;
   const self=users.find(u=>String(u.id)===id);if(!self)throw Error('Không tìm thấy tài khoản hiện tại.');
   peers=users.filter(u=>u&&u.id!=null&&String(u.id)!=='').map(u=>{const name=String(u.name||u.username||'Cư dân BCN').slice(0,80);return {id:String(u.id),name,initial:name.split(/\s+/).slice(-2).map(w=>w[0]||'').join('').toUpperCase(),tone:'mint',balance:coin(u),self:String(u.id)===id}});
   loaded=true;lastLoad=Date.now();applyServer(self,stamp);
  }catch(e){if(id===me()&&stamp===epoch)error='Không tải được danh sách cư dân. Vui lòng thử lại.'}
  finally{if(id===me()){loading=false;directoryUI()}}
 }
 function check(draft){
  const s=state(),p=s.peers.find(p=>!p.self&&p.id===draft.to),raw=String(draft.amount??'').trim(),amount=Number(raw),before=available();
  if(!resident.claimed)return {ok:false,error:'Nhận bưu phẩm nhập cư để mở ví.'};
  if(s.pending||busy)return {ok:false,error:'Có giao dịch đang chờ xác nhận.'};
  if(!p)return {ok:false,error:'Chọn đúng cư dân nhận coin.'};
  if(!/^\d+$/.test(raw)||!Number.isSafeInteger(amount)||amount<=0)return {ok:false,error:'Nhập số coin nguyên lớn hơn 0.'};
  if(amount>before)return {ok:false,error:'Số dư có thể chuyển không đủ.'};
  if(!Number.isSafeInteger(p.balance+amount))return {ok:false,error:'Số tiền vượt giới hạn ví.'};
  return {ok:true,peer:p,amount,before,after:before-amount};
 }
 async function commit(retry=false){
  if(busy)return;
  let o=order();
  if(!retry){const g=check(mobileDraft);if(!g.ok)return notify(g.error);o={senderId:me(),recipientId:g.peer.id,id:'bcn-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),amount:g.amount,note:String(mobileDraft.note||'').slice(0,80),at:Date.now()};try{store(o)}catch{return notify('Không thể lưu mã giao dịch. Vui lòng kiểm tra bộ nhớ trình duyệt.')}}
  if(!o||o.senderId!==me())return;
  const delta=walletBalance()-coin(accountNow()),id=me();
  busy=true;epoch++;mobileOpen('pending');let result;
  try{
   const [api,service]=await Promise.all([import(apiURL.href),import(new URL('../../share/bankTransfer.mjs',document.baseURI).href)]);
   const run=()=>service.executeBankTransfer(api,o,delta);
   result=navigator.locks?await navigator.locks.request('bcn-bank-transfers',run):await run();
   if(id!==me())return;
   if(result.ok){store(null);applyServer(result.sender,epoch,true);mobileReceipt=result.receipt;mobileReceipt.after=BankUI.available();if(currentModal==='phone-app'&&mobileRoute==='pending')mobileOpen('success');else notify('Chuyển '+o.amount+' BCN thành công.');}
   else if(!result.pending){store(null);if(currentModal==='phone-app'&&mobileRoute==='pending'){mobileOpen('transfer');const el=document.getElementById('mobError');if(el)el.textContent=result.error}notify(result.error)}
   else {error=result.error;try{applyServer(await api.fetchAccount(id),epoch,true)}catch{}}
  }catch{error='Mất kết nối. Giao dịch chưa được xác nhận; hãy thử kiểm tra lại.'}
  finally{busy=false;epoch++;lastLoad=0;if(id===me()){if(currentModal==='phone-app'&&mobileRoute==='pending')showModal('phone-app');if(result?.ok)load(true)}}
 }
 function history(){return txs(accountNow()).filter(t=>t&&['send','receive'].includes(t.type)&&Number.isFinite(Number(t.amount))).map(t=>({id:String(t.id),label:t.toName||t.fromName?(t.type==='send'?'Chuyển coin · ':'Nhận coin · ')+String(t.toName||t.fromName):String(t.title||'Giao dịch BCN'),amount:(t.type==='send'?-1:1)*Math.abs(Number(t.amount)),postedAt:Number(t.timestamp)||Date.parse(t.date)||0,to:t.type==='send'?t.peerId:undefined,note:t.note,status:t.status||'success'}))}
 return {state,available,coin,check,load,commit,history,applyServer,epoch:()=>epoch};
})();
