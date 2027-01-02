
let phoneSession = false;
function accountNow(){try{return JSON.parse(localStorage.getItem('currentUser')||'null')||{}}catch{return {}}}
function accountImage(key){const value=accountNow()[key];return typeof value==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value)?value:''}
function accountAvatar(){const src=accountImage('card_avatar');return src?'<img class="account-avatar" src="'+src+'" alt="Ảnh đại diện">':'MA'}
function accountCardStyle(){const c=accountNow().card_color;return /^#[0-9a-f]{6}$/i.test(c||'')?'background:linear-gradient(125deg,'+c+',#315650)':''}
function accountStudentId(){return safeText(accountNow().mssv||'—')}
function syncAccountToDemo(){
 const u=accountNow(), amount=Number(u.values?.coin??u.coin??0)||0;
 // Replace the old simulated grant instead of crediting an extra 60 BCN.
 const previous=resident.ledger.find(t=>t.id==='account-balance');
 resident.ledger=resident.ledger.filter(t=>!['welcome','account-balance'].includes(t.id));
 if(amount!==0)resident.ledger.unshift({id:'account-balance',label:'Số dư tài khoản BCN',amount,postedAt:previous?.postedAt||GameTestClock.now()});
 resident.claimed=!!u.has_claimed_beginner_reward||Number(u.tutorial_step)>=3;
 resident.chapter='done';resident.step=4;
}

const IMG_DAY="../city/assets/9ef8b84f1a.webp", IMG_NIGHT="../city/assets/00f97df0c6.webp";
const icons = {home:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>',phone:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18h4"/>',monitor:'<rect x="3" y="3.5" width="18" height="13" rx="2"/><path d="M12 16.5v4m-5 0h10"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h.01m4 0h.01m4 0h.01m-8 4h.01m4 0h.01"/>',map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M14.5 8.5h-3.7a2 2 0 0 0 0 4H13a2 2 0 0 1 0 4H9.5M12 6v2.5m0 8v2"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1m0-14.2L17 7M7 17l-2.1 2.1"/>',moon:'<path d="M20.7 14.8A8.5 8.5 0 0 1 9.2 3.3 9 9 0 1 0 20.7 14.8Z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',wallet:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 8h18m0 4h-5a2 2 0 0 0 0 4h5"/>',user:'<circle cx="12" cy="8" r="3.3"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0v5l-2 3v1h16v-1l-2-3zM10 21h4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m5 12 4 4 10-10"/>',folder:'<path d="M3 7h7l2 2h9v11H3z"/><path d="M3 7V4h7l2 3h7v2"/>',book:'<path d="M4 4h6a3 3 0 0 1 2 2 3 3 0 0 1 2-2h6v15h-6a3 3 0 0 0-2 2 3 3 0 0 0-2-2H4zM12 6v15"/>',briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18m-11 0v2h4v-2"/>',trophy:'<path d="M8 3h8v9a4 4 0 0 1-8 0zM8 6H4v3a5 5 0 0 0 5 5m7-8h4v3a5 5 0 0 1-5 5M12 16v5m-4 0h8"/>',shop:'<path d="M3 9h18l-2-5H5zM4 9v12h16V9M9 21v-7h6v7"/>',card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',location:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',chevron:'<path d="m9 6 6 6-6 6"/>'};
icons.fish='<path d="M3 12s4-6 10-5c3 0 5 2 5 5s-2 5-5 5c-6 1-10-5-10-5Zm15 0 4-4v8l-4-4Z"/><path d="M9 12h.01"/>';
function icon(name,cls="icon"){return '<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.home)+'</svg>'}
const q = new URLSearchParams(location.search);
let style = "cozy",night=q.get("night")==="1",unread=true,submitted=false,novelHidden=false,currentModal=null,phoneTab="messages";
let sceneTimeMode='realtime';
function realSceneNight(hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',hourCycle:'h23'}).format(GameTestClock.now()))){return hour<6||hour>=18}
function setSceneNight(value){night=Boolean(value);sceneTimeMode=night?'night':'day'}
function cycleSceneTime(){
 if(sceneTimeMode==='realtime')setSceneNight(false);
 else if(sceneTimeMode==='day')setSceneNight(true);
 else {sceneTimeMode='realtime';night=realSceneNight()}
 render()
}
if(q.get("clean")==="1")document.body.classList.add("clean");
const stage=document.getElementById("stage"),layout=document.getElementById("layout"),overlay=document.getElementById("overlay"),modal=document.getElementById("modal");
const workTitle=()=>submitted?"Sản phẩm đang chờ duyệt":"Café Mộc: yêu cầu chỉnh sửa";
const taskDesc=()=>submitted?"Đã gửi bản nộp mới":"Bạn vừa nhận được phản hồi mới.";
const currentTime=()=>new Date(GameTestClock.now()).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'});
const dayBtn=()=>icon(night?"moon":"sun");
const db=()=>'<button class="ambient-toggle" data-action="toggle-time" aria-label="Chuyển ngày và đêm">'+dayBtn()+'</button>';
function cozyUI(){return roomHeader()}
function novelUI(){const actions=[["phone","phone","Điện thoại"],["work","monitor","Máy tính"],["calendar","calendar","Lịch"],["map","map","Thành phố"]];return '<div class="novel-top"><button class="novel-title" style="text-align:left;color:inherit" data-action="profile"><strong>BCN CITY</strong><div class="small">Phòng cá nhân · Minh An</div></button><div class="novel-utilities"><div class="novel-stat">'+icon("clock")+'<div><strong>'+currentTime()+'</strong><div class="small">Thứ Hai, 04/01</div></div></div><button class="novel-stat" data-action="wallet">'+icon("coin")+'<div style="text-align:left"><strong>'+walletBalance()+' BCN</strong><div class="small">Số dư</div></div></button><button class="novel-time" data-action="toggle-time" aria-label="Chuyển ngày và đêm">'+dayBtn()+'</button></div></div><div class="novel-nav">'+actions.map(([act,ic,label])=>'<button data-action="'+act+'">'+icon(ic)+'<span>'+label+'</span>'+(act==="phone"&&unread?'<span class="dot"></span>':"")+'</button>').join("")+'</div><div class="novel-dialogue '+(novelHidden?"hidden":"")+'"><button class="novel-close" data-action="hide-dialog" aria-label="Đóng hội thoại">'+icon("close")+'</button><div class="speaker">'+icon("mail")+'<strong>THÔNG BÁO CÔNG VIỆC</strong></div><div class="speech">'+(submitted?"Bản chỉnh sửa đã được gửi. Trong thời gian chờ phản hồi, bạn có thể khám phá những cơ hội mới tại thành phố.":"Chào Minh An. Chủ quán Café Mộc đã xem thiết kế của bạn và gửi một vài góp ý. Bạn muốn đọc phản hồi hay ra thành phố trước?")+'</div><div class="choice"><button class="btn" data-action="'+(submitted?"work":"feedback")+'">'+(submitted?"Xem công việc":"Đọc phản hồi")+' '+icon("arrow")+'</button><button class="btn secondary" data-action="map">Ra thành phố '+icon("map")+'</button></div></div>'}
function civicUI(){const items=[["home","home","Phòng"],["phone","phone","Tin nhắn"],["work","monitor","Công việc"],["calendar","calendar","Lịch"],["map","map","Thành phố"]];return '<aside class="civic-rail"><div class="civic-logo"><span>BCN</span></div><nav>'+items.map(([act,ic,lab])=>'<button class="'+(act==="home"?"active":"")+'" data-action="'+act+'">'+icon(ic)+'<span>'+lab+'</span>'+(act==="phone"&&unread?'<span class="dot"></span>':"")+'</button>').join("")+'</nav><button class="profile-bottom" data-action="profile" aria-label="Hồ sơ cư dân">MA</button></aside><header class="civic-top"><div class="civic-location">'+icon("home")+'<div><strong>Phòng cá nhân</strong><div class="small">Minh An · Cư dân #014</div></div></div><div class="civic-utilities"><span class="civic-chip">'+icon("clock")+'Thứ Hai, 04/01 · '+currentTime()+'</span><button class="civic-chip" data-action="wallet">'+icon("coin")+'<span class="gold">'+walletBalance()+' BCN</span></button><button class="civic-chip" data-action="toggle-time" aria-label="Chuyển ngày và đêm">'+dayBtn()+'</button></div></header><aside class="civic-board"><div class="heading"><h2>Hôm nay</h2><span class="small">04 tháng 01</span></div><div class="line"></div><section class="daily-section"><div class="section-title"><span>Công việc của bạn</span>'+icon("monitor")+'</div><div class="civic-task"><div><span class="badge">'+(submitted?"Đang chờ duyệt":"Cần chỉnh sửa")+'</span></div><div class="title">Thiết kế website Café Mộc</div><div class="small">'+(submitted?"Bản nộp mới đã được gửi.":"Phản hồi mới · Hạn còn 2 ngày")+'</div><div class="progressbar"><span style="width:'+ (submitted?"75%":"50%")+'"></span></div><div class="row small"><span>'+ (submitted?"3/4 mốc":"2/4 mốc")+'</span><span class="spacer"></span><strong style="color:#497b67">25 BCN</strong></div><button class="btn" data-action="'+(submitted?"work":"feedback")+'">'+(submitted?"Xem tiến độ":"Xem phản hồi")+' '+icon("arrow")+'</button></div></section><section class="daily-section"><div class="section-title"><span>Sắp diễn ra</span>'+icon("calendar")+'</div><button class="event-item" style="text-align:left" data-action="calendar"><span class="eventdate">04<small>TH 1</small></span><div><strong>Workshop UI</strong><span class="small">19:00 · Học viện</span></div></button><button class="event-item" style="text-align:left" data-action="calendar"><span class="eventdate">08<small>TH 1</small></span><div><strong>Thử thách UX</strong><span class="small">20:00 · Đấu trường</span></div></button></section><section class="daily-section"><div class="section-title"><span>Tài chính</span>'+icon("wallet")+'</div><button class="civic-wallet" data-action="wallet">'+icon("coin")+'<div style="text-align:left"><strong>'+walletBalance()+' BCN</strong><small>Số dư hiện tại</small></div><span class="spacer"></span>'+icon("chevron")+'</button></section><button class="civic-expand" data-action="map">'+icon("map")+' Khám phá thành phố '+icon("arrow")+'</button></aside><div class="civic-notice">'+icon("location")+'Khu dân cư BCN</div>'}
function render(){if(skinUI.editing&&!skinCanUse())skinReset();if(FriendVisits.active()){FriendVisits.renderRoom();return}if(skinUI.editing&&!skinCanUse())skinReset();if(beachScene||kitchenScene||templeScene||enterpriseScene||marketScene||academyScene||cityScene)WindowScene.reset();if(beachScene){ambientLeave();renderBeach();return}if(kitchenScene){ambientLeave();renderKitchen();return}if(templeScene){if(night){templeGoMap(true);return}renderTemple();return}if(enterpriseScene||marketScene||academyScene||cityScene)ambientLeave();if(enterpriseScene){renderEnterprise();return;}if(marketScene){renderMarket();return;}if(academyScene){renderAcademy();return;}if(cityScene){renderCity();return;}stage.className="stage "+style+" city-map-preview room-scene"+(night?" night":"");document.getElementById("room-bg").style.backgroundImage="url("+(night?IMG_NIGHT:IMG_DAY)+")";stage.classList.toggle("skin-edit",skinUI.editing);layout.innerHTML=skinUI.editing?skinEditor():style==="cozy"?roomGameplay():style==="novel"?novelUI():civicUI();document.querySelectorAll("[data-style]").forEach(x=>x.classList.toggle("selected",x.dataset.style===style));ambientEnter();skinPaint();if(!skinUI.editing){lifeMount();petMount()}if(currentModal)showModal(currentModal);saveResident();WindowScene.sync()}

function header(title,ic){return '<div class="modal-head"><div class="row">'+icon(ic)+'<h2 id="modalTitle">'+title+'</h2></div><button class="close-btn" data-action="close" aria-label="Đóng">'+icon("close")+'</button></div>'}
function inner(title,desc){return '<div class="inner-card"><strong>'+title+'</strong><p>'+desc+'</p></div>'}

const appArtwork={
 messages:'<path d="M25 29c0-9 9-16 20-16s20 7 20 16-9 16-20 16c-3 0-6-.5-9-1.5L27 50l1.5-10C26 37 25 33 25 29Z" fill="#8f624e" opacity=".17"/><path d="M11 35c0-10 10-18 23-18s23 8 23 18-10 18-23 18c-3 0-6-.5-9-1.5l-11 7 2.5-12C13 43 11 39 11 35Z" fill="#ffe9cc" stroke="#925d4f" stroke-width="2.1" stroke-linejoin="round"/><path d="M43 20c0-8 8-14 18-14s18 6 18 14c0 8-8 14-18 14l-6-.7-8 5 1.5-8.5C45 27 43 24 43 20Z" fill="#fff8e7" stroke="#925d4f" stroke-width="2.1" stroke-linejoin="round"/><g fill="#b77b68"><circle cx="24" cy="35" r="2.8"/><circle cx="34" cy="35" r="2.8"/><circle cx="44" cy="35" r="2.8"/></g>',
 bank:'<rect x="10" y="23" width="51" height="35" rx="7" fill="#51958a" stroke="#3e7267" stroke-width="2.3" transform="rotate(-9 10 23)"/><path d="m9 32 48-7" stroke="#315d58" stroke-width="6"/><rect x="18" y="38" width="10" height="7" rx="1.5" fill="#f1bd5b"/><ellipse cx="59" cy="62" rx="18" ry="7" fill="#aa7b44" opacity=".24"/><path d="M43 43v15c0 4.6 7.5 8.4 16 8.4s16-3.8 16-8.4V43" fill="#c89039" stroke="#986c31" stroke-width="2"/><ellipse cx="59" cy="43" rx="16" ry="8.7" fill="#ffe087" stroke="#a77438" stroke-width="2"/><path d="M44 50c8 5 23 5 30 0M44 55c8 5 23 5 30 0" stroke="#f6c767" stroke-width="1.5"/><circle cx="61" cy="24" r="12" fill="#f8d978" stroke="#a77438" stroke-width="2"/><path d="M61 17v14m-4-10h7m-7 6h7" stroke="#a8763c" stroke-width="2" stroke-linecap="round"/>',
 calendar:'<rect x="13" y="19" width="56" height="53" rx="8" fill="#99a4bd" opacity=".28"/><rect x="10" y="16" width="56" height="53" rx="8" fill="#fff5dc" stroke="#688798" stroke-width="2.3"/><path d="M10 23a7 7 0 0 1 7-7h42a7 7 0 0 1 7 7v11H10Z" fill="#e18e79" stroke="#b9746a" stroke-width="1.5"/><path d="M24 10v14m28-14v14" stroke="#416775" stroke-width="5" stroke-linecap="round"/><g fill="#d0dbcc"><rect x="19" y="41" width="8" height="7" rx="2"/><rect x="34" y="41" width="8" height="7" rx="2"/><rect x="49" y="41" width="8" height="7" rx="2"/><rect x="19" y="54" width="8" height="7" rx="2"/><rect x="49" y="54" width="8" height="7" rx="2"/></g><rect x="33" y="52" width="11" height="11" rx="3" fill="#58aa91"/>',
 news:'<path d="M15 15h49v48H15z" fill="#fff3d8" stroke="#497e6b" stroke-width="2.3" stroke-linejoin="round" transform="rotate(-7 15 15)"/><path d="M20 22h44v43a5 5 0 0 1-5 5H24a4 4 0 0 1-4-4z" fill="#fff9e9" stroke="#497e6b" stroke-width="2.2" stroke-linejoin="round"/><path d="M28 31h28" stroke="#438a76" stroke-width="5" stroke-linecap="round"/><rect x="28" y="40" width="14" height="14" rx="2" fill="#e4a987"/><path d="M47 41h9m-9 6h9M28 59h28m-28 5h21" stroke="#b6b8a0" stroke-width="2.4" stroke-linecap="round"/><circle cx="61" cy="17" r="8" fill="#f4cb71" stroke="#b58e54" stroke-width="1.5"/><path d="m57.5 20 3.5-8 3.5 8" fill="none" stroke="#997341" stroke-width="1.6" stroke-linecap="round"/>',
 portfolio:'<path d="M9 27a6 6 0 0 1 6-6h18l8 6h25a6 6 0 0 1 6 6v32H9Z" fill="#986f9e" stroke="#765e89" stroke-width="2.2"/><rect x="23" y="12" width="39" height="47" rx="5" fill="#fff3d9" stroke="#8c7092" stroke-width="2" transform="rotate(7 42 35)"/><path d="M33 26h19m-19 7h19m-19 7h13" stroke="#a39bac" stroke-width="2.7" stroke-linecap="round"/><path d="M9 34h63l-4 32H13Z" fill="#f3c891" stroke="#92758d" stroke-width="2.2" stroke-linejoin="round"/><path d="m40 40 3 7.5 8 .6-6 5 1.8 7.9-6.8-4.3-6.8 4.3 1.8-7.9-6-5 8-.6z" fill="#fff2ba" stroke="#ad8863" stroke-width="1.7" stroke-linejoin="round"/>',
 settings:'<path d="M34 8h13l2.4 10 5 2.9 10-3 7 12-7.2 7.1v5.8l7.2 7.1-7 12-10-3-5 2.9L47 72H34l-2.4-10-5-2.9-10 3-7-12 7.2-7.1v-5.8l-7.2-7.1 7-12 10 3 5-2.9z" fill="#f8f0dc" stroke="#6e967e" stroke-width="2.6" stroke-linejoin="round"/><circle cx="40.5" cy="40" r="13" fill="#77ac93" stroke="#5f8c76" stroke-width="2.1"/><circle cx="40.5" cy="40" r="5" fill="#b8d9ad"/>'
};
function appIcon(kind,label,badge){return '<button class="phone-app" data-action="app-preview" data-app="'+label+'" aria-label="'+label+'"><span class="app-square '+kind+'"><svg class="app-illustration" viewBox="0 0 82 82" aria-hidden="true">'+appArtwork[kind]+'</svg>'+(badge?'<span class="app-bubble '+(badge==="dot"?"news-alert":"")+'" aria-label="Có thông báo chưa đọc">'+(badge==="dot"?"":badge)+'</span>':'')+'</span><span class="app-label">'+label+'</span></button>'}
function phoneHome(){return '<button class="phone-exit" data-action="close" aria-label="Đóng điện thoại">'+icon("close")+'</button><div class="phone-screen"><div class="phone-status"><span>'+currentTime()+'</span><span class="phone-camera"><i></i></span><div class="phone-signals"><svg viewBox="0 0 24 20" fill="currentColor" aria-hidden="true"><rect x="2" y="14" width="3" height="4" rx="1"/><rect x="7" y="10" width="3" height="8" rx="1"/><rect x="12" y="6" width="3" height="12" rx="1"/><rect x="17" y="2" width="3" height="16" rx="1"/></svg><svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="2" y="5" width="18" height="10" rx="2"/><path d="M22 8v4"/><rect x="4" y="7" width="13" height="6" rx="1" fill="currentColor" stroke="none"/></svg></div></div><section class="member-card" style="'+accountCardStyle()+'" role="button" tabindex="0" data-action="profile" aria-label="Thẻ thành viên, mở hồ sơ"><div class="member-kicker"><span>THẺ CƯ DÂN BCN</span>'+icon("card")+'</div><div class="member-main"><span class="member-avatar">'+accountAvatar()+'</span><div><h1 id="modalTitle">Minh An</h1><p>BCN #014</p><p class="account-student-id">MSSV: '+accountStudentId()+'</p></div></div><div class="member-foot"><span>BCN City</span><strong>Cư dân mới</strong></div></section><section class="phone-apps" aria-label="Ứng dụng">'+appIcon("messages","Tin nhắn",mobilePrivateUnread()||"")+appIcon("bank","Ngân hàng")+appIcon("calendar","Lịch cá nhân")+appIcon("news","Tin thành phố",mobileUnread(resident)?"dot":"")+appIcon("portfolio","Hồ sơ cư dân")+appIcon("settings","Cài đặt")+'</section><div class="phone-app-toast" id="phoneAppToast" role="status"></div><div class="phone-home"></div></div>'}

/* Scheduling gate, v1. Flexible quests have date-only deadlines; events have explicit time.
   Durations in minutes. Supply current local date and daily capacity from member. */
function checkOffer({today,capacity,active,offer,availableWindows={}}){
  if(active.some(q=>q.id===offer.id)) return {ok:false,reason:'duplicate'};
  const items=[...active.filter(q=>q.status==='active'),offer];
  if(!offer.id || !['flex','event'].includes(offer.type))return {ok:false,reason:'invalid'};
  if(items.some(q=>!q.date||!Number.isFinite(q.minutes)||q.minutes<=0))return {ok:false,reason:'missing-estimate'};
  if(offer.date<today)return {ok:false,reason:'past-date'};
  const days=Object.keys(capacity).filter(d=>d>=today).sort();
  const due=q=>q.date<today?today:q.date;
  if(!days.length||items.some(q=>!days.includes(due(q))))return {ok:false,reason:'unknown-availability'};
  if(days.some(d=>!Number.isFinite(capacity[d])||capacity[d]<0))return {ok:false,reason:'unknown-availability'};
  const events=items.filter(q=>q.type==='event');
  for(const e of events){
    if(!Number.isFinite(e.start)||!Number.isFinite(e.end)||e.start<0||e.end>1440||e.end<=e.start||e.minutes!==e.end-e.start)return {ok:false,reason:'invalid-event'};
    if(e.date<today) return {ok:false,reason:'past-event-review'};
  }
  for(let i=0;i<events.length;i++)for(let j=i+1;j<events.length;j++){
    const a=events[i],b=events[j];
    if(a.date===b.date&&a.start<b.end&&b.start<a.end)return {ok:false,reason:'event-overlap',date:a.date};
  }
  // Reserve fixed events first; flexible tasks are daily chunks due by a date.
  // This is a date-level feasibility test, not an appointment scheduler.
  let free=Object.fromEntries(days.map(d=>[d,capacity[d]]));
  for(const e of events)free[e.date]-=e.minutes;
  for(const d of days)if(free[d]<0)return {ok:false,reason:'daily-capacity',date:d};
  if(offer.type==='event'){
    const slots=availableWindows[offer.date];
    if(!Array.isArray(slots))return {ok:false,reason:'unknown-time-window',date:offer.date};
    if(!slots.some(([start,end])=>start<=offer.start&&offer.end<=end))return {ok:false,reason:'outside-available-window',date:offer.date};
  }

  for(const q of items.filter(q=>q.type==='flex').sort((a,b)=>due(a).localeCompare(due(b)))){
    let left=q.minutes;
    for(const d of days){
      if(d>due(q))break;
      const used=Math.min(free[d],left);
      free[d]-=used;left-=used;
      if(left===0)break;
    }
    if(left>0)return {ok:false,reason:'deadline-capacity',date:due(q),shortMinutes:left};
  }
  return {ok:true,reason:'fits',free};
}


let DEMO_TODAY=window.PLAYER.today;
const demoCapacity={'2027-01-04':120,'2027-01-05':60,'2027-01-06':120,'2027-01-07':90,'2027-01-08':120,'2027-01-09':60,'2027-01-10':30};
const quests=[
{id:'ws',title:'Workshop UI căn bản',source:'Học viện BCN',type:'event',date:'2027-01-04',minutes:60,start:1140,end:1200,priority:'normal',status:'active',ic:'book',reward:null,objectives:['Tham gia buổi học trên Discord lúc 19:00.','Thực hành phân tích yêu cầu và phác thảo wireframe.'],detail:'Buổi học trực tuyến cùng các cư dân đang học thiết kế sản phẩm.'},
{id:'ui',title:'Chỉnh sửa website Café Mộc',source:'Café Mộc · Người phụ trách',type:'flex',date:'2027-01-06',minutes:120,priority:'high',status:'active',ic:'monitor',reward:25,objectives:['Làm nổi bật nút đặt bàn theo góp ý.','Kiểm tra giao diện trên màn hình nhỏ.','Nộp link sản phẩm để người phụ trách duyệt.'],detail:'Chủ quán đã gửi phản hồi và cần bạn hoàn thiện thiết kế.'},
{id:'review',title:'Review luồng đăng nhập',source:'Team Product BCN',type:'flex',date:'2027-01-07',minutes:60,priority:'normal',status:'active',ic:'briefcase',reward:10,objectives:['Kiểm tra luồng đăng nhập hiện tại.','Gửi 3 nhận xét có ví dụ minh họa.'],detail:'Hỗ trợ đồng đội rà soát trải nghiệm đăng nhập.'},
{id:'ux',title:'Thử thách UX tuần',source:'Đấu trường BCN',type:'flex',date:'2027-01-08',minutes:90,priority:'normal',status:'active',ic:'trophy',reward:15,objectives:['Đọc brief thử thách.','Đề xuất một cách giải quyết.','Nộp kết quả trước hết ngày.'],detail:'Một bài thử sức nhỏ để đánh giá khả năng giải quyết vấn đề.'}
];
const incoming={id:'new',title:'Thiết kế trang giới thiệu',source:'Team Product BCN',type:'flex',date:'2027-01-05',minutes:240,priority:'normal',status:'pending',ic:'monitor',reward:35,objectives:['Thiết kế trang giới thiệu theo brief được gửi.'],detail:'Quest mới do leader giao.'};
const gateResult=checkOffer({today:DEMO_TODAY,capacity:demoCapacity,active:quests,offer:incoming});
if(gateResult.ok){incoming.status='active';quests.push(incoming)}
let calendarDate=new Date(2027,0,1), selectedDate=DEMO_TODAY,selectedQuest='ws',coordinationSent=false;
function questStatus(x){return x.id==='ui'&&submitted?'review':x.status}
function activeQuests(){return quests.filter(x=>questStatus(x)==='active')}
function dayKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function fromKey(s){let [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}
function shortDate(s){return s.slice(8,10)+'/'+s.slice(5,7)}
function humanDate(s){let d=fromKey(s);return ['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][d.getDay()]+', '+shortDate(s)}
function hm(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function minText(n){return new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(n/60)+' giờ'}
function questBadge(x){let state=questStatus(x);return state==='done'?'<span class="q-tag done">Hoàn thành</span>':state==='review'?'<span class="q-tag done">Chờ duyệt</span>':state==='pending'?'<span class="q-tag pending">Chờ điều phối</span>':x.type==='event'?'<span class="q-tag event">Lịch cố định</span>':x.priority==='high'?'<span class="q-tag high">Ưu tiên cao</span>':'<span class="q-tag">Quest</span>'}
function questWhen(x){return x.type==='event'?hm(x.start)+'–'+hm(x.end):'Hạn '+shortDate(x.date)}
function trackerRank(x){return x.date<DEMO_TODAY?0:x.date===DEMO_TODAY?1:x.priority==='high'&&((fromKey(x.date)-fromKey(DEMO_TODAY))/86400000)<=3?2:3}
function tracker(){let active=activeQuests().sort((a,b)=>trackerRank(a)-trackerRank(b)||a.date.localeCompare(b.date)||(a.start??1440)-(b.start??1440));return '<aside class="quest-tracker" aria-label="Quest đang theo dõi"><div class="qt-head"><span class="qt-icon">'+icon('book')+'</span><strong>Quest của bạn</strong><small>'+active.length+' đang hoạt động</small></div><div class="qt-list">'+(active.length?active.slice(0,2).map(x=>'<button class="qt-row" data-action="quest-open" data-id="'+x.id+'" aria-label="Quest: '+safeText(x.title)+'"><span class="qt-type '+(x.priority==='high'?'high':'')+'">'+icon(x.ic)+'</span><span class="qt-copy"><strong>'+safeText(x.title)+'</strong><small class="'+(x.priority==='high'?'high':'')+'">'+(x.date===DEMO_TODAY?'Hôm nay · '+questWhen(x):(x.priority==='high'?'Ưu tiên cao · ':'')+(x.type==='event'?shortDate(x.date)+' · ':'')+questWhen(x))+'</small></span>'+icon('chevron')+'</button>').join(''):'<p class="qt-empty">Chưa có quest đang hoạt động.</p>')+'</div><button class="qt-more" data-action="calendar">Xem lịch cá nhân '+icon('chevron')+'</button></aside>'}
function questDots(x){return ['review','done'].includes(questStatus(x))?'done':x.type==='event'?'event':x.priority==='high'?'high':''}
function agendaCard(x){return '<button class="agenda-card" data-action="quest-open" data-id="'+x.id+'"><span class="agenda-line">'+questBadge(x)+'<span style="font-size:14px;color:#5e796d;font-weight:700">'+questWhen(x)+'</span></span><strong class="agenda-title">'+safeText(x.title)+'</strong><span class="agenda-source">'+safeText(x.source)+'</span><span class="agenda-foot">'+icon('clock')+minText(x.minutes)+(x.reward?' <span style="margin-left:auto;display:flex;align-items:center;gap:5px">'+icon('coin')+x.reward+' BCN</span>':'')+'</span></button>'}
function calendarHome(){
 let active=activeQuests(),weekStart=fromKey(selectedDate);weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7));const weekFirst=dayKey(weekStart),weekLast=GameTestClock.shiftDay(weekFirst,6);let used=capacityQuests().filter(x=>x.date>=weekFirst&&x.date<=weekLast).reduce((s,x)=>s+x.minutes,0),capacity=Object.entries(demoCapacity).filter(([d])=>d>=weekFirst&&d<=weekLast).reduce((s,[d,n])=>s+n,0);
 let first=new Date(calendarDate.getFullYear(),calendarDate.getMonth(),1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
 let last=new Date(first.getFullYear(),first.getMonth()+1,0);let cellCount=Math.ceil(((first.getDay()+6)%7+last.getDate())/7)*7;
 let cells=Array.from({length:cellCount},(_,i)=>{let d=new Date(start);d.setDate(start.getDate()+i);let key=dayKey(d),items=quests.filter(x=>x.date===key);return '<button class="cal-day '+(d.getMonth()!==first.getMonth()?'outside ':'')+(key===DEMO_TODAY?'today ':'')+(key===selectedDate?'is-selected':'')+'" data-action="cal-select" data-date="'+key+'" aria-label="'+humanDate(key)+', '+items.length+' quest" aria-pressed="'+(key===selectedDate)+'"><span class="date-num">'+d.getDate()+'</span><span class="cal-dots">'+items.slice(0,3).map(x=>'<span class="cal-dot '+questDots(x)+'"></span>').join('')+(items.length>3?'<span class="cal-overflow">+'+(items.length-3)+'</span>':'')+'</span></button>'}).join('');
 let items=quests.filter(x=>x.date===selectedDate).sort((a,b)=>(a.start??1440)-(b.start??1440));
 return header('Lịch cá nhân','calendar')+'<div class="cal-columns"><section class="cal-left"><div class="cal-toolbar"><h3>Tháng '+(first.getMonth()+1)+' · '+first.getFullYear()+'</h3><nav class="cal-nav" aria-label="Điều hướng lịch"><button class="prev" data-action="cal-prev" aria-label="Tháng trước">'+icon('chevron')+'</button><button data-action="cal-today">Hôm nay</button><button data-action="cal-next" aria-label="Tháng tiếp theo">'+icon('chevron')+'</button></nav></div><div class="cal-week">'+['T2','T3','T4','T5','T6','T7','CN'].map(t=>'<span>'+t+'</span>').join('')+'</div><div class="cal-grid">'+cells+'</div><div class="cal-legend"><span><i class="cal-dot high"></i>Ưu tiên cao</span><span><i class="cal-dot"></i>Quest</span><span><i class="cal-dot event"></i>Lịch cố định</span><span><i class="cal-dot done"></i>Đã nộp / hoàn thành</span></div></section><aside class="cal-right">'+AdminTasks.entry()+'<div class="cal-capacity"><div class="cap-top"><span>Quỹ giờ tuần '+shortDate(weekFirst)+'–'+shortDate(weekLast)+'</span><strong>'+minText(used)+' / '+(capacity?minText(capacity):'chưa đặt')+'</strong></div><div class="cap-bar"><i style="width:'+(capacity?Math.min(100,used/capacity*100):0)+'%"></i></div><div class="cap-foot">'+(capacity?'Còn '+minText(Math.max(0,capacity-used))+' · '+(used/capacity>=.8?'Sắp đầy lịch':'Còn quỹ giờ trong tuần'):'Chưa cấu hình quỹ giờ tuần này')+'</div></div><div class="cal-agenda"><div class="cal-dayhead"><h3>'+humanDate(selectedDate)+'</h3><span>'+items.length+' quest</span></div><div class="agenda-quests">'+(items.length?items.map(agendaCard).join(''):'<div class="agenda-empty">'+icon('calendar')+'Không có quest đến hạn hoặc lịch cố định trong ngày.</div>')+'</div></div><div class="cal-pending"><button data-action="quest-open" data-id="new">'+icon('bell')+(coordinationSent?'Đã đề nghị đổi hạn':'1 quest đang chờ điều phối')+icon('chevron')+'</button><p>'+(coordinationSent?'Leader cần đổi hạn hoặc người thực hiện.':'Quest mới chưa vào lịch vì không đủ thời gian trước hạn.')+'</p></div></aside></div>';
}
function questDetail(){
 let x=selectedQuest==='new'?incoming:quests.find(q=>q.id===selectedQuest)||quests[0];if(!x)return header('Chi tiết quest','book')+'<div class="modal-body">Không có quest. <button class="btn" data-action="calendar">Về lịch</button></div>';const pending=x.status==='pending',state=questStatus(x);
 let warning=pending?'<div class="qd-warning"><strong>Chưa thể thêm vào lịch</strong>Quest cần '+minText(incoming.minutes)+' trước '+shortDate(incoming.date)+'; thiếu '+minText(gateResult.shortMinutes||0)+' so với quỹ thời gian trước hạn. Khoảng thời gian không đủ để bảo toàn các cam kết hiện tại. Quest chưa tính vào khối lượng hay KPI.</div>':'';
 return header('Chi tiết quest','book')+'<div class="quest-detail"><div class="qd-heading"><span class="qd-icon '+(x.priority==='high'?'high':'')+'">'+icon(x.ic)+'</span><div>'+questBadge(x)+(state==='active'?'<span class="q-tag active-state">Đang hoạt động</span>':'')+'<h3>'+safeText(x.title)+'</h3><p>'+safeText(x.source)+'</p></div></div><div class="qd-stats"><div class="qd-stat">'+(x.type==='event'?'Thời gian cố định':'Hạn hoàn thành')+'<strong>'+shortDate(x.date)+(x.type==='event'?' · '+hm(x.start)+'–'+hm(x.end):'')+'</strong></div><div class="qd-stat">Ước lượng<strong>'+minText(x.minutes)+'</strong></div><div class="qd-stat">Phần thưởng<strong>'+(x.reward?x.reward+' BCN':'—')+'</strong></div></div>'+warning+'<div class="qd-objectives"><h4>Mục tiêu</h4><p style="color:#5b7769">'+safeText(x.detail)+'</p>'+x.objectives.map((t,i)=>'<p><span class="qd-bullet" aria-hidden="true"></span><span>'+safeText(t)+'</span></p>').join('')+'</div><div class="qd-actions"><button class="qd-back" data-action="calendar">Quay về lịch</button>'+(pending?'<button class="btn" data-action="coordination" '+(coordinationSent?'disabled':'')+'>'+(coordinationSent?'Đã đề nghị đổi hạn':'Đề nghị đổi hạn')+'</button>':x.assigned&&state==='active'?'<button class="btn" data-action="assigned-complete" data-id="'+safeText(x.id)+'">Đánh dấu hoàn thành</button>':x.academy?'<a class="ac-link" href="'+ARENA_HOMEWORK+'" target="_blank" rel="noopener noreferrer">BTVN trên Arena '+icon('arrow')+'</a>':x.id.startsWith('uside-')?'<button class="btn" data-action="enterprise-task-open">Mở bàn làm việc Uside</button>':x.freelance?'<button class="btn" data-action="job-open" data-id="'+x.id+'">Mở job trên PC</button>':x.id==='ui'&&state!=='review'?'<button class="btn" data-action="feedback">Xem phản hồi / nộp bài</button>':'')+'</div></div>';
}

/* Pure state transitions for a student-friendly marketplace v1. */
function openJobGate(job, allJobs, activeQuests, capacity, today, gate){
 if(job.status!=='open')return {ok:false,reason:'not-open'};
 if(allJobs.some(j=>['active','revision','review'].includes(j.status)))return {ok:false,reason:'unfinished-job'};
 return gate({today,capacity,active:activeQuests,offer:{id:job.id,type:'flex',date:job.date,minutes:job.minutes}});
}
function takeJob(job,allJobs,active,capacity,today,gate){
 const g=openJobGate(job,allJobs,active,capacity,today,gate);
 if(!g.ok)return g;
 job.status='active'; job.attempts=0; return g;
}
function validSubmission(raw){
 try{const u=new URL(raw.trim());return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password}catch{return false}
}
function sendJob(job,raw,reservations){
 if(!['active','revision'].includes(job.status))return {ok:false,reason:'not-active'};
 if(!validSubmission(raw))return {ok:false,reason:'invalid-link'};
 if(!Array.isArray(reservations))return {ok:false,reason:'missing-reservation-ledger'};
 job.link=raw.trim();job.attempts=(job.attempts||0)+1;
 const id='booked-'+job.id+'-'+job.attempts;
 reservations.push({id,type:'flex',status:'active',date:job.date,minutes:job.minutes});
 job.bookedMinutes=(job.bookedMinutes||0)+job.minutes;
 job.status='review';return {ok:true};
}
function decideJob(job,decision,ledger,revisionDeadline,revisionGate){
 if(job.status!=='review'||!['revision','approve'].includes(decision))return {ok:false,reason:'not-review'};
 if(decision==='revision'){
  if(!revisionDeadline||revisionDeadline<job.date)return {ok:false,reason:'bad-revision-deadline'};
  if(!revisionGate||!revisionGate(revisionDeadline).ok)return {ok:false,reason:'revision-capacity'};
  job.status='revision';job.date=revisionDeadline;job.minutes=30;return {ok:true,reward:0};
 }
 if(ledger.some(t=>t.jobId===job.id))return {ok:false,reason:'duplicate-payment'};
 job.status='done';ledger.push({jobId:job.id,amount:job.reward,postedAt:GameTestClock.now()});return {ok:true,reward:job.reward};
}


const freelanceJobs=[
 {id:'freelance-bakery',theme:'bakery',emoji:'🥐',title:'Trang giới thiệu tiệm bánh',npc:'Tiệm Bánh Mây',person:'Cô Mai',place:'Khu phố Mộc',category:'HTML/CSS',minutes:90,date:'2027-01-09',reward:20,status:'open',desc:'Tạo một trang web nhỏ giúp khách tìm được tiệm, xem các loại bánh và giờ mở cửa.',brief:'Chào cháu! Tiệm của cô mới mở. Khách hay hỏi tiệm có bánh gì, mở cửa lúc nào. Cô muốn có một trang web nhỏ để gửi cho mọi người.',requirements:['Có tên tiệm, ảnh hoặc minh họa bánh và một đoạn giới thiệu.','Hiển thị ít nhất 3 loại bánh, giờ mở cửa và địa chỉ giả lập.','Trang hiển thị tốt trên điện thoại, không cần đăng nhập hay giỏ hàng.'],deliver:'Link trang web đã triển khai, người thuê có thể mở và xem trực tiếp.',revision:'Cô Mai muốn phần giờ mở cửa dễ tìm hơn trên điện thoại. Hãy kiểm tra lại bố cục và gửi bản cập nhật.',impact:'Tiệm Bánh Mây đã có trang giới thiệu mới.'},
 {id:'freelance-bike',theme:'bike',emoji:'🚲',title:'Bảng giá thuê xe đạp',npc:'Trạm Xe Hoa Nắng',person:'Anh Bình',place:'Bờ sông BCN',category:'UI thiết kế',minutes:60,date:'2027-01-10',reward:15,status:'open',desc:'Thiết kế một màn hình bảng giá đơn giản để khách dễ chọn loại xe và thời gian thuê.',brief:'Khách thường bối rối khi chọn gói thuê xe. Anh cần một giao diện bảng giá rõ ràng, vui mắt và dễ xem.',requirements:['Hiển thị 3 gói thuê và mức giá giả lập rõ ràng.','Có thông tin thời gian thuê, liên hệ và nút đặt xe minh họa.','Bố cục trực quan, chữ dễ đọc ở màn hình nhỏ.'],deliver:'Link thiết kế Figma công khai xem được hoặc trang web tĩnh.',revision:'Hãy làm nổi bật sự khác biệt giữa ba gói thuê để khách so sánh dễ hơn.',impact:'Trạm Xe Hoa Nắng đã có bảng giá mới.'},
 {id:'freelance-library',theme:'library',emoji:'📚',title:'Danh mục sách của thư viện',npc:'Thư Viện Lam',person:'Chị Lan',place:'Khu học viện',category:'HTML/CSS',minutes:120,date:'2027-01-10',reward:28,status:'open',desc:'Tạo giao diện danh mục sách với thẻ sách hấp dẫn và bố cục gọn gàng.',brief:'Thư viện có nhiều sách mới, nhưng các bạn chưa biết nên mượn cuốn nào. Chị muốn một trang danh mục làm mọi người hứng thú đọc sách.',requirements:['Tạo danh mục ít nhất 6 cuốn sách giả lập theo dạng thẻ.','Mỗi thẻ có tên sách, tác giả, thể loại và ảnh minh họa.','Bố cục thay đổi hợp lý trên máy tính và điện thoại.'],deliver:'Link website tĩnh đã triển khai để chị Lan xem.',revision:'Hãy kiểm tra lại độ dễ đọc của tên sách và kích thước thẻ trên điện thoại.',impact:'Thư Viện Lam đã có danh mục sách mới.'},
 {id:'freelance-florist',theme:'florist',emoji:'🌷',title:'Website đặt hoa mini',npc:'Hoa Sớm',person:'Chị Vy',place:'Khu thương mại',category:'HTML/CSS',minutes:240,date:'2027-01-05',reward:40,status:'open',desc:'Làm một website giới thiệu các bó hoa và mô phỏng biểu mẫu đặt hoa đơn giản.',brief:'Ngày mai cửa hàng có chương trình hoa mới. Chị cần một trang đơn giản để giới thiệu mẫu và mô phỏng khách đặt hàng.',requirements:['Có ít nhất 4 mẫu hoa và bảng giá.','Có biểu mẫu đặt hoa minh họa, không gửi dữ liệu thật.','Giao diện dùng tốt ở màn hình nhỏ.'],deliver:'Link website tĩnh đã triển khai.',revision:'Hãy rút gọn biểu mẫu đặt hoa và kiểm tra phần hiển thị giá.',impact:'Cửa hàng Hoa Sớm đã có website giới thiệu mẫu hoa.'}
];
const freelanceLedger=[], freelanceReservations=[];
let pcRoute='desktop',jobFilter='all',selectedJob=freelanceJobs[0].id;
function walletBalance(){return balanceOf(resident,earnedCoins())}
function jobById(id){return freelanceJobs.find(j=>j.id===id)}
function jobStateLabel(j){return {open:'Đang tuyển',active:'Đang thực hiện',review:'Chờ người thuê duyệt',revision:'Cần chỉnh sửa',done:'Đã hoàn thành'}[j.status]}
function jobState(j){return '<span class="job-state '+j.status+'">'+jobStateLabel(j)+'</span>'}
function safeText(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")}
function jobAvatar(j){return '<span class="job-avatar '+j.theme+'" aria-hidden="true">'+j.emoji+'</span>'}
function capacityQuests(){return [...activeQuests(),...freelanceReservations,...(submitted?[{id:"booked-ui",type:"flex",status:"active",date:"2027-01-06",minutes:120}]:[])]}
function jobGate(j){return openJobGate(j,freelanceJobs,capacityQuests(),demoCapacity,DEMO_TODAY,checkOffer)}
function gateMessage(g){switch(g.reason){case'fits':return 'Còn đủ quỹ thời gian trước hạn. Job sẽ tự thêm vào lịch cá nhân.';case'unfinished-job':return 'Bạn đang có một job freelance chưa hoàn thành. Hoàn tất job đó trước khi nhận việc mới.';case'deadline-capacity':return 'Không đủ thời gian trước hạn ('+minText(g.shortMinutes||0)+' còn thiếu). Hãy chọn job có hạn phù hợp hơn.';case'unknown-availability':return 'Chưa khai báo quỹ thời gian đến ngày này.';default:return 'Job chưa thể nhận trong lịch hiện tại.'}}
function syncJobQuest(j){
 let item=quests.find(x=>x.id===j.id);
 const props={id:j.id,title:j.title,source:j.npc+' · BCN Freelance',type:'flex',date:j.date,minutes:j.minutes,priority:'normal',status:j.status==='revision'?'active':j.status,ic:'briefcase',reward:j.reward,detail:j.brief,objectives:j.requirements,freelance:true};
 if(item)Object.assign(item,props);else quests.push(props)
}
function marketSidebar(){
 const used=capacityQuests().reduce((s,x)=>s+x.minutes,0),limit=Object.values(demoCapacity).reduce((s,x)=>s+x,0),n=freelanceJobs.filter(x=>x.status!=='open'&&x.status!=='done').length;
 return '<aside class="market-sidebar"><div class="market-logo"><span class="mark">'+icon('briefcase')+'</span>BCN Freelance</div><nav class="market-nav"><button data-action="pc-market" class="'+(pcRoute==='market'?'active':'')+'">'+icon('shop')+' Việc đang mở</button><button data-action="pc-my" class="'+(pcRoute==='my'||(pcRoute==='detail'&&jobById(selectedJob)?.status!=='open')?'active':'')+'">'+icon('folder')+' Việc của tôi'+(n?'<small>'+n+'</small>':'')+'</button></nav><div class="market-side-cap"><span>Quỹ giờ tuần này</span><strong>'+minText(Math.max(0,limit-used))+' còn lại</strong><div class="cap-bar"><i style="width:'+Math.min(100,used/limit*100)+'%"></i></div><small>'+minText(used)+' đã phân bổ (ước lượng) / '+minText(limit)+'</small></div><div class="market-side-bottom"><strong>Minh An</strong>Cư dân BCN · #014</div></aside>'
}
function jobCard(j){
 return '<button class="job-card" data-action="job-open" data-id="'+j.id+'" aria-label="'+j.title+' — '+j.npc+'"><div class="job-card-head">'+jobAvatar(j)+'<div style="flex:1;min-width:0"><span class="job-npc">'+j.npc+'</span><h2>'+j.title+'</h2></div><span class="job-pay">'+icon('coin')+j.reward+' BCN</span></div><p class="job-description">'+j.desc+'</p><div class="job-foot"><span class="job-category">'+j.category+'</span><span>'+icon('clock')+minText(j.minutes)+'</span><span>'+icon('calendar')+'Hạn '+shortDate(j.date)+'</span>'+(j.status==='open'?'<span class="job-cta">Xem job</span>':jobState(j))+'</div></button>'
}
function marketplace(){
 let open=freelanceJobs.filter(j=>j.status==='open'&&(jobFilter==='all'||j.category===jobFilter));
 return '<div class="market-head"><div><h1>Việc quanh thành phố</h1><p>Chọn một công việc phù hợp với kỹ năng và thời gian của bạn.</p></div><div class="market-wallet">'+icon('coin')+walletBalance()+' BCN</div></div><div class="market-filters">'+[['all','Tất cả'],['HTML/CSS','HTML/CSS'],['UI thiết kế','UI thiết kế']].map(([v,t])=>'<button class="market-filter '+(jobFilter===v?'active':'')+'" data-action="job-filter" data-filter="'+v+'">'+t+'</button>').join('')+'<span class="market-results">'+open.length+' job đang mở</span></div><div class="job-grid">'+(open.length?open.map(jobCard).join(''):'<div class="empty-work">Chưa có job phù hợp.</div>')+'</div>'
}
function myJobs(){
 let jobs=freelanceJobs.filter(j=>j.status!=='open');
 return '<div class="market-head"><div><h1>Việc của tôi</h1><p>Theo dõi bản nộp, phản hồi và phần thưởng.</p></div><div class="market-wallet">'+icon('coin')+walletBalance()+' BCN</div></div>'+(jobs.length?'<div class="job-grid">'+jobs.map(jobCard).join('')+'</div>':'<div class="empty-work">'+icon('briefcase')+'<strong>Bạn chưa nhận job nào</strong><p>Khám phá các nhu cầu của cư dân thành phố.</p><button class="market-primary" data-action="pc-market">Tìm việc</button></div>')
}
function jobDetail(){
 const j=jobById(selectedJob),gate=j.status==='open'?jobGate(j):null;
 let content='';
 if(j.status==='open')content='<div class="offer-msg '+(gate.ok?'':'warn')+'">'+gateMessage(gate)+'</div><button class="market-primary" data-action="job-accept" '+(gate.ok?'':'disabled')+'>'+icon('briefcase')+' Nhận job</button><p class="offer-help">Chỉ nhận một job freelance chưa hoàn thành tại một thời điểm. Thưởng được trả sau nghiệm thu. Mục tiêu phản hồi: trong 48 giờ sau nộp.</p>';
 if(j.status==='active'||j.status==='revision')content=(j.status==='revision'?'<div class="feedback-panel"><strong>Phản hồi từ '+j.person+'</strong><p style="margin:5px 0 0">'+j.revision+'</p></div>':'<div class="offer-msg">Job đã được thêm vào lịch cá nhân của bạn.</div>')+'<div class="submission"><label for="freelanceLink">Link sản phẩm</label><input id="freelanceLink" type="url" placeholder="https://…" value="'+(j.status==='revision'?safeText(j.link||''):'')+'"><button class="market-primary" data-action="job-submit">Nộp sản phẩm</button></div><p class="offer-help">Đảm bảo người thuê có quyền truy cập link. Bạn có thể rời máy tính và tiếp tục sinh hoạt trong lúc chờ duyệt.</p>';
 if(j.status==='review')content='<div class="offer-msg">Đã nộp. Mục tiêu phản hồi của người thuê: trong 48 giờ sau khi nộp. Chưa cộng coin.</div><div class="submission"><label>Link đã gửi</label><span class="submitted-link">'+safeText(j.link)+'</span></div><div class="demo-review"><strong>Kiểm thử · Mô phỏng người thuê</strong><span>Đây là phản hồi mẫu, không phân tích nội dung link.</span><div class="demo-actions"><button data-action="job-demo-revise">Yêu cầu sửa</button><button data-action="job-demo-approve">Duyệt thử</button></div></div>';
 if(j.status==='done')content='<div class="completion-card"><strong>'+icon('check')+' Đã nhận +'+j.reward+' BCN</strong>'+j.impact+'</div><p class="offer-help">Bản nộp đã được người thuê nghiệm thu. Job được lưu lại trong lịch sử công việc.</p><button class="market-primary" data-action="pc-market">Tìm job tiếp theo</button>';
 return '<div class="detail-top"><button class="market-back" data-action="'+(j.status==='open'?'pc-market':'pc-my')+'">'+icon('chevron')+' '+(j.status==='open'?'Quay lại việc đang mở':'Việc của tôi')+'</button><div class="market-wallet">'+icon('coin')+walletBalance()+' BCN</div></div><div class="job-detail-grid"><section class="detail-main"><div class="detail-title">'+jobAvatar(j)+'<div>'+jobState(j)+'<h1>'+j.title+'</h1><p>'+j.npc+' · '+j.person+' · '+j.place+'</p></div></div><div class="detail-card detail-npc"><h3>Lời nhắn từ '+j.person+'</h3><p>“'+j.brief+'”</p></div><div class="detail-card"><h3>Yêu cầu</h3><ul class="requirements">'+j.requirements.map(t=>'<li>'+t+'</li>').join('')+'</ul></div><div class="detail-card"><h3>Sản phẩm cần bàn giao</h3><p>'+j.deliver+'</p></div></section><aside class="detail-side"><div class="offer-card"><h3>Tiền công</h3><div class="offer-price">'+icon('coin')+j.reward+' BCN</div><div class="offer-meta"><div><span>'+(j.status==='done'?'Tổng giờ ước lượng':'Thời gian dự kiến')+'</span><strong>'+minText(j.status==='done'?j.bookedMinutes:j.minutes)+'</strong></div><div><span>Hạn hoàn thành</span><strong>'+shortDate(j.date)+'</strong></div></div>'+content+'</div></aside></div>';
}
function pcHome(){return osHome()}
function goPC(route,id){osGo(route,id)}
function handleFreelanceAction(act,b){
 if(act==='work'){goPC('desktop');return true}
 if(act==='pc-desktop'){goPC('desktop');return true}
 if(act==='pc-market'){goPC('market');return true}
 if(act==='pc-my'){goPC('my');return true}
 if(act==='job-filter'){jobFilter=b.dataset.filter;goPC('market');return true}
 if(act==='job-open'){goPC('detail',b.dataset.id);return true}
 let j=jobById(selectedJob);
 if(act==='job-accept'){
  const result=takeJob(j,freelanceJobs,capacityQuests(),demoCapacity,DEMO_TODAY,checkOffer);
  if(!result.ok){notify(gateMessage(result));return true}
  syncJobQuest(j);render();notify('Đã nhận job và thêm vào lịch cá nhân.');return true
 }
 if(act==='job-submit'){
  const raw=document.getElementById('freelanceLink')?.value||'';
  const result=sendJob(j,raw,freelanceReservations);if(!result.ok){notify('Hãy nhập một link HTTP hoặc HTTPS hợp lệ.');return true}
  syncJobQuest(j);render();notify('Đã gửi sản phẩm, đang chờ người thuê duyệt.');return true
 }
 if(act==='job-demo-revise'||act==='job-demo-approve'){
  const mode=act==='job-demo-revise'?'revision':'approve';
  const revisionDate='2027-01-10';
  const result=decideJob(j,mode,freelanceLedger,revisionDate,d=>checkOffer({today:DEMO_TODAY,capacity:demoCapacity,active:capacityQuests(),offer:{id:j.id,type:'flex',date:d,minutes:30}}));
  if(!result.ok){notify('Chưa thể xử lý. Cần chọn thời hạn sửa phù hợp.');return true}
  syncJobQuest(j);render();notify(mode==='approve'?'Nghiệm thu mô phỏng · +'+result.reward+' BCN':'Phản hồi mô phỏng · Cần chỉnh sửa.');return true
 }
 return false
}

const START_GRANT=200;
function newResident(){
 return {claimed:false,chapter:'welcome',step:0,notices:[],ledger:[],scenario:'arrival'};
}
function balanceOf(state,earned=0){return earned+state.ledger.reduce((n,t)=>n+t.amount,0)}
function claimWelcome(state){
 if(state.claimed||state.ledger.some(t=>t.id==='welcome'))return {ok:false,reason:'already-claimed'};
 state.claimed=true;state.chapter='visit';state.step=0;
 state.ledger.push({id:'welcome',label:'Quà nhập cư',amount:START_GRANT,postedAt:GameTestClock.now()});return {ok:true};
}
function nextIntro(state,total){
 if(state.chapter!=='visit')return {ok:false,reason:'not-in-intro'};
 if(state.step+1>=total){state.chapter='done';state.step=total-1;return {ok:true,done:true};}
 state.step++;return {ok:true,done:false};
}
function issueResidentNotice(state,kind,period){
 if(!state.claimed||state.chapter!=='done')return {ok:false,reason:'finish-intro'};
 if(!['fine','rent'].includes(kind)||!/^20\d{2}-(0[1-9]|1[0-2])$/.test(period))return {ok:false,reason:'invalid-notice'};
 const id=kind==='fine'?'fine-bike-001':'rent-'+period;
 const existing=state.notices.find(n=>n.id===id);
 if(existing)return {ok:true,existing:true,notice:existing};
 const [y,m]=period.split('-');
 const notice=kind==='fine'
 ?{id,kind,period,amount:8,status:'unread',date:'2027-01-12',due:'2027-01-19',reference:'BCN-VP-001',title:'Thông báo vi phạm'}
 :{id,kind,period,amount:25,status:'unread',date:period+'-01',due:period+'-07',reference:'BCN-NHA-'+y+m,title:'Tiền nhà tháng '+Number(m)+'/'+y};
 state.notices.push(notice);return {ok:true,notice};
}
function readResidentNotice(state,id){
 const n=state.notices.find(n=>n.id===id);if(!n)return false;if(n.status==='unread')n.status='open';return true;
}
function reviewResidentNotice(state,id){
 const n=state.notices.find(n=>n.id===id);if(!n||!['open','unread'].includes(n.status))return {ok:false,reason:'unavailable'};
 n.status='review';return {ok:true};
}
function payResidentNotice(state,id,earned=0){
 const n=state.notices.find(n=>n.id===id);
 if(!n||n.status!=='open'||state.ledger.some(t=>t.id===id))return {ok:false,reason:'unavailable'};
 if(balanceOf(state,earned)<n.amount)return {ok:false,reason:'insufficient'};
 state.ledger.push({id,label:n.kind==='fine'?'Phí vi phạm · '+n.reference:n.title,amount:-n.amount,postedAt:GameTestClock.now()});n.status='paid';return {ok:true,amount:n.amount,balance:balanceOf(state,earned)};
}

// Isolated demo state: no real user data, server transactions or actual penalties.
const NPC_IMAGE='../city/assets/2d0cf05f14.webp';
const ID_IMAGE='../city/assets/f811ac1607.jpg';
const BANK_IMAGE='../city/assets/1129439d29.jpg';
const RESIDENT_KEY='bcn-city-'+window.PLAYER.id+'-v1'+(q.get('play')==='uside'?'-uside-play':q.get('play')==='room'?'-room-play':q.get('play')==='room-test'?'-room-test':q.get('play')==='pet'?'-pet-play':q.get('play')==='pet-test'?'-pet-test':q.get('play')==='pet2'?'-pet2-play':q.get('play')==='pet2-test'?'-pet2-test':q.get('play')==='ambient'?'-ambient-play':q.get('play')==='ambient-test'?'-ambient-test':q.get('play')==='ambient-v7-test'?'-ambient-v7-test':q.get('play')==='ambient-v8-test'?'-ambient-v8-test':q.get('play')==='memories'?'-memories-play':q.get('play')==='memories-test'?'-memories-test':'');
let resident=newResident(),currentNotice='',phonePage='home';
const introLines=[
 {text:'Chào cháu! Bà là Lan, chủ căn hộ này. Sáng nay trung tâm báo có cư dân mới chuyển đến, nên bà ghé xem cháu đã quen chỗ ở chưa. Cứ coi đây là nhà của mình nhé!',button:'Cháu chào bà!'},
 {text:'Cháu nhận được thẻ cư dân và thẻ ngân hàng rồi đấy. Thành phố tặng cháu <b>200 BCN</b> để bắt đầu cuộc sống. BCN dùng để chi trả những khoản sinh hoạt ở đây. Tháng đầu tiên được hỗ trợ tiền nhà, từ tháng sau cô sẽ ghé thu vào đầu tháng.',button:'Cháu hiểu rồi'},
 {text:'Muốn kiếm thêm BCN thì bắt đầu từ chiếc máy tính kia. Trong ứng dụng <b>BCN Freelance</b>, các cửa tiệm và tổ chức đăng những việc nhỏ. Đọc kỹ yêu cầu, nhận việc, làm thật rồi gửi link sản phẩm. Khi được nghiệm thu, coin sẽ chuyển vào ngân hàng.',button:'Còn công việc dài hạn thì sao?'},
 {text:'Khi vững hơn, cháu có thể xin vào một nhóm product ở khu doanh nghiệp. Nếu chưa tự tin, học viện là nơi để học thêm. Việc đã nhận sẽ xuất hiện trong <b>Lịch cá nhân</b> và góc quest. Nhớ xem quỹ giờ trước khi nhận thêm việc nhé.',button:'Cháu sẽ chú ý lịch'},
 {text:'À, nếu thành phố gửi giấy tờ hoặc cô có việc cần gặp, cháu sẽ thấy thông báo ngay trong phòng. Đọc kỹ trước khi xác nhận thanh toán; khó khăn thì cứ trao đổi. Bây giờ cháu tự khám phá nhé. Chào mừng đến với BCN City!',button:'Mở máy tính'}
];
function earnedCoins(){return freelanceLedger.reduce((n,t)=>n+t.amount,0)}
function safeStorageRead(){try{return JSON.parse(localStorage.getItem(RESIDENT_KEY)||'null')}catch{return null}}
function restoreResident(){
 let v=safeStorageRead();if(v&&v.resident&&Array.isArray(v.resident.ledger)&&Array.isArray(v.resident.notices)){
  resident=v.resident;
  if(Array.isArray(v.jobs))for(const j of freelanceJobs){const saved=v.jobs.find(x=>x.id===j.id);if(saved)Object.assign(j,saved)}
  if(Array.isArray(v.quests))quests.splice(0,quests.length,...v.quests);
  if(Array.isArray(v.freelanceLedger))freelanceLedger.push(...v.freelanceLedger);
  if(Array.isArray(v.reservations))freelanceReservations.push(...v.reservations);
 }else quests.splice(0);
 unread=!resident.claimed||resident.notices.some(n=>n.status==='unread');
}
function saveResident(){
 try{if(resident.claimed)memSync(resident,memContext());localStorage.setItem(RESIDENT_KEY,JSON.stringify({resident,jobs:freelanceJobs,quests,freelanceLedger,reservations:freelanceReservations}))}catch{}
}
function residentClockDate(){return new Date(GameTestClock.now()).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',weekday:'short',day:'2-digit',month:'2-digit'})+(GameTestClock.offset()?' · Test':'')}
function residentCurrentNotice(){return resident.notices.find(n=>n.id===currentNotice)}
function waitingRent(){return resident.notices.find(n=>n.kind==='rent'&&['unread','open'].includes(n.status))}
function waitingFine(){return resident.notices.find(n=>n.kind==='fine'&&['unread','open'].includes(n.status))}
function welcomePending(){return resident.chapter==='welcome'}
function introPending(){return resident.chapter==='visit'}
function mobilePrivateUnread(){return Number(welcomePending())+resident.notices.filter(n=>n.status==='unread').length+(resident.uside?.messages||[]).filter(m=>!m.read).length}function syncUnread(){unread=mobilePrivateUnread()>0||mobileUnread(resident)>0}
function renderResidentRoom(){
 let h='';
 if(welcomePending())h+='<div class="welcome-hint"><strong>Điện thoại vừa rung!</strong><span>1 tin nhắn mới từ Trung tâm Cư dân BCN.</span></div>';
 let rent=waitingRent(),fine=waitingFine();
 if(introPending()||rent){
   h+='<div class="visitor-card" role="status"><strong>Cốc, cốc!</strong><small>'+(introPending()?'Có người đang chờ ngoài cửa.':'Bà Lan đến thu tiền nhà đầu tháng.')+'</small></div><button class="hotspot door-event" data-action="resident-door"><span class="orb">'+icon('home')+'</span>Mở cửa</button>';
 }
 if(fine)h+='<button class="mail-card" data-action="resident-notice" data-id="'+fine.id+'"><span class="envelope">'+icon('mail')+'</span><span><strong>'+(fine.status==='unread'?'Thư mới trước cửa':'Giấy phạt chưa xử lý')+'</strong><small>Trung tâm Dịch vụ Đô thị</small></span>'+icon('chevron')+'</button>';
 h+='<button class="demo-event-btn" data-action="resident-events">'+icon('settings')+' Mô phỏng sự kiện</button>';
 if(resident.chapter!=='done')return h;
 return h+(activeQuests().length?tracker():'');
}
function tutBtn(text,act,kind='primary',attr=''){return '<button class="tut-'+kind+'" data-action="'+act+'" '+attr+'>'+text+'</button>'}
function residentPhoneHome(){return phoneHome()}
function phoneFrame(title,body,back='resident-phone'){
 const home=phoneHome();
 const prefix=home.slice(0,home.indexOf('<section class="member-card"'));
 return prefix+'<div class="tut-phone-scroll"><div class="tut-phone-nav"><button data-action="'+back+'" aria-label="Quay lại">'+icon('chevron')+'</button><strong id="modalTitle">'+title+'</strong></div>'+body+'</div><div class="phone-home"></div></div>';
}
function residentWelcomeMessage(){
 let gifts='<div class="gift-panel"><h3>Bưu phẩm nhập cư</h3><div class="gift-grid"><div class="gift-tile"><img src="'+(accountImage('card_image')||ID_IMAGE)+'" alt="Thẻ cư dân">Thẻ ID cư dân</div><div class="gift-tile"><img src="'+BANK_IMAGE+'" alt="Thẻ ngân hàng màu ngọc">Thẻ ngân hàng BCN</div></div><div class="gift-money"><span class="gift-coin">B</span><div><strong>+200 BCN</strong><small>Vốn khởi đầu</small></div></div></div>';
 const content='<div class="tut-msg-sender"><span class="tut-msg-icon">'+icon('home')+'</span><div><strong>Trung tâm Cư dân</strong><small>Thông báo chính thức · 08:30</small></div></div><h2 class="tut-msg-head">Đăng ký cư dân thành công!</h2><p class="tut-msg-text">Chào Minh An, thật vui vì bạn đã đến! Căn hộ và tài khoản của bạn đã sẵn sàng. Mở bưu phẩm bên dưới để bắt đầu ngày đầu tiên tại BCN City.</p>'+gifts+(resident.claimed?'<div class="tut-received">'+icon('check')+' Đã nhận vào tài khoản</div><button class="tut-phone-primary secondary" data-action="resident-pocket">'+(introPending()?'Cất điện thoại':'Về phòng')+'</button>':'<button class="tut-phone-primary" data-action="resident-claim">Nhận bưu phẩm</button>');
 return phoneFrame('Tin nhắn',content,'resident-inbox');
}
function residentInbox(){
 const welcome='<button class="tut-inbox-row '+(!resident.claimed?'new':'')+'" data-action="resident-welcome"><span class="tut-msg-icon">'+icon('home')+'</span><span><strong>Trung tâm Cư dân</strong><small>Chào mừng đến BCN City'+(resident.claimed?' · Đã nhận bưu phẩm':' · Bưu phẩm mới')+'</small></span>'+icon('chevron')+'</button>';
 const rows=resident.notices.slice().reverse().map(n=>'<button class="tut-inbox-row '+(n.status==='unread'?'new':'')+'" data-action="resident-notice" data-id="'+n.id+'"><span class="tut-msg-icon">'+icon(n.kind==='fine'?'mail':'home')+'</span><span><strong>'+n.title+'</strong><small>'+n.amount+' BCN · '+noticeStatus(n)+'</small></span>'+icon('chevron')+'</button>').join('');
 return phoneFrame('Tin nhắn',enterpriseInbox()+welcome+rows);
}
function noticeStatus(n){return {unread:'Chưa đọc',open:'Chưa thanh toán',paid:'Đã thanh toán',review:'Chờ xem xét'}[n.status]||'—'}
function residentTalk(isRent){
 const n=residentCurrentNotice();
 const k=resident.step;
 const text=isRent?'Chào cháu, tháng mới tới rồi! Cô ghé nhắc tiền nhà kỳ này là <b>'+n.amount+' BCN</b>. Cháu có thể xem hóa đơn và thanh toán ngay qua ngân hàng. Nếu chưa đủ coin, cứ nói với cô trước ngày '+shortDate(n.due)+' nhé.':introLines[k].text;
 const progress=isRent?'':'<div class="intro-progress" aria-label="Bước '+(k+1)+' trên '+introLines.length+'">'+introLines.map((_,i)=>'<i class="'+(i===k?'active':'')+'"></i>').join('')+'</div>';
 const controls=isRent?tutBtn('Để sau','resident-pocket','secondary')+tutBtn('Xem hóa đơn '+icon('arrow'),'resident-notice','primary','data-id="'+n.id+'"'):k===introLines.length-1?tutBtn('Ở lại phòng','resident-intro-end','secondary')+tutBtn(introLines[k].button+' '+icon('arrow'),'resident-next','primary'):tutBtn('Tiếp tục sau','resident-pocket','secondary')+tutBtn(introLines[k].button+' '+icon('arrow'),'resident-next');
 return '<div class="intro-shade"></div><img class="intro-npc" src="'+NPC_IMAGE+'" alt="Bà Lan, nữ chủ nhà thân thiện, mặc áo xanh ngọc và cầm máy tính bảng"><button class="intro-close" data-action="resident-pocket">'+icon('close')+' Đóng</button><section class="intro-dialog" aria-label="Hội thoại với Bà Lan"><div class="intro-speaker"><strong id="modalTitle">Bà Lan</strong><span>Chủ nhà</span></div><p class="intro-copy">'+text+'</p><div class="intro-footer">'+(progress||'<span></span>')+'<div class="intro-actions">'+controls+'</div></div></section>';
}
function noticeDoc(n){
 const fine=n.kind==='fine',issuer=fine?'Trung tâm Dịch vụ Đô thị':'Căn hộ Khu phố Mộc';
 const about=fine?'Xe đạp công cộng được trả muộn hơn thời hạn đã đăng ký. Trạm Xe Hoa Nắng đã lập biên bản quá hạn.':'Tiền thuê căn hộ riêng đã được lập cho kỳ tháng '+Number(n.period.slice(5))+'/'+n.period.slice(0,4)+'. Tháng đầu nhập cư được hỗ trợ, đây là khoản thuê định kỳ tiếp theo.';
 const details=fine?[['Mã hồ sơ',n.reference],['Hành vi','Trả xe đạp công cộng quá hạn 1 ngày'],['Căn cứ mô phỏng','Quy tắc sử dụng xe công cộng · Điều 04'],['Hạn xử lý',shortDate(n.due)]]:[['Căn hộ','Khu phố Mộc · Cư dân #014'],['Người thu','Bà Lan'],['Kỳ thanh toán',n.period.slice(5)+'/'+n.period.slice(0,4)],['Hạn thanh toán',shortDate(n.due)]];
 const settled=n.status==='paid',review=n.status==='review';
 const status=settled?'<div class="doc-status">'+icon('check')+' Đã thanh toán · Số dư '+walletBalance()+' BCN</div>':review?'<div class="doc-status review">'+icon('clock')+' Đã gửi yêu cầu '+(fine?'xem xét lại.':'hỗ trợ. ')+' Chưa trừ coin.</div>':'';
 const actions=settled||review?tutBtn('Về phòng','resident-pocket'):tutBtn(fine?'Yêu cầu xem xét':'Xin hỗ trợ','resident-review','secondary')+tutBtn(fine?'Đóng phạt '+n.amount+' BCN':'Thanh toán '+n.amount+' BCN','resident-confirm');
 return header(fine?'Thư từ thành phố':'Hóa đơn tiền nhà',fine?'mail':'home')+'<div class="doc-sheet"><div class="doc-brand"><i>'+icon(fine?'mail':'home')+'</i><div><b>'+issuer+'</b><small>Ngày phát hành '+shortDate(n.date)+'</small></div><span class="doc-ref">'+n.reference+'</span></div><div class="doc-type">'+(settled?'BIÊN NHẬN':fine?'THÔNG BÁO VI PHẠM':'HÓA ĐƠN ĐỊNH KỲ')+'</div><h3>'+(fine?'Phí quá hạn trả xe':'Tiền thuê tháng '+Number(n.period.slice(5)))+'</h3><p>'+about+'</p><div class="doc-details">'+details.map(d=>'<div><span>'+d[0]+'</span><strong>'+d[1]+'</strong></div>').join('')+'</div><div class="doc-amount '+(settled?'ok':'')+'"><span>'+(settled?'Đã thanh toán':review?'Khoản đang xem xét':'Số tiền cần thanh toán')+'</span><strong>'+n.amount+' BCN</strong></div>'+status+'<p class="doc-footnote">'+(fine?'Đây là tình huống giả lập. Bạn có thể yêu cầu xem xét nếu thông báo không chính xác.':'Nếu thiếu coin, bạn có thể để sau hoặc xin hỗ trợ; không tự động trừ coin hay mất phòng.')+'</p></div><div class="notice-actions">'+actions+'</div>';
}
function residentPayConfirm(n){
 const sum=walletBalance(),enough=sum>=n.amount;
 return header('Xác nhận thanh toán','wallet')+'<div class="doc-sheet"><div class="doc-brand"><i>'+icon('card')+'</i><div><b>Ngân hàng BCN</b><small>Tài khoản cư dân #014</small></div></div><h3 style="margin-top:22px">'+(n.kind==='fine'?'Đóng phí vi phạm':'Thanh toán tiền nhà')+'</h3><div class="confirm-box"><div class="confirm-line"><span>Số dư hiện tại</span><strong>'+sum+' BCN</strong></div><div class="confirm-line amount"><span>Số tiền chuyển</span><strong>−'+n.amount+' BCN</strong></div><div class="confirm-line total"><span>Số dư sau thanh toán</span><strong>'+(enough?(sum-n.amount)+' BCN':'Không đủ coin')+'</strong></div></div>'+(!enough?'<div class="confirm-warning">Không đủ BCN để thanh toán. Khoản này vẫn được lưu; bạn có thể xin hỗ trợ hoặc kiếm thêm coin.</div>':'<p>Coin chỉ được trừ khi bạn xác nhận.</p>')+'</div><div class="notice-actions">'+tutBtn('Quay lại','resident-notice','secondary','data-id="'+n.id+'"')+tutBtn('Xác nhận '+n.amount+' BCN','resident-pay','primary',enough?'':'disabled')+'</div>';
}
function residentWallet(){
 const rows=resident.ledger.concat(freelanceLedger.map(t=>({label:jobById(t.jobId).title,amount:t.amount})));
 return header('Tài khoản ngân hàng','wallet')+'<div class="modal-body"><div class="inner-card"><span class="small">Số dư hiện tại</span><div class="wallet-total">'+walletBalance()+' BCN</div>'+(rows.length?rows.map(t=>'<div class="wallet-line"><span>'+safeText(t.label)+'</span><strong style="color:'+(t.amount>=0?'#39786e':'#b16448')+'">'+(t.amount>=0?'+':'−')+Math.abs(t.amount)+' BCN</strong></div>').join(''):'<div class="bank-empty">Chưa có giao dịch. Nhận bưu phẩm để mở tài khoản.</div>')+'</div>'+inner('Tiền nhà','Tháng đầu được hỗ trợ. Dự kiến 25 BCN mỗi tháng kể từ tháng tiếp theo.')+'</div>';
}
function residentEvents(){
 const completed=resident.chapter==='done';
 function item(iconName,title,desc,action,disabled=false){return '<button class="tut-event-option" data-action="'+action+'" '+(disabled?'disabled':'')+'><i>'+icon(iconName)+'</i><div><strong>'+title+'</strong><span>'+desc+'</span></div>'+icon('chevron')+'</button>'}
 return header('Mô phỏng sự kiện','settings')+'<div class="modal-body"><p class="modal-sub" style="padding:0;margin:0">Các nút này chỉ để thử demo, không phải tính năng trong bản game chính thức. '+(!completed?'Hoàn thành phần nhập cư trước khi thử tình huống tiếp theo.':'Chọn một sự kiện để trải nghiệm tại căn phòng.')+'</p><div class="tut-events">'+item('mail','Thư vi phạm · 12/01','Thư phí trả xe quá hạn. Mở thư và kiểm tra trước khi xử lý.','resident-event-fine',!completed)+item('home','Đầu tháng mới · 01/02','Bà Lan gõ cửa thu tiền nhà. Mở cửa để trò chuyện.','resident-event-rent',!completed)+item('mail','Mô phỏng admin gửi tin','Tạo một thông báo mới trên Tin thành phố để thử chấm đỏ và trạng thái đọc.','mob-publish-news')+item('arrow','Đặt lại demo','Xóa dữ liệu mô phỏng của phiên demo này, giữ tài khoản và thẻ ID.','resident-reset-confirm')+'</div></div>';
}
function residentProfile(){return header('Thẻ cư dân','user')+'<div class="modal-body">'+(resident.claimed?'<div class="inner-card row"><div class="avatar">'+accountAvatar()+'</div><div><strong>Minh An</strong><p>BCN #014 · Cư dân mới</p></div></div><div class="inner-card"><img src="'+(accountImage('card_image')||ID_IMAGE)+'" alt="Thẻ ID BCN" style="width:100%;height:270px;object-fit:cover;border-radius:14px"></div>':inner('Cư dân mới','Thẻ đang nằm trong bưu phẩm của Trung tâm Cư dân. Mở tin nhắn để nhận thẻ.'))+'</div>'}
function tutorialModal(mode){
 if(mode==='phone')return residentPhoneHome();
 if(mode==='resident-inbox')return residentInbox();
 if(mode==='resident-welcome')return residentWelcomeMessage();
 if(mode==='resident-intro')return residentTalk(false);
 if(mode==='resident-rent-talk')return residentTalk(true);
 if(mode==='resident-notice')return noticeDoc(residentCurrentNotice());
 if(mode==='resident-pay')return residentPayConfirm(residentCurrentNotice());
 if(mode==='resident-events')return residentEvents();
 if(mode==='resident-reset-confirm')return header('Đặt lại demo','settings')+'<div class="modal-body"><p>Việc này chỉ xóa tiến trình và coin giả lập của bản demo tutorial này. Tiến trình hướng dẫn và thẻ ID trên tài khoản vẫn được giữ.</p><div class="notice-actions">'+tutBtn('Hủy','resident-events','secondary')+tutBtn('Bắt đầu lại','resident-reset')+'</div></div>';
 if(mode==='wallet')return residentWallet();
 if(mode==='profile')return academyProfile();
 if(mode==='feedback'&&!quests.some(x=>x.id==='ui'))return header('Phản hồi dự án','mail')+'<div class="modal-body">'+inner('Chưa có phản hồi','Sau khi nộp sản phẩm, bạn sẽ nhận được phản hồi từ người thuê hoặc nhóm product.')+'</div>';
 return null;
}
function showResidentNotice(id){
 const n=resident.notices.find(x=>x.id===id);if(!n)return;
 currentNotice=id;readResidentNotice(resident,id);syncUnread();render();showModal('resident-notice')
}
function refreshRoom(){closeModal();syncUnread();render()}
function handleResidentAction(act,b){
 if(act==='app-preview'&&b.dataset.app==='Tin nhắn'){showModal('resident-inbox');return true}
 if(act==='app-preview'&&b.dataset.app==='Ngân hàng'){showModal('wallet');return true}
 switch(act){
  case 'resident-phone':showModal('phone');break;
  case 'resident-inbox':showModal('resident-inbox');break;
  case 'resident-welcome':showModal('resident-welcome');break;
  case 'resident-claim':{
   syncAccountToDemo();syncUnread();render();showModal('resident-welcome');break}
  case 'resident-pocket': dismissModal(()=>{syncUnread();render()});break;
  case 'resident-door':{
    if(introPending())showModal('resident-intro');
    else{const n=waitingRent();if(n){currentNotice=n.id;showModal('resident-rent-talk')}}
    break}
  case 'resident-next':{
   const r=nextIntro(resident,introLines.length);if(r.done){refreshRoom();notify('Đã hoàn thành nhập cư. Chào mừng đến BCN City!');goPC('desktop')}
   else {saveResident();showModal('resident-intro')}break}
  case 'resident-intro-end':{
   if(resident.step===introLines.length-1)nextIntro(resident,introLines.length);
   refreshRoom();notify('Đã hoàn thành nhập cư.');break}
  case 'resident-events':showModal('resident-events');break;
  case 'resident-event-fine':
  case 'resident-event-rent':{
   const kind=act.endsWith('fine')?'fine':'rent',r=issueResidentNotice(resident,kind,kind==='rent'?'2027-02':'2027-01');
   if(!r.ok){notify('Hãy hoàn thành tutorial trước.');break}
   resident.scenario=kind;refreshRoom();
   if(r.existing&&['paid','review'].includes(r.notice.status)){showResidentNotice(r.notice.id)}
   else notify(kind==='rent'?'Cốc, cốc! Bà Lan đang ở ngoài cửa.':'Có thư mới được gửi đến phòng.');break}
  case 'resident-notice':showResidentNotice(b.dataset.id);break;
  case 'resident-confirm':if(residentCurrentNotice()?.status==='open')showModal('resident-pay');break;
  case 'resident-pay':{
   const r=payResidentNotice(resident,currentNotice,earnedCoins());
   if(!r.ok){notify(r.reason==='insufficient'?'Chưa đủ coin.':'Khoản này không còn chờ thanh toán.');showModal('resident-notice');break}
   refreshRoom();showModal('resident-notice');notify('Thanh toán thành công · −'+r.amount+' BCN');break}
  case 'resident-review':{
   if(reviewResidentNotice(resident,currentNotice).ok){refreshRoom();showModal('resident-notice');notify('Đã ghi nhận yêu cầu hỗ trợ (mô phỏng).')}break}
  case 'resident-reset-confirm':showModal('resident-reset-confirm');break;
  case 'resident-reset':try{localStorage.removeItem(RESIDENT_KEY)}catch{};location.href='../room/room.html';break;
  default:return false;
 }
 return true;
}

// A separate map design prototype using existing original BCN artwork and state/UI.
const CITY_MAP_IMAGE='../city/assets/3dd3fa198b.jpg';
const CITY_STICKERS='../city/assets/b37d58cc84.webp';
let cityScene=document.body.dataset.page==='city',citySelection=null,paintedCitySelection=null;
const CITY_LOCATIONS=[
 {id:'home',name:'Khu dân cư',icon:'home',x:18,y:76,home:true,kind:'Nhà của bạn',desc:'Căn hộ tại Khu phố Mộc. Nơi bắt đầu mỗi ngày, quản lý chi phí và làm freelance trên máy tính.',actions:['Nghỉ ngơi và sinh hoạt','Mở máy tính làm freelancer','Nhận thư và gặp NPC'],entry:'city-home',entryLabel:'Về phòng'},
 {id:'academy',name:'Học viện BCN',icon:'book',x:63,y:32,rect:[1134,72,362,267],kind:'Học tập',desc:'Nơi học các kỹ năng để tiến bộ, chuẩn bị cho những công việc khó hơn trong thành phố.',actions:['Xem khóa học và lộ trình tham khảo','Đăng ký học và đóng học phí','Tham gia học trên Discord'],entry:'academy-enter',entryLabel:'Vào học viện'},
 {id:'company',name:'Khu doanh nghiệp',icon:'briefcase',x:33,y:31,rect:[45,350,352,300],kind:'Việc làm Product',desc:'Nơi các công ty và đội product tuyển cư dân đủ năng lực để tham gia dự án dài hạn.',actions:['Xem danh sách doanh nghiệp','Tìm vị trí đang tuyển','Ứng tuyển vào team product']},
 {id:'arena',name:'Đấu trường',icon:'trophy',x:30,y:57,rect:[773,105,350,231],kind:'Thử sức',desc:'Tham gia thử thách theo chủ đề để áp dụng những gì đã học và xem năng lực thực tế của mình.',actions:['Xem thử thách đang diễn ra','Nộp sản phẩm dự thi','Nhận đánh giá năng lực']},
 {id:'market',name:'Khu thương mại',icon:'shop',x:78,y:56,rect:[758,378,365,270],kind:'Sinh hoạt',desc:'Các cửa hàng phục vụ nhu cầu sinh hoạt của cư dân. Đây là nơi coin có giá trị sử dụng.',actions:['Mua nhu yếu phẩm','Ghé cà phê nghỉ ngơi','Thanh toán bằng BCN'],entry:'market-enter',entryLabel:'Đến Phố Mộc'},
 {id:'civic',name:'Trung tâm hành chính',icon:'mail',x:52,y:50,rect:[54,16,350,322],kind:'Dịch vụ cư dân',desc:'Nơi tiếp nhận thông báo chính thức của thành phố, giấy tờ, khoản phí và yêu cầu hỗ trợ.',actions:['Đọc thông báo đã nhận','Kiểm tra các khoản cần xử lý'],entry:'city-inbox',entryLabel:'Mở thông báo'},
 {id:'temple',name:'Chùa An Nhiên',short:'Chùa',icon:'temple',x:16.2,y:40,sticker:true,kind:'Không gian tĩnh tâm',desc:'Một ngôi chùa nhỏ giữa khu cây xanh của thành phố. Dành chút thời gian để viết tâm nguyện hoặc thắp hương, rồi trở về nhịp sống của mình.',actions:['Viết tâm nguyện riêng tư','Thắp hương một lần mỗi ngày'],entry:'temple-enter',entryLabel:'Vào chùa'},
 {id:'beach',name:'Bãi biển An Hải',short:'Bãi biển',icon:'fish',x:78,y:83,sticker:true,kind:'Giải trí',desc:'Thư giãn bên bờ biển và câu cá bằng những câu hỏi lập trình C.',actions:['Câu cá tại cầu gỗ','Mang cá bán ở Tiệm Mộc hoặc cất tủ lạnh'],entry:'beach-enter',entryLabel:'Đến bãi biển'}
];
function cityLocation(id){return CITY_LOCATIONS.find(p=>p.id===id)}
function citySprite(rect){const [x,y,w,h]=rect,s=.52;return '<span class="city-sprite" style="width:'+Math.round(w*s)+'px;height:'+Math.round(h*s)+'px"><img src="'+CITY_STICKERS+'" alt="" draggable="false" style="width:'+Math.round(1536*s)+'px;height:'+Math.round(1024*s)+'px;left:'+Math.round(-x*s)+'px;top:'+Math.round(-y*s)+'px"></span>'}
function cityPin(p){
 const active=citySelection===p.id;
 const closed=p.id==='temple'&&!templeIsOpen(night),wet=p.id==='beach'&&worldRainLocked();
 const marker=p.id==='beach'?'<span class="city-sprite beach-sticker"><img src="'+BEACH_STICKER+'" alt="" draggable="false"></span>':p.home?'<span class="city-home-marker">'+icon('home')+'</span>':p.sticker?'<span class="city-sprite temple-sticker"><img src="'+TEMPLE_STICKER+'" alt="" draggable="false"></span>':citySprite(p.rect);
 const label=p.home?'<span class="city-home-dot"></span><span>'+p.name+'<small class="city-home-current">Nhà của bạn</small></span>':(wet?TEMPLE_ICON.lock:p.id==='beach'?'':closed?TEMPLE_ICON.lock:icon(p.icon))+(p.short||p.name)+(wet?' · Mưa':'');
 if(p.id==='arena')return '<a class="city-pin arena-link" style="left:'+p.x+'%;top:'+p.y+'%" aria-label="Đấu trường (mở tab mới)" href="https://quizzes.bcn.id.vn" target="_blank" rel="noopener noreferrer">'+marker+'<span class="city-pin-label">'+label+' '+icon('arrow')+'</span></a>';
 return '<button class="city-pin '+(active?'is-selected':'')+(closed?' temple-closed':'')+(wet?' beach-closed':'')+'" data-action="city-select" data-id="'+safeText(p.id)+'" style="left:'+p.x+'%;top:'+p.y+'%" aria-label="'+p.name+(closed?' · Đóng cửa ban đêm':'')+'" aria-pressed="'+active+'">'+marker+'<span class="city-pin-label">'+label+'</span></button>'
}
function cityInfo(p){
 if(!p)return '';
 return '<aside class="city-info" aria-label="Thông tin '+p.name+'"><div class="city-info-head"><span class="city-info-mark">'+icon(p.icon)+'</span><div class="city-info-title"><h2>'+p.name+'</h2><small>'+p.kind+'</small></div><button class="city-info-close" data-action="city-clear" aria-label="Đóng thông tin">'+icon('close')+'</button></div><p class="city-desc">'+p.desc+'</p><ul class="city-actions-list">'+p.actions.map(a=>'<li>'+icon('check')+a+'</li>').join('')+'</ul>'+(p.id==='beach'&&worldRainLocked()?'<button class="city-info-cta" disabled>'+TEMPLE_ICON.lock+' Đóng cửa vì trời mưa</button>':p.id==='temple'&&!templeIsOpen(night)?'<button class="city-info-cta" disabled>'+TEMPLE_ICON.lock+' Đóng cửa ban đêm</button>':p.entry?'<button class="city-info-cta" data-action="'+p.entry+'">'+p.entryLabel+' '+icon('arrow')+'</button>':'<div class="city-planned">Xem trước chức năng · Chưa triển khai</div>')+'</aside>'
}
function cityHome(){
 const roomHeader=cozyUI().split('<button class="hotspot phone')[0];
 return '<div class="city-map-wash"></div>'+roomHeader+'<div class="city-title"><span class="city-title-mark">'+icon('map')+'</span><div><strong>BCN City</strong><small>Bản đồ thành phố</small></div></div>'+CITY_LOCATIONS.map(cityPin).join('')+cityInfo(cityLocation(citySelection))+'<div class="city-footer"><button class="city-return" data-action="city-home">'+icon('home')+' Về phòng</button><button class="city-friend-entry" data-action="friend-open">'+icon('user')+' Thăm bạn bè</button></div>'+(citySelection?'':'<div class="city-hint">Chọn một địa điểm để khám phá</div>')+'<div class="city-tools"><button class="city-tool" id="dashboard-trigger-btn" data-action="phone" aria-label="Điện thoại">'+icon('phone')+(unread?'<i class="city-news-dot"></i>':'')+'</button><button class="city-tool" data-action="calendar" aria-label="Lịch cá nhân">'+icon('calendar')+'</button></div>'
}
function renderCity(){ambientLeave();
 const revealInfo=citySelection&&(!stage.classList.contains('city')||paintedCitySelection!==citySelection);
 stage.className='stage cozy city city-map-preview'+(night?' night':'');
 document.getElementById('room-bg').style.backgroundImage='url("'+CITY_MAP_IMAGE+'")';
 layout.innerHTML=cityHome();
 if(revealInfo)layout.querySelector('.city-info')?.classList.add('ui-city-info-enter');
 paintedCitySelection=citySelection;
 if(currentModal)showModal(currentModal);
 saveResident();
}
function handleCityAction(act,b){
 if(act==='city-select'){
   if(!cityLocation(b.dataset.id))return true;
   citySelection=citySelection===b.dataset.id?null:b.dataset.id;render();
   if(citySelection){const next={home:'room',academy:'academy',market:'market',temple:'temple',beach:'beach'}[citySelection];if(next&&(next!=='temple'||templeIsOpen(night)))SceneTransition.warm(sceneAssets(next))}
   return true
 }
 if(act==='city-clear'){citySelection=null;render();return true}
 if(act==='city-inbox'){showModal('resident-inbox');return true}
 return false;
}

/* Học viện: giao dịch ghi danh nguyên tử, không giả lập kết quả học bên ngoài. */
const ARENA_HOMEWORK='https://quizzes.bcn.id.vn/courses/cmucfkoig000001p0ochnzpun';
const ACADEMY_COURSES=[
 {id:'c',name:'Lập trình C cơ bản',theme:'c',glyph:'C',level:'Người mới',fee:12,desc:'Bắt đầu tư duy lập trình với biến, điều kiện, vòng lặp và hàm.',path:'Nền tảng lập trình',need:'Không cần kinh nghiệm trước đó.',topics:['Biến, kiểu dữ liệu và điều kiện','Vòng lặp, hàm và mảng'],sessions:[{date:'2027-01-04',start:1140,end:1200,topic:'Biến, điều kiện và tư duy giải bài'},{date:'2027-01-07',start:1140,end:1200,topic:'Vòng lặp, hàm và mảng'}]},
 {id:'web',name:'Web cơ bản',theme:'web',glyph:'</>',level:'Người mới',fee:18,desc:'Tự tạo một trang web bằng HTML, CSS và JavaScript cơ bản.',path:'Nền tảng phát triển web',need:'Không cần kinh nghiệm làm web.',topics:['HTML, CSS và bố cục trang','JavaScript và tương tác cơ bản'],sessions:[{date:'2027-01-04',start:1140,end:1200,topic:'HTML, CSS và bố cục'},{date:'2027-01-06',start:1140,end:1200,topic:'JavaScript và tương tác'}]},
 {id:'oop',name:'OOP cơ bản',theme:'oop',glyph:'◇',level:'Có nền tảng',fee:20,desc:'Tổ chức chương trình với lớp, đối tượng và các nguyên lý hướng đối tượng.',path:'Nền tảng kỹ thuật phần mềm',need:'Nên biết biến, hàm và cấu trúc điều khiển.',topics:['Lớp, đối tượng, đóng gói','Kế thừa, đa hình và thiết kế đơn giản'],sessions:[{date:'2027-01-05',start:1140,end:1200,topic:'Lớp, đối tượng và đóng gói'},{date:'2027-01-08',start:1140,end:1200,topic:'Kế thừa và đa hình'}]},
 {id:'react',name:'React chuyên sâu',theme:'react',glyph:'⚛',level:'Nâng cao',fee:30,desc:'Phát triển giao diện theo component, quản lý state và xử lý dữ liệu.',path:'Hướng Frontend',need:'Nên vững HTML, CSS, JavaScript và React căn bản.',topics:['Component, hooks và quản lý state','Dữ liệu bất đồng bộ, tối ưu và kiến trúc'],sessions:[{date:'2027-01-06',start:1140,end:1230,topic:'Hooks và quản lý state'},{date:'2027-01-08',start:1140,end:1230,topic:'Xử lý dữ liệu & tối ưu'}]}
];
function academyEvents(course){return course.sessions.map((s,i)=>({id:'academy-'+course.id+'-'+(i+1),courseId:course.id,session:i+1,title:course.name+' · Buổi '+(i+1),source:'Học viện BCN · Discord',type:'event',date:s.date,start:s.start,end:s.end,minutes:s.end-s.start,priority:'normal',status:'active',ic:'book',reward:null,objectives:[s.topic,'Tham gia buổi học trên Discord.','Bài tập sau buổi học: mở Arena theo hướng dẫn giảng viên.'],detail:'Buổi học của lớp đã đăng ký tại Học viện. Lịch minh họa; đường dẫn Discord sẽ do BCN cung cấp.',academy:true}))}
function academyEnrollments(resident){return Array.isArray(resident.enrollments)?resident.enrollments:[]}
function academyGate({resident,earned=0,course,quests,active,capacity,today,availableWindows,gate}){
 if(!course||!resident.claimed||!Array.isArray(course.sessions)||!course.sessions.length||!Number.isFinite(course.fee)||course.fee<0)return {ok:false,reason:'invalid'};
 const key='academy-fee-'+course.id;
 if(academyEnrollments(resident).some(e=>e.courseId===course.id)||resident.ledger.some(t=>t.id===key))return {ok:false,reason:'duplicate'};
 const balance=earned+resident.ledger.reduce((n,t)=>n+t.amount,0);
 if(balance<course.fee)return {ok:false,reason:'insufficient',balance};
 const events=academyEvents(course),staged=[...active];
 for(const event of events){
  if(quests.some(q=>q.id===event.id))return {ok:false,reason:'duplicate'};
  const verdict=gate({today,capacity,active:staged,offer:event,availableWindows});
  if(!verdict.ok)return {...verdict,session:event.session};
  staged.push(event);
 }
 return {ok:true,events,balance,balanceAfter:balance-course.fee};
}
function enrollAcademy(args){
 const result=academyGate(args);
 if(!result.ok)return result;
 const {resident,course,quests}=args;
 if(!Array.isArray(resident.enrollments))resident.enrollments=[];
 resident.enrollments.push({courseId:course.id,enrolledOn:args.today,fee:course.fee});
 resident.ledger.push({id:'academy-fee-'+course.id,label:'Học phí · '+course.name,amount:-course.fee,postedAt:GameTestClock.now()});
 quests.push(...result.events);
 return result;
}

const ACADEMY_BG='../city/assets/2062115263.jpg', ACADEMY_NPC='../city/assets/bc219fe198.webp';
let academyScene=q.get('scene')==='academy', academySelected='c', academyTab='catalog';
const academyWindows=Object.fromEntries(Object.keys(demoCapacity).map(d=>[d,[[1080,1320]]]));
function academyCourse(id){return ACADEMY_COURSES.find(c=>c.id===id)}
function academyEnrolled(id){return academyEnrollments(resident).some(e=>e.courseId===id)}
function academyArgs(course){return {resident,earned:earnedCoins(),course,quests,active:capacityQuests(),capacity:demoCapacity,today:DEMO_TODAY,availableWindows:academyWindows,gate:checkOffer}}
function academyVerdict(c){return academyGate(academyArgs(c))}
function academyReason(g){
 if(g.ok)return 'Lịch học phù hợp với quỹ giờ mẫu của bạn.';
 const day=g.date?' · '+shortDate(g.date):'';
 const session=g.session?' (buổi '+g.session+')':'';
 switch(g.reason){
  case 'duplicate':return 'Bạn đã ghi danh khóa học này.';
  case 'insufficient':return 'Số dư không đủ để thanh toán học phí.';
  case 'event-overlap':return 'Trùng lịch cố định'+session+day+'. Hãy chọn lớp khác.';
  case 'daily-capacity':case 'deadline-capacity':return 'Quỹ thời gian không đủ khi tính cả công việc đang nhận'+day+'.';
  case 'unknown-time-window':case 'outside-available-window':return 'Chưa có khung giờ rảnh phù hợp'+day+'.';
  default:return 'Chưa thể đăng ký lớp này. Vui lòng kiểm tra thông tin.';
 }
}
function academyGlyph(c){return '<span class="ac-glyph '+c.theme+'" aria-hidden="true">'+safeText(c.glyph)+'</span>'}
function academyCourseCard(c){
 const enrolled=academyEnrolled(c.id);
 return '<button class="ac-course '+c.theme+'" data-action="academy-course" data-id="'+c.id+'" aria-label="Xem '+c.name+'"><span class="ac-card-top">'+academyGlyph(c)+'<span class="ac-card-level">'+c.level+'</span></span><span class="ac-course-name">'+c.name+'</span><span class="ac-course-desc">'+c.desc+'</span><span class="ac-card-meta"><span>'+icon('calendar')+' '+c.sessions.length+' buổi mẫu</span><span>'+icon('clock')+' '+hm(c.sessions[0].start)+'</span></span><span class="ac-card-footer"><span class="ac-fee">'+(enrolled?'<span class="ac-enrolled">'+icon('check')+' Đã đăng ký</span>':icon('coin')+' '+c.fee+' BCN')+'</span><span class="ac-more">'+(enrolled?'Xem lớp':'Xem khóa học')+' '+icon('chevron')+'</span></span></button>'
}
function academyHUD(){return cozyUI().split('<button class="hotspot phone')[0]}
function renderAcademy(){ambientLeave();
 stage.className='stage cozy academy-scene city-map-preview'+(night?' night':'');
 document.getElementById('room-bg').style.backgroundImage='url("'+(night?ACADEMY_NIGHT_BG:ACADEMY_BG)+'")';
 layout.innerHTML=academyHUD()+'<div class="ac-place"><span>'+icon('book')+'</span><div><strong>Học viện BCN</strong><small>Trung tâm đào tạo</small></div></div><button class="ac-npc-figure" data-action="academy-talk" aria-label="An Nhiên Lễ tân học viện"><img class="ac-npc" src="'+ACADEMY_NPC+'" alt="" draggable="false"><span class="ac-npc-talk hotspot"><span class="orb">'+icon('mail')+'</span><span><strong>An Nhiên</strong><small>Lễ tân học viện</small></span>'+icon('chevron')+'</span></button><div class="ac-lobby-actions"><button class="ac-lobby-button" data-action="academy-catalog"><span class="ac-lobby-icon">'+icon('book')+'</span><span><strong>Khóa học đang mở</strong><small>4 khóa học · Đăng ký</small></span>'+icon('chevron')+'</button><button class="ac-lobby-button" data-action="academy-my"><span class="ac-lobby-icon violet">'+icon('calendar')+'</span><span><strong>Lớp học của tôi</strong><small>'+academyEnrollments(resident).length+' khóa đã đăng ký</small></span>'+icon('chevron')+'</button></div><div class="city-footer"><button class="city-return" data-action="academy-map">'+icon('map')+' Bản đồ thành phố</button></div><div class="city-tools"><button class="city-tool" id="dashboard-trigger-btn" data-action="phone" aria-label="Điện thoại">'+icon('phone')+(unread?'<i class="city-news-dot"></i>':'')+'</button><button class="city-tool" data-action="calendar" aria-label="Lịch cá nhân">'+icon('calendar')+'</button></div>';
 worldLocalEnter('academy');if(currentModal)showModal(currentModal);saveResident();
}
function academyBtn(label,act,variant='primary',attr=''){return '<button class="ac-btn '+variant+'" data-action="'+act+'" '+attr+'>'+label+'</button>'}
function academyTalk(){
 return '<button class="ac-talk-dismiss" aria-label="Đóng hội thoại" data-action="close">'+icon('close')+'</button><section class="ac-dialogue"><div class="ac-speaker"><span class="ac-speaker-dot"></span><strong id="modalTitle">An Nhiên</strong><span>Lễ tân Học viện</span></div><p>Chào bạn, Minh An! Muốn học thêm để chuẩn bị cho công việc à? Bên mình có các lớp dành cho người mới và cả lớp nâng cao. Bạn chọn khóa phù hợp, đăng ký bằng BCN rồi đến Discord học đúng lịch nhé. Sau mỗi buổi, giảng viên sẽ hướng dẫn làm bài trên Arena.</p><div class="ac-dialogue-choices">'+academyBtn(icon('book')+' Cho mình xem khóa học','academy-catalog')+academyBtn(icon('map')+' Mình nên bắt đầu từ đâu?','academy-roadmap','secondary')+academyBtn('Để mình xem sau','close','ghost')+'</div></section>'
}
function academyTabs(active){
 return '<nav class="ac-tabs" aria-label="Danh mục học viện">'+[['catalog','Khóa học đang mở'],['my','Lớp của tôi'],['roadmap','Lộ trình tham khảo']].map(([id,name])=>'<button class="ac-tab '+(active===id?'selected':'')+'" data-action="academy-'+id+'" aria-pressed="'+(active===id)+'">'+name+'</button>').join('')+'</nav>'
}
const COURSE_EMBLEMS={c:'../city/assets/e1086f7b75.webp',web:'../city/assets/5728b74e4a.webp',oop:'../city/assets/1f413bb091.webp',react:'../city/assets/2d0bd33f64.webp'};
function emblem(c,extra=''){
 return '<span class="course-emblem '+c.theme+' '+extra+'" aria-hidden="true"><img draggable="false" alt="" src="'+COURSE_EMBLEMS[c.id]+'"></span>';
}
function courseDates(c){return c.sessions.map(s=>shortDate(s.date)).join(' & ')}
function courseHours(c){const s=c.sessions[0];return hm(s.start)+'–'+hm(s.end)}
function conceptCourseFee(c){
 return academyEnrolled(c.id)?'<span class="concept-joined">'+icon('check')+' Đã đăng ký</span>':'<span class="concept-price">'+icon('coin')+' '+c.fee+' BCN</span>';
}
function conceptNav(){
 return '<nav class="concept-nav" aria-label="Điều hướng tuyển sinh"><button data-action="academy-roadmap">'+icon('map')+' Lộ trình</button><button data-action="academy-my">'+icon('book')+' Lớp của tôi '+(academyEnrollments(resident).length?'<span class="concept-count">'+academyEnrollments(resident).length+'</span>':'')+'</button></nav>';
}
function conceptClose(){return '<button class="concept-close close-btn" aria-label="Đóng sổ tuyển sinh" data-action="close">'+icon('close')+'</button>'}
function conceptWallet(){return '<span class="concept-wallet">'+icon('coin')+' <b>'+walletBalance()+' BCN</b></span>'}
function conceptBoardCard(c){
 return '<button class="course-poster '+c.theme+'" data-action="academy-course" data-id="'+c.id+'" aria-label="Xem '+c.name+'"><span class="poster-tape" aria-hidden="true"></span><span class="poster-top"><span class="poster-level">'+c.level+'</span></span><span class="poster-illustration">'+emblem(c)+'</span><span class="poster-copy"><strong>'+c.name+'</strong><span>'+c.desc+'</span></span><span class="poster-schedule">'+icon('calendar')+' <span>'+courseDates(c)+'<small>'+courseHours(c)+' · Discord</small></span></span><span class="poster-ticket">'+conceptCourseFee(c)+'<span class="poster-open">Xem lớp '+icon('chevron')+'</span></span></button>';
}
function conceptBoard(){
 return '<section class="enroll-board"><header class="board-header"><div class="board-heading"><span class="board-seal">'+icon('book')+'</span><div><span>HỌC VIỆN BCN</span><h2 id="modalTitle">Bảng tuyển sinh</h2></div></div><div class="board-right">'+conceptWallet()+conceptClose()+'</div></header><div class="board-cork"><div class="board-subhead"><h3>Khóa học đang mở</h3><span>'+ACADEMY_COURSES.length+' lớp · Học trên Discord</span></div><div class="poster-grid">'+ACADEMY_COURSES.map(conceptBoardCard).join('')+'</div></div><footer class="board-footer"><small>Lịch và học phí minh họa</small>'+conceptNav()+'</footer></section>';
}

/* A single physical noticeboard: its paper content changes, frame and dimensions remain. */
function boardAction(text,act,kind='primary',attr=''){return '<button class="board-action '+kind+'" data-action="'+act+'" '+attr+'>'+text+'</button>'}
function boardBack(enrolled=false){return boardAction('← '+(enrolled?'Lớp của tôi':'Tất cả khóa học'),enrolled?'academy-my':'academy-catalog','quiet')}
function boardCoursePaper(c){return '<article class="board-course-paper '+c.theme+'"><div class="paper-pin"></div><span class="poster-level">'+c.level+'</span>'+emblem(c)+'<h3>'+c.name+'</h3><p>'+c.desc+'</p><div class="paper-course-fee">'+conceptCourseFee(c)+'</div></article>'}
function boardDetailContent(){
 const c=academyCourse(academySelected),enrolled=academyEnrolled(c.id),g=enrolled?null:academyVerdict(c);
 return '<div class="board-viewbar">'+boardBack(enrolled)+'<span>Thông tin lớp học</span></div><div class="board-detail-layout">'+boardCoursePaper(c)+'<article class="board-paper board-program"><h3>Bạn sẽ học gì?</h3><ul>'+c.topics.map(t=>'<li>'+icon('check')+' '+t+'</li>').join('')+'</ul><h3>Phù hợp với ai?</h3><p>'+c.need+'</p><div class="board-discord">'+icon('mail')+' <div><b>Học trực tiếp trên Discord</b><small>'+ (enrolled?'Mở Discord theo hướng dẫn giảng viên.':'Link lớp do BCN cung cấp sau ghi danh.')+'</small></div></div>'+(enrolled?academyDiscord(c):'')+'</article><article class="board-paper board-sessions"><h3>Lịch học</h3>'+academySessions(c,enrolled)+'<div class="board-cta-area">'+(enrolled?'<span class="concept-joined">'+icon('check')+' Đã ghi danh</span>'+boardAction('Mở lịch cá nhân','academy-calendar'):'<p class="board-gate '+(g.ok?'good':'bad')+'">'+icon(g.ok?'check':'bell')+' '+academyReason(g)+'</p>'+boardAction('Ghi danh · '+c.fee+' BCN','academy-confirm','primary',g.ok?'':'disabled'))+'</div></article></div>';
}
function boardConfirmContent(){
 const c=academyCourse(academySelected),g=academyVerdict(c),bal=walletBalance();
 return '<div class="board-viewbar">'+boardAction('← Thông tin khóa học','academy-selected','quiet')+'<span>Xác nhận ghi danh</span></div><div class="board-detail-layout confirm-layout">'+boardCoursePaper(c)+'<article class="board-paper board-receipt"><h3>Xác nhận ghi danh</h3><div class="receipt-line"><span>Học phí</span><strong>'+c.fee+' BCN</strong></div><div class="receipt-line"><span>Số dư hiện tại</span><b>'+bal+' BCN</b></div><div class="receipt-line receipt-total"><span>Số dư sau thanh toán</span><strong>'+(g.ok?g.balanceAfter+' BCN':'—')+'</strong></div><p class="board-gate '+(g.ok?'good':'bad')+'">'+icon(g.ok?'check':'bell')+' '+academyReason(g)+'</p><p>Toàn bộ '+c.sessions.length+' buổi học sẽ được thêm vào lịch cá nhân sau thanh toán.</p>'+boardAction('Thanh toán '+c.fee+' BCN','academy-pay','primary',g.ok?'':'disabled')+'</article></div>';
}
function boardSuccessContent(){
 const c=academyCourse(academySelected);
 return '<div class="board-viewbar">'+boardBack(false)+'<span>Vé ghi danh</span></div><div class="board-detail-layout confirm-layout">'+boardCoursePaper(c)+'<article class="board-paper board-receipt board-ticket-success"><span class="ticket-check">'+icon('check')+'</span><h3>Hẹn gặp bạn ở lớp!</h3><p>Đã ghi danh <b>'+c.name+'</b>. Học phí '+c.fee+' BCN đã thanh toán.</p><div class="ticket-class">'+icon('calendar')+' <div><b>Buổi đầu tiên</b><small>'+humanDate(c.sessions[0].date)+' · '+courseHours(c)+' · Discord</small></div></div><div class="board-action-row">'+boardAction('Lớp của tôi','academy-my','secondary')+boardAction('Xem lịch cá nhân','academy-calendar')+'</div></article></div>';
}
function boardMyContent(){
 const courses=academyEnrollments(resident).map(e=>academyCourse(e.courseId)).filter(Boolean);
 return '<div class="board-viewbar">'+boardBack(false)+'<span>Lớp học của tôi · '+courses.length+' khóa</span></div>'+(courses.length?'<div class="poster-grid board-my-grid">'+courses.map(conceptBoardCard).join('')+'</div>':'<article class="board-empty"><span>'+icon('book')+'</span><h3>Chưa có lớp học</h3><p>Chọn một khóa phù hợp để nhận vé ghi danh.</p>'+boardAction('Xem khóa học','academy-catalog')+'</article>');
}
function boardRoadmapContent(){
 return '<div class="board-viewbar">'+boardBack(false)+'<span>Lộ trình tham khảo</span></div><div class="board-path-grid">'+[['Tư duy lập trình','Củng cố kiến thức nền tảng trước khi học sâu.',['c','oop']],['Phát triển web','Từ trang web đầu tiên đến React nâng cao.',['web','react']]].map(([title,desc,ids])=>'<article class="board-paper board-path"><h3>'+title+'</h3><p>'+desc+'</p>'+ids.map(id=>{const c=academyCourse(id);return '<button class="board-path-step" data-action="academy-course" data-id="'+id+'">'+emblem(c)+'<div><b>'+c.name+'</b><small>'+c.level+'</small></div>'+icon('chevron')+'</button>'}).join('')+'</article>').join('')+'</div>';
}
function academyBoard(mode){
 let body=mode==='academy-detail'?boardDetailContent():mode==='academy-confirm'?boardConfirmContent():mode==='academy-success'?boardSuccessContent():mode==='academy-my'?boardMyContent():mode==='academy-roadmap'?boardRoadmapContent():'<div class="board-subhead"><h3>Khóa học đang mở</h3><span>'+ACADEMY_COURSES.length+' lớp · Học trên Discord</span></div><div class="poster-grid">'+ACADEMY_COURSES.map(conceptBoardCard).join('')+'</div>';
 return '<section class="enroll-board"><header class="board-header"><div class="board-heading"><span class="board-seal">'+icon('book')+'</span><div><span>HỌC VIỆN BCN</span><h2 id="modalTitle">Bảng tuyển sinh</h2></div></div><div class="board-right">'+conceptWallet()+conceptClose()+'</div></header><div class="board-cork board-integrated">'+body+'</div><footer class="board-footer"><small>Lịch và học phí minh họa</small>'+conceptNav()+'</footer></section>';
}

function academyCatalog(){
 return header('Sổ tuyển sinh','book')+'<div class="ac-toolbar">'+academyTabs('catalog')+'<div class="ac-wallet">'+icon('coin')+' <strong>'+walletBalance()+' BCN</strong></div></div><p class="ac-intro">Chọn lớp phù hợp với mục tiêu của bạn. Các buổi học trực tiếp trên Discord; lịch và học phí bên dưới là dữ liệu minh họa.</p><div class="ac-course-grid">'+ACADEMY_COURSES.map(academyCourseCard).join('')+'</div>'
}
function academyRoadmap(){
 return header('Lộ trình tham khảo','map')+academyTabs('roadmap')+'<p class="ac-intro">Chưa biết bắt đầu ở đâu? Đây là các hướng tham khảo của lễ tân, không phải điều kiện bắt buộc. Lộ trình chính thức do BCN xây dựng.</p><div class="ac-roadmap"><article class="ac-path"><span class="ac-path-label">NỀN TẢNG LẬP TRÌNH</span><h3>Tư duy & kỹ thuật phần mềm</h3><p>Hiểu cách viết chương trình trước khi tổ chức mã nguồn lớn hơn.</p><div class="ac-path-flow">'+[academyCourse('c'),academyCourse('oop')].map(c=>'<button data-action="academy-course" data-id="'+c.id+'">'+academyGlyph(c)+'<b>'+c.name+'</b>'+icon('chevron')+'</button>').join('<span class="ac-path-arrow">'+icon('arrow')+'</span>')+'</div></article><article class="ac-path"><span class="ac-path-label">PHÁT TRIỂN WEB</span><h3>Hướng Frontend</h3><p>Làm quen web trước, củng cố JavaScript và React căn bản rồi học nâng cao.</p><div class="ac-path-flow"><button data-action="academy-course" data-id="web">'+academyGlyph(academyCourse('web'))+'<b>Web cơ bản</b>'+icon('chevron')+'</button><span class="ac-path-arrow">'+icon('arrow')+'</span><span class="ac-path-step">JS & React căn bản<br><small>Tự học / lộ trình BCN</small></span><span class="ac-path-arrow">'+icon('arrow')+'</span><button data-action="academy-course" data-id="react">'+academyGlyph(academyCourse('react'))+'<b>React chuyên sâu</b>'+icon('chevron')+'</button></div></article></div>'
}
function academyDiscord(c){return '<a class="ac-discord-link" href="'+(c.discordUrl||'https://discord.com/app')+'" target="_blank" rel="noopener noreferrer">'+(c.discordUrl?'Vào phòng học':'Mở Discord')+' '+icon('arrow')+'</a>'}
function academySessions(c,enrolled){
 return '<div class="ac-sessions">'+c.sessions.map((s,i)=>'<div class="ac-session"><div class="ac-date"><strong>'+s.date.slice(8,10)+'</strong><small>THÁNG 01</small></div><div class="ac-session-copy"><span>BUỔI '+(i+1)+' · '+humanDate(s.date)+'</span><strong>'+s.topic+'</strong><small>'+hm(s.start)+'–'+hm(s.end)+' · Discord</small></div>'+(enrolled?'<a class="ac-external" href="'+ARENA_HOMEWORK+'" target="_blank" rel="noopener noreferrer" aria-label="Bài tập buổi '+(i+1)+' trên Arena">BTVN trên Arena '+icon('arrow')+'</a>':'')+'</div>').join('')+'</div>'
}
function academyDetail(){
 const c=academyCourse(academySelected),enrolled=academyEnrolled(c.id),g=enrolled?null:academyVerdict(c);
 return header('Chi tiết khóa học','book')+'<div class="ac-detail-back">'+academyBtn(icon('chevron')+' '+(enrolled?'Lớp của tôi':'Tất cả khóa học'),enrolled?'academy-my':'academy-catalog','ghost')+'</div><div class="ac-detail-cols"><section><article class="ac-course-hero '+c.theme+'">'+academyGlyph(c)+'<div><span>'+c.level+' · '+c.path+'</span><h3>'+c.name+'</h3><p>'+c.desc+'</p></div></article><div class="ac-detail-section"><h3>Phù hợp với ai?</h3><p>'+c.need+'</p><h3>Bạn sẽ học gì?</h3><ul>'+c.topics.map(t=>'<li>'+icon('check')+' '+t+'</li>').join('')+'</ul></div><div class="ac-discord"><span class="ac-discord-icon">'+icon('mail')+'</span><div><strong>Học cùng giảng viên trên Discord</strong><p>'+(enrolled?'Vào kênh lớp trên Discord theo thông báo của giảng viên. Link phòng học cụ thể chưa được cung cấp trong demo.':'Kênh lớp và đường dẫn tham gia sẽ do BCN cung cấp sau khi đăng ký.')+'</p>'+(enrolled?academyDiscord(c):'')+'</div></div></section><aside class="ac-detail-side"><div class="ac-side-head"><h3>Lịch học mẫu</h3><span>'+c.sessions.length+' buổi</span></div>'+academySessions(c,enrolled)+'<p class="ac-note">'+(enrolled?'Các buổi đã được thêm vào lịch cá nhân. Link Arena dùng chung để minh họa, chưa đồng bộ điểm hoặc bài tập.':'Kiểm tra đầy đủ các buổi trước khi đăng ký. Giờ học minh họa: GMT+7.')+'</p>'+(enrolled?'<div class="ac-payment-box"><span class="ac-enrolled">'+icon('check')+' Đã ghi danh</span><p>Học phí đã thanh toán: <b>'+c.fee+' BCN</b></p>'+academyBtn(icon('calendar')+' Mở lịch cá nhân','academy-calendar')+'</div>':'<div class="ac-payment-box"><div class="ac-payment-total"><span>Học phí mẫu</span><strong>'+c.fee+' BCN</strong></div><div class="ac-gate '+(g.ok?'ok':'blocked')+'">'+icon(g.ok?'check':'bell')+'<span>'+academyReason(g)+'</span></div>'+academyBtn('Đăng ký khóa học '+icon('arrow'),'academy-confirm','primary',g.ok?'':'disabled')+'</div>')+'</aside></div>'
}
function academyMy(){
 const enrollments=academyEnrollments(resident);
 return header('Lớp học của tôi','calendar')+academyTabs('my')+'<p class="ac-intro">Khóa đã ghi danh và lịch học trên Discord. Mở Discord để học; link kênh cụ thể chưa có trong demo. BTVN mở Arena theo hướng dẫn của giảng viên; chưa đồng bộ kết quả.</p>'+(enrollments.length?'<div class="ac-my-list">'+enrollments.map(e=>{const c=academyCourse(e.courseId);if(!c)return '';return '<article class="ac-my-course"><div class="ac-my-head">'+academyGlyph(c)+'<div><span class="ac-enrolled">'+icon('check')+' Đã đăng ký</span><h3>'+c.name+'</h3><small>Đã thanh toán '+e.fee+' BCN</small></div>'+academyDiscord(c)+academyBtn('Chi tiết lớp '+icon('chevron'),'academy-course','secondary','data-id="'+c.id+'"')+'</div>'+academySessions(c,true)+'</article>'}).join('')+'</div>':'<div class="ac-empty">'+icon('book')+'<h3>Bạn chưa ghi danh lớp nào</h3><p>Hãy chọn một khóa phù hợp tại sổ tuyển sinh.</p>'+academyBtn('Xem khóa học','academy-catalog')+'</div>')
}
function academyConfirm(){
 const c=academyCourse(academySelected),g=academyVerdict(c),sum=walletBalance();
 return header('Xác nhận ghi danh','wallet')+'<div class="ac-confirm-body"><div class="ac-confirm-course">'+academyGlyph(c)+'<div><h3>'+c.name+'</h3><small>'+c.sessions.length+' buổi học mẫu · Discord</small></div></div><div class="ac-confirm-rows"><div><span>Số dư hiện tại</span><b>'+sum+' BCN</b></div><div><span>Học phí</span><b>−'+c.fee+' BCN</b></div><div class="ac-confirm-total"><span>Số dư sau thanh toán</span><b>'+(g.ok?g.balanceAfter+' BCN':'—')+'</b></div></div><div class="ac-gate '+(g.ok?'ok':'blocked')+'">'+icon(g.ok?'check':'bell')+'<span>'+academyReason(g)+'</span></div><p class="ac-note">Sau xác nhận, hệ thống trừ coin, lưu biên nhận và thêm toàn bộ lịch học. Đây là giao dịch mô phỏng; chưa có chính sách hủy/hoàn phí.</p><div class="ac-confirm-actions">'+academyBtn('Quay lại','academy-selected','secondary')+academyBtn('Thanh toán '+c.fee+' BCN','academy-pay','primary',g.ok?'':'disabled')+'</div></div>'
}
function academySuccess(){
 const c=academyCourse(academySelected);
 return header('Ghi danh thành công','check')+'<div class="ac-success"><span class="ac-success-mark">'+icon('check')+'</span><h3>Hẹn gặp bạn ở lớp!</h3><p><b>'+c.name+'</b> đã được ghi danh. Học phí <b>'+c.fee+' BCN</b> đã chuyển; '+c.sessions.length+' buổi học được thêm vào lịch cá nhân.</p><div class="ac-success-next">'+icon('calendar')+' <div><strong>Buổi đầu tiên</strong><span>'+humanDate(c.sessions[0].date)+' · '+hm(c.sessions[0].start)+'–'+hm(c.sessions[0].end)+' · Discord</span></div></div><div class="ac-confirm-actions">'+academyBtn('Lớp của tôi','academy-my','secondary')+academyBtn('Xem lịch cá nhân','academy-calendar')+'</div></div>'
}
function academyProfile(){
 const enrolled=academyEnrollments(resident),jobs=freelanceJobs.filter(j=>j.status==='done');
 return header('Hồ sơ cư dân','user')+'<div class="ac-profile"><article class="ac-resident-id" aria-label="Thẻ cư dân BCN"><div class="ac-id-top"><span>'+icon('card')+' THẺ CƯ DÂN</span><strong>BCN CITY</strong></div><div class="ac-id-main"><div class="ac-id-avatar">MA</div><div><h3>Minh An</h3><p>Cư dân BCN City</p></div><span class="ac-id-chip" aria-hidden="true"></span></div><div class="ac-id-bottom"><span>MÃ CƯ DÂN</span><strong>BCN #014</strong></div></article><section class="ac-profile-section"><div class="ac-side-head"><h3>Hành trình học tập</h3><span>'+enrolled.length+' khóa đã đăng ký</span></div>'+(enrolled.length?enrolled.map(e=>{const c=academyCourse(e.courseId);return c?'<div class="ac-profile-item">'+academyGlyph(c)+'<div><strong>'+c.name+'</strong><small>Đã ghi danh · chưa có kết quả học tập</small></div></div>':''}).join(''):'<p>Chưa có khóa học đã đăng ký.</p>')+academyBtn('Đến học viện','academy-enter','secondary')+'</section><section class="ac-profile-section"><div class="ac-side-head"><h3>Sản phẩm được nghiệm thu</h3><span>'+jobs.length+' job</span></div>'+(jobs.length?jobs.map(j=>'<div class="ac-profile-item"><div><strong>'+safeText(j.title)+'</strong><small>Đã được nghiệm thu trong demo</small></div></div>').join(''):'<p>Chưa có sản phẩm được nghiệm thu.</p>')+'</section><p class="ac-note">Hồ sơ ghi nhận hoạt động đã xác nhận. Chưa xếp hạng kỹ năng, chưa cấp chứng chỉ hoặc đồng bộ kết quả Arena.</p></div>'
}
function academyModal(mode){
 if(mode==='academy-talk')return academyTalk();
 if(mode==='academy-catalog')return academyCatalog();
 if(mode==='academy-my')return academyMy();
 if(mode==='academy-roadmap')return academyRoadmap();
 if(mode==='academy-detail')return academyDetail();
 if(mode==='academy-confirm')return academyConfirm();
 if(mode==='academy-success')return academySuccess();
 return null;
}
function handleAcademyAction(act,b){
 if(act==='app-preview'&&['Hồ sơ cư dân','Hồ sơ cư dân'].includes(b.dataset.app)){showModal('profile');return true}
 switch(act){
 case 'academy-talk':case 'academy-catalog':case 'academy-my':case 'academy-roadmap':showModal(act);break;
 case 'academy-course':if(academyCourse(b.dataset.id)){academySelected=b.dataset.id;showModal('academy-detail')}break;
 case 'academy-selected':showModal('academy-detail');break;
 case 'academy-confirm':{const c=academyCourse(academySelected),g=academyVerdict(c);if(g.ok)showModal('academy-confirm');else{notify(academyReason(g));showModal('academy-detail')}break}
 case 'academy-pay':{const g=enrollAcademy(academyArgs(academyCourse(academySelected)));currentModal=g.ok?'academy-success':'academy-detail';render();if(!g.ok)notify(academyReason(g));break}
 case 'academy-calendar':{const c=academyCourse(academySelected);selectedDate=c?.sessions?.[0]?.date||DEMO_TODAY;calendarDate=fromKey(selectedDate);calendarDate.setDate(1);showModal('calendar');break}
 default:return false;
 }return true;
}

// Date-based household supplies, no effect on learning/work access.
const MARKET_ITEMS=[
 {id:'week',name:'Túi sinh hoạt',days:7,price:2,theme:'leaf',desc:'Nhu yếu phẩm đủ dùng cho một tuần.'},
 {id:'fortnight',name:'Giỏ sinh hoạt',days:14,price:4,theme:'honey',desc:'Dự trữ trước cho hai tuần.'},
 {id:'fish-pair',name:'Cặp cá cảnh',days:0,price:GAME_TEST_CONFIG.FISH_PAIR_PRICE,theme:'leaf',desc:'Một cặp cá mới cho bể cá tại phòng.'},
 {id:'coffee',name:'Cà phê Mộc',days:0,price:1,theme:'rose',desc:'Một tách cà phê, một chút thời gian cho mình.'}
];
const MARKET_DAY_MS=86400000;
function marketDayIndex(date){return Math.round(Date.parse(date+'T00:00:00Z')/MARKET_DAY_MS)}
function marketInit(state,date){
 if(!state.claimed)return null;
 if(!state.market||typeof state.market.until!=='number')state.market={until:marketDayIndex(date)+7,seq:0,receipts:[],lastRest:null,supportUsedOn:null};
 return state.market;
}
function marketStock(state,date){const m=marketInit(state,date);return m?Math.max(0,m.until-marketDayIndex(date)):0}
function marketQuote(state,earned,date,id){
 const item=MARKET_ITEMS.find(x=>x.id===id),m=marketInit(state,date);
 const balance=earned+state.ledger.reduce((n,t)=>n+t.amount,0),stock=marketStock(state,date);
 if(!item||!m)return {ok:false,reason:'invalid',balance,stock};
 if(id==='fish-pair'){lifeReconcileFish(state,roomDay());if(lifeState(state).fish.alive)return {ok:false,reason:'fish-alive',balance,stock,item}}
 if(item.days&&stock+item.days>28)return {ok:false,reason:'stock-full',balance,stock,item};
 if(balance<item.price)return {ok:false,reason:'insufficient',balance,stock,item};
 return {ok:true,item,balance,stock,after:balance-item.price,stockAfter:stock+item.days};
}
function marketBuy(state,earned,date,id,token){
 const m=marketInit(state,date);
 if(!m||typeof token!=='string'||!token||m.receipts.some(r=>r.id===token)||state.ledger.some(t=>t.id===token))return {ok:false,reason:'duplicate'};
 const q=marketQuote(state,earned,date,id);if(!q.ok)return q;
 if(q.item.days)m.until=Math.max(marketDayIndex(date),m.until)+q.item.days;
 if(id==='fish-pair'&&!lifeReplaceFish(state,roomDay()))return {ok:false,reason:'fish-alive'};
 const receipt={id:token,itemId:id,label:q.item.name,amount:q.item.price,date,stockAfter:q.stockAfter,balanceAfter:q.after};
 state.ledger.push({id:token,label:'Khu thương mại · '+q.item.name,amount:-q.item.price,postedAt:GameTestClock.now()});m.receipts.push(receipt);m.seq++;return {...q,receipt};
}
function marketSupport(state,earned,date){
 const m=marketInit(state,date),balance=earned+state.ledger.reduce((n,t)=>n+t.amount,0);
 if(!m||marketStock(state,date)>0||balance>=2||m.supportUsedOn===date)return {ok:false};
 m.until=marketDayIndex(date)+7;m.supportUsedOn=date;return {ok:true,stock:7};
}
function marketRest(state,date,place){const m=marketInit(state,date);if(!m)return false;m.lastRest={date,place};return true}

const MARKET_BG='../city/assets/7c1574641f.jpg', MARKET_NPCS={grocery:'../city/assets/2e5328d8d2.webp',cafe:'../city/assets/f1b461ba16.webp'}, MARKET_ART={week:'../city/assets/6c32d18c2b.webp',fortnight:'../city/assets/4cfe29aefc.webp',coffee:'../city/assets/e80809fa12.webp',rest:'../city/assets/d8ee16da03.webp'};
let marketScene=q.get('scene')==='market',marketService='grocery',marketChoice='week',marketReceipt=null,marketPhase='menu',marketToken='',marketReturn='market';
function marketDate(){const eventDate=resident.scenario==='rent'?'2027-02-01':resident.scenario==='fine'?'2027-01-12':DEMO_TODAY;const m=resident.market;if(!m)return DEMO_TODAY;const d=[DEMO_TODAY,m.demoDate||DEMO_TODAY,eventDate].sort().at(-1);m.demoDate=d;return d}
function stockNow(){return marketStock(resident,marketDate())}
function marketIcon(id,cl=''){if(id==='fish-pair')return '<span class="market-icon market-fish-art '+cl+'">'+lifeImg('goldfish')+lifeImg('bluefish')+'</span>';return '<span class="market-icon '+cl+'"><img draggable="false" src="'+MARKET_ART[id]+'" alt=""></span>'}
function marketSceneButton(id,title,caption,ic){return '<button class="market-place '+id+'" data-action="market-service" data-id="'+id+'"><span class="place-orb">'+icon(ic)+'</span><span><strong>'+title+'</strong><small>'+caption+'</small></span>'+icon('chevron')+'</button>'}
function renderMarket(){ambientLeave();
 marketInit(resident,marketDate());stage.className='stage cozy market-scene city-map-preview'+(night?' night':'');
 document.getElementById('room-bg').style.backgroundImage='url("'+MARKET_BG+'")';
 layout.innerHTML=academyHUD()+'<div class="ac-place market-location"><span>'+icon('shop')+'</span><div><strong>Phố Mộc</strong><small>Khu thương mại</small></div></div>'+marketSceneButton('grocery','Tiệm Mộc','Nhu yếu phẩm · Cá cảnh · Mở cửa','shop')+marketSceneButton('cafe','Cà phê Hoa Nắng','Thư giãn · Mở cửa','clock')+'<div class="market-street-status">'+marketIcon('week')+'<div><small>Nhu yếu phẩm tại nhà</small><strong>'+stockNow()+' ngày</strong></div><button data-action="market-service" data-id="grocery" aria-label="Mua nhu yếu phẩm">'+icon('chevron')+'</button></div><div class="city-footer"><button class="city-return" data-action="market-map">'+icon('map')+' Bản đồ thành phố</button><button class="city-return" data-action="city-home">'+icon('home')+' Về phòng</button></div><div class="city-tools"><button class="city-tool" id="dashboard-trigger-btn" data-action="phone" aria-label="Điện thoại">'+icon('phone')+(unread?'<i class="city-news-dot"></i>':'')+'</button><button class="city-tool" data-action="calendar" aria-label="Lịch cá nhân">'+icon('calendar')+'</button></div>';
 if(currentModal)showModal(currentModal);saveResident();
}
function marketBtn(label,act,kind='primary',attr=''){return '<button class="market-btn '+kind+'" data-action="'+act+'" '+attr+'>'+label+'</button>'}
function marketOpen(id){marketService=id;marketChoice=id==='grocery'?'week':'rest';marketPhase='menu';marketReceipt=null;marketToken='';showModal('market-counter')}
function marketItemCard(x){
 const on=marketChoice===x.id;
 return '<button class="market-item '+x.theme+(on?' selected':'')+'" data-action="market-choice" data-id="'+x.id+'" aria-pressed="'+on+'" aria-label="Chọn '+x.name+'">'+(on?'<span class="market-select-mark">'+icon('check')+'</span>':'')+marketIcon(x.id)+'<strong>'+x.name+'</strong><span>'+x.desc+'</span><div class="market-item-price">'+(x.price?icon('coin')+' '+x.price+' BCN':icon('check')+' Miễn phí')+(x.days?'<small>'+x.days+' ngày</small>':'')+'</div></button>'
}
const MARKET_REST_ITEM={id:'rest',name:'Ngồi nghỉ bên cửa sổ',days:0,price:0,theme:'leaf',desc:'Chậm lại một chút, không mất coin.'};
function marketMenu(){
 const grocery=marketService==='grocery',m=marketInit(resident,marketDate()),item=marketChoice==='rest'?MARKET_REST_ITEM:MARKET_ITEMS.find(x=>x.id===marketChoice),quote=item.price?marketQuote(resident,earnedCoins(),marketDate(),item.id):{ok:true};
 const items=grocery?MARKET_ITEMS.filter(x=>x.days||x.id==='fish-pair'):[MARKET_REST_ITEM,MARKET_ITEMS.find(x=>x.id==='coffee')],stock=stockNow();
 const error=quote.ok?'':quote.reason==='stock-full'?'Kho nhà chỉ lưu tối đa 28 ngày.':quote.reason==='insufficient'?'Bạn chưa đủ coin.':quote.reason==='fish-alive'?'Bể cá đang có cá, chưa cần mua thêm.':'Chưa thể thanh toán.';
 return '<div class="market-menu"><div class="market-menu-head"><h3>'+(grocery?'Chọn đồ cho phòng':'Bạn muốn thư giãn thế nào?')+'</h3>'+(grocery?'<span class="market-stock-pill">'+marketIcon('week')+' <b>'+stock+' ngày</b> tại nhà</span>':'<span class="market-stock-pill">Không bắt buộc mua đồ uống</span>')+'</div><div class="market-items">'+items.map(marketItemCard).join('')+'</div><div class="market-order"><div><b>'+item.name+'</b><small>'+(item.days?'Sau mua: '+(stock+item.days)+' ngày dự trữ':item.id==='fish-pair'?'Cá được chuyển vào bể tại phòng':item.price?'Thưởng thức tại quán':'Dành thời gian nghỉ ngơi theo ý bạn')+'</small></div><div class="market-order-right">'+(item.price?'<span class="order-price">'+item.price+' BCN</span>':'')+marketBtn(item.price?'Thanh toán '+item.price+' BCN':'Ngồi nghỉ','market-continue','primary',quote.ok?'':'disabled')+'</div></div>'+(error?'<p class="market-error" role="status">'+error+'</p>':'')+(grocery&&stock===0&&walletBalance()<2?marketBtn('Xin gói hỗ trợ cư dân','market-support','secondary'):'')+(grocery?coastalShopLinks():'')+'</div>';
}
function marketConfirmation(){
 const item=MARKET_ITEMS.find(x=>x.id===marketChoice),g=marketQuote(resident,earnedCoins(),marketDate(),item.id);
 return '<div class="market-confirm-content"><div class="market-confirm-art">'+marketIcon(item.id)+'<strong>'+item.name+'</strong>'+(item.days?'<span>+'+item.days+' ngày dự trữ</span>':item.id==='fish-pair'?'<span>Một cặp cá mới cho bể cá</span>':'<span>Thưởng thức tại quán</span>')+'</div><article class="market-receipt"><h3>Xác nhận thanh toán</h3><div class="receipt-line"><span>Số dư hiện tại</span><b>'+g.balance+' BCN</b></div><div class="receipt-line"><span>Thành tiền</span><b>−'+item.price+' BCN</b></div><div class="receipt-line receipt-total"><span>Số dư sau mua</span><strong>'+(g.ok?g.after+' BCN':'—')+'</strong></div>'+(item.days?'<p>Nhu yếu phẩm còn lại: '+(g.ok?g.stockAfter:stockNow())+' ngày.</p>':item.id==='fish-pair'?'<p>Cá mới sẽ được thả vào bể cá tại phòng ngay khi mua thành công.</p>':'<p>Đồ uống không ảnh hưởng năng lực hoặc thu nhập.</p>')+'<div class="market-confirm-actions">'+marketBtn('Quay lại','market-menu','secondary')+marketBtn('Xác nhận mua','market-pay','primary',g.ok?'':'disabled')+'</div></article></div>';
}
function marketSuccess(){
 const r=marketReceipt,coffee=r?.itemId==='coffee',fish=r?.itemId==='fish-pair',support=r?.support;
 return '<div class="market-completion"><div class="market-completion-art">'+marketIcon(coffee?'coffee':fish?'fish-pair':'week')+'<span>'+icon('check')+'</span></div><h3>'+(coffee?'Cà phê của bạn đã sẵn sàng!':fish?'Cá mới đã được chuyển về phòng!':support?'Gói hỗ trợ đã được gửi về nhà':'Đã gửi nhu yếu phẩm về nhà!')+'</h3><p>'+(coffee?'Hãy tìm một chỗ ngồi và thưởng thức nhé.':fish?'Hai chú cá mới đang bơi trong bể. Nhớ cho ăn mỗi ngày nhé!':'Tủ đồ sinh hoạt của bạn hiện đủ dùng trong '+stockNow()+' ngày.')+'</p>'+(support?'':'<div class="market-receipt compact"><div class="receipt-line"><span>Đã thanh toán</span><b>'+r.amount+' BCN</b></div><div class="receipt-line"><span>Số dư hiện tại</span><b>'+walletBalance()+' BCN</b></div></div>')+'<div class="market-result-buttons">'+marketBtn(coffee?'Quay lại thực đơn':'Mua thêm','market-menu','secondary')+marketBtn(coffee?'Ngồi nghỉ':'Về phòng',coffee?'market-rest-start':'city-home')+'</div></div>';
}
function marketRestContent(){
 const isHome=marketService==='home',scenery=isHome?(night?IMG_NIGHT:IMG_DAY):MARKET_BG;
 return '<div class="market-rest-content"><div class="rest-window '+(isHome?'home-view':'cafe-view')+'" style="background-image:linear-gradient(0deg,#274c4420,transparent 45%),url(&quot;'+scenery+'&quot;)">'+marketIcon(marketChoice==='coffee'?'coffee':'rest')+'</div><h3>Một chút thời gian cho mình</h3><p>'+(isHome?'Thư giãn trong căn phòng của bạn. Không có giới hạn thời gian.':'Ngồi bên cửa sổ, ngắm phố và nghỉ ngơi. Không cần mua gì.')+'</p>'+marketBtn('Kết thúc nghỉ','market-rest-end')+'</div>';
}
function marketCounter(){
 const home=marketService==='home',grocery=marketService==='grocery',title=home?'Góc nghỉ của bạn':grocery?'Tiệm Mộc':'Cà phê Hoa Nắng',npc=grocery?'Cô Hạnh':'Minh Khoa',role=grocery?'Chủ tiệm Mộc':'Barista';
 const line=marketPhase==='receipt'?(grocery?'Cô đã gửi đồ về nhà cho cháu rồi. Ghé lại bất cứ khi nào cần nhé!':'Cà phê của bạn đây! Cứ ngồi lại bao lâu cũng được.'):marketPhase==='confirm'?(grocery?'Cô kiểm tra giỏ hàng cho cháu nhé.':'Để mình chuẩn bị đồ uống cho bạn nhé.'):marketPhase.startsWith('rest')?'Cứ thong thả nhé, không cần vội đâu.':grocery?'Chào cháu! Hôm nay cần bổ sung đồ dùng gì không? Cô có các gói sinh hoạt và cả cá cảnh cho bể cá của cháu.':'Chào bạn! Hôm nay có mệt không? Ghé đây nghỉ một chút nhé, không cần gọi đồ uống đâu.';
 const body=marketPhase==='confirm'?marketConfirmation():marketPhase==='receipt'?marketSuccess():['rest','rested'].includes(marketPhase)?marketRestContent():marketMenu();
 return '<section class="market-counter '+(grocery?'grocery':home?'home':'cafe')+'"><header class="market-counter-head"><div class="board-heading"><span class="board-seal">'+icon(grocery?'shop':home?'home':'clock')+'</span><div><span>'+(home?'KHU DÂN CƯ':'PHỐ MỘC')+'</span><h2 id="modalTitle">'+title+'</h2></div></div><div class="board-right">'+conceptWallet()+'<button class="concept-close close-btn" aria-label="Đóng '+title+'" data-action="close">'+icon('close')+'</button></div></header><div class="market-counter-body"><aside class="merchant-side"><div class="merchant-portrait">'+(home?marketIcon('rest','home-art'):'<img class="merchant-image" src="'+MARKET_NPCS[marketService]+'" alt="'+npc+'" draggable="false">')+'</div><div class="merchant-note"><div><strong>'+(home?'Phòng cá nhân':npc)+'</strong><small>'+(home?'Không gian của bạn':role)+'</small></div><p>'+(home?'Một ngày của bạn, theo nhịp của riêng bạn.':line)+'</p></div></aside><main class="market-content">'+body+'</main></div><footer class="market-counter-foot"><span>'+(home?'Nghỉ ngơi luôn miễn phí':grocery?'Hàng được chuyển về phòng ngay sau khi mua':'Bạn luôn có thể ngồi nghỉ miễn phí')+'</span><button data-action="close">'+(home?'Về phòng':'Ra phố')+' '+icon('arrow')+'</button></footer></section>';
}
function roomLiving(){return resident.chapter==='done'?'<button class="hotspot living-hotspot" data-action="market-home" aria-label="Sinh hoạt và nghỉ ngơi tại nhà"><span class="orb">'+icon('home')+'</span><span><strong>Nghỉ ngơi</strong><small>Nhu yếu phẩm: '+stockNow()+' ngày</small></span></button>':''}
function handleMarketAction(act,b){
 if(act==='market-service'){marketOpen(b.dataset.id);return true}
 if(act==='market-home'){marketService='home';marketChoice='rest';marketPhase='rest';showModal('market-counter');return true}
 if(!act.startsWith('market-'))return false;
 switch(act){
 case 'market-choice':marketChoice=b.dataset.id;marketPhase='menu';showModal('market-counter');modal.querySelector('.market-item.selected')?.focus({preventScroll:true});break;
 case 'market-menu':marketPhase='menu';marketReceipt=null;marketToken='';showModal('market-counter');break;
 case 'market-continue':if(marketChoice==='rest'){marketPhase='rest';showModal('market-counter')}else{const g=marketQuote(resident,earnedCoins(),marketDate(),marketChoice);if(g.ok){marketToken='market-'+(resident.market.seq+1);marketPhase='confirm';showModal('market-counter')}else notify('Không thể thanh toán.')}break;
 case 'market-pay':if(marketPhase!=='confirm'||!marketToken)break;{const g=marketBuy(resident,earnedCoins(),marketDate(),marketChoice,marketToken);if(g.ok){marketReceipt=g.receipt;marketPhase='receipt';marketToken='';render()}else notify('Không thể thanh toán. Hãy kiểm tra số dư.')}break;
 case 'market-support':{const g=marketSupport(resident,earnedCoins(),marketDate());if(g.ok){marketReceipt={support:true};marketPhase='receipt';render()}break}
 case 'market-rest-start':marketPhase='rest';showModal('market-counter');break;
 case 'market-rest-end':marketRest(resident,marketDate(),marketService);closeModal();render();notify('Đã kết thúc nghỉ ngơi.');break;
 }return true
}

/* Demo-only resident bank and city bulletin. All balances are integer BCN. */
const MOBILE_NEWS=[
 {id:'city-03',at:'2027-01-04T08:15:00+07:00',title:'Chào tuần mới ở BCN City!',category:'Bản tin thành phố',sender:'Trung tâm Cư dân BCN',body:['Chào các cư dân! Phố Mộc đã mở cửa đón bạn. Ghé tiệm Mộc chuẩn bị nhu yếu phẩm, hoặc nghỉ ngơi tại Cà phê Hoa Nắng sau một ngày làm việc.','Đừng quên kiểm tra lịch cá nhân để sắp xếp công việc và thời gian học tập. Chúc bạn một tuần thật nhiều năng lượng!'],read:false},
 {id:'city-02',at:'2027-01-03T19:30:00+07:00',title:'Học viện mở đợt ghi danh mới',category:'Giáo dục',sender:'Học viện BCN',body:['Bốn lớp học đang mở ghi danh: C cơ bản, Web cơ bản, OOP cơ bản và React chuyên sâu.','Hãy ghé bảng tuyển sinh ở học viện để xem học phí, lịch học trên Discord và chọn lớp hợp với quỹ thời gian của bạn.'],read:false},
 {id:'city-01',at:'2027-01-02T10:00:00+07:00',title:'Dịch vụ ngân hàng cư dân',category:'Dịch vụ đô thị',sender:'Ngân hàng BCN',body:['Cư dân có thể xem số dư, chuyển BCN cho nhau và kiểm tra lịch sử giao dịch ngay trên điện thoại.','Kiểm tra đúng tên và mã cư dân trước khi xác nhận chuyển coin. '],read:false},
 {id:'city-00',at:'2027-01-01T09:00:00+07:00',title:'Chào mừng tới thành phố',category:'Bản tin thành phố',sender:'Trung tâm Cư dân BCN',body:['BCN City chúc bạn có một khởi đầu thuận lợi. Điện thoại là nơi nhận tin nhắn, theo dõi lịch và sử dụng các dịch vụ của cư dân.'],read:true}
];
function mobileInit(state){
 // Old local bank records remain in save data, but recipient lists now come from MockAPI.
 if(!Array.isArray(state.cityNews))state.cityNews=MOBILE_NEWS.map(n=>({...n,body:[...n.body]}));
 const bankNews=state.cityNews.find(n=>n.id==='city-01');if(bankNews&&bankNews.body?.some(t=>t.includes('Ví hiện tại chỉ phục vụ bản mô phỏng.')))bankNews.body=bankNews.body.map(t=>t.replace(' Ví hiện tại chỉ phục vụ bản mô phỏng.',''));
}
function mobileUnread(state){mobileInit(state);return state.cityNews.filter(n=>!n.read).length}
function mobileNewsSorted(state){mobileInit(state);return [...state.cityNews].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||b.id.localeCompare(a.id))}
function mobileReadNews(state,id){mobileInit(state);const n=state.cityNews.find(n=>n.id===id);if(!n)return false;n.read=true;return true}
function mobilePublishNews(state){
 mobileInit(state);const i=state.cityNews.filter(n=>n.id.startsWith('admin-demo-')).length+1;
 const at=new Date(Math.max(...state.cityNews.map(n=>Date.parse(n.at)))+60000).toISOString();
 const n={id:'admin-demo-'+i,at,title:'Thông báo mới · Hoạt động cộng đồng',category:'Thông báo chính thức',sender:'Ban quản trị BCN (mô phỏng)',body:['Trung tâm cư dân vừa cập nhật thông tin hoạt động cộng đồng. Hãy theo dõi lịch cá nhân và các thông báo tiếp theo.','Đây là tin do chức năng mô phỏng admin gửi để kiểm tra chấm đỏ và trạng thái đã đọc.'],read:false};state.cityNews.push(n);return n;
}
function mobileCheckTransfer(state,earned,draft){return BankUI.check(draft)}
function mobileRanks(){
 return [...BankUI.state().peers].sort((a,b)=>b.balance-a.balance||a.id.localeCompare(b.id));
}
function mobileHistory(state,freelance,jobName){
 const list=BankUI.history().concat(state.ledger.filter(t=>t.id!=='account-balance'&&!String(t.id).startsWith('bank-transfer-')).map((t,i)=>({...t,label:'Sinh hoạt · '+t.label,order:i})),freelance.map((t,i)=>({id:'job-'+t.jobId,label:'Freelance · '+jobName(t.jobId),amount:t.amount,postedAt:t.postedAt,order:state.ledger.length+i})));
 return list.sort((a,b)=>(b.postedAt||0)-(a.postedAt||0)||(b.order||0)-(a.order||0));
}

let mobileRoute='bank',mobileDraft={to:'',amount:'',note:''},mobileReceipt=null,mobileHistoryFilter='all',mobileNewsID='',mobileTxnID='';
const mobileCoin=n=>Number(n).toLocaleString('vi-VN')+' BCN';
const mobileDate=at=>new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(at));
const mobileBtn=(label,act,kind='primary',attr='')=>'<button class="mob-btn '+kind+'" data-action="'+act+'" '+attr+'>'+label+'</button>';
function mobileArt(kind){return '<span class="mob-app-art '+kind+'"><svg viewBox="0 0 82 82" aria-hidden="true">'+appArtwork[kind]+'</svg></span>'}
function mobileFrame(title,body,back='resident-phone',theme='bank'){
 const home=phoneHome(),prefix=home.slice(0,home.indexOf('<section class="member-card"'));
 return prefix+'<section class="mob-app '+theme+'"><header class="mob-nav"><button class="mob-back" data-action="'+back+'" aria-label="Quay lại">‹</button><h1 id="modalTitle" tabindex="-1">'+title+'</h1><button class="mob-home-icon" data-action="resident-phone" aria-label="Về màn hình chính">'+icon('home')+'</button></header><div class="mob-scroll">'+body+'</div></section><button class="phone-home mob-homebar" data-action="resident-phone" aria-label="Về màn hình chính"></button></div>';
}
function mobileRow(ic,t,desc,act,theme='mint'){
 return '<button class="mob-menu-row" data-action="'+act+'"><span class="mob-row-icon '+theme+'">'+icon(ic)+'</span><span><strong>'+t+'</strong><small>'+desc+'</small></span><span class="mob-chevron">›</span></button>';
}
function bankDirectoryStatus(){
 const s=BankUI.state();return s.loading?'<p class="mob-help">Đang tải cư dân…</p>':s.error?'<p class="mob-help">'+safeText(s.error)+'</p>'+mobileBtn('Tải lại','mob-bank-refresh','secondary'):!s.loaded?mobileBtn('Tải danh sách cư dân','mob-bank-refresh','secondary'):'';
}
function mobileBankHome(){
 const bal=walletBalance(),r=mobileRanks().findIndex(p=>p.self)+1,u=accountNow(),s=BankUI.state();
 return mobileFrame('Ngân hàng','<div class="mob-bank-brand">'+mobileArt('bank')+'<div><b>BCN Bank</b><small>Ví cư dân · BCN #'+safeText(u.id||'—')+'</small></div></div><div class="mob-balance"><div class="mob-balance-head"><span>Số dư trong game</span>'+icon('card')+'</div><div class="mob-balance-value" data-bank-balance>'+Number(bal).toLocaleString('vi-VN')+' <small>BCN</small></div><div class="mob-wallet-foot"><span>'+safeText(String(u.name||u.username||'Cư dân').toUpperCase())+'</span><span>BCN #'+safeText(u.id||'—')+'</span></div></div><div class="mob-mini-balance"><span>Có thể chuyển</span><strong>'+mobileCoin(BankUI.available())+'</strong></div>'+(s.pending?mobileBtn('Kiểm tra giao dịch đang chờ','mob-bank-pending','gold'):mobileBtn(icon('arrow')+' Chuyển coin','mob-transfer','gold',resident.claimed?'':'disabled'))+(!resident.claimed?'<p class="mob-help">Nhận bưu phẩm nhập cư để mở ví.</p>':'')+'<div class="mob-section-title">Tiện ích</div>'+mobileRow('clock','Lịch sử giao dịch','Xem thu, chi và biên nhận','mob-history')+mobileRow('trophy','Xếp hạng tài chính',r?'Hạng #'+r+' trong thành phố':'Xem số dư cư dân','mob-ranks','gold')+bankDirectoryStatus()+(BankUI.available()!==bal?'<p class="mob-footnote">Coin từ hoạt động lưu trên thiết bị chưa đồng bộ lên tài khoản.</p>':''));
}
function mobileTransferPage(){
 const draft=mobileDraft,g=BankUI.check(draft),s=BankUI.state(),peers=s.peers.filter(p=>!p.self).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
 if(s.pending){mobileRoute='pending';return mobilePendingPage()}
 return mobileFrame('Chuyển coin','<div class="mob-mini-balance"><span>Có thể chuyển</span><strong id="mobAvailable">'+mobileCoin(BankUI.available())+'</strong></div>'+bankDirectoryStatus()+'<div class="mob-paper mob-form"><label for="mobTo">Người nhận</label><select id="mobTo"><option value="">'+(s.loading?'Đang tải cư dân…':'Chọn cư dân')+'</option>'+peers.map(p=>'<option value="'+safeText(p.id)+'" '+(p.id===draft.to?'selected':'')+'>'+safeText(p.name)+' · #'+safeText(p.id)+'</option>').join('')+'</select>'+(!s.loading&&s.loaded&&!peers.length?'<p class="mob-help">Chưa có cư dân nào khác.</p>':'')+'<label for="mobAmount">Số coin</label><div class="mob-input-unit"><input id="mobAmount" inputmode="numeric" type="text" autocomplete="off" placeholder="0" value="'+safeText(draft.amount)+'"><span>BCN</span></div><label for="mobNote">Nội dung <small>Không bắt buộc</small></label><input id="mobNote" maxlength="80" placeholder="Ví dụ: cảm ơn bạn" value="'+safeText(draft.note)+'"><p class="mob-form-error" id="mobError" role="status">'+(draft.amount||draft.to?safeText(g.ok?'':g.error):'')+'</p><div class="mob-after"><span>Số dư có thể chuyển sau giao dịch</span><b id="mobAfter">'+(g.ok?mobileCoin(g.after):'—')+'</b></div></div>'+mobileBtn('Tiếp tục '+icon('arrow'),'mob-transfer-review','primary',g.ok?'':'disabled')+'<p class="mob-footnote">Kiểm tra đúng tên và mã cư dân trước khi xác nhận.</p>','mob-bank');
}
function mobilePendingPage(){
 const s=BankUI.state(),p=s.pending;
 if(!p)return mobileBankHome();
 return mobileFrame('Giao dịch đang xử lý','<div class="mob-paper mob-confirm"><span class="mob-pending-wheel"></span><h2>'+(s.busy?'Đang chuyển coin…':'Chờ xác nhận giao dịch')+'</h2><div class="mob-confirm-amount">'+mobileCoin(p.amount)+'</div><p class="mob-help">'+(s.busy?'Đang xác minh số dư hai tài khoản.':safeText(s.error||'Chưa xác nhận được kết quả. Kiểm tra lại để tiếp tục giao dịch, không chuyển trùng.'))+'</p>'+mobileReceiptItem('Người nhận','#'+safeText(p.recipientId))+mobileReceiptItem('Mã giao dịch',safeText(p.id))+'</div>'+mobileBtn(s.busy?'Đang xử lý…':'Kiểm tra và tiếp tục','mob-bank-retry','primary',s.busy?'disabled':'')+mobileBtn('Về ngân hàng','mob-bank','secondary'),'mob-bank');
}
function mobileReceiptItem(label,value){return '<div class="mob-receipt-line"><span>'+label+'</span><strong>'+value+'</strong></div>'}
function mobileConfirmPage(){
 const g=mobileCheckTransfer(resident,earnedCoins(),mobileDraft);
 if(!g.ok){mobileRoute='transfer';return mobileTransferPage()}
 return mobileFrame('Xác nhận chuyển','<div class="mob-paper mob-confirm"><span class="mob-person '+g.peer.tone+'">'+safeText(g.peer.initial)+'</span><small>Chuyển đến</small><h2>'+safeText(g.peer.name)+'</h2><span class="mob-sub">BCN #'+safeText(g.peer.id)+'</span><div class="mob-confirm-amount">'+mobileCoin(g.amount)+'</div><hr>'+mobileReceiptItem('Số dư hiện tại',mobileCoin(g.before))+mobileReceiptItem('Số dư sau chuyển',mobileCoin(g.after))+mobileReceiptItem('Phí giao dịch','0 BCN')+(mobileDraft.note?mobileReceiptItem('Nội dung',safeText(mobileDraft.note)):'')+'</div>'+mobileBtn('Xác nhận chuyển '+mobileCoin(g.amount),'mob-transfer-commit')+'<p class="mob-footnote">Coin chỉ được trừ sau khi bạn xác nhận. Hãy kiểm tra lại người nhận.</p>','mob-transfer-back');
}
function mobileSuccessPage(){
 const e=mobileReceipt;if(!e)return mobileBankHome();
 return mobileFrame('Biên nhận','<div class="mob-paper mob-confirm"><span class="mob-success">'+icon('check')+'</span><h2>Chuyển coin thành công!</h2><div class="mob-confirm-amount">'+mobileCoin(Math.abs(e.amount))+'</div><hr>'+mobileReceiptItem('Người nhận',safeText(e.toName)+' · #'+e.to)+mobileReceiptItem('Có thể chuyển còn lại',mobileCoin(e.after))+mobileReceiptItem('Thời gian',mobileDate(e.postedAt))+mobileReceiptItem('Mã giao dịch',safeText(e.id))+(e.note?mobileReceiptItem('Nội dung',safeText(e.note)):'')+'</div>'+mobileBtn('Về ngân hàng','mob-bank')+mobileBtn('Xem lịch sử giao dịch','mob-history','secondary'),'mob-bank');
}
function mobileTransactions(){return mobileHistory(resident,freelanceLedger,id=>jobById(id)?.title||'Công việc đã hoàn thành')}
function mobileTxnPage(){
 const t=mobileTransactions().find(t=>t.id===mobileTxnID);if(!t)return mobileHistoryPage();
 return mobileFrame('Chi tiết giao dịch','<div class="mob-paper mob-confirm"><span class="mob-row-icon '+(t.amount>0?'mint':'peach')+'">'+icon(t.amount>0?'coin':'wallet')+'</span><h2>'+safeText(t.label)+'</h2><div class="mob-confirm-amount '+(t.amount<0?'debit':'')+'">'+(t.amount>=0?'+':'−')+mobileCoin(Math.abs(t.amount))+'</div><hr>'+mobileReceiptItem('Trạng thái',t.status==='pending'?'Chờ xác nhận':'Thành công')+mobileReceiptItem('Mã giao dịch',safeText(t.id||'—'))+mobileReceiptItem('Thời gian',t.postedAt?mobileDate(t.postedAt):'Chưa lưu thời gian')+(t.to?mobileReceiptItem('Mã người nhận','#'+safeText(t.to)):'')+(t.note?mobileReceiptItem('Nội dung',safeText(t.note)):'')+'</div>','mob-history-back');
}
function mobileHistoryPage(){
 const list=mobileTransactions().filter(t=>mobileHistoryFilter==='all'||(mobileHistoryFilter==='in'?t.amount>0:t.amount<0));
 return mobileFrame('Lịch sử giao dịch','<div class="mob-mini-balance"><span>Số dư hiện tại</span><strong>'+mobileCoin(walletBalance())+'</strong></div><div class="mob-tabs">'+[['all','Tất cả'],['in','Thu'],['out','Chi']].map(([v,l])=>'<button data-action="mob-history-filter" data-id="'+v+'" class="'+(v===mobileHistoryFilter?'active':'')+'" aria-pressed="'+(v===mobileHistoryFilter)+'">'+l+'</button>').join('')+'</div><div class="mob-list">'+(list.length?list.map(t=>'<button class="mob-txn" data-action="mob-txn" data-id="'+safeText(t.id||'')+'"><span class="mob-txn-dot '+(t.amount>=0?'credit':'debit')+'">'+(t.amount>=0?'↙':'↗')+'</span><span class="mob-txn-text"><strong>'+safeText(t.label)+'</strong><small>'+(t.status==='pending'?'Đang chờ · ':'')+(t.postedAt?mobileDate(t.postedAt):'Giao dịch trước đây')+'</small></span><b class="'+(t.amount>=0?'credit':'debit')+'">'+(t.amount>=0?'+':'−')+mobileCoin(Math.abs(t.amount))+'</b></button>').join(''):'<div class="mob-empty">Chưa có giao dịch '+(mobileHistoryFilter==='in'?'thu':mobileHistoryFilter==='out'?'chi':'')+'.</div>')+'</div>','mob-bank');
}
function mobileRanksPage(){
 const ranks=mobileRanks(resident,earnedCoins()),my=ranks.findIndex(p=>p.self)+1;
 return mobileFrame('Xếp hạng tài chính','<div class="mob-ranking-banner"><span>'+icon('trophy')+'</span><div><small>Hạng của bạn</small><h2>'+(my?'#'+my:'—')+'</h2><p>'+mobileCoin(BankUI.coin(accountNow()))+'</p></div></div><p class="mob-help">Xếp theo số dư tài khoản BCN</p>'+bankDirectoryStatus()+'<div class="mob-list">'+ranks.map((p,i)=>'<div class="mob-rank-row '+(p.self?'is-me':'')+'"><b class="mob-rank-number">'+(i+1)+'</b><span class="mob-person '+p.tone+'">'+safeText(p.initial)+'</span><span><strong>'+safeText(p.name)+(p.self?' <small>(Bạn)</small>':'')+'</strong><small>#'+safeText(p.id)+'</small></span><b>'+mobileCoin(p.balance)+'</b></div>').join('')+'</div><p class="mob-footnote">Số dư không phản ánh năng lực hay thành tích học tập.</p>','mob-bank');
}
function mobileProfilePage(){
 const courses=academyEnrollments(resident).map(e=>academyCourse(e.courseId)).filter(Boolean),done=freelanceJobs.filter(j=>j.status==='done');
 return mobileFrame('Hồ sơ cư dân','<div class="mob-profile-card" style="'+accountCardStyle()+'"><div class="mob-profile-top"><span class="mob-person peach">'+accountAvatar()+'</span><div><small>THẺ CƯ DÂN BCN</small><h2>Minh An</h2><p>BCN #014</p><p class="account-student-id">MSSV: '+accountStudentId()+'</p></div>'+icon('card')+'</div><div class="mob-profile-foot"><span>BCN City · Khu phố Mộc</span><strong>'+(resident.claimed?'Đã xác nhận':'Chờ nhập cư')+'</strong></div></div>'+'<div class="mob-section-title">Hành trình tại thành phố</div><div class="mob-profile-stats"><div><span>'+icon('book')+'</span><b>'+courses.length+'</b><small>Khóa đã đăng ký</small></div><div><span>'+icon('briefcase')+'</span><b>'+done.length+'</b><small>Job đã hoàn thành</small></div></div><div class="mob-section-title">Học viện</div><div class="mob-paper mob-profile-list">'+(courses.length?courses.map(c=>'<div>'+icon('book')+' <strong>'+safeText(c.name)+'</strong><small>Đã ghi danh</small></div>').join(''):'<p>Chưa ghi danh khóa học nào.</p>')+'</div><div class="mob-section-title">Sản phẩm đã nghiệm thu</div><div class="mob-paper mob-profile-list">'+(done.length?done.map(j=>'<div>'+icon('check')+' <strong>'+safeText(j.title)+'</strong></div>').join(''):'<p>Chưa có sản phẩm được nghiệm thu.</p>')+'</div>'+enterpriseProfile()+mobileRow('settings','Đăng xuất','Trở về màn hình đăng nhập','logout','peach'),'resident-phone','profile');
}
function mobileNewsPage(){
 const list=mobileNewsSorted(resident),n=mobileUnread(resident);
 return mobileFrame('Tin thành phố','<div class="mob-news-brand">'+mobileArt('news')+'<div><b>BCN City</b><small>Thông tin từ thành phố</small></div>'+(n?'<span class="mob-unread-count">'+n+' chưa đọc</span>':'<span class="mob-tag">Đã đọc hết</span>')+'</div><div class="mob-section-title">Thông báo mới nhất</div><div class="mob-news-list">'+list.map(n=>'<button class="mob-news-row '+(n.read?'':'unread')+'" data-action="mob-news-detail" data-id="'+safeText(n.id)+'"><div class="mob-news-meta"><span>'+safeText(n.category)+'</span><small>'+mobileDate(n.at)+'</small></div><strong>'+(!n.read?'<i class="mob-red-dot"></i>':'')+safeText(n.title)+'</strong><p>'+safeText(n.body[0])+'</p><div class="mob-news-bottom"><small>'+(!n.read?'Chưa đọc':'Đã đọc')+'</small><span>›</span></div></button>').join('')+'</div>','resident-phone','news');
}
function mobileNewsDetailPage(){
 const n=resident.cityNews.find(x=>x.id===mobileNewsID);if(!n)return mobileNewsPage();
 return mobileFrame('Tin thành phố','<div class="mob-paper mob-news-detail"><div class="mob-news-brand">'+mobileArt('news')+'<div><b>'+safeText(n.sender)+'</b><small>'+mobileDate(n.at)+'</small></div></div><span class="mob-tag">'+safeText(n.category)+'</span><h2>'+safeText(n.title)+'</h2>'+n.body.map(t=>'<p>'+safeText(t)+'</p>').join('')+'<div class="mob-read-status">'+icon('check')+' Đã đọc</div></div>'+mobileBtn('Tất cả thông báo','mob-news','secondary'),'mob-news','news');
}
function mobileApp(){return ({bank:mobileBankHome,transfer:mobileTransferPage,confirm:mobileConfirmPage,pending:mobilePendingPage,success:mobileSuccessPage,history:mobileHistoryPage,txn:mobileTxnPage,ranks:mobileRanksPage,profile:mobileProfilePage,news:mobileNewsPage,newsDetail:mobileNewsDetailPage,settings:roomSettingsPage}[mobileRoute]||mobileBankHome)()}
function mobileOpen(route,rerender=false){mobileRoute=route;if(rerender){currentModal='phone-app';syncUnread();render()}else showModal('phone-app');modal.querySelector('.mob-nav h1')?.focus({preventScroll:true});if(['bank','transfer','ranks','history'].includes(route))BankUI.load()}
function mobileUpdateForm(){
 if(currentModal!=='phone-app'||mobileRoute!=='transfer')return;
 const to=document.getElementById('mobTo'),amount=document.getElementById('mobAmount'),note=document.getElementById('mobNote');
 if(!to||!amount||!note)return;
 mobileDraft={to:to.value,amount:amount.value,note:note.value};const g=mobileCheckTransfer(resident,earnedCoins(),mobileDraft);
 document.getElementById('mobError').textContent=g.ok?'':g.error;
 document.getElementById('mobAfter').textContent=g.ok?mobileCoin(g.after):'—';const available=document.getElementById('mobAvailable');if(available)available.textContent=mobileCoin(BankUI.available());
 modal.querySelector('[data-action="mob-transfer-review"]').disabled=!g.ok;
}
document.addEventListener('input',e=>{if(['mobTo','mobAmount','mobNote'].includes(e.target.id))mobileUpdateForm()});
document.addEventListener('change',e=>{if(e.target.id==='mobTo')mobileUpdateForm()});
function handleMobileAction(act,b){
 if(act==='wallet'||act==='mob-bank'||act==='app-preview'&&b.dataset.app==='Ngân hàng'){mobileOpen('bank');return true}
 if(act==='profile'||act==='app-preview'&&['Hồ sơ cư dân','Hồ sơ năng lực'].includes(b.dataset.app)){mobileOpen('profile');return true}
 if(act==='mob-news'||act==='app-preview'&&b.dataset.app==='Tin thành phố'){mobileOpen('news');return true}
 switch(act){
 case 'mob-transfer':mobileDraft={to:'',amount:'',note:''};mobileOpen('transfer');break;
 case 'mob-transfer-back':mobileOpen('transfer');break;
 case 'mob-transfer-review':{mobileUpdateForm();if(BankUI.check(mobileDraft).ok)mobileOpen('confirm');break}
 case 'mob-transfer-commit':if(mobileRoute==='confirm')BankUI.commit();break;
 case 'mob-bank-refresh':BankUI.load(true);break;
 case 'mob-bank-pending':mobileOpen('pending');break;
 case 'mob-bank-retry':BankUI.commit(true);break;
 case 'mob-history':mobileHistoryFilter='all';mobileOpen('history');break;
 case 'mob-history-back':mobileOpen('history');break;
 case 'mob-history-filter':mobileHistoryFilter=b.dataset.id;mobileOpen('history');break;
 case 'mob-txn':mobileTxnID=b.dataset.id;mobileOpen('txn');break;
 case 'mob-ranks':mobileOpen('ranks');break;
 case 'mob-news-detail':if(mobileReadNews(resident,b.dataset.id)){mobileNewsID=b.dataset.id;mobileOpen('newsDetail',true)}break;
 case 'mob-publish-news':mobilePublishNews(resident);dismissModal(()=>{syncUnread();render();notify('Tin mới từ thành phố · Kiểm tra điện thoại.')});break;
 default:return false;
 }return true;
}

function showModal(mode, afterPhoneExit=false){
 if(GameMotion.closing()){
    if(mode===currentModal&&!afterPhoneExit)return;
    GameMotion.cancelExit();
 }
 // A phone app may open a separate game panel (e.g. calendar). Slide the phone
 // away first, but retain phoneSession until the final modal is dismissed.
 if(!afterPhoneExit&&!GameMotion.isPhoneMode(mode)&&GameMotion.exitPhone(modal,overlay,()=>showModal(mode,true)))return;
 const previousMotion=GameMotion.beforeShow(modal,overlay);
 if(mode!=='work'){osStopTimer();osStopWallpaper();}
 modal.classList.remove("phone-shell","calendar-shell","quest-shell","pc-shell","intro-shell","notice-shell","academy-shell","academy-small","ac-talk-shell","catalog-board","market-shell","enterprise-shell","room-shell","mem-shell","life-shell","life-motion-off","life-motion-paused","temple-shell","learning-shell","task-shell","friends-shell","kitchen-shell","wb-shell","k-small");overlay.classList.remove("phone-open","pc-open","intro-open","ac-talk-open","catalog-open","market-open","enterprise-open","room-open","mem-open","life-open","temple-open","kitchen-open");currentModal=mode;if(mode==="phone"&&!phoneSession){phoneSession=true;document.dispatchEvent(new CustomEvent("dashboard:change",{detail:{open:true}}))}overlay.classList.add("open");overlay.setAttribute("aria-hidden","false");let html='';
// Máy tính có shell riêng. Dùng chính resizeGame của Room/City trước khi
// khởi động hiệu ứng; không đi qua các nhánh modal hướng dẫn/điện thoại.
if(mode==="work"){
 modal.classList.add("pc-shell");overlay.classList.add("pc-open");
 try{modal.innerHTML=pcHome()}
 catch(error){
  console.error('BCN OS: lỗi dựng desktop',error);
  modal.innerHTML='<div class="os-wallpaper" aria-hidden="true"></div><section class="os-window" aria-label="Máy tính"><div class="os-window-bar"><div><strong>BCN OS</strong></div><button data-action="close" aria-label="Về phòng">'+icon('close')+'</button></div><div class="os-window-body"><section class="os-section os-error-panel">'+osEmpty('monitor','Máy tính chưa tải được','Thử mở lại hoặc quay về phòng.','os-retry','','Thử lại')+'</section></div></section>';
 }
 resizeGame();
 GameMotion.afterShow(modal,overlay,previousMotion,stage);
 osAfterRender();renderUnread();return;
}
if(mode.startsWith('kitchen-')||mode.startsWith('coastal-')){modal.classList.add('kitchen-shell');overlay.classList.add('kitchen-open');modal.innerHTML=mode.startsWith('kitchen-')?kitchenModal(mode):coastalModal(mode);if(mode.startsWith('kitchen-'))kitchenAfterRender(mode);GameMotion.afterShow(modal,overlay,previousMotion,stage);return}
let tutorial=mode==='temple-wish'?templeWishModal():mode.startsWith('room-life-')?lifePanel(mode):mode==='room-memories'?memModal():mode==='room-object'?roomDialogue():mode==='enterprise-terminal'?enterprisePanel():mode==='enterprise-message'?enterpriseMessagePage():mode==='phone-app'?mobileApp():mode==='market-counter'?marketCounter():mode.startsWith('academy-')&&mode!=='academy-talk'?academyBoard(mode):academyModal(mode)??tutorialModal(mode);
if(tutorial!==null){
  html=tutorial;
  if(mode==='temple-wish'){modal.classList.add('temple-shell');overlay.classList.add('temple-open')}else if(mode.startsWith('room-life-')){modal.classList.add('life-shell');overlay.classList.add('life-open')}else if(mode==='room-memories'){modal.classList.add('mem-shell');overlay.classList.add('mem-open')}else if(mode==='room-object'){modal.classList.add('room-shell');overlay.classList.add('room-open')}else if(mode==='enterprise-terminal'){modal.classList.add('enterprise-shell');overlay.classList.add('enterprise-open')}else if(mode==="academy-talk"){modal.classList.add("ac-talk-shell");overlay.classList.add("ac-talk-open")}else if(mode.startsWith("academy-")){modal.classList.add("catalog-board");overlay.classList.add("catalog-open")}else if(mode==="market-counter"){modal.classList.add("market-shell");overlay.classList.add("market-open")}
  if(['phone','resident-inbox','resident-welcome','phone-app','enterprise-message'].includes(mode)){modal.classList.add('phone-shell');overlay.classList.add('phone-open')}
  if(['resident-intro','resident-rent-talk'].includes(mode)){modal.classList.add('intro-shell');overlay.classList.add('intro-open')}
  if(['resident-notice','resident-pay'].includes(mode))modal.classList.add('notice-shell');
}
else if(mode==="feedback"){unread=false;html=header("Phản hồi từ Café Mộc","mail")+'<div class="modal-body"><span class="badge" style="justify-self:start">'+(submitted?"Đã gửi bản sửa":"Cần chỉnh sửa")+'</span>'+inner("Điểm tốt","Bố cục và màu sắc phù hợp với quán.")+inner("Điều cần chỉnh sửa","Nút đặt bàn chưa đủ nổi bật. Hãy thử đặt CTA chính ở khu vực đầu trang và kiểm tra trên màn hình nhỏ.")+(submitted?'<button class="btn" data-action="work">Xem trạng thái</button>':'<label class="small" for="submissionInput">Link bản nộp sửa (mô phỏng)</label><input id="submissionInput" class="input-like" placeholder="Dán link Figma hoặc sản phẩm…"/><button class="btn" data-action="submit">Nộp bản chỉnh sửa</button>')+'</div>'}
else if(mode==="admin-tasks"){modal.classList.add("task-shell");html=AdminTasks.panel()}
else if(mode==="room-learning"){modal.classList.add("learning-shell");html=LearningShelf.panel()}
else if(mode==="friends"){modal.classList.add("friends-shell");html=FriendVisits.panel()}
else if(mode==="calendar"){modal.classList.add("calendar-shell");html=calendarHome().replace(/<div class="cal-pending">[\s\S]*?<\/div><\/aside>/,"</aside>")}
else if(mode==="quest"){modal.classList.add("quest-shell");html=questDetail()}
else if(mode==="map"){html=header("Ra thành phố","map")+'<div class="modal-sub">Chọn địa điểm bạn muốn đến.</div><div class="modal-body"><div class="map-list">'+[["book","Học viện"],["briefcase","Khu doanh nghiệp"],["trophy","Đấu trường"],["shop","Khu thương mại"]].map(([ic,t])=>'<button data-action="destination" data-destination="'+t+'">'+icon(ic)+t+'</button>').join("")+'</div></div>'}
else if(mode==="wallet"){html=header("Tài khoản ngân hàng","wallet")+'<div class="modal-body"><div class="inner-card"><span class="small">Số dư hiện tại</span><div class="wallet-total">'+walletBalance()+' BCN</div><div class="wallet-line"><span>Khoản khởi tạo cư dân</span><strong style="color:#39786e">+40 BCN</strong></div>'+freelanceLedger.map(t=>'<div class="wallet-line"><span>'+jobById(t.jobId).title+'</span><strong style="color:#39786e">+'+t.amount+' BCN</strong></div>').join("")+'</div>'+inner("Chi phí sinh hoạt","20 BCN trong tuần có thu nhập. Không trừ coin nếu tuần không có thu nhập.")+'</div>'}
else if(mode==="profile"){html=header("Thẻ cư dân","user")+'<div class="modal-body"><div class="inner-card row"><div class="avatar">'+accountAvatar()+'</div><div><strong>Minh An</strong><p>BCN#014 · Cư dân mới</p></div></div>'+inner("Hồ sơ cư dân","Chưa có sản phẩm được nghiệm thu. Hoàn thành công việc đầu tiên để cập nhật hồ sơ.")+'</div>'}
modal.innerHTML=html;if(mode.startsWith('room-life-'))lifeMotionRefresh();GameMotion.afterShow(modal,overlay,previousMotion,stage);modal.querySelector(".close-btn")?.focus({preventScroll:true});renderUnread();}
function renderUnread(){layout.querySelectorAll(".dot").forEach(elem=>{if(!unread)elem.remove()})}
function closeModal(){osStopTimer();osStopWallpaper();osDrawer=false;if(typeof wbHideTip==='function'){wbHideTip();wbDragEnd();wbKnobDrag=null;clearInterval(kTimer)}GameMotion.clear(modal,overlay);const restorePCFocus=currentModal==='work'&&sceneName()==='room';const restoreTempleFocus=currentModal==='temple-wish'&&templeScene;const restoreRoomFocus=(["room-object","room-memories"].includes(currentModal)||currentModal?.startsWith("room-life-"))&&roomFocusKey;modal.classList.remove("phone-shell","calendar-shell","quest-shell","pc-shell","intro-shell","notice-shell","academy-shell","academy-small","ac-talk-shell","catalog-board","market-shell","enterprise-shell","room-shell","mem-shell","life-shell","life-motion-off","life-motion-paused","temple-shell","learning-shell","task-shell","friends-shell","kitchen-shell","wb-shell","k-small");overlay.classList.remove("phone-open","pc-open","intro-open","ac-talk-open","catalog-open","market-open","enterprise-open","room-open","mem-open","life-open","temple-open","kitchen-open");currentModal=null;overlay.classList.remove("open");overlay.setAttribute("aria-hidden","true");if(phoneSession){phoneSession=false;document.dispatchEvent(new CustomEvent("dashboard:change",{detail:{open:false}}))}if(restorePCFocus)requestAnimationFrame(()=>{if(!currentModal)layout.querySelector('[data-action=room-inspect][data-id=computer]')?.focus({preventScroll:true})});if(restoreTempleFocus)requestAnimationFrame(()=>{if(!currentModal&&templeScene)layout.querySelector('[data-action="temple-wish"]')?.focus({preventScroll:true})});if(restoreRoomFocus)requestAnimationFrame(()=>{if(!currentModal)layout.querySelector('[data-action="room-inspect"][data-id="'+restoreRoomFocus+'"]')?.focus({preventScroll:true})})}
function dismissModal(after){
 const finish=()=>{closeModal();if(after)after()};
 if(!GameMotion.exitPhone(modal,overlay,finish))finish();
}
function notify(text){const el=document.getElementById("toast");el.textContent=text;el.classList.add("visible");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove("visible"),2600)}
document.addEventListener("click",e=>{if(e.target.closest?.("[data-action=schedule-alarm]")){ScheduleAlarm.click();return}if(SceneTransition.busy()||GameMotion.closing())return;const b=e.target.closest("button, .member-card[data-action]");if(!b)return;if(FriendVisits.active()||b.dataset.action?.startsWith("friend-")){if(FriendVisits.handle(b.dataset.action||"",b))return;}if(b.dataset.style){style=b.dataset.style;novelHidden=false;closeModal();render();return;}let act=b.dataset.action;if(!act)return;if(act==="test-add-day"){advanceTestDay();return;}if(AdminTasks.handle(act,b)||LearningShelf.handle(act,b)||skinHandle(act,b)||handleOSAction(act,b))return;if(handleCoastalAction(act,b))return;if(act==="logout"){saveResident();localStorage.removeItem("isLoggedIn");localStorage.removeItem("currentUser");location.replace("../login/login.html");return;}if(act==="map"&&resident.chapter!=="done"){notify("Hãy hoàn thành phần chào mừng trước nhé.");return;}if(routeSceneAction(act,b))return;if(handleTempleAction(act,b))return;if(handlePetAction(act,b))return;if(handleRoomAction(act,b))return;if(handleEnterpriseAction(act,b))return;if(handleMobileAction(act,b))return;if(handleMarketAction(act,b))return;if(handleAcademyAction(act,b))return;if(handleCityAction(act,b))return;if(handleResidentAction(act,b))return;if(!resident.claimed&&["work","calendar","map"].includes(act)){notify("Hãy nhận bưu phẩm trên điện thoại trước nhé.");return;}if(handleFreelanceAction(act,b))return;if(act==="toggle-time"){cycleSceneTime()}else if(act==="close"||act==="home"){dismissModal()}else if(act==="hide-dialog"){novelHidden=true;render()}else if(act==="app-preview"&&b.dataset.app==="Lịch cá nhân"){showModal("calendar")}else if(act==="quest-open"){selectedQuest=b.dataset.id;let x=quests.find(q=>q.id===selectedQuest);if(x){selectedDate=x.date;calendarDate=fromKey(x.date);calendarDate.setDate(1);}showModal("quest")}else if(act==="cal-select"){selectedDate=b.dataset.date;calendarDate=fromKey(selectedDate);calendarDate.setDate(1);showModal("calendar")}else if(act==="cal-prev"||act==="cal-next"){calendarDate=new Date(calendarDate.getFullYear(),calendarDate.getMonth()+(act==="cal-prev"?-1:1),1);selectedDate=dayKey(calendarDate);showModal("calendar")}else if(act==="cal-today"){selectedDate=DEMO_TODAY;calendarDate=fromKey(DEMO_TODAY);calendarDate.setDate(1);showModal("calendar")}else if(act==="coordination"){coordinationSent=true;showModal("quest");notify("Đã ghi nhận yêu cầu điều phối (mô phỏng).")}else if(act==="app-preview"){let t=document.getElementById("phoneAppToast");if(t){t.textContent=b.dataset.app+" · giao diện minh họa";t.classList.add("show");clearTimeout(window.appTimer);window.appTimer=setTimeout(()=>t.classList.remove("show"),1800);}}else if(act==="phone-tab"){phoneTab=b.dataset.tab;showModal("phone")}else if(act==="submit"){const val=document.getElementById("submissionInput")?.value.trim();if(!val){notify("Hãy nhập link sản phẩm trước khi nộp.");return;}submitted=true;unread=false;currentModal=null;closeModal();render();notify("Đã lưu bản nộp mô phỏng. Chưa cộng coin.")}else if(act==="destination"){notify("Đã chọn "+b.dataset.destination+". Demo chỉ mô phỏng căn phòng.");closeModal()}else if(["phone","work","feedback","calendar","map","wallet","profile"].includes(act)){showModal(act)}});
overlay.addEventListener("click",e=>{if(e.target===overlay&&!SceneTransition.busy())dismissModal()});document.addEventListener("keydown",e=>{if(SceneTransition.busy()||GameMotion.closing())return;if(e.key==="Escape"){if(document.querySelector("dialog.tut[open]"))return;if(FriendVisits.active()){if(currentModal)dismissModal();else moveScene("city");return;}if(osEscape()||skinEscape())return;if(WindowScene.active()){WindowScene.close();return;}if(currentModal==="room-memories"&&memUI.mode!=="view")memCancel();else dismissModal()}else if(["Enter"," "].includes(e.key)&&e.target.matches(".member-card[data-action]")){e.preventDefault();mobileOpen("profile")}});
const ENTERPRISE_BG="../city/assets/18f3e91043.jpg";
/* Uside simulation; all balances are integer virtual BCN. No external services. */
const USIDE_ROLES={
 intern:{name:'Thực tập sinh',pay:12,minutes:120,req:'Biết web cơ bản, sẵn sàng nhận góp ý.'},
 junior:{name:'Junior Developer',pay:25,minutes:180,req:'Có sản phẩm tự làm, giải thích được quyết định kỹ thuật.'},
 developer:{name:'Developer',pay:35,minutes:240,req:'Tự chịu trách nhiệm một tính năng từ đầu đến cuối.'},
 lead:{name:'Tech Lead',pay:40,minutes:300,req:'Có năng lực review và hướng dẫn người khác.'},
 director:{name:'Giám đốc',pay:40,minutes:300,req:'Chịu trách nhiệm nhân sự, dự án và ngân sách.'}
};
const USIDE_TASKS=[
 {id:'uside-ui',title:'Thiết kế màn hình đặt bàn',minutes:60,day:3,desc:'Tạo giao diện đặt bàn cho Café Mộc, có trạng thái thành công và lỗi. Nộp link bản xem được.',criteria:['Có luồng đặt bàn rõ ràng','Có trạng thái lỗi / thành công','Hiển thị tốt trên điện thoại']},
 {id:'uside-review',title:'Hoàn thiện bản responsive',minutes:60,day:5,desc:'Từ bản được review, sửa bố cục trên mobile và cung cấp link bản hoàn thiện.',criteria:['Không tràn giao diện mobile','Đã xử lý phản hồi','Link bản demo mở được']}
];
function usideInit(state){
 if(state.uside)return state.uside;
 const team=[['director','Khánh','director'],['lead','Linh','lead'],['j1','Thảo','junior'],['j2','Nam','junior'],['i1','Hà','intern']].map(([id,name,role])=>({id,name,role,start:1,end:4,contract:'seed-'+id,paidThrough:0}));
 return state.uside={week:1,balance:640,team,application:null,offer:null,serial:0,project:{status:'open',escrow:800,paid:0,stage:0},tasks:[],ledger:[{label:'Vốn vận hành ban đầu',amount:640,week:1}],messages:[],badges:[],promotion:null,history:[],opsPaid:0};
}
function usideActive(u){return u.team.filter(m=>m.start<=u.week&&m.end>=u.week)}
function usideMember(u){return usideActive(u).find(m=>m.id==='player')}
function usideReserve(u){
 const salary=u.team.reduce((s,m)=>s+Math.max(0,m.end-Math.max(m.start,u.week)+1)*USIDE_ROLES[m.role].pay,0);
 const pending=u.offer&&u.offer.status==='pending'?USIDE_ROLES[u.offer.role].pay*4:0;
 const last=Math.max(u.week-1,...u.team.map(m=>m.end),...(pending?[u.week+3]:[]));
 const ops=Math.max(0,last-u.week+1)*6;
 return {salary,pending,ops,total:salary+pending+ops,free:u.balance-salary-pending-ops};
}
function usideLog(u,label,amount){u.balance+=amount;u.ledger.unshift({label,amount,week:u.week})}
function usideMessage(u,title,body){u.messages.unshift({id:'uside-message-'+(++u.serial),title,body,read:false,week:u.week})}
function usideApply(u,role,motivation,link,minutes){
 if(usideMember(u)||u.offer?.status==='pending'||u.application?.status==='review')return 'Bạn đã có hồ sơ đang xử lý.';
 if(!['intern','junior'].includes(role))return 'Vị trí chưa mở.';
 if(!motivation.trim()||!Number.isFinite(minutes)||minutes<USIDE_ROLES[role].minutes)return 'Hãy nhập lý do và quỹ thời gian phù hợp.';
 if(role==='junior'&&!usideValidLink(link))return 'Junior cần link sản phẩm để đánh giá.';
 if(link&&!usideValidLink(link))return 'Link cần bắt đầu bằng http:// hoặc https://.';
 u.application={id:'a'+(++u.serial),role,motivation:motivation.trim(),link:link.trim(),minutes,status:'review'};return '';
}
function usideValidLink(s){try{const a=new URL(s);return ['https:','http:'].includes(a.protocol)&&!!a.hostname&&!a.username&&!a.password}catch{return false}}
function usideCanOffer(u,role){
 if(!USIDE_ROLES[role]||usideMember(u)||u.offer?.status==='pending')return 'Đã có hợp đồng hoặc thư mời.';
 const team=usideActive(u);if(team.length>=6)return 'Đội đã đủ 6 người.';
 if(role==='intern'&&(team.filter(x=>x.role==='intern').length>=2||!team.some(x=>x.role==='lead')))return 'Chưa có mentor đủ chỗ hướng dẫn.';
 const last=Math.max(u.week-1,...u.team.map(m=>m.end));const extraOps=Math.max(0,u.week+3-last)*6;
 if(usideReserve(u).free<USIDE_ROLES[role].pay*4+extraOps)return 'Quỹ khả dụng chưa đủ cho 4 kỳ lương.';
 return '';
}
function usideMakeOffer(u,role){
 const err=usideCanOffer(u,role);if(err)return err;
 u.offer={id:'o'+(++u.serial),role,start:u.week,end:u.week+3,status:'pending'};
 if(u.application?.status==='review')u.application.status='offered';
 usideMessage(u,'Thư mời làm việc · Uside Studio','Uside Studio mời bạn vào vị trí '+USIDE_ROLES[role].name+'. Hợp đồng 4 tuần, '+USIDE_ROLES[role].pay+' BCN/tuần. Mở sảnh doanh nghiệp để đọc và xác nhận.');
 return '';
}
function usideReject(u,reason){
 if(u.application?.status!=='review')return 'Không có hồ sơ chờ xét.';
 if(!reason.trim())return 'Hãy ghi góp ý để ứng viên có thể cải thiện.';
 u.application.status='rejected';u.application.feedback=reason.trim();
 usideMessage(u,'Kết quả ứng tuyển',reason.trim());return '';
}
function usideAccept(u){
 if(u.offer?.status!=='pending'||u.offer.start!==u.week)return 'Thư mời không còn hiệu lực.';
 if(usideMember(u))return 'Đã có hợp đồng.';
 const o=u.offer;u.team.push({id:'player',name:'Minh An',role:o.role,start:o.start,end:o.end,contract:'contract-'+o.id,paidThrough:o.start-1});
 o.status='accepted';if(u.application)u.application.status='accepted';u.promotion=null;
 usideMessage(u,'Chào mừng đến Uside Studio','Hợp đồng đã có hiệu lực. Đến bàn làm việc để xem nhiệm vụ; Linh sẽ hỗ trợ bạn.');
 return '';
}
function usideRenewTeam(u){
 if(usideActive(u).some(m=>m.id!=='player'))return 'Đội đang có hợp đồng, chưa đến kỳ gia hạn.';
 const old=u.team.filter(m=>m.id!=='player'&&m.end===u.week-1);
 if(old.length!==5)return 'Không có đội cần gia hạn.';
 const needed=old.reduce((sum,m)=>sum+USIDE_ROLES[m.role].pay*4,0)+Math.max(0,u.week+3-Math.max(u.week-1,...u.team.map(m=>m.end)))*6;
 if(usideReserve(u).free<needed)return 'Thiếu quỹ cho 4 tuần tiếp theo.';
 for(const m of old)u.team.push({...m,start:u.week,end:u.week+3,contract:'renew-'+m.id+'-'+u.week,paidThrough:u.week-1});return '';
}
function usideDecline(u){if(u.offer?.status!=='pending')return 'Không có thư mời.';u.offer.status='declined';if(u.application)u.application.status='declined';return ''}
function usideClaimProject(u){
 if(u.project.status!=='open'||u.project.escrow<320)return 'Dự án đã được nhận.';
 if(!usideActive(u).some(m=>m.role==='lead')||!usideActive(u).some(m=>m.role==='director'))return 'Cần giám đốc và Tech Lead đang có hợp đồng.';
 u.project.status='active';u.project.stage=1;u.project.escrow-=320;u.project.paid+=320;usideLog(u,'Café Mộc · tạm ứng dự án',320);return '';
}
function usideAssign(u,id,date){
 if(!usideMember(u)||u.project.status!=='active')return 'Cần hợp đồng và dự án đang hoạt động.';
 if(u.tasks.some(t=>t.id===id))return 'Nhiệm vụ đã được giao.';
 const def=USIDE_TASKS.find(t=>t.id===id);if(!def)return 'Nhiệm vụ không tồn tại.';
 if(id==='uside-review'&&!u.tasks.some(t=>t.id==='uside-ui'&&t.status==='done'))return 'Cần duyệt bản đầu tiên trước.';
 const member=usideMember(u);const already=u.tasks.filter(t=>t.week===u.week&&t.status!=='cancelled').reduce((s,t)=>s+t.minutes,0);
 if(already+def.minutes>USIDE_ROLES[member.role].minutes)return 'Khối lượng tuần này vượt cam kết hợp đồng.';
 u.tasks.push({...def,date,week:u.week,status:'offered',owner:'player'});usideMessage(u,'Nhiệm vụ mới',def.title+' · Hạn '+date.split('-').reverse().join('/')+'. Xác nhận nếu đủ thời gian.');return '';
}
function usideAcceptTask(u,id){const t=u.tasks.find(x=>x.id===id);if(!usideMember(u)||t?.status!=='offered')return 'Không có nhiệm vụ chờ nhận.';t.status='active';return ''}
function usideSubmit(u,id,link){
 const t=u.tasks.find(x=>x.id===id);if(!usideMember(u)||!t||!['active','revision'].includes(t.status))return 'Nhiệm vụ chưa sẵn sàng nộp.';
 if(!usideValidLink(link))return 'Hãy nhập link http(s) hợp lệ.';
 t.link=link.trim();t.status='review';return '';
}
function usideReview(u,id,approve,feedback){
 const t=u.tasks.find(x=>x.id===id);if(!t||t.status!=='review')return 'Chưa có sản phẩm để review.';
 if(!feedback.trim())return 'Cần phản hồi cụ thể cho thành viên.';
 t.feedback=feedback.trim();t.status=approve?'done':'revision';
 if(approve&&!u.badges.includes(t.id))u.badges.push(t.id);
 usideMessage(u,approve?'Sản phẩm được duyệt':'Yêu cầu chỉnh sửa',t.title+' — '+t.feedback);return '';
}
function usideCustomerRelease(u){
 const p=u.project;if(p.status!=='active')return 'Không có dự án chờ nghiệm thu.';
 const id=p.stage===1?'uside-ui':'uside-review';if(!u.tasks.some(t=>t.id===id&&t.status==='done'))return 'Sản phẩm giai đoạn này chưa được duyệt.';
 const a=p.stage===1?320:160;if(p.escrow<a)return 'Quỹ ký quỹ không đủ.';
 p.escrow-=a;p.paid+=a;usideLog(u,p.stage===1?'Café Mộc · nghiệm thu bản đầu':'Café Mộc · quyết toán',a);p.stage++;
 if(p.stage===3){p.status='done';usideMessage(u,'Dự án Café Mộc hoàn thành','Khách hàng đã nghiệm thu. Hồ sơ của bạn ghi nhận các sản phẩm đã được review.')}
 return '';
}
function usidePromote(u){
 const m=usideMember(u);if(!m||m.role!=='intern'||u.badges.length<2||u.promotion)return 'Cần 2 sản phẩm được duyệt và đang là thực tập sinh.';
 u.promotion={role:'junior',effective:m.end+1};usideMessage(u,'Đề xuất thăng tiến','Bạn đạt điều kiện xét Junior. Mức lương mới chỉ có hiệu lực khi bạn ký hợp đồng mới và quỹ đủ.');return '';
}
function usideTerminate(u,reason){
 const m=usideMember(u);if(!m)return 'Không có hợp đồng đang hiệu lực.';
 if(!reason.trim())return 'Hãy ghi lý do kết thúc hợp đồng.';
 m.end=u.week;m.exitReason=reason.trim();u.promotion=null;
 usideMessage(u,'Thông báo kết thúc hợp đồng','Hợp đồng kết thúc sau kỳ lương tuần '+u.week+'. Lý do: '+m.exitReason+'. Lương tuần hiện tại và hồ sơ sản phẩm được giữ.');return '';
}
function usidePayroll(state){
 const u=usideInit(state);const team=usideActive(u);if(!team.length)return 'Không có hợp đồng đến kỳ lương.';
 const wages=team.reduce((s,m)=>s+(m.paidThrough<u.week?USIDE_ROLES[m.role].pay:0),0);if(u.balance<wages+6)return 'Quỹ không đủ; dừng thanh toán, không mất lương đã cam kết.';
 if(u.offer?.status==='pending'){u.offer.status='expired';if(u.application)u.application.status='expired'}
 for(const m of team){if(m.paidThrough>=u.week)continue;const pay=USIDE_ROLES[m.role].pay;usideLog(u,'Lương tuần '+u.week+' · '+m.name,-pay);m.paidThrough=u.week;
   if(m.id==='player'){const key='uside-salary-'+m.contract+'-'+u.week;if(!state.ledger.some(t=>t.id===key)){state.ledger.push({id:key,label:'Uside Studio · Lương tuần '+u.week,amount:pay,postedAt:GameTestClock.now()});usideMessage(u,'Lương đã về ví','Uside Studio đã chuyển '+pay+' BCN vào ngân hàng của bạn cho tuần '+u.week+'.')}}
 }
 usideLog(u,'Chi phí vận hành tuần '+u.week,-6);u.opsPaid+=6;
 for(const m of team.filter(x=>x.end===u.week)){u.history.push({name:m.name,role:m.role,end:m.end,reason:m.exitReason||'Hết kỳ hợp đồng'});if(m.id==='player'){for(const t of u.tasks)if(!['done','cancelled'].includes(t.status))t.status='cancelled';usideMessage(u,'Hợp đồng hết hiệu lực','Bạn có thể ứng tuyển hoặc nhận đề xuất hợp đồng tiếp theo. Sản phẩm đã duyệt vẫn nằm trong hồ sơ.')}}
 u.week++;return '';
}


let enterpriseScene=q.get('scene')==='enterprise',usideRole='resident',usideTab='welcome',usidePosition='intern',usideSelectedTask='',usideMessageID='',usideError='',usideConfirm='';
function EU(){return usideInit(resident)}
const eEsc=s=>safeText(s??''),eCoin=n=>Number(n).toLocaleString('vi-VN')+' BCN';
const eStatus={offered:'Chờ xác nhận',active:'Đang làm',review:'Chờ review',revision:'Cần chỉnh sửa',done:'Đã nghiệm thu',cancelled:'Đã hủy'};
const eAppStatus={review:'Đang xét hồ sơ',offered:'Đã gửi thư mời',accepted:'Đã ký hợp đồng',rejected:'Cần cải thiện',declined:'Đã từ chối thư mời',expired:'Thư mời hết hạn'};
function eBtn(label,act,id='',opts=''){return '<button class="ent-button '+opts+'" data-action="ent-'+act+'" '+(id?'data-id="'+eEsc(id)+'"':'')+'>'+label+'</button>'}
function ePill(s,style=''){return '<span class="ent-pill '+style+'">'+eEsc(s)+'</span>'}
function eHead(title,desc=''){return '<div class="ent-section-heading"><h2>'+title+'</h2>'+(desc?'<p>'+desc+'</p>':'')+'</div>'}
function eEmpty(title,desc,button=''){return '<div class="ent-empty"><span class="ent-empty-icon">'+icon('briefcase')+'</span><h3>'+title+'</h3><p>'+desc+'</p>'+button+'</div>'}
function eField(label,id,placeholder,textarea=false,value=''){return '<label class="ent-field"><span>'+label+'</span>'+(textarea?'<textarea id="'+id+'" rows="3" placeholder="'+placeholder+'">'+eEsc(value)+'</textarea>':'<input id="'+id+'" placeholder="'+placeholder+'" value="'+eEsc(value)+'">')+'</label>'}
function eCard(title,body,cls=''){return '<section class="ent-card '+cls+'"><h3>'+title+'</h3>'+body+'</section>'}
function eMemberRow(m){return '<div class="ent-person"><span class="ent-avatar '+(m.role==='lead'?'violet':m.role==='intern'?'peach':'mint')+'">'+eEsc(m.name.slice(0,2).toUpperCase())+'</span><div><b>'+eEsc(m.name)+(m.id==='player'?' (bạn)':'')+'</b><small>'+USIDE_ROLES[m.role].name+'</small></div><div class="ent-person-pay">'+eCoin(USIDE_ROLES[m.role].pay)+'<small>/ tuần</small></div></div>'}
function eDateFor(day){let d=fromKey(GameTestClock.anchorDay());d.setDate(d.getDate()+((EU().week-1)*7)+day);return dayKey(d)}
function eTaskQuest(t){return {id:t.id,title:t.title,source:'Uside Studio · Café Mộc',type:'flex',date:t.date,minutes:t.minutes,priority:'high',status:t.status==='revision'?'active':t.status,ic:'monitor',reward:null,objectives:t.criteria,detail:t.desc+' · Mở Khu doanh nghiệp để nộp link và xem phản hồi.'}}
function eSyncQuest(t){let old=quests.findIndex(q=>q.id===t.id);if(['active','revision','review','done'].includes(t.status)){let x=eTaskQuest(t);if(old>=0)quests[old]=x;else quests.push(x)}else if(t.status==='cancelled'&&old>=0)quests.splice(old,1)}
function eCheckCapacity(t){
 const start=eDateFor(0),cap={};for(let i=0;i<7;i++){const d=eDateFor(i);cap[d]=demoCapacity[dayKey(new Date(2027,0,4+i))]??90}
 const active=capacityQuests().filter(x=>x.id!==t.id&&x.date<=eDateFor(6)&&(x.type==='flex'||x.date>=start));
 return checkOffer({today:[start,DEMO_TODAY].sort().at(-1),capacity:cap,active,offer:eTaskQuest({...t,status:'active'})});
}
function eCompanyCard(){
 const u=EU(),m=usideMember(u),count=usideActive(u).length;
 return '<div class="ent-company-banner"><div class="ent-brand"><span class="ent-brand-mark">U<span>↗</span></span><div><small>BCN · NHÓM NÂNG CAO</small><h2>Uside Studio</h2><p>Thiết kế & phát triển sản phẩm web</p></div></div><div class="ent-company-badge">'+ePill('Đang hoạt động','green')+'<span>'+count+'/6 thành viên</span></div></div>';
}
function eWelcome(){
 const u=EU(),m=usideMember(u),a=u.application,p=u.project;
 return eCompanyCard()+'<div class="ent-welcome-grid"><section class="ent-card ent-intro"><h3>'+(m?'Chào buổi sáng, Minh An!':'Bắt đầu hành trình tại Uside')+'</h3><p>'+(m?'Bạn đang làm việc cùng đội thật. Hãy theo dõi công việc và phản hồi từ Tech Lead.':'Trải nghiệm môi trường làm phần mềm theo nhóm: ứng tuyển, nhận hợp đồng, làm dự án, được hướng dẫn và nhận lương bằng coin.')+'</p><div class="ent-process"><span><i>1</i>Ứng tuyển</span><span><i>2</i>Nhận thư mời</span><span><i>3</i>Làm dự án</span><span><i>4</i>Tiến bộ</span></div>'+eBtn(m?'Đến bàn làm việc':u.offer?.status==='pending'?'Đọc thư mời':a?.status==='review'?'Xem hồ sơ đang xét':'Xem vị trí đang tuyển','tab',m?'work':u.offer?.status==='pending'?'career':'jobs','primary')+'</section><section class="ent-card ent-notice"><h3>Thông tin từ văn phòng</h3><div class="ent-notice-line"><span class="ent-mini-icon peach">'+icon('briefcase')+'</span><div><b>'+(p.status==='open'?'Dự án mới: Café Mộc':p.status==='done'?'Café Mộc đã nghiệm thu':'Dự án Café Mộc đang chạy')+'</b><small>Đối tác thành phố · Web đặt bàn</small></div></div><div class="ent-notice-line"><span class="ent-mini-icon mint">'+icon('card')+'</span><div><b>'+(u.offer?.status==='pending'?'Bạn có thư mời!':m?'Hợp đồng đang hiệu lực':'Tuyển thực tập sinh')+'</b><small>'+(m?USIDE_ROLES[m.role].name+' · '+eCoin(USIDE_ROLES[m.role].pay)+'/tuần':'Cơ hội cho cư dân muốn phát triển')+'</small></div></div><div class="ent-notice-line"><span class="ent-mini-icon violet">'+icon('calendar')+'</span><div><b>Tuần làm việc '+u.week+'</b><small>Lương chuyển vào ví cuối tuần</small></div></div></section></div><div class="ent-secondary-company"><span class="ent-mini-icon muted">'+icon('monitor')+'</span><div><b>Uside Systems</b><small>Ứng dụng nội bộ & tự động hóa</small></div>'+ePill('Chưa mở tuyển')+'</div>';
}
function eJobs(){
 const u=EU(),m=usideMember(u),a=u.application;
 if(m)return eHead('Tuyển dụng','Bạn hiện có hợp đồng tại Uside Studio.')+eEmpty('Bạn đã là thành viên',USIDE_ROLES[m.role].name+' · Hợp đồng tuần '+m.start+'–'+m.end,eBtn('Xem hợp đồng','tab','career','primary'));
 const status=a?'<div class="ent-inline-note"><b>Hồ sơ của bạn: '+eEsc(eAppStatus[a.status]||a.status)+'</b>'+(a.feedback?'<p>'+eEsc(a.feedback)+'</p>':'')+(u.offer?.status==='pending'?eBtn('Mở thư mời','tab','career','primary'):'')+'</div>':'';
 const role=USIDE_ROLES[usidePosition];
 return eHead('Cơ hội nghề nghiệp','Chọn vị trí phù hợp với năng lực và thời gian của bạn.')+status+'<div class="ent-job-grid">'+['intern','junior'].map(r=>'<button class="ent-job '+(usidePosition===r?'selected':'')+'" data-action="ent-position" data-id="'+r+'"><span class="ent-mini-icon '+(r==='intern'?'peach':'mint')+'">'+icon(r==='intern'?'book':'monitor')+'</span><div><b>'+USIDE_ROLES[r].name+'</b><small>'+USIDE_ROLES[r].minutes/60+' giờ/tuần · '+eCoin(USIDE_ROLES[r].pay)+'/tuần</small><p>'+USIDE_ROLES[r].req+'</p></div>'+icon('chevron')+'</button>').join('')+'</div>'+(a?.status==='review'||u.offer?.status==='pending'?'':eCard('Gửi hồ sơ · '+role.name,'<div class="ent-form-grid">'+eField('Vì sao bạn muốn tham gia?','ent-motivation','Mục tiêu của bạn khi vào Uside…',true)+'<div>'+eField('Thời gian cam kết (phút/tuần)','ent-minutes','Ví dụ: 120',false,role.minutes)+eField('Link sản phẩm '+(usidePosition==='junior'?'(bắt buộc)':'(không bắt buộc)'),'ent-portfolio','https://…')+'</div></div><div class="ent-form-footer"><small>Không mất coin để ứng tuyển. Giám đốc sẽ đọc hồ sơ và phản hồi.</small>'+eBtn('Gửi hồ sơ','apply','','primary')+'</div>'));
}
function eCareer(){
 const u=EU(),m=usideMember(u),o=u.offer;
 const track=['intern','junior','developer','lead'].map((r,i)=>'<div class="ent-rank '+(m?.role===r?'current':'')+'"><span>'+icon(i===0?'book':i===3?'trophy':'monitor')+'</span><b>'+USIDE_ROLES[r].name+'</b><small>'+eCoin(USIDE_ROLES[r].pay)+'/tuần</small></div>').join('<i class="ent-rank-link"></i>');
 let contract=o?.status==='pending'?eCard('Thư mời làm việc', '<div class="ent-contract"><div><b>'+USIDE_ROLES[o.role].name+'</b><small>Uside Studio · Tuần '+o.start+'–'+o.end+'</small></div><strong>'+eCoin(USIDE_ROLES[o.role].pay)+'/tuần</strong></div><p>Cam kết '+USIDE_ROLES[o.role].minutes/60+' giờ mỗi tuần. Lương trả cuối tuần từ quỹ đã giữ đủ cho 4 kỳ. Mentor: Linh.</p><div class="ent-actions">'+eBtn('Từ chối','decline')+eBtn('Ký và bắt đầu làm việc','accept-offer','','primary')+'</div>'):m?eCard('Hợp đồng của Minh An','<div class="ent-contract"><div><b>'+USIDE_ROLES[m.role].name+'</b><small>Tuần '+m.start+'–'+m.end+' · Đã thanh toán đến tuần '+m.paidThrough+'</small></div><strong>'+eCoin(USIDE_ROLES[m.role].pay)+'/tuần</strong></div><p>Mentor: Linh · '+USIDE_ROLES[m.role].minutes/60+' giờ/tuần · Không trả coin theo số lượt đăng nhập.</p>'+(m.exitReason?'<p class="ent-warn">Hợp đồng kết thúc sau tuần này: '+eEsc(m.exitReason)+'</p>':'')+ePill('Đang hiệu lực','green')):eCard('Hợp đồng của bạn','<p>Chưa có hợp đồng đang hiệu lực. Khi được tuyển, thư mời sẽ xuất hiện tại đây.</p>'+eBtn('Xem tuyển dụng','tab','jobs'));
 return eHead('Hành trình nghề nghiệp','Năng lực có bằng chứng, lương và quyền hạn tăng theo trách nhiệm.')+contract+'<div class="ent-card"><h3>Lộ trình tại Uside</h3><div class="ent-ranks">'+track+'</div><div class="ent-progress-row"><span>Điều kiện xét Junior · '+Math.min(u.badges.length,2)+'/2 sản phẩm được duyệt</span><div class="ent-progress"><i style="width:'+Math.min(u.badges.length/2*100,100)+'%"></i></div></div>'+(u.promotion?'<div class="ent-inline-note">Được đề xuất Junior từ tuần '+u.promotion.effective+'. Cần quỹ đủ và ký hợp đồng mới.</div>':'')+'</div>';
}
function eTasks(director=false){
 const u=EU(),m=usideMember(u);
 if(!director&&!m&&!u.tasks.length)return eHead('Bàn làm việc','Các công việc thật từ dự án của công ty.')+eEmpty('Chưa có công việc','Ký hợp đồng để nhận nhiệm vụ từ Uside.',eBtn('Xem tuyển dụng','tab','jobs','primary'));
 const list=u.tasks;
 let tasks=list.length?list.map(t=>{
 let controls='';
 if(!director&&t.status==='offered')controls='<p class="ent-tiny">Sau khi xác nhận, nhiệm vụ tự xuất hiện trong lịch cá nhân.</p>'+eBtn('Xác nhận nhận nhiệm vụ','accept-task',t.id,'primary');
 if(!director&&['active','revision'].includes(t.status))controls=eField('Link bản nộp','ent-link-'+t.id,'https://…',false,t.link||'')+eBtn('Nộp để review','submit-task',t.id,'primary');
 if(director&&t.status==='review')controls='<a class="ent-link" href="'+eEsc(t.link)+'" target="_blank" rel="noopener noreferrer">Mở bản nộp ↗</a>'+eField('Phản hồi cụ thể','ent-feedback-'+t.id,'Ví dụ: cần kiểm tra trạng thái lỗi…',true)+'<div class="ent-actions">'+eBtn('Yêu cầu sửa','review-no',t.id)+eBtn('Duyệt sản phẩm','review-yes',t.id,'primary')+'</div>';
 if(!director&&t.status==='review')controls='<small>Đã gửi link. Chờ nhận phản hồi từ đội.</small>';
 return '<section class="ent-card ent-task"><div class="ent-task-head"><div><small>CAFÉ MỘC · '+eEsc(t.date.split('-').reverse().join('/'))+' · '+t.minutes+' phút</small><h3>'+eEsc(t.title)+'</h3></div>'+ePill(eStatus[t.status],t.status==='done'?'green':t.status==='revision'?'peach':'')+'</div><p>'+eEsc(t.desc)+'</p><ul class="ent-criteria">'+t.criteria.map(c=>'<li>'+icon('check')+' '+eEsc(c)+'</li>').join('')+'</ul>'+(t.feedback?'<div class="ent-feedback"><b>Phản hồi</b><p>'+eEsc(t.feedback)+'</p></div>':'')+controls+'</section>'
 }).join(''):eEmpty('Chưa được giao nhiệm vụ',director?'Nhận dự án, tuyển thành viên rồi giao nhiệm vụ ở tab Dự án.':'Giám đốc sẽ giao việc phù hợp với thời gian đã cam kết.');
 return eHead(director?'Review sản phẩm':'Bàn làm việc','Nhiệm vụ có tiêu chí, thời hạn và phản hồi. Lương theo hợp đồng, không theo lượt nộp.')+'<div class="ent-task-grid">'+tasks+'</div>';
}
function eOverview(){
 const u=EU(),r=usideReserve(u),p=u.project;
 return eCompanyCard()+'<div class="ent-metrics"><div><small>Quỹ công ty</small><strong>'+eCoin(u.balance)+'</strong><span>'+eCoin(r.free)+' khả dụng</span></div><div><small>Nhân sự</small><strong>'+usideActive(u).length+'/6</strong><span>1 Tech Lead · Mentor</span></div><div><small>Hồ sơ đang xét</small><strong>'+(u.application?.status==='review'?1:0)+'</strong><span>Ứng viên tự đăng ký</span></div></div><div class="ent-welcome-grid">'+eCard('Việc cần xử lý hôm nay','<div class="ent-notice-line"><span class="ent-mini-icon peach">'+icon('mail')+'</span><div><b>'+(u.application?.status==='review'?'Có hồ sơ đang chờ':'Tuyển dụng')+'</b><small>Xem hồ sơ và gửi thư mời trong khả năng chi trả.</small></div>'+eBtn('Mở','tab','hire')+'</div><div class="ent-notice-line"><span class="ent-mini-icon mint">'+icon('monitor')+'</span><div><b>'+u.tasks.filter(t=>t.status==='review').length+' bản chờ review</b><small>Phản hồi cụ thể để thành viên tiến bộ.</small></div>'+eBtn('Mở','tab','review')+'</div>')+eCard('Đơn hàng thành phố','<p>Café Mộc · Website đặt bàn</p><strong class="ent-large">800 BCN</strong><p>'+(p.status==='open'?'Đang mở nhận dự án. Khách đã ký quỹ.':'Đã nhận '+eCoin(p.paid)+' / 800 BCN.')+'</p>'+eBtn('Xem dự án','tab','projects','primary'))+'</div>';
}
function eHiring(){
 const u=EU(),a=u.application,m=usideMember(u);
 let body=a?eCard('Minh An · BCN #014', '<div class="ent-application"><span class="ent-avatar peach">MA</span><div><b>'+USIDE_ROLES[a.role].name+'</b><small>'+a.minutes+' phút/tuần · '+eEsc(eAppStatus[a.status])+'</small></div></div><h4>Mục tiêu</h4><p>'+eEsc(a.motivation)+'</p>'+(a.link?'<a class="ent-link" href="'+eEsc(a.link)+'" target="_blank" rel="noopener noreferrer">Mở sản phẩm ↗</a>':'<small>Chưa gửi portfolio (Intern không bắt buộc).</small>')+(a.status==='review'?'<div class="ent-inline-note">'+(usideCanOffer(u,a.role)?eEsc(usideCanOffer(u,a.role)):'Đủ chỗ mentor và quỹ hợp đồng '+eCoin(USIDE_ROLES[a.role].pay*4)+'.')+'</div>'+eField('Góp ý nếu chưa phù hợp','ent-reject','Ghi lý do và hướng cải thiện…',true)+'<div class="ent-actions">'+eBtn('Chưa phù hợp','reject')+eBtn('Gửi thư mời 4 tuần','offer',a.role,'primary')+'</div>':'')+(a.feedback?'<p>'+eEsc(a.feedback)+'</p>':'')):eEmpty('Chưa có hồ sơ','Chuyển sang góc nhìn Cư dân để tự trải nghiệm gửi đơn ứng tuyển.');
 if(!m&&u.promotion&&u.week>=u.promotion.effective&&u.offer?.status!=='pending')body+=eCard('Gia hạn · Junior','<p>Minh An đã được đề xuất Junior. Cần đủ quỹ cho 4 tuần.</p>'+eBtn('Mời ký hợp đồng Junior','offer','junior','primary'));
 return eHead('Tuyển dụng','Giám đốc tự xét hồ sơ; thư mời chỉ được gửi nếu đủ người hướng dẫn và đủ quỹ.')+body;
}
function eTeam(){
 const u=EU(),m=usideMember(u),active=usideActive(u);
 return eHead('Nhân sự','Quản lý hợp đồng và sự phát triển của từng thành viên.')+'<div class="ent-team-grid">'+eCard('Đội Uside Studio · '+active.length+'/6',active.length?active.map(eMemberRow).join(''):'<p>Đội đã hết kỳ hợp đồng.</p>'+eBtn('Gia hạn đội hiện tại 4 tuần','renew-team','','primary'))+eCard('Phát triển thành viên',m?'<div class="ent-application"><span class="ent-avatar peach">MA</span><div><b>Minh An</b><small>'+USIDE_ROLES[m.role].name+' · '+u.badges.length+' sản phẩm được duyệt</small></div></div><p>Hợp đồng đến tuần '+m.end+'. Xét thăng tiến dựa vào kết quả review.</p>'+eBtn(u.promotion?'Đã đề xuất Junior':'Đề xuất lên Junior','promote','','primary')+'<hr><h4>Kết thúc hợp đồng</h4><p>Trả đủ lương kỳ hiện tại; lưu lịch sử và lý do.</p>'+eField('Lý do','ent-exit-reason','Lý do cụ thể…',true)+eBtn('Kết thúc sau kỳ lương','terminate','','danger'): '<p>Chưa có Minh An trong đội hiện tại. Tuyển dụng để bắt đầu.</p>')+'</div>';
}
function eProjects(){
 const u=EU(),p=u.project,m=usideMember(u);
 return eHead('Hợp đồng dự án','Công việc do doanh nghiệp nhận; tiền khách hàng được giữ riêng trước khi giải ngân.')+eCard('Café Mộc · Website đặt bàn', '<div class="ent-project-top"><div class="ent-project-icon">'+icon('shop')+'</div><div><p>Khách hàng muốn một luồng đặt bàn nhanh, dễ dùng trên điện thoại.</p>'+ePill(p.status==='open'?'Đang mở':p.status==='done'?'Đã nghiệm thu':'Đang thực hiện',p.status==='done'?'green':'')+'</div><strong class="ent-large">800 BCN</strong></div><div class="ent-milestones">'+[['Tạm ứng',320,p.stage>=1],['Bản đầu được duyệt',320,p.stage>=2],['Bàn giao hoàn thiện',160,p.stage>=3]].map(x=>'<div class="'+(x[2]?'complete':'')+'"><span>'+icon(x[2]?'check':'clock')+'</span><small>'+x[0]+'</small><b>'+eCoin(x[1])+'</b></div>').join('')+'</div>'+(p.status==='open'?eBtn('Nhận hợp đồng · +320 BCN tạm ứng','claim-project','','primary'):'<p>Còn '+eCoin(p.escrow)+' trong ký quỹ của khách hàng. Khoản này không nằm trong quỹ công ty.</p>'))+(p.status==='active'?eCard('Phân công cho Minh An',m?USIDE_TASKS.map(t=>'<div class="ent-assign-row"><div><b>'+t.title+'</b><small>'+t.minutes+' phút · Hạn '+eDateFor(t.day).slice(8)+'/'+eDateFor(t.day).slice(5,7)+'</small></div>'+(u.tasks.some(x=>x.id===t.id)?ePill(eStatus[u.tasks.find(x=>x.id===t.id).status]):eBtn('Giao nhiệm vụ','assign',t.id,'primary'))+'</div>').join(''):'<p>Cần tuyển Minh An trước khi giao nhiệm vụ demo.</p>')+'<div class="ent-inline-note"><b>Vai khách hàng · chỉ trong demo</b><p>Khách xác nhận mốc sau khi sản phẩm được review. Nút này thay vai khách để thử luồng; bản thật khách phải xác nhận độc lập.</p>'+eBtn('Mô phỏng khách nghiệm thu mốc','customer-release','','primary')+'</div>':'');
}
function eFinance(){
 const u=EU(),r=usideReserve(u),w=usideActive(u).reduce((s,m)=>s+USIDE_ROLES[m.role].pay,0);
 return eHead('Tài chính doanh nghiệp','Coin trong quỹ là tài sản công ty, không phải ví cá nhân của giám đốc.')+'<div class="ent-metrics"><div><small>Tổng quỹ</small><strong>'+eCoin(u.balance)+'</strong><span>Tiền đã thực nhận</span></div><div><small>Đã cam kết</small><strong>'+eCoin(r.total)+'</strong><span>Lương + vận hành + thư mời</span></div><div class="ent-free"><small>Khả dụng</small><strong>'+eCoin(r.free)+'</strong><span>Được phép cam kết mới</span></div></div><div class="ent-fin-grid">'+eCard('Kỳ lương tuần '+u.week,'<div class="ent-money-line"><span>Lương các hợp đồng</span><b>'+eCoin(w)+'</b></div><div class="ent-money-line"><span>Vận hành</span><b>6 BCN</b></div><div class="ent-money-line total"><span>Tổng phải chi</span><b>'+eCoin(w+6)+'</b></div><p>Hệ thống sẽ tự trả lương khi đến kỳ. Bấm dưới đây để giả lập thời gian trôi qua một tuần, không tạo coin mới.</p>'+eBtn('Mô phỏng sang kỳ lương','payroll','','primary')+'<hr><div class="ent-money-line"><span>Lương giữ lại</span><b>'+eCoin(r.salary)+'</b></div><div class="ent-money-line"><span>Thư mời đang chờ</span><b>'+eCoin(r.pending)+'</b></div><div class="ent-money-line"><span>Vận hành dự kiến</span><b>'+eCoin(r.ops)+'</b></div>')+eCard('Sổ giao dịch công ty','<div class="ent-ledger">'+u.ledger.map(l=>'<div class="ent-money-line"><div><b>'+eEsc(l.label)+'</b><small>Tuần '+l.week+'</small></div><strong class="'+(l.amount>0?'positive':'negative')+'">'+(l.amount>0?'+':'')+eCoin(l.amount)+'</strong></div>').join('')+'</div>')+'</div>';
}
function enterprisePanel(){
 const u=EU(),isDirector=usideRole==='director';
 const tabs=isDirector?[['overview','home','Tổng quan'],['hire','mail','Tuyển dụng'],['team','profile','Nhân sự'],['projects','briefcase','Dự án'],['review','monitor','Review sản phẩm'],['finance','coin','Tài chính']]:[['welcome','home','Sảnh doanh nghiệp'],['jobs','briefcase','Tuyển dụng'],['work','monitor','Bàn làm việc'],['career','trophy','Hợp đồng & cấp bậc']];
 const renderView=({welcome:eWelcome,jobs:eJobs,career:eCareer,work:()=>eTasks(false),overview:eOverview,hire:eHiring,team:eTeam,projects:eProjects,review:()=>eTasks(true),finance:eFinance})[usideTab]||eWelcome;
 return '<div class="ent-terminal"><header class="ent-top"><div class="ent-brand-mini"><div class="ent-brand-mark">U<span>↗</span></div><div><b>USIDE</b><small>ENTERPRISE DISTRICT</small></div></div><div class="ent-role-switch"><span>Nhân vật demo</span>'+eBtn('Cư dân','role','resident',!isDirector?'selected':'')+eBtn('Giám đốc','role','director',isDirector?'selected':'')+'</div><button class="ent-close" data-action="close" aria-label="Đóng bảng doanh nghiệp">'+icon('close')+'</button></header><div class="ent-body"><aside class="ent-side"><div class="ent-side-profile"><span class="ent-avatar '+(isDirector?'mint':'peach')+'">'+(isDirector?'KH':'MA')+'</span><div><b>'+(isDirector?'Khánh':'Minh An')+'</b><small>'+(isDirector?'Giám đốc · Uside Studio':usideMember(u)?USIDE_ROLES[usideMember(u).role].name+' · Uside Studio':'Cư dân · BCN #014')+'</small></div></div><nav>'+tabs.map(([id,ic,name])=>'<button data-action="ent-tab" data-id="'+id+'" class="'+(id===usideTab?'active':'')+'">'+icon(ic)+'<span>'+name+'</span>'+(id==='hire'&&u.application?.status==='review'||id==='career'&&u.offer?.status==='pending'?'<i></i>':'')+'</button>').join('')+'</nav><div class="ent-side-foot"><div>'+icon('calendar')+' Tuần '+u.week+' · Mô phỏng</div><button data-action="ent-map">'+icon('map')+' Bản đồ thành phố</button></div></aside><main class="ent-main">'+(usideError?'<div class="ent-error" role="alert">'+eEsc(usideError)+'</div>':'')+renderView()+'</main></div><footer class="ent-footer"><span><i></i> Uside Studio · BCN City</span><span>Chế độ demo · coin ảo · dữ liệu trình duyệt</span></footer></div>';
}
function renderEnterprise(){ambientLeave();
 stage.className='stage cozy enterprise-scene city-map-preview'+(night?' night':'');
 document.getElementById('room-bg').style.backgroundImage='url("'+ENTERPRISE_BG+'")';
 layout.innerHTML=academyHUD()+'<div class="ac-place ent-place"><span>'+icon('briefcase')+'</span><div><strong>Khu doanh nghiệp</strong><small>Uside · Trung tâm công nghệ</small></div></div><div class="ent-lobby"><div class="ent-lobby-sign"><span class="ent-brand-mark">U<span>↗</span></span><div><h2>Uside Studio</h2><p>Không gian làm việc và phát triển</p></div></div><button class="ent-lobby-enter" data-action="ent-open">'+icon('briefcase')+' Mở bảng doanh nghiệp '+icon('chevron')+'</button></div><div class="city-footer"><button class="city-return" data-action="ent-map">'+icon('map')+' Bản đồ thành phố</button></div><div class="city-tools"><button class="city-tool" id="dashboard-trigger-btn" data-action="phone" aria-label="Điện thoại">'+icon('phone')+(unread?'<i class="city-news-dot"></i>':'')+'</button><button class="city-tool" data-action="calendar" aria-label="Lịch cá nhân">'+icon('calendar')+'</button></div>';
 if(currentModal)showModal(currentModal);saveResident();
}
function eEnter(){enterpriseScene=true;marketScene=false;academyScene=false;cityScene=false;citySelection=null;usideRole='resident';usideTab='welcome';usideError='';closeModal();render();showModal('enterprise-terminal')}
function eRead(id){return document.getElementById(id)?.value||''}
function eRefresh(message=''){syncUnread();render();if(message)notify(message)}
function handleEnterpriseAction(act,b){
 if(!act.startsWith('ent-'))return false;
 const u=EU(),id=b.dataset.id;let err='',message='';
 const directorActions=['offer','reject','claim-project','assign','review-no','review-yes','customer-release','payroll','promote','terminate','renew-team'];
 if(directorActions.includes(act.slice(4))&&usideRole!=='director'){notify('Hãy chuyển sang vai giám đốc demo.');return true}
 switch(act){
 case 'ent-open':usideError='';showModal('enterprise-terminal');return true;
 case 'ent-role':usideRole=id;usideTab=id==='director'?'overview':'welcome';break;
 case 'ent-tab':usideTab=id;break;
 case 'ent-position':usidePosition=id;break;
 case 'ent-apply':err=usideApply(u,usidePosition,eRead('ent-motivation'),eRead('ent-portfolio'),Number(eRead('ent-minutes')));message='Đã gửi hồ sơ tới giám đốc.';break;
 case 'ent-offer':err=usideMakeOffer(u,id);message='Đã giữ quỹ 4 tuần và gửi thư mời.';break;
 case 'ent-reject':err=usideReject(u,eRead('ent-reject'));message='Đã gửi phản hồi cho ứng viên.';break;
 case 'ent-accept-offer':err=usideAccept(u);message='Đã ký hợp đồng. Chào mừng đến Uside!';break;
 case 'ent-decline':err=usideDecline(u);message='Đã từ chối; quỹ thư mời được giải phóng.';break;
 case 'ent-claim-project':err=usideClaimProject(u);message='Đã nhận dự án, tạm ứng 320 BCN vào quỹ.';break;
 case 'ent-assign':{const t=USIDE_TASKS.find(x=>x.id===id);err=usideAssign(u,id,eDateFor(t.day));message='Đã gửi đề nghị nhiệm vụ tới thành viên.';break}
 case 'ent-accept-task':{const t=u.tasks.find(x=>x.id===id);if(t&&!eCheckCapacity(t).ok){err='Lịch hiện không còn đủ thời gian trước hạn. Hãy trao đổi giám đốc để điều phối.';break}err=usideAcceptTask(u,id);if(!err)eSyncQuest(t);message='Đã nhận và thêm vào lịch cá nhân.';break}
 case 'ent-submit-task':err=usideSubmit(u,id,eRead('ent-link-'+id));if(!err)eSyncQuest(u.tasks.find(x=>x.id===id));message='Đã nộp sản phẩm chờ review.';break;
 case 'ent-review-no':case 'ent-review-yes':err=usideReview(u,id,act.endsWith('yes'),eRead('ent-feedback-'+id));if(!err)eSyncQuest(u.tasks.find(x=>x.id===id));message=act.endsWith('yes')?'Đã nghiệm thu và ghi nhận hồ sơ.':'Đã gửi yêu cầu chỉnh sửa.';break;
 case 'ent-customer-release':err=usideCustomerRelease(u);message='Khách đã nghiệm thu, giải ngân vào quỹ công ty.';break;
 case 'ent-payroll':err=usidePayroll(resident);if(!err)u.tasks.forEach(eSyncQuest);message='Đã thanh toán kỳ lương, chuyển sang tuần '+u.week+'.';break;
 case 'ent-promote':err=usidePromote(u);message='Đã gửi đề xuất Junior.';break;
 case 'ent-terminate':if(!eRead('ent-exit-reason').trim()){err='Hãy nhập lý do kết thúc hợp đồng.';break}if(!window.confirm('Kết thúc hợp đồng sau khi trả đủ lương tuần hiện tại?'))return true;err=usideTerminate(u,eRead('ent-exit-reason'));message='Đã ghi nhận kết thúc hợp đồng sau kỳ này.';break;
 case 'ent-renew-team':err=usideRenewTeam(u);message='Đã gia hạn đội 4 tuần.';break;
 case 'ent-read-message':{const m=u.messages.find(x=>x.id===id);if(m){m.read=true;usideMessageID=id;showModal('enterprise-message');syncUnread();saveResident()}return true}
 default:return false;
 }
 if(err){usideError=err;notify(err);const main=modal.querySelector('.ent-main');if(main){let old=main.querySelector('.ent-error');if(old)old.textContent=err;else{let el=document.createElement('div');el.className='ent-error';el.setAttribute('role','alert');el.textContent=err;main.prepend(el)}}return true}
 usideError='';eRefresh(message);return true;
}
function enterpriseInbox(){
 return EU().messages.map(m=>'<button class="tut-inbox-row '+(m.read?'':'new')+'" data-action="ent-read-message" data-id="'+m.id+'"><span class="tut-msg-icon">'+icon('briefcase')+'</span><span><strong>'+eEsc(m.title)+'</strong><small>Uside Studio · Tuần '+m.week+(m.read?'':' · Chưa đọc')+'</small></span>'+icon('chevron')+'</button>').join('');
}
function enterpriseMessagePage(){const m=EU().messages.find(x=>x.id===usideMessageID);return phoneFrame('Uside Studio','<div style="padding:24px"><button class="ent-button" data-action="resident-inbox">‹ Tin nhắn</button><h2 style="margin:22px 0">'+eEsc(m?.title)+'</h2><p style="line-height:1.6">'+eEsc(m?.body)+'</p><p style="margin-top:20px;font-size:15px;color:#6a897d">Tuần '+(m?.week||1)+' · Uside Studio</p><button class="ent-button primary" data-action="enterprise-enter">Mở doanh nghiệp</button></div>')}
function enterpriseProfile(){const u=EU(),m=usideMember(u);return '<div class="mob-section-title">Doanh nghiệp Uside</div><div class="mob-paper mob-profile-list">'+(m?'<div>'+icon('briefcase')+' <strong>Uside Studio</strong><small>'+USIDE_ROLES[m.role].name+'</small></div>':'<p>Chưa có hợp đồng đang hiệu lực.</p>')+(u.badges.length?u.badges.map(id=>'<div>'+icon('check')+' <strong>'+eEsc(USIDE_TASKS.find(t=>t.id===id)?.title)+'</strong></div>').join(''):'<p>Chưa có sản phẩm Uside được nghiệm thu.</p>')+'</div>'}

// Reflection and incense are optional local-only interactions, isolated from coins and XP.
function templeValidDay(day){return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day}
function templeState(resident){
 if(!resident.temple||typeof resident.temple!=='object'||Array.isArray(resident.temple))resident.temple={lastIncense:'',litAt:0,wishes:[],seen:false};
 const t=resident.temple;
 if(!templeValidDay(t.lastIncense))t.lastIncense='';
 if(!Number.isFinite(t.litAt)||t.litAt<0)t.litAt=0;
 if(!Array.isArray(t.wishes))t.wishes=[];
 const seen=new Set();t.wishes=t.wishes.filter(w=>w&&templeValidDay(w.day)&&typeof w.text==='string'&&w.text.trim()&&w.text.length<=280&&!seen.has(w.day)&&(seen.add(w.day),true)).sort((a,b)=>b.day.localeCompare(a.day)).slice(0,30);
 t.seen=t.seen===true;
 return t
}
function templeIsOpen(night){return night===false}
function templeCanLight(resident,day,night){
 if(!templeIsOpen(night))return {ok:false,reason:'closed'};
 if(!templeValidDay(day))return {ok:false,reason:'invalid'};
 const t=templeState(resident);
 if(t.lastIncense&&t.lastIncense>=day)return {ok:false,reason:t.lastIncense===day?'already':'past'};
 return {ok:true}
}
function templeLight(resident,day,night,now=GameTestClock.now()){const r=templeCanLight(resident,day,night);if(r.ok){const t=templeState(resident);t.lastIncense=day;t.litAt=now}return r}
function templeBurning(resident,day,now=GameTestClock.now()){const t=templeState(resident);return t.lastIncense===day&&t.litAt>0&&now>=t.litAt&&now-t.litAt<20*60*1000}
function templeWishFor(resident,day){return templeState(resident).wishes.find(w=>w.day===day)?.text||''}
function templeSaveWish(resident,day,text,night){
 if(!templeIsOpen(night))return {ok:false,reason:'closed'};
 if(!templeValidDay(day)||typeof text!=='string')return {ok:false,reason:'invalid'};
 text=text.trim();if(!text||text.length>280)return {ok:false,reason:'text'};
 const t=templeState(resident);t.wishes=[{day,text},...t.wishes.filter(w=>w.day!==day)].sort((a,b)=>b.day.localeCompare(a.day)).slice(0,30);return {ok:true}
}
const TEMPLE_ZONES=[{id:'wish',rect:[36,603,293,233],pin:[190,690]},{id:'incense',rect:[805,594,316,393],pin:[977,795]}];
function templeHoverAt(x,y){return TEMPLE_ZONES.find(z=>x>=z.rect[0]&&x<z.rect[0]+z.rect[2]&&y>=z.rect[1]&&y<z.rect[1]+z.rect[3])?.id||''}


const TEMPLE_BG="../city/assets/fc26b80ced.webp";
const TEMPLE_STICKER="../city/assets/67796802f0.webp";
const TEMPLE_AUDIO="../city/assets/chuongchua.mp3";
/* Chùa An Nhiên — art-led environment, two optional actions, independent ambience. */
let templeScene=false,templeHover='',templeFlash='',templeBurnTimer=0;
const templeSound={audio:null,radioWasPlaying:false,wanted:false,error:false,seq:0};
const TEMPLE_ICON={
 sound:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/></svg>',
 mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/></svg>',
 incense:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15h14l-2 5H7zm5-2V5m3 8V3m3 10V7M6 15l-2-3m14 3 2-3"/></svg>',
 wish:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h12l3 3v13H5zm3 4h6m-6 4h8m-8 4h5M17 4v4h4"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg>'
};
function templeAudioPaint(){
 const b=layout.querySelector('.temple-sound');if(!b||!templeScene)return;
 const active=templeSound.wanted&&!templeSound.audio?.paused&&!templeSound.error;
 b.classList.toggle('active',!!active);b.innerHTML=(active?TEMPLE_ICON.sound:TEMPLE_ICON.mute)+'<span>'+(!TEMPLE_AUDIO?'Âm thanh chưa có':active?'Âm thanh chùa':templeSound.error?'Bấm để bật âm thanh':'Bật âm thanh chùa')+'</span>';b.setAttribute('aria-pressed',String(!!active))
}
function templeAudioPlay(){
 if(!TEMPLE_AUDIO)return;const r=templeSound;
 if(!r.audio){r.audio=new Audio();r.audio.src=TEMPLE_AUDIO;r.audio.loop=true;r.audio.volume=.56;r.audio.preload='metadata';['playing','pause'].forEach(name=>r.audio.addEventListener(name,templeAudioPaint));r.audio.addEventListener('error',()=>{r.wanted=false;r.error=true;templeAudioPaint()})}
 r.wanted=true;r.error=false;let token=++r.seq;
 try{const p=r.audio.play();if(p?.then)p.then(()=>{if(token===r.seq&&templeScene)templeAudioPaint()}).catch(()=>{if(token===r.seq){r.wanted=false;r.error=true;templeAudioPaint()}})}catch{r.wanted=false;r.error=true}
 templeAudioPaint()
}
function templeAudioStop(){const r=templeSound;r.wanted=false;++r.seq;if(r.audio){r.audio.pause();try{r.audio.currentTime=0}catch{}}templeAudioPaint()}
function templeEnter(){
 if(resident.chapter!=='done'){notify('Hãy hoàn thành phần chào mừng trước nhé.');return false}
 if(!templeIsOpen(night)){notify('Chùa đã đóng cửa. Bạn có thể quay lại vào ban ngày.');return false}
 templeSound.radioWasPlaying=!!musicRuntime.wanted;musicPause();templeScene=true;cityScene=false;academyScene=false;marketScene=false;enterpriseScene=false;citySelection=null;templeHover='';templeFlash='';templeState(resident).seen=true;closeModal();render();templeAudioPlay();return true
}
function templeLeave(restoreRadio=true){
 if(!templeScene)return;
 clearTimeout(templeBurnTimer);templeAudioStop();templeScene=false;templeHover='';templeFlash='';
 const resume=templeSound.radioWasPlaying;templeSound.radioWasPlaying=false;if(restoreRadio&&resume)musicStart()
}
function templeGoMap(closed=false){
 templeLeave();cityScene=true;citySelection=closed?'temple':null;closeModal();render();if(closed)notify('Chùa đã đóng cửa. Hẹn bạn vào ban ngày.')
}
function templeHeader(){
 return '<div class="cozy-top ri-top temple-top"><button class="cozy-profile temple-profile" data-action="profile"><div class="avatar">'+accountAvatar()+'</div><div style="text-align:left"><strong>Minh An</strong><span>Cư dân BCN · #014</span></div></button><div class="temple-place"><strong>Chùa An Nhiên</strong><small>Góc bình yên của thành phố</small></div><div class="ri-header-right"><div class="cozy-utilities"><div class="stat">'+icon('clock')+'<div><strong>'+currentTime()+'</strong><span class="small">Mở cửa ban ngày</span></div></div>'+db()+testDayButton()+'</div><button class="ri-phone '+(unread?'has-news':'')+'" id="dashboard-trigger-btn" data-action="phone" aria-label="Điện thoại">'+icon('phone')+(unread?'<span class="ri-phone-dot"></span>':'')+'</button></div></div>'
}
function templeActionButton(zone){
 const today=roomDay(),lit=zone.id==='incense'&&!templeCanLight(resident,today,night).ok,written=zone.id==='wish'&&!!templeWishFor(resident,today);
 const label=zone.id==='wish'?(written?'Xem tâm nguyện':'Viết tâm nguyện'):(lit?'Đã thắp hương hôm nay':'Thắp hương');
 const [x,y]=zone.pin,title=zone.id==='wish'?'Bàn viết tâm nguyện':'Lư hương';
 return '<button class="temple-action '+zone.id+(lit?' is-done':'')+(written?' is-written':'')+'" data-action="temple-'+zone.id+'" data-id="'+zone.id+'" style="left:'+x+'px;top:'+y+'px" aria-label="'+title+' · '+label+'" type="button" '+(lit?'disabled':'')+'><span class="temple-action-icon">'+(zone.id==='wish'?TEMPLE_ICON.wish:lit?icon('check'):TEMPLE_ICON.incense)+'</span><span class="temple-action-label">'+label+'</span></button>'
}
function templeSmoke(){
 if(!templeBurning(resident,roomDay()))return '';
 return '<div class="temple-smoke" aria-hidden="true"><i></i><i></i><i></i><span class="temple-ember e1"></span><span class="temple-ember e2"></span><span class="temple-ember e3"></span></div>'
}
function templeHome(){
 const lit=templeState(resident).lastIncense===roomDay();
 return '<div class="temple-shade"></div>'+templeHeader()+templeSmoke()+'<div class="temple-actions" aria-label="Tương tác trong chùa">'+TEMPLE_ZONES.map(templeActionButton).join('')+'</div><div class="temple-footer"><button class="city-return temple-return" data-action="temple-exit">'+icon('map')+' Về bản đồ</button><span class="temple-day-note">'+(lit?icon('check')+' Đã thắp hương hôm nay':'Mỗi ngày một lần thắp hương')+'</span></div><button class="temple-sound" data-action="temple-sound" aria-label="Âm thanh chùa" aria-pressed="false">'+TEMPLE_ICON.mute+'<span>'+(TEMPLE_AUDIO?'Bật âm thanh chùa':'Âm thanh chưa có')+'</span></button>'+(templeFlash?'<div class="temple-message" role="status">'+safeText(templeFlash)+'</div>':'')
}
function renderTemple(){
 ambientLeave();stage.className='stage cozy temple-scene'+(ambientMotion()?'':' temple-motion-off');document.getElementById('room-bg').style.backgroundImage='url("'+TEMPLE_BG+'")';layout.innerHTML=templeHome();clearTimeout(templeBurnTimer);if(templeBurning(resident,roomDay()))templeBurnTimer=setTimeout(()=>layout.querySelector('.temple-smoke')?.remove(),Math.max(0,20*60*1000-(GameTestClock.now()-templeState(resident).litAt)));templeAudioPaint();if(currentModal)showModal(currentModal);saveResident()
}
function templeWishModal(){
 const today=roomDay(),saved=templeWishFor(resident,today);
 return '<div class="temple-paper"><div class="temple-paper-head"><div class="temple-paper-mark">'+TEMPLE_ICON.wish+'</div><div><h2 id="modalTitle">Tâm nguyện hôm nay</h2><span>'+today.split('-').reverse().join('/')+'</span></div><button class="close-btn" data-action="close" aria-label="Đóng">'+icon('close')+'</button></div><p>Hãy dành một phút để nghĩ về điều bạn mong muốn, cho mình hoặc những người bạn thương.</p><label for="temple-wish-input">Điều bạn muốn gửi gắm</label><textarea id="temple-wish-input" rows="5" maxlength="280" placeholder="Mong rằng…">'+safeText(saved)+'</textarea><div class="temple-private">'+TEMPLE_ICON.lock+' Tâm nguyện chỉ lưu trên trình duyệt của bạn, không chia sẻ cho người khác.</div><button class="temple-save" data-action="temple-save-wish">'+(saved?'Cập nhật tâm nguyện':'Gửi gắm tâm nguyện')+'</button></div>'
}
function templeClearHover(){if(templeHover){layout.querySelector('.temple-action.is-hovered')?.classList.remove('is-hovered');templeHover=''}}
function templeShowHover(id){if(id===templeHover&&layout.querySelector('.temple-action.is-hovered'))return;layout.querySelectorAll('.temple-action.is-hovered').forEach(el=>el.classList.remove('is-hovered'));templeHover=id;if(id)layout.querySelector('.temple-action.'+id)?.classList.add('is-hovered')}
function templePointer(e){
 if(!templeScene||currentModal){templeClearHover();return}
 const el=e.target instanceof Element?e.target:null,btn=el?.closest('.temple-action');
 if(btn){templeShowHover(btn.dataset.id);return}
 if(el?.closest('button,a,input,textarea,select')){templeClearHover();return}
 const rect=stage.getBoundingClientRect();if(!rect.width||!rect.height)return;
 templeShowHover(templeHoverAt((e.clientX-rect.left)*1920/rect.width,(e.clientY-rect.top)*1080/rect.height))
}
stage.addEventListener('pointermove',templePointer);stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')templePointer(e)});stage.addEventListener('pointerleave',templeClearHover);
function handleTempleAction(act,b){
 if(!templeScene)return act.startsWith('temple-');
 if(act==='toggle-time'){cycleSceneTime();return true}
 if(act==='temple-sound'){if(templeSound.wanted){templeAudioStop()}else templeAudioPlay();return true}
 if(act==='temple-wish'){if(!templeIsOpen(night)){templeGoMap(true);return true}showModal('temple-wish');modal.querySelector('#temple-wish-input')?.focus({preventScroll:true});return true}
 if(act==='temple-save-wish'){
  if(currentModal!=='temple-wish')return true;
  const f=document.getElementById('temple-wish-input'),r=templeSaveWish(resident,roomDay(),f?.value||'',night);
  if(!r.ok){if(f){f.setCustomValidity('Hãy viết một tâm nguyện từ 1–280 ký tự.');f.reportValidity();f.addEventListener('input',()=>f.setCustomValidity(''),{once:true})}return true}
  templeFlash='Tâm nguyện đã được lưu. Chúc bạn một ngày an nhiên.';closeModal();render();notify('Đã lưu tâm nguyện của bạn.');return true
 }
 if(act==='temple-incense'){
  const r=templeLight(resident,roomDay(),night);
  if(!r.ok){notify(r.reason==='closed'?'Chùa đã đóng cửa.':'Bạn đã thắp hương hôm nay.');return true}
  templeFlash='Một phút bình yên.';render();notify('Bạn đã thắp hương hôm nay.');return true
 }
 return act.startsWith('temple-')
}

icons.temple='<path d="M3 9h18L12 3 3 9Zm2 0v4h14V9M3 13h18l-2 3H5l-2-3Zm3 3v5m12-5v5M3 21h18m-9-5v5"/>';


// Shared travel router: both HTML entry points remain independently reloadable.
// Room and City use the same engine, so moving between them need not reload JS
// or re-fetch the account / rerun the beginner tutorial.
function sceneName() {
    if (FriendVisits.active()) return 'friend';
    if (beachScene) return beachFishing ? 'fishing' : 'beach';
    if (kitchenScene) return 'kitchen';
    if (templeScene) return 'temple';
    if (enterpriseScene) return 'enterprise';
    if (marketScene) return 'market';
    if (academyScene) return 'academy';
    return cityScene ? 'city' : 'room';
}
function sceneAssets(name) {
    switch (name) {
        case 'room': {
            const plant = 'plant' + lifePlantStage(lifeState(resident).plant.days);
            return [night ? IMG_NIGHT : IMG_DAY,
                LIFE_ASSETS.aquarium.url, LIFE_ASSETS.goldfish.url, LIFE_ASSETS.bluefish.url,
                LIFE_ASSETS[plant].url, PET_SPRITES[night ? 'sleep' : 'sit'].url,...coastalRoomSkinAssets(resident,night)];
        }
        case 'city': return [CITY_MAP_IMAGE, CITY_STICKERS, TEMPLE_STICKER, BEACH_STICKER];
        case 'beach': return [night?BEACH_NIGHT_BG:BEACH_BG];
        case 'fishing': return [night?FISH_NIGHT_BG:FISH_BG,FISH_ART.rod,FISH_ART.bucket,FISH_ART.float];
        case 'kitchen': return [night?K_NIGHT_BG:K_BG,...(worldRainLocked()&&!night?[K_RAIN_BG]:[])];
        case 'academy': return [night?ACADEMY_NIGHT_BG:ACADEMY_BG, ACADEMY_NPC];
        case 'market': return [MARKET_BG];
        case 'enterprise': return [ENTERPRISE_BG];
        case 'temple': return [TEMPLE_BG];
        default: return [];
    }
}
let sceneHistoryEpoch = 0;
function updateScenePage(name, fromHistory = false) {
    const page = ['room','kitchen'].includes(name) ? 'room' : 'city';
    const path = new URL(page === 'room' ? '../room/room.html' : '../city/city.html', location.href);
    if (!fromHistory && location.pathname !== path.pathname) {
        history.pushState({ bcnPage: page }, '', path.href);
    }
    document.body.dataset.page = page;
    document.title = 'BCN City — ' + ({
        room: 'Phòng của bạn', city: 'Bản đồ thành phố', academy: 'Học viện BCN',
        kitchen:'Bếp của bạn',beach:'Bãi biển An Hải',fishing:'Cầu câu cá',market: 'Phố Mộc', enterprise: 'Khu doanh nghiệp', temple: 'Chùa An Nhiên'
    }[name] || 'Thành phố');
}
function tutorialFinished() {
    const u = accountNow();
    return !!u.has_completed_tutorial || Number(u.tutorial_step) >= 3;
}
function warmNearbyScene() {
    if (!tutorialFinished()) return;
    // Returning to the map is the likely next move from any area.
    SceneTransition.warmIdle(() => sceneAssets(sceneName() === 'city' ? 'room' : 'city'));
}
function moveScene(name, options = {}) {
    if (name !== 'room' && !tutorialFinished()) {
        notify('Hãy hoàn thành phần chào mừng trước nhé.');
        return Promise.resolve(false);
    }
    if (['beach','fishing'].includes(name)&&worldRainLocked()){notify('Bãi biển đóng cửa vì trời mưa.');return Promise.resolve(false)}
    if (name === 'temple' && !templeIsOpen(night)) {
        notify('Chùa đã đóng cửa. Bạn có thể quay lại vào ban ngày.');
        return Promise.resolve(false);
    }
    const routeEpoch = sceneHistoryEpoch;
    const commit = () => {
        if (routeEpoch !== sceneHistoryEpoch) return false;
        // Opening hours may change while the image loads.
        if (['beach','fishing'].includes(name)&&worldRainLocked()){notify('Bãi biển đóng cửa vì trời mưa.');return false;}
        if (name === 'temple' && !templeIsOpen(night)) {
            notify('Chùa đã đóng cửa. Bạn có thể quay lại vào ban ngày.');
            return false;
        }
        WindowScene.reset();
        fishCancel();beachScene=['beach','fishing'].includes(name);beachFishing=name==='fishing';kitchenScene=name==='kitchen';
        if (FriendVisits.active()) FriendVisits.leave();
        if (templeScene && name !== 'temple') templeLeave();
        closeModal();
        updateScenePage(name, options.fromHistory);
        if (name === 'temple') {
            if (!templeScene) templeEnter();
            else render();
        } else if (name === 'enterprise') {
            eEnter();
            if (options.work) {
                usideTab = 'work';
                showModal('enterprise-terminal');
            }
        } else {
            templeScene = false;
            enterpriseScene = false;
            academyScene = name === 'academy';
            marketScene = name === 'market';
            cityScene = name === 'city';
            citySelection = null;
            render();
            if(options.open){if(options.open==='coastal-sell'){marketService='grocery';marketChoice='week';marketPhase='menu';marketReceipt=null;marketToken=''}showModal(options.open)}
        }
        return true;
    };
    // Same-area actions (e.g. open enterprise terminal) don't need a scene fade.
    if (name === sceneName()) {
        return Promise.resolve(commit());
    }
    return SceneTransition.run(sceneAssets(name), commit).then(ok => {
        if (ok) warmNearbyScene();
        return ok;
    });
}
function routeSceneAction(act, b) {
    const destinations = {
        map: 'city', 'city-home': 'room', 'academy-enter': 'academy', 'academy-map': 'city',
        'market-enter': 'market', 'market-map': 'city', 'enterprise-enter': 'enterprise',
        'company-enter': 'enterprise', 'enterprise-task-open': 'enterprise', 'ent-map': 'city',
        'temple-enter': 'temple', 'temple-exit': 'city', 'beach-enter':'beach','beach-exit':'city','beach-fish':'fishing','fish-back':'beach','kitchen-enter':'kitchen','kitchen-room':'room','kitchen-exit':'room'
    };
    const destination = act === 'city-select' && b.dataset.id === 'company'
        ? 'enterprise' : (Object.hasOwn(destinations, act) ? destinations[act] : null);
    if (!destination) return false;
    if(act==='beach-fish'){fishState().seen=true;saveResident()}
    moveScene(destination, { work: act === 'enterprise-task-open' });
    return true;
}
window.addEventListener('popstate', () => {
    // A browser Back/Forward during a fade waits for the current transition.
    const epoch = ++sceneHistoryEpoch;
    const path = location.pathname;
    SceneTransition.whenIdle().then(() => {
        if (epoch !== sceneHistoryEpoch) return;
        if (path.endsWith('/pages/room/room.html')) moveScene('room', { fromHistory: true });
        else if (path.endsWith('/pages/city/city.html')) moveScene('city', { fromHistory: true });
    });
});
