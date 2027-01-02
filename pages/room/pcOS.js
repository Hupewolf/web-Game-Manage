const OS_RAIN_PARTICLES=(()=>{
 let seed=86291;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 return Array.from({length:196},(_,i)=>({x:-110+random()*2140,phase:random()*1210,speed:270+random()*340,length:17+random()*32,alpha:.26+random()*.27,near:i%5===0}))
})();
/* BCN OS — one desktop shell, backed by the existing resident/quest/job records. */
const OS_APPS=[
 {id:'workspace',label:'Workspace',short:'Công việc',ic:'monitor',tone:'mint',desc:'Việc đã nhận và những phản hồi cần xử lý'},
 {id:'market',label:'BCN Freelance',short:'Freelance',ic:'briefcase',tone:'cyan',desc:'Tìm công việc từ cư dân thành phố'},
 {id:'calendar',label:'Lịch cá nhân',short:'Lịch',ic:'calendar',tone:'blue',desc:'Lịch làm việc và học tập'},
 {id:'learning',label:'BCN Learning',short:'Học tập',ic:'book',tone:'violet',desc:'Lớp học Discord và bài tập Arena'},
 {id:'portfolio',label:'Kho sản phẩm',short:'Sản phẩm',ic:'folder',tone:'gold',desc:'Lưu liên kết và sản phẩm đã nghiệm thu'},
 {id:'inbox',label:'Hộp thư',short:'Hộp thư',ic:'mail',tone:'rose',desc:'Tin thành phố và phản hồi công việc'},
 {id:'focus',label:'Focus Space',short:'Tập trung',ic:'clock',tone:'mint',desc:'Phiên tập trung cá nhân'},
 {id:'settings',label:'Cài đặt',short:'Cài đặt',ic:'settings',tone:'slate',desc:'Ghim ứng dụng, hình nền và chuyển động'}
];
const OS_EXTRA_ICONS={
 apps:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.8 2.5 2 .9 2.4-1.1 2 3.5-2 1.8v2.8l2 1.8-2 3.5-2.4-1.1-2 .9L14 21h-4l-.8-2.5-2-.9-2.4 1.1-2-3.5 2-1.8v-2.8l-2-1.8 2-3.5 2.4 1.1 2-.9z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 sparkle:'<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
 pin:'<path d="m16 3 5 5-3 2-1 5-3 2-7-7 2-3 5-1zM12 15l-8 8"/>',
 play:'<path d="m8 5 12 7-12 7z"/>',
 pause:'<path d="M9 5v14m6-14v14"/>'
};
function osIcon(name){return OS_EXTRA_ICONS[name]?'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+OS_EXTRA_ICONS[name]+'</svg>':icon(name)}
function osApp(id){return OS_APPS.find(a=>a.id===id)}
function osState(){
 const defaults=['workspace','market','calendar','learning','inbox'];
 if(!resident.os||typeof resident.os!=='object'||Array.isArray(resident.os))resident.os={pins:defaults,portfolio:[],focus:{duration:25,remaining:1500,end:0},wall:'live',seq:0};
 const s=resident.os;s.pins=Array.isArray(s.pins)?[...new Set(s.pins.filter(id=>osApp(id)))].slice(0,6):defaults;
 if(!s.pins.length)s.pins=defaults;
 if(!Array.isArray(s.portfolio))s.portfolio=[];else s.portfolio=s.portfolio.filter(x=>x&&typeof x.title==='string'&&typeof x.url==='string'&&validSubmission(x.url));
 if(!s.focus||![25,50].includes(s.focus.duration))s.focus={duration:25,remaining:1500,end:0};
 if(!Number.isFinite(s.focus.remaining)||s.focus.remaining<0)s.focus.remaining=s.focus.duration*60;
 if(!Number.isFinite(s.focus.end))s.focus.end=0;
 if(!Number.isFinite(s.seq))s.seq=0;
 if(!['live','still'].includes(s.wall))s.wall='live';
 return s
}
let osDrawer=false,osInboxDetail=null,osPortfolioEdit=null,osFocusTimer=0;
const osWorkStatus={open:'Đang tuyển',active:'Đang làm',revision:'Cần chỉnh sửa',review:'Chờ duyệt',done:'Đã nghiệm thu',offered:'Chờ xác nhận',cancelled:'Đã hủy',pending:'Chờ điều phối'};
function osAppForRoute(){return ['market','my','detail'].includes(pcRoute)?'market':pcRoute==='quest'?'calendar':pcRoute==='feedback'?'workspace':osApp(pcRoute)?pcRoute:null}
function osWorkItems(){
 // Older local saves can contain a quest without a deadline or with a legacy ID.
 // A single stale record must not prevent the entire desktop from opening.
 const items=freelanceJobs.filter(j=>j&&typeof j.id==='string'&&j.status!=='open').map(j=>({id:j.id,title:j.title,source:j.npc,status:j.status,date:j.date,kind:'job',reward:j.reward,link:j.link}));
 for(const x of quests.filter(x=>x&&typeof x.id==='string'&&!x.freelance&&!x.academy&&!x.id.startsWith('uside-')&&x.type!=='event'))items.push({id:x.id,title:x.title,source:x.source,status:x.id==='ui'&&questStatus(x)==='active'?'revision':questStatus(x),date:x.date,kind:'quest',reward:x.reward});
 return items.map(x=>({...x,title:String(x.title||'Công việc'),source:String(x.source||'BCN City'),date:roomValidDay(x.date)?x.date:''})).sort((a,b)=>((a.status==='revision'?0:a.status==='active'||a.status==='offered'?1:a.status==='review'?2:3)-(b.status==='revision'?0:b.status==='active'||b.status==='offered'?1:b.status==='review'?2:3))||(a.date||'9999-12-31').localeCompare(b.date||'9999-12-31'))
}
function osDue(x){return roomValidDay(x.date)?'Hạn '+shortDate(x.date):'Chưa đặt hạn'}
function osItemAction(x){return x.kind==='job'?'job-open':x.id==='ui'?'feedback':'quest-open'}
function osNotificationCount(){return mobileUnread(resident)+resident.notices.filter(n=>n.status==='unread').length}
function osStatus(a){switch(a.id){case'market':return freelanceJobs.filter(j=>j.status==='open').length+' việc đang mở';case'workspace':return osWorkItems().filter(x=>['active','revision','offered'].includes(x.status)).length+' việc cần xử lý';case'calendar':return activeQuests().length+' lịch / quest đang theo dõi';case'learning':return academyEnrollments(resident).length+' lớp đã đăng ký';case'inbox':return osNotificationCount()?osNotificationCount()+' thư chưa đọc':'Không có thư mới';case'portfolio':return osPortfolioItems().length+' sản phẩm';case'focus':return osState().focus.end&&osFocusSeconds(osState().focus)>0?'Đang tập trung':'25 / 50 phút';default:return 'Tùy chỉnh cá nhân'}}
function osBadge(id){const n=id==='inbox'?osNotificationCount():id==='workspace'?osWorkItems().filter(x=>x.status==='revision'||x.status==='offered').length:0;return n?'<i class="os-count">'+Math.min(n,99)+'</i>':''}
function osIconTile(a){return '<span class="os-tile '+a.tone+'">'+osIcon(a.ic)+osBadge(a.id)+'</span>'}
function osDock(){
 const s=osState(),cur=osAppForRoute();
 return '<nav class="os-dock" aria-label="Ứng dụng ghim"><button class="os-dock-btn os-home '+(pcRoute==='desktop'&&!osDrawer?'selected':'')+'" data-action="pc-desktop" title="Màn hình chính">'+ '<span class="os-tile slate">'+icon('home')+'</span><span>Trang chủ</span></button><i class="os-dock-sep"></i>'+s.pins.map(id=>{const a=osApp(id);return '<button class="os-dock-btn '+(cur===id?'selected':'')+'" data-action="os-app" data-id="'+a.id+'" title="'+a.label+'" aria-label="'+a.label+'">'+osIconTile(a)+'<span>'+a.short+'</span></button>'}).join('')+'<i class="os-dock-sep"></i><button class="os-dock-btn os-all '+(osDrawer?'selected':'')+'" data-action="os-drawer" aria-expanded="'+osDrawer+'" title="Tất cả ứng dụng"><span class="os-tile slate">'+osIcon('apps')+'</span><span>Ứng dụng</span></button></nav>'
}
function osBar(){const w=ambientRuntime.weather,wet=w.mode==='manual'?w.target===1:w.value>.45;return '<header class="pc-bar os-systembar"><button class="os-logo-btn" data-action="pc-desktop" aria-label="Màn hình chính BCN OS"><span class="pc-brand" id="modalTitle"><span class="os-symbol" aria-hidden="true"><i></i></span><span>BCN<span class="os-brand-light"> OS</span></span></span></button><div class="os-top-center"><span class="os-clock"><strong>'+currentTime()+'</strong><small>'+safeText(residentClockDate().replace('Mô phỏng · ',''))+'</small></span><span class="os-top-rule"></span><span class="os-weather-read">'+(wet?WEATHER_RAIN:WEATHER_SUN)+'<span>'+(wet?'Mưa nhẹ':'Trời quang')+'</span></span></div><div class="pc-bar-right"><button class="os-sys-icon" data-action="os-app" data-id="inbox" aria-label="Hộp thư" title="Hộp thư">'+icon('bell')+osBadge('inbox')+'</button><button class="os-sys-icon" data-action="os-app" data-id="settings" aria-label="Cài đặt" title="Cài đặt">'+osIcon('settings')+'</button><span class="os-system-user" title="BCN #'+safeText(accountNow().id||'')+'"><span class="os-mini-avatar">'+accountAvatar()+'</span><strong>'+safeText(accountNow().name||'Cư dân')+'</strong></span><button class="os-exit" data-action="close" aria-label="Về phòng">'+icon('close')+' Về phòng</button></div></header>'}
function osSuggestion(){
 const s=osState(),work=osWorkItems(),revision=work.find(x=>x.status==='revision'),today=activeQuests().filter(x=>x.type==='event'&&x.date===DEMO_TODAY).sort((a,b)=>a.start-b.start)[0],active=work.find(x=>['active','offered'].includes(x.status));
 if(revision)return {tag:'Cần phản hồi',title:revision.title,detail:revision.source+' · '+osDue(revision),action:osItemAction(revision),id:revision.id,cta:'Xem phản hồi'};
 if(today)return {tag:'Lịch hôm nay',title:today.title,detail:hm(today.start)+' · '+today.source,action:'quest-open',id:today.id,cta:'Xem lịch'};
 if(active)return {tag:'Tiếp tục công việc',title:active.title,detail:active.source+' · '+osDue(active),action:osItemAction(active),id:active.id,cta:'Tiếp tục'};
 if(s.last?.route==='detail'){const j=jobById(s.last.id);if(j&&j.status!=='done')return {tag:'Tiếp tục phiên trước',title:j.title,detail:j.npc+' · '+(osWorkStatus[j.status]||'Xem yêu cầu'),action:'job-open',id:j.id,cta:'Mở lại'};}
 if(s.last&&['market','my','learning','portfolio'].includes(s.last.route)){const a=osApp(s.last.route==='my'?'market':s.last.route);return {tag:'Tiếp tục phiên trước',title:a.label,detail:osStatus(a),action:s.last.route==='my'?'pc-my':'os-app',id:a.id,cta:'Mở lại'}}
 const available=freelanceJobs.filter(j=>j.status==='open').length;
 return {tag:'Gợi ý cho bạn',title:available?'Tìm một công việc phù hợp':'Khám phá cơ hội học tập',detail:available?available+' công việc đang mở tại BCN Freelance':'Xem lớp đã đăng ký và bài tập.',action:'os-app',id:available?'market':'learning',cta:available?'Khám phá việc làm':'Mở học tập'}
}
function osDesktop(){const a=osSuggestion();return '<div class="os-desktop-view"><div class="os-desktop-copy"><div class="os-greeting">'+(night?'Chào buổi tối, ':'Chào ')+safeText(accountNow().name||'cư dân')+'!'+'</div><article class="os-context"><div class="os-context-kicker">'+osIcon('sparkle')+' '+safeText(a.tag)+'</div><h1>'+safeText(a.title)+'</h1><p>'+safeText(a.detail)+'</p><button class="os-glass-action" data-action="'+a.action+'" data-id="'+safeText(a.id||'')+'">'+safeText(a.cta)+' '+icon('arrow')+'</button></article></div></div>'}
function osDrawerPanel(){return '<section class="os-drawer" aria-label="Tất cả ứng dụng"><div class="os-drawer-head"><h2>Ứng dụng</h2><button data-action="os-drawer" aria-label="Đóng danh sách ứng dụng">'+icon('close')+'</button></div><div class="os-drawer-grid">'+OS_APPS.map(a=>'<button class="os-drawer-app" data-action="os-app" data-id="'+a.id+'">'+osIconTile(a)+'<div><b>'+a.label+'</b><small>'+safeText(osStatus(a))+'</small></div>'+icon('chevron')+'</button>').join('')+'</div></section>'}
function osAppHead(title,desc,actions=''){return '<div class="os-app-heading"><div><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+actions+'</div>'}
function osEmpty(ic,title,desc,act='',id='',label=''){return '<div class="os-empty">'+osIcon(ic)+'<h3>'+title+'</h3><p>'+desc+'</p>'+(act?'<button class="os-primary" data-action="'+act+'" data-id="'+id+'">'+label+' '+icon('arrow')+'</button>':'')+'</div>'}
function osWorkRow(x){return '<button class="os-list-row" data-action="'+osItemAction(x)+'" data-id="'+safeText(x.id)+'"><span class="os-row-icon '+'mint'+'">'+osIcon('monitor')+'</span><span class="os-list-info"><strong>'+safeText(x.title)+'</strong><small>'+safeText(x.source)+' · '+osDue(x)+'</small></span><span class="os-status '+x.status+'">'+safeText(osWorkStatus[x.status]||x.status)+'</span>'+icon('chevron')+'</button>'}
function osWorkspace(){
 const items=osWorkItems(),pending=items.filter(x=>['active','revision','offered','pending'].includes(x.status)),review=items.filter(x=>x.status==='review'),done=items.filter(x=>x.status==='done');
 return osAppHead('Workspace','Công việc cá nhân · BCN Freelance','<button class="os-primary" data-action="pc-market">'+icon('briefcase')+' Tìm việc mới</button>')+'<div class="os-metrics"><div><span>Đang thực hiện</span><strong>'+pending.length+'</strong></div><div><span>Chờ duyệt</span><strong>'+review.length+'</strong></div><div><span>Đã nghiệm thu</span><strong>'+done.length+'</strong></div></div><div class="os-two-col"><main><section class="os-section"><h2>Cần xử lý</h2>'+(pending.length?pending.map(osWorkRow).join(''):osEmpty('monitor','Chưa có công việc đang làm','Nhận việc tại BCN Freelance để bắt đầu.','pc-market','','Tìm công việc'))+'</section><section class="os-section"><h2>Đang chờ duyệt</h2>'+(review.length?review.map(osWorkRow).join(''):'<p class="os-muted">Không có sản phẩm đang chờ duyệt.</p>')+'</section></main><aside><section class="os-section"><h2>Hoàn thành gần đây</h2>'+(done.length?done.slice(0,3).map(osWorkRow).join(''):'<p class="os-muted">Sản phẩm đã nghiệm thu sẽ xuất hiện tại đây.</p>')+'<button class="os-secondary" data-action="os-app" data-id="portfolio">Kho sản phẩm '+icon('arrow')+'</button></section></aside></div>'
}
function osLearning(){
 const classes=academyEnrollments(resident).map(e=>academyCourse(e.courseId)).filter(Boolean);
 return osAppHead('BCN Learning','Lớp đã đăng ký · học trên Discord')+(classes.length?'<div class="os-learn-grid">'+classes.map(c=>'<section class="os-section os-course"><div class="os-course-head">'+academyGlyph(c)+'<div><h2>'+safeText(c.name)+'</h2><p>'+safeText(c.level)+' · '+c.sessions.length+' buổi</p></div></div><div class="os-course-sessions">'+c.sessions.map((s,i)=>'<div class="os-session"><div class="os-date"><strong>'+s.date.slice(8)+'</strong><small>TH '+s.date.slice(5,7)+'</small></div><div><b>'+safeText(s.topic)+'</b><small>'+hm(s.start)+'–'+hm(s.end)+' · Buổi '+(i+1)+'</small></div><a class="os-secondary" href="'+ARENA_HOMEWORK+'" target="_blank" rel="noopener noreferrer">BTVN '+icon('arrow')+'</a></div>').join('')+'</div><a class="os-primary" href="'+safeText(c.discordUrl||'https://discord.com/app')+'" target="_blank" rel="noopener noreferrer">'+(c.discordUrl?'Vào lớp Discord':'Mở Discord')+' '+icon('arrow')+'</a></section>').join('')+'</div>':osEmpty('book','Bạn chưa đăng ký lớp học','Đến Học viện BCN để gặp tiếp tân và đăng ký khóa học.'))+'<section class="os-section os-arena"><div><h2>Đấu trường BCN</h2><p>Thử sức với các bài tập và thử thách hiện có.</p></div><a class="os-secondary" href="https://quizzes.bcn.id.vn" target="_blank" rel="noopener noreferrer">Mở Arena '+icon('arrow')+'</a></section>'
}
function osPortfolioItems(){const manual=osState().portfolio.map(x=>({...x,kind:'manual'}));const jobs=freelanceJobs.filter(j=>j.status==='done'&&validSubmission(j.link||'')).map(j=>({id:j.id,title:j.title,url:j.link,kind:'approved',source:j.npc}));return [...jobs,...manual]}
function osPortfolio(){const items=osPortfolioItems(),edit=osPortfolioEdit===null?null:osState().portfolio.find(x=>x.id===osPortfolioEdit)||{title:'',url:''};return osAppHead('Kho sản phẩm','Lưu các liên kết dự án thực sự của bạn.','<button class="os-primary" data-action="os-portfolio-add">+ Thêm liên kết</button>')+(edit?'<section class="os-section os-add-form"><h2>'+(osPortfolioEdit==='new'?'Thêm sản phẩm':'Sửa sản phẩm')+'</h2><label for="os-product-title">Tên sản phẩm</label><input id="os-product-title" class="os-input" maxlength="80" value="'+safeText(edit.title)+'" placeholder="Ví dụ: Website cá nhân"><label for="os-product-url">Đường dẫn (HTTP / HTTPS)</label><input id="os-product-url" class="os-input" type="url" value="'+safeText(edit.url)+'" placeholder="https://…"><div class="os-actions"><button class="os-primary" data-action="os-portfolio-save">Lưu</button><button class="os-secondary" data-action="os-portfolio-cancel">Hủy</button></div></section>':'')+(items.length?'<div class="os-product-grid">'+items.map(x=>'<article class="os-section os-product"><span class="os-row-icon '+(x.kind==='approved'?'mint':'gold')+'">'+osIcon('folder')+'</span><span class="os-status '+(x.kind==='approved'?'done':'active')+'">'+(x.kind==='approved'?'Đã nghiệm thu':'Tự lưu')+'</span><h2>'+safeText(x.title)+'</h2><p>'+safeText(x.source||'Liên kết cá nhân')+'</p><div class="os-actions"><a class="os-secondary" href="'+safeText(x.url)+'" target="_blank" rel="noopener noreferrer">Mở '+icon('arrow')+'</a>'+(x.kind==='manual'?'<button data-action="os-portfolio-edit" data-id="'+safeText(x.id)+'" class="os-secondary">Sửa</button><button data-action="os-portfolio-delete" data-id="'+safeText(x.id)+'" class="os-delete">Xóa</button>':'')+'</div></article>').join('')+'</div>':osEmpty('folder','Kho sản phẩm còn trống','Sản phẩm được duyệt tự động xuất hiện tại đây. Bạn cũng có thể tự lưu đường dẫn riêng.'))}
function osInbox(){const list=[...mobileNewsSorted(resident).map(n=>({kind:'news',id:n.id,title:n.title,subtitle:n.sender,read:n.read,body:n.body})),...resident.notices.slice().reverse().map(n=>({kind:'notice',id:n.id,title:n.title,subtitle:noticeStatus(n)+' · '+n.amount+' BCN',read:n.status!=='unread',body:['Khoản cần xử lý: '+n.amount+' BCN. Hạn '+shortDate(n.due)+'. '+noticeStatus(n)+'.']}))];
 const detail=list.find(x=>osInboxDetail&&x.id===osInboxDetail.id&&x.kind===osInboxDetail.kind);
 const feedback=osWorkItems().filter(x=>x.status==='revision');
 return osAppHead('Hộp thư','Đồng bộ với điện thoại và các công việc đang thực hiện')+'<div class="os-inbox-layout"><section class="os-section os-inbox-list"><h2>Thư và thông báo <span class="os-muted">'+osNotificationCount()+' chưa đọc</span></h2>'+feedback.map(osWorkRow).join('')+(list.length?list.map(x=>'<button class="os-list-row '+(!x.read?'unread':'')+(detail===x?' current':'')+'" data-action="'+(x.kind==='notice'?'os-notice':'os-read')+'" data-kind="'+x.kind+'" data-id="'+safeText(x.id)+'"><span class="os-row-icon blue">'+icon('mail')+'</span><span class="os-list-info"><strong>'+safeText(x.title)+'</strong><small>'+safeText(x.subtitle)+'</small></span>'+(!x.read?'<i class="os-unread-dot"></i>':'')+icon('chevron')+'</button>').join(''):'<p class="os-muted">Chưa có thư mới.</p>')+'</section><section class="os-section os-message-detail">'+(detail?'<small>'+safeText(detail.subtitle)+'</small><h2>'+safeText(detail.title)+'</h2>'+detail.body.map(t=>'<p>'+safeText(t)+'</p>').join('')+(detail.kind==='notice'?'<button class="os-primary" data-action="os-notice-phone" data-id="'+safeText(detail.id)+'">Xem chứng từ trên điện thoại '+icon('arrow')+'</button>':'<span class="os-status done">Đã đọc</span>'):osEmpty('mail','Chọn một thư','Nội dung sẽ hiển thị ở đây.'))+'</section></div>'
}
function osFocusSeconds(f,now=Date.now()){return f.end?Math.max(0,Math.ceil((f.end-now)/1000)):Math.max(0,Math.ceil(f.remaining))}
function osFocusText(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function osFocusPage(){const f=osState().focus,n=osFocusSeconds(f);return osAppHead('Focus Space','Một khoảng thời gian dành riêng cho công việc của bạn')+'<div class="os-focus-layout"><section class="os-section os-focus-card"><div class="os-duration"><button data-action="os-focus-duration" data-id="25" aria-pressed="'+(f.duration===25)+'">25 phút</button><button data-action="os-focus-duration" data-id="50" aria-pressed="'+(f.duration===50)+'">50 phút</button></div><div class="os-focus-ring" style="--progress:'+Math.min(100,100*n/(f.duration*60))+'%"><div><small>'+(f.end&&n?'ĐANG TẬP TRUNG':'PHIÊN TẬP TRUNG')+'</small><strong id="os-focus-time">'+osFocusText(n)+'</strong></div></div><div class="os-actions"><button class="os-primary" data-action="os-focus-toggle">'+osIcon(f.end&&n?'pause':'play')+' '+(f.end&&n?'Tạm dừng':n===0?'Bắt đầu lại':'Bắt đầu')+'</button><button class="os-secondary" data-action="os-focus-reset">Đặt lại</button></div></section><aside><section class="os-section"><h2>Âm thanh</h2><p class="os-muted">Dùng nhạc nền hiện tại của căn phòng.</p><button class="os-secondary" data-action="os-focus-music">'+icon('sun')+' '+(musicRuntime.wanted?'Tắt nhạc':'Bật nhạc')+'</button></section><section class="os-section"><h2>Công việc của bạn</h2>'+osWorkItems().filter(x=>['active','revision'].includes(x.status)).slice(0,3).map(osWorkRow).join('')+'<button class="os-secondary" data-action="os-app" data-id="workspace">Mở Workspace '+icon('arrow')+'</button></section></aside></div>'}
function osSettings(){const s=osState();return osAppHead('Cài đặt','Tùy chỉnh không gian làm việc')+'<div class="os-two-col"><section class="os-section"><h2>Ứng dụng ghim</h2><p class="os-muted">Tối đa 6 ứng dụng · theo thứ tự ghim</p>'+OS_APPS.map(a=>'<div class="os-pin-row">'+osIconTile(a)+'<div><b>'+a.label+'</b><small>'+a.desc+'</small></div><button class="os-toggle '+(s.pins.includes(a.id)?'on':'')+'" data-action="os-pin" data-id="'+a.id+'" role="switch" aria-checked="'+s.pins.includes(a.id)+'" aria-label="Ghim '+a.label+'"><i></i></button></div>').join('')+'</section><aside><section class="os-section"><h2>Hình nền</h2><div class="os-wall-preview"></div><div class="os-duration"><button data-action="os-wall" data-id="live" aria-pressed="'+(s.wall==='live')+'">Theo thời tiết</button><button data-action="os-wall" data-id="still" aria-pressed="'+(s.wall==='still')+'">Tĩnh</button></div><p class="os-muted">Hình nền sống dùng chung ngày đêm và thời tiết của thành phố.</p></section><section class="os-section"><h2>Chuyển động</h2><div class="os-pin-row"><div><b>Hiệu ứng môi trường</b><small>Đồng bộ cài đặt trong game</small></div><button class="os-toggle '+(ambientMotion()?'on':'')+'" data-action="os-motion" role="switch" aria-checked="'+ambientMotion()+'" aria-label="Chuyển động môi trường"><i></i></button></div></section></aside></div>'}
function osFeedback(){
 const x=quests.find(x=>x.id==='ui'),sent=submitted||x?.status==='review';return osAppHead('Phản hồi từ Café Mộc','', '<button class="os-secondary" data-action="os-app" data-id="workspace">Quay lại Workspace</button>')+(x?'<section class="os-section"><span class="os-status '+(sent?'review':'revision')+'">'+(sent?'Chờ duyệt':'Cần chỉnh sửa')+'</span><h2>Điểm tốt</h2><p>Bố cục và màu sắc phù hợp với quán.</p><h2>Điều cần chỉnh sửa</h2><p>Nút đặt bàn chưa đủ nổi bật. Hãy đặt CTA chính ở khu vực đầu trang và kiểm tra trên màn hình nhỏ.</p>'+(sent?'<p>Đã nộp bản chỉnh sửa.</p>':'<label class="os-label" for="submissionInput">Link bản nộp sửa</label><input class="os-input" id="submissionInput" type="url" placeholder="https://…"><button class="os-primary" data-action="os-submit-feedback">Nộp bản chỉnh sửa</button>')+'</section>':osEmpty('mail','Không có phản hồi','Phản hồi công việc sẽ xuất hiện trong Workspace.'))
}
function osWindow(){
 const route=pcRoute,app=osApp(osAppForRoute()),isFreelance=['market','my','detail'].includes(route);
 let content=isFreelance?'<div class="market-frame">'+marketSidebar()+'<main class="market-main">'+(route==='market'?marketplace():route==='my'?myJobs():jobDetail())+'</main></div>':route==='calendar'?'<div class="os-calendar">'+calendarHome().replace(/^.*?(?=<div class="cal-columns">)/s,'').replace(/<div class="cal-pending">[\s\S]*?<\/div><\/aside>/,"</aside>")+'</div>':route==='quest'?'<div class="os-quest">'+(selectedQuest==='new'||quests.some(x=>x.id===selectedQuest)?questDetail().replace(/^.*?(?=<div class="quest-detail">)/s,''):osEmpty('calendar','Không có lịch này','Quay lại lịch cá nhân.','calendar','','Mở lịch'))+'</div>':({workspace:osWorkspace,learning:osLearning,portfolio:osPortfolio,inbox:osInbox,focus:osFocusPage,settings:osSettings,feedback:osFeedback}[route]||osWorkspace)();
 return '<section class="os-window '+(isFreelance?'os-browser-window':'')+'" aria-label="'+safeText(app?.label||'Ứng dụng')+'"><div class="os-window-bar"><div>'+osIconTile(app||osApp('workspace'))+'<strong>'+safeText(app?.label||'Workspace')+'</strong>'+(isFreelance?'<span class="os-site-address">freelance.bcn.city</span>':'')+'</div><button data-action="pc-desktop" aria-label="Đóng ứng dụng, về màn hình chính" title="Đóng ứng dụng">'+icon('close')+'</button></div><div class="os-window-body '+(isFreelance?'flush':'')+'">'+content+'</div></section>'
}
function osHome(){
 if(pcRoute!=='desktop'&&!osAppForRoute())pcRoute='desktop';
 if(pcRoute==='detail'&&!jobById(selectedJob))pcRoute='market';
 const shell='<div class="os-wallpaper '+(night?'night':'')+' '+(osState().wall==='still'?'still':'')+'" aria-hidden="true"><canvas class="os-rain-canvas" width="1920" height="1080"></canvas></div>';
 let page;
 try{page=pcRoute==='desktop'?osDesktop():osWindow()}
 catch(error){
  console.error('BCN OS: không thể mở ứng dụng',pcRoute,error);
  page='<section class="os-window" aria-label="Ứng dụng chưa tải được"><div class="os-window-bar"><div><strong>BCN OS</strong></div><button data-action="pc-desktop" aria-label="Về màn hình chính">'+icon('close')+'</button></div><div class="os-window-body"><section class="os-section os-error-panel">'+osEmpty('monitor','Không mở được ứng dụng này','Dữ liệu có thể chưa sẵn sàng. Bạn vẫn có thể quay về desktop hoặc thử lại.','os-retry','','Thử lại')+'</section></div></section>';
 }
 return shell+osBar()+page+osDock()+(osDrawer?osDrawerPanel():'');
}

// The train follows the visible elevated rail in the original wallpaper, scaled to 1920×1080.
// End before the temple and the rail's occluded stretch; small fades keep occlusion believable.
const OS_RAIL=[[76,365],[140,346.5],[240,332.5],[340,323.5],[440,316],[540,308.5],[640,303],[720,300]];
function osRailPoint(x){let i=0;while(i<OS_RAIL.length-2&&x>OS_RAIL[i+1][0])i++;const a=OS_RAIL[i],b=OS_RAIL[i+1],f=(x-a[0])/(b[0]-a[0]);return {x:2*x,y:2*(a[1]+(b[1]-a[1])*f),angle:Math.atan2(b[1]-a[1],b[0]-a[0])}}
function osPaintTrain(ctx,seconds,night){
 const t=(seconds+12)%43;if(t>=13)return;
 const u=t/13,x=105+598*u,opacity=Math.min(1,u*12,(1-u)*12);
 for(let i=0;i<2;i++){
  const p=osRailPoint(x-i*22),scale=1-.35*u;ctx.save();ctx.translate(p.x,p.y-3);ctx.rotate(p.angle);ctx.scale(scale,scale);ctx.globalAlpha=opacity*.91;
  ctx.fillStyle='#24475d';ctx.fillRect(-19,-8,39,9);ctx.fillStyle=night?'#b7d8e6':'#e9f5f2';ctx.fillRect(-19,-12,38,9);ctx.fillStyle=night?'#f8dfa1':'#4f879d';
  for(let j=0;j<4;j++)ctx.fillRect(-14+j*8,-10,5,4);
  ctx.fillStyle='#5da6bd';ctx.fillRect(-19,-4,38,3);ctx.restore()
 }
}
const OS_LIGHTS=[[59,198,3,7],[65,207,3,7],[73,217,3,7],[78,230,3,7],[360,242,2,5],[366,250,2,5],[504,193,3,6],[510,211,3,6],[515,231,3,6],[884,176,3,6],[891,194,3,6],[897,214,3,6],[912,185,3,6]];
function osPaintLights(ctx,seconds){ctx.save();ctx.fillStyle='#ffe4ad';for(const [x,y,w,h] of OS_LIGHTS){ctx.globalAlpha=.55+.18*Math.sin(seconds*.22+x*.4);ctx.fillRect(x*2,y*2,w,h)}ctx.restore()}
function osUpdateWeather(amount,now=performance.now()){
 if(currentModal!=='work')return;
 amount=Number.isFinite(amount)?Math.max(0,Math.min(1,amount)):0;
 const wall=modal.querySelector('.os-wallpaper'),b=modal.querySelector('.os-weather-read'),wet=ambientRuntime.weather.mode==='manual'?ambientRuntime.weather.target===1:amount>.45;
 if(b&&b.dataset.wet!==String(wet)){b.dataset.wet=String(wet);b.innerHTML=(wet?WEATHER_RAIN:WEATHER_SUN)+'<span>'+(wet?'Mưa nhẹ':'Trời quang')+'</span>'}
 if(!wall)return;
 wall.classList.toggle('night',night);
 if(now-osLastClock>900){osLastClock=now;const clock=modal.querySelector('.os-clock strong'),date=modal.querySelector('.os-clock small');if(clock)clock.textContent=currentTime();if(date)date.textContent=residentClockDate()}
 const live=resident.os?.wall!=='still';wall.style.setProperty('--os-rain',live?amount.toFixed(3):'0');
 const canvas=wall.querySelector('canvas'),ctx=canvas?.getContext?.('2d');if(!ctx)return;
 if(pcRoute!=='desktop'||!live){if(canvas.dataset.active==='1'){ctx.clearRect(0,0,1920,1080);canvas.dataset.active='0'}return}
 canvas.dataset.active='1';ctx.clearRect(0,0,1920,1080);
 const moving=ambientMotion(),seconds=moving?now/1000:0;
 if(night)osPaintLights(ctx,seconds);if(moving)osPaintTrain(ctx,seconds,night);
 if(amount<=.001)return;
 ctx.save();ctx.strokeStyle=night?'#c3dffd':'#eaf9ff';ctx.lineCap='round';
 for(const d of OS_RAIN_PARTICLES.slice(0,100)){const y=(d.phase+seconds*d.speed)%1210-65,x=d.x+(y+65)*.078;ctx.globalAlpha=d.alpha*amount*.75;ctx.lineWidth=d.near?1.7:1.15;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d.length*.078,y+d.length);ctx.stroke()}ctx.restore()
}
function osStopTimer(){if(osFocusTimer){clearInterval(osFocusTimer);osFocusTimer=0}}
function osFocusTick(){const f=osState().focus,n=osFocusSeconds(f);if(currentModal!=='work'||pcRoute!=='focus'){osStopTimer();return}const el=document.getElementById('os-focus-time');if(el){el.textContent=osFocusText(n);el.closest?.('.os-focus-ring')?.style.setProperty('--progress',Math.min(100,100*n/(f.duration*60))+'%')}if(f.end&&n===0){f.end=0;f.remaining=0;saveResident();showModal('work');notify('Phiên tập trung đã hoàn thành. Hãy nghỉ ngơi một chút.')}}
function osRefreshWallpaper(now=performance.now()){
 // The desktop must stay usable even if the GPU/canvas effect fails.
 try{osUpdateWeather(ambientRuntime.weather.value,now);return true}
 catch(error){console.warn('BCN OS: tắt hiệu ứng hình nền do lỗi canvas',error);return false}
}
function osAfterRender(){osStopTimer();osStopWallpaper();if(osRefreshWallpaper())osWallpaperFrame=requestAnimationFrame(osWallpaperTick);if(pcRoute==='focus')osFocusTimer=setInterval(osFocusTick,1000);const target=osDrawer?'.os-drawer-app':pcRoute==='desktop'?'.os-logo-btn':'.os-window-bar button';modal.querySelector(target)?.focus({preventScroll:true})}
function osEscape(){if(currentModal!=='work')return false;if(osDrawer){osDrawer=false;showModal('work')}else if(pcRoute!=='desktop')osGo('desktop');else closeModal();return true}
function osGo(route,id){if(route==='detail'&&!jobById(id||selectedJob))route='market';osDrawer=false;osPortfolioEdit=null;osInboxDetail=null;pcRoute=route;if(id)selectedJob=id;if(route==='detail')osState().last={route,id:selectedJob};else if(['market','my','learning','portfolio'].includes(route))osState().last={route};saveResident();showModal('work')}
function handleOSAction(act,b){
 const id=b.dataset.id;
 if(currentModal!=='work')return false;
 if(act==='os-retry'){showModal('work');return true}
 if(act==='os-app'){if(osApp(id))osGo(id);return true}
 if(act==='os-drawer'){osDrawer=!osDrawer;showModal('work');return true}
 if(act==='os-pin'){const s=osState();if(s.pins.includes(id)){if(s.pins.length<=1){notify('Giữ ít nhất một ứng dụng trên Dock.');return true}s.pins=s.pins.filter(x=>x!==id)}else if(osApp(id)){if(s.pins.length>=6){notify('Dock đã có 6 ứng dụng. Hãy bỏ ghim một ứng dụng.');return true}s.pins.push(id)}saveResident();showModal('work');return true}
 if(act==='os-wall'){if(['live','still'].includes(id))osState().wall=id;saveResident();showModal('work');return true}
 if(act==='os-motion'){resident.ambientMotion=!ambientMotion();ambientRefresh();saveResident();showModal('work');return true}
 if(act.startsWith('os-portfolio-')){
  const s=osState();if(act==='os-portfolio-add')osPortfolioEdit='new';else if(act==='os-portfolio-edit')osPortfolioEdit=id;else if(act==='os-portfolio-cancel')osPortfolioEdit=null;else if(act==='os-portfolio-delete'){s.portfolio=s.portfolio.filter(x=>x.id!==id);osPortfolioEdit=null}
  else if(act==='os-portfolio-save'){const title=(document.getElementById('os-product-title')?.value||'').trim(),url=(document.getElementById('os-product-url')?.value||'').trim();if(!title||title.length>80||!validSubmission(url)){notify('Nhập tên (tối đa 80 ký tự) và link HTTP/HTTPS hợp lệ.');return true}const x=s.portfolio.find(x=>x.id===osPortfolioEdit);if(x)Object.assign(x,{title,url});else{if(s.portfolio.length>=100){notify('Kho đã đạt 100 liên kết cá nhân.');return true}s.portfolio.push({id:'os-prod-'+(++s.seq),title,url})}osPortfolioEdit=null;notify('Đã lưu liên kết cá nhân.')}
  saveResident();showModal('work');return true
 }
 if(act==='os-read'){let m=b.dataset.kind==='news'?resident.cityNews.find(x=>x.id===id):null;if(m){mobileReadNews(resident,id);osInboxDetail={kind:b.dataset.kind,id};syncUnread();saveResident();showModal('work')}return true}
 if(act==='os-notice'){const n=resident.notices.find(x=>x.id===id);if(n){readResidentNotice(resident,id);osInboxDetail={kind:'notice',id};syncUnread();saveResident();showModal('work')}return true}
 if(act==='os-notice-phone'){showResidentNotice(id);return true}
 if(act.startsWith('os-focus-')){const f=osState().focus,n=osFocusSeconds(f);if(act==='os-focus-duration'&&[25,50].includes(Number(id))){f.duration=Number(id);f.remaining=f.duration*60;f.end=0}else if(act==='os-focus-reset'){f.remaining=f.duration*60;f.end=0}else if(act==='os-focus-toggle'){if(f.end&&n){f.remaining=n;f.end=0}else{f.remaining=n||f.duration*60;f.end=Date.now()+f.remaining*1000}}else if(act==='os-focus-music'){musicRuntime.wanted?musicPause():musicStart()}saveResident();showModal('work');return true}
 if(act==='os-submit-feedback'){const val=(document.getElementById('submissionInput')?.value||'').trim();if(!validSubmission(val)){notify('Hãy nhập link HTTP/HTTPS hợp lệ.');return true}submitted=true;const task=quests.find(x=>x.id==='ui');if(task){task.status='review';task.link=val}saveResident();showModal('work');notify('Đã gửi bản chỉnh sửa (mô phỏng).');return true}
 if(act==='calendar'){osGo('calendar');return true}
 if(act==='feedback'){osGo('feedback');return true}
 if(act==='quest-open'){selectedQuest=id;let x=quests.find(x=>x.id===id);if(x){selectedDate=x.date;calendarDate=fromKey(x.date);calendarDate.setDate(1)}osGo('quest');return true}
 if(act==='cal-select'){selectedDate=b.dataset.date;osGo('calendar');return true}
 if(act==='cal-prev'||act==='cal-next'){calendarDate=new Date(calendarDate.getFullYear(),calendarDate.getMonth()+(act==='cal-prev'?-1:1),1);selectedDate=dayKey(calendarDate);osGo('calendar');return true}
 if(act==='cal-today'){selectedDate=DEMO_TODAY;calendarDate=fromKey(DEMO_TODAY);calendarDate.setDate(1);osGo('calendar');return true}
 if(act==='coordination'){coordinationSent=true;showModal('work');notify('Đã ghi nhận yêu cầu điều phối (mô phỏng).');return true}
 return false
}
let osWallpaperFrame=0,osLastFrame=0,osLastClock=-Infinity;
function osStopWallpaper(){cancelAnimationFrame(osWallpaperFrame);osWallpaperFrame=0;osLastFrame=0;osLastClock=-Infinity}
function osWallpaperTick(now){if(currentModal!=='work'){osStopWallpaper();return}if(!document.hidden&&now-osLastFrame>=45){osLastFrame=now;if(!osRefreshWallpaper(now)){osWallpaperFrame=0;return}}osWallpaperFrame=requestAnimationFrame(osWallpaperTick)}
