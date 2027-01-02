/* Room interaction state: separate from wallet, quests and story progression. */
const ROOM_OBJECTS=[
 {id:'window',name:'Cửa sổ',rect:[13,146,393,402],pin:[339,204],art:'window',tone:'sky'},
 {id:'lotus',name:'Tranh hoa sen',rect:[526,180,143,271],pin:[643,240],art:'lotus',tone:'coral'},
 {id:'bookshelf',name:'Kệ sách',rect:[779,263,207,489],pin:[941,318],art:'book',tone:'amber'},
 {id:'plant',name:'Chậu cây',rect:[679,455,94,284],pin:[746,480],art:'plant',tone:'green'},
 {id:'bed',name:'Giường ngủ',rect:[226,550,450,412],extra:[[180,666,46,55]],pin:[575,591],art:'bed',tone:'coral'},
 {id:'drawer',name:'Tủ đầu giường',rect:[0,791,222,187],pin:[178,821],art:'drawer',tone:'amber'},
 {id:'lamp',name:'Đèn bàn',rect:[993,385,112,161],pin:[1074,403],art:'lamp',tone:'amber'},
 {id:'computer',name:'Góc làm việc',rect:[1107,394,198,164],extra:[[1054,560,208,219],[1296,555,161,203]],pin:[1280,412],art:'monitor',tone:'sky'},
 {id:'calendar',name:'Lịch treo tường',rect:[1313,295,147,149],pin:[1431,310],art:'calendar',tone:'coral'},
 {id:'littleplant',name:'Cây nhỏ trên bàn',rect:[1321,461,111,88],pin:[1411,478],label:[1365,473],art:'plant',tone:'green'},
 {id:'door',name:'Cửa ra vào',rect:[1483,211,249,529],pin:[1532,467],label:[1623,441],art:'door',tone:'amber'},
 {id:'wardrobe',name:'Tủ quần áo',rect:[1746,205,174,709],pin:[1803,481],art:'wardrobe',tone:'green'},
 {id:'rug',name:'Tấm thảm',rect:[684,808,747,192],pin:[1040,860],art:'rug',tone:'coral'},
 {id:'aquarium',name:'Bể cá',rect:[32,660,147,115],pin:[105,710],art:'aquarium',tone:'sky'}
];
const ROOM_NOTES=[
 {title:'Bắt đầu với một câu hỏi',text:'Trước khi viết code, thử nói rõ người dùng đang gặp vấn đề gì. Một câu hỏi đúng có thể giúp bạn bớt một buổi làm lại.'},
 {title:'Viết cho người đọc sau',text:'Đặt tên biến và hàm sao cho người khác hiểu được ý định của bạn. Người đọc sau đôi khi chính là bạn vào tuần tới.'},
 {title:'Một thay đổi nhỏ mỗi lần',text:'Sửa một vấn đề, chạy thử rồi mới làm tiếp. Khi có lỗi, bạn sẽ dễ biết thay đổi nào làm nó xuất hiện.'},
 {title:'Hỏi AI như một đồng nghiệp',text:'Nêu mục tiêu, bối cảnh và kết quả mong muốn. Đừng dừng ở đoạn code AI tạo ra; thử nghiệm và giải thích nó bằng lời của bạn.'},
 {title:'Phản hồi là nguyên liệu',text:'Khi nhận góp ý, hỏi lại tiêu chí nào chưa đạt và thử một cách sửa. Góp ý về sản phẩm không phải đánh giá giá trị của bạn.'},
 {title:'Học cách kết thúc',text:'Một việc nhỏ hoàn thành và kiểm chứng được có ích hơn năm việc dang dở. Chọn một đầu việc đủ nhỏ để kết thúc hôm nay.'},
 {title:'Tạm rời màn hình',text:'Khi đã kẹt quá lâu, hãy nghỉ một lát và quay lại diễn đạt vấn đề. Không phải lúc nào ngồi thêm cũng mang lại câu trả lời.'}
];
function roomState(state){
 if(!state.roomDiscovery||typeof state.roomDiscovery!=='object')state.roomDiscovery={seen:[],plants:{},journal:[]};
 let r=state.roomDiscovery;if(!Array.isArray(r.seen))r.seen=[];if(!r.plants||typeof r.plants!=='object')r.plants={};if(!Array.isArray(r.journal))r.journal=[];return r;
}
function roomDiscover(state,id){if(!ROOM_OBJECTS.some(o=>o.id===id))return false;let r=roomState(state);if(!r.seen.includes(id))r.seen.push(id);return true}
function roomIsNew(state,id){return ROOM_OBJECTS.some(o=>o.id===id)&&!roomState(state).seen.includes(id)}
function roomDay(at=GameTestClock.now()){return GameTestClock.day(at)}
function roomValidDay(date){return typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date}
function roomWater(state,id,date){
 if(!['plant','littleplant'].includes(id)||!roomValidDay(date))return {ok:false,reason:'invalid'};
 let r=roomState(state);if(r.plants[id]===date)return {ok:false,reason:'already'};
 r.plants[id]=date;return {ok:true}
}
function roomReadNote(date){
 if(!roomValidDay(date))return ROOM_NOTES[0];
 const index=new Date(date+'T12:00:00Z').getUTCDay();
 return ROOM_NOTES[index]
}
function roomSaveJournal(state,date,raw){
 if(!roomValidDay(date)||typeof raw!=='string')return {ok:false};
 let text=raw.trim();if(!text||text.length>240)return {ok:false};
 const r=roomState(state);const before=r.journal.filter(e=>e&&e.date!==date);r.journal=[{date,text},...before].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,14);return {ok:true}
}
function roomJournalFor(state,date){return roomState(state).journal.find(e=>e.date===date)?.text||''}


/* Interaction zones are only geometric hover data, never click targets. */
const ROOM_BUTTONS=Object.freeze({
 window:[224,317],lotus:[603,332],bookshelf:[877,402],plant:[728,635],
 bed:[452,801],drawer:[129,867],lamp:[1047,455],
 computer:[1206,437],calendar:[1384,350],littleplant:[1375,522],
 door:[1576,468],wardrobe:[1821,502],rug:[1093,969],aquarium:[105,710]
});
function roomHoverAt(x,y,objects=ROOM_OBJECTS){
 if(!Number.isFinite(x)||!Number.isFinite(y))return '';
 const hits=[];
 for(const o of objects)for(const r of [o.rect,...(o.extra||[])]){
  if(x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3])hits.push({id:o.id,area:r[2]*r[3]})
 }
 hits.sort((a,b)=>a.area-b.area);
 return hits[0]?.id||'';
}


/* All room interactions share the same anchored dialogue, before existing functions. */
let roomSelected='', roomPage='inspect', roomHints=false,roomFlash='',roomFocusKey='';
const ROOM_ART={
 window:'<rect x="7" y="6" width="50" height="45" rx="4" fill="#d5e7e2" stroke="#648d82" stroke-width="3"/><path d="M12 40 26 25l14 12 12-17v26H12Z" fill="#90b6a0"/><circle cx="44" cy="17" r="6" fill="#f2c477"/><path d="M32 7v43M8 29h48" stroke="#709b8e" stroke-width="3"/>',
 lotus:'<rect x="13" y="5" width="38" height="54" rx="3" fill="#80a99c" stroke="#6a8a74" stroke-width="2"/><path d="M31 46C18 42 16 32 18 24c5 2 9 7 13 15C27 27 28 20 32 14c5 6 6 14 1 25 5-8 9-12 15-14 1 9-3 17-15 21z" fill="#f9e8c5" stroke="#d6c5a1" stroke-width="1.5"/><path d="M9 5h46M9 59h46" stroke="#9d774b" stroke-width="4" stroke-linecap="round"/>',
 book:'<path d="M7 14q13-5 25 3 12-8 25-3v36q-16-6-25 2Q19 44 7 50Z" fill="#fff6de" stroke="#9b784a" stroke-width="2.5"/><path d="M32 17v35M13 25l12 3m-12 7 12 3m14-10 12-3m-12 13 12-3" stroke="#bea47a" stroke-width="2.5" stroke-linecap="round"/>',
 plant:'<path d="M33 39C34 25 23 11 12 10c-1 13 5 23 18 27M33 38C33 19 43 10 54 9c0 13-8 24-19 29" fill="#8abb80" stroke="#638e68" stroke-width="2.5"/><path d="M33 42c-12-18-2-28 1-31 10 10 10 22-1 31Z" fill="#b2ce93" stroke="#719a70" stroke-width="2"/><path d="M17 40h31l-5 18H22Z" fill="#e6bd8e" stroke="#a27f5b" stroke-width="2.5"/><path d="M18 45h29" stroke="#b0875d" stroke-width="2"/>',
 bed:'<rect x="9" y="18" width="46" height="35" rx="6" fill="#dbad7d" stroke="#a88665" stroke-width="2.5"/><rect x="12" y="20" width="40" height="13" rx="4" fill="#fff4de"/><rect x="12" y="34" width="40" height="16" rx="3" fill="#7eb6ae"/><path d="M10 52v5m44-5v5M8 43h48" stroke="#9a7558" stroke-width="3" stroke-linecap="round"/>',
 phone:'<rect x="19" y="5" width="26" height="54" rx="7" fill="#62958c" stroke="#386c61" stroke-width="2.5"/><rect x="22" y="10" width="20" height="42" rx="4" fill="#dcebe2"/><rect x="28" y="12" width="8" height="3" rx="1.5" fill="#5d8178"/><path d="M29 55h6" stroke="#e4d5a8" stroke-width="2" stroke-linecap="round"/>',
 drawer:'<rect x="10" y="9" width="44" height="48" rx="4" fill="#d8b58a" stroke="#9b7953" stroke-width="2.5"/><rect x="14" y="15" width="36" height="17" rx="2" fill="#f8e7c8"/><rect x="14" y="35" width="36" height="17" rx="2" fill="#f8e7c8"/><path d="M26 20h12m-12 20h12" stroke="#a3815d" stroke-width="3" stroke-linecap="round"/>',
 lamp:'<path d="M16 56h32M30 54 22 24 40 10" stroke="#779d8e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 12q12-12 19 1l4 10-25 7q-7-10 2-18Z" fill="#8cb4a5" stroke="#5f9185" stroke-width="2.5"/><path d="m35 29 18-5" stroke="#f0ca7e" stroke-width="4" stroke-linecap="round"/>',
 monitor:'<rect x="6" y="10" width="52" height="35" rx="5" fill="#6e9d91" stroke="#52786d" stroke-width="2.5"/><rect x="10" y="14" width="44" height="25" rx="2" fill="#dbece1"/><path d="m24 22-6 5 6 5m16-10 6 5-6 5m-6-11-4 13" stroke="#6b9a89" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 45v8m-12 0h24" stroke="#63877b" stroke-width="3.5" stroke-linecap="round"/>',
 calendar:'<rect x="8" y="12" width="48" height="44" rx="5" fill="#fff7e4" stroke="#aa8973" stroke-width="2.5"/><path d="M9 24h46V15a3 3 0 0 0-3-3H12a3 3 0 0 0-3 3Z" fill="#d78d78"/><path d="M20 7v10m24-10v10" stroke="#947a6c" stroke-width="4" stroke-linecap="round"/><path d="M18 32h5m7 0h5m7 0h5M18 41h5m7 0h5m7 0h5M18 49h5m7 0h5" stroke="#a4b9a0" stroke-width="3" stroke-linecap="round"/>',
 door:'<rect x="14" y="5" width="36" height="54" rx="3" fill="#e1b68b" stroke="#9e7857" stroke-width="2.5"/><rect x="20" y="12" width="24" height="40" rx="2" fill="#f2d4ab" stroke="#b98f64" stroke-width="2"/><path d="M24 35h9" stroke="#927456" stroke-width="3.5" stroke-linecap="round"/>',
 wardrobe:'<rect x="9" y="6" width="46" height="52" rx="3" fill="#e5c79f" stroke="#a68463" stroke-width="2.5"/><rect x="12" y="10" width="40" height="38" rx="2" fill="#f9e9cf"/><path d="M32 11v36M26 26v8m12-8v8" stroke="#a88b69" stroke-width="3" stroke-linecap="round"/><rect x="12" y="48" width="40" height="7" rx="1" fill="#82afa0"/>',
 rug:'<path d="M13 16h39l8 34H4Z" fill="#efdcad" stroke="#b89873" stroke-width="2"/><path d="M14 19h35l5 28H10Z" stroke="#81a79a" stroke-width="4" fill="none"/><path d="M22 40q7-15 15-14 8 11 15 11l2 10H10" fill="#dca38d"/>'
};
function roomArt(name,tone){return '<div class="ri-art '+tone+'"><svg viewBox="0 0 64 64" aria-hidden="true">'+(ROOM_ART[name]||ROOM_ART.book)+'</svg></div>'}
function roomHeader(){
 return '<div class="cozy-top ri-top"><button class="cozy-profile" data-action="profile"><div class="avatar">'+accountAvatar()+'</div><div style="text-align:left"><strong>Minh An</strong><span>Cư dân BCN · #014</span></div></button><div class="ri-header-right"><div class="cozy-utilities"><div class="stat">'+icon('clock')+'<div><strong>'+currentTime()+'</strong><span class="small">'+residentClockDate()+'</span></div></div><button class="stat" style="background:transparent;text-align:left" data-action="wallet">'+icon('coin')+'<div><strong class="money">'+walletBalance()+' BCN</strong><span class="small">Số dư hiện tại</span></div></button>'+ambientWeatherButton()+ambientTimeButton()+testDayButton()+(AdminTasks.isAdmin()?'<button class="room-add-day" data-action="admin-task-open">Giao task</button>':'')+'</div><button class="ri-phone '+(unread?'has-news':'')+'" id="dashboard-trigger-btn" data-action="phone" aria-label="Điện thoại'+(unread?' · Có thông báo mới':'')+'" title="Điện thoại">'+icon('phone')+(unread?'<span class="ri-phone-dot"></span>':'')+'</button></div></div>'
}
function roomRectCSS(rect){return 'left:'+rect[0]+'px;top:'+rect[1]+'px;width:'+rect[2]+'px;height:'+rect[3]+'px'}
function roomDirectButton(o){
 const fresh=roomIsNew(resident,o.id),[x,y]=o.pin,rect=o.rect;
 return '<button class="ri-direct '+(roomHints?'direct-hints':'')+'" data-action="room-inspect" data-id="'+o.id+'" aria-label="'+safeText(o.name+(o.id==='window'?' · Ngắm cảnh':' · Đọc thông tin')+(fresh?' · Chưa khám phá':''))+'" style="'+roomRectCSS(rect)+';--point-x:'+(x-rect[0])+'px;--point-y:'+(y-rect[1])+'px"><span class="ri-direct-marker" aria-hidden="true">'+(fresh?'<span class="ri-direct-new">!</span>':'')+'<span class="ri-direct-hint">'+safeText(o.name)+'</span></span></button>'
}
function roomObjectButton(o){
 if(lifeReadOnly(o.id))return '';
 const fresh=roomIsNew(resident,o.id),event=o.id==='door'&&(introPending()||waitingRent()||waitingFine());
 const [x,y]=ROOM_BUTTONS[o.id]||o.pin;
 const label=event?'Có người hoặc thư ngoài cửa':o.name;
 const glyph=event?icon(waitingFine()&&!introPending()&&!waitingRent()?'mail':'home'):fresh?'!':'<span aria-hidden="true" class="ri-chip-dot"></span>';
 return '<button class="ri-chip '+(fresh?'ri-unseen ':'')+(event?'ri-chip-event ':'')+(roomHints?'ri-chip-show ':'')+'" data-action="room-inspect" data-id="'+o.id+'" aria-label="'+safeText(o.name+(fresh?' · Chưa khám phá':'')+(event?' · Có thông báo ngoài cửa':''))+'" style="left:'+x+'px;top:'+y+'px"><span class="ri-chip-symbol" aria-hidden="true">'+glyph+'</span><span class="ri-chip-label">'+safeText(label)+'</span></button>'
}
function roomGameplay(){
 const seen=roomState(resident).seen.length;
 const guide=seen<3?(matchMedia('(pointer:coarse)').matches?'Chạm để khám phá · Bấm nút để sử dụng':'Bấm đồ vật để khám phá · Nút hiện khi có chức năng'):roomHints?'Bấm vào đồ vật hoặc nút chức năng':'';
 let notices='';
 if(welcomePending())notices='<div class="ri-welcome" role="status">'+icon('mail')+'<span>Điện thoại vừa rung. Có thư chào mừng!</span></div>';
 let trackerHtml=tutorialFinished()?tracker():'';
 return roomHeader()+(tutorialFinished()?skinEntry():'')+RoomCleaning.html()+'<div class="ri-direct-layer" aria-label="Các đồ vật để khám phá">'+ROOM_OBJECTS.filter(o=>lifeReadOnly(o.id)).map(roomDirectButton).join('')+'</div><div class="ri-interactions" aria-label="Các nút tương tác trong phòng">'+ROOM_OBJECTS.map(roomObjectButton).join('')+'</div>'+notices+trackerHtml+'<div class="ri-room-footer"><span class="ri-room-name">'+icon('home')+' Phòng của bạn</span>'+(tutorialFinished()?coastalRoomEntry():'')+(guide?'<span class="ri-guide">'+guide+'</span>':'')+'</div><button class="ri-help '+(roomHints?'on':'')+'" data-action="room-hints" aria-pressed="'+roomHints+'" aria-label="'+(roomHints?'Ẩn gợi ý tương tác':'Hiện gợi ý tương tác')+'" title="Hiện hoặc ẩn tên đồ vật"><span class="ri-help-icon">?</span><span>'+(roomHints?'Ẩn gợi ý':'Gợi ý')+'</span></button>'
}
function riBtn(label,act,kind='primary',id=''){return '<button class="ri-action '+kind+'" data-action="'+act+'" '+(id?'data-id="'+id+'"':'')+'>'+label+'</button>'}
function riDescription(o){
 const day=roomDay(),r=roomState(resident),stock=resident.claimed?stockNow():0;
 const newNotice=mobilePrivateUnread()+mobileUnread(resident);
 switch(o.id){
 case 'window':return {text:ambientRuntime.weather.value>.45?'Những giọt mưa lăn nhẹ trên mặt kính, thành phố chìm trong màn nước mỏng. Bên trong phòng vẫn ấm áp.':night?'Những mái ngói phía dưới được viền bởi ánh đèn vàng. Nếu kiên nhẫn, bạn có thể bắt gặp sao băng hay pháo hoa từ xa.':'Tàu điện lướt qua các tòa nhà, phía trên những đàn chim và chiếc tàu bay nhỏ. Thành phố đang sống theo nhịp riêng, bạn chỉ cần đứng đây ngắm một lúc.'};
 case 'lotus':return {text:'Một bức tranh hoa sen màu xanh ngọc. Khu phố Mộc giữ lại những nét gần gũi của Việt Nam, ngay cả khi thành phố đã bước sang một thời đại mới.'};
 case 'bookshelf':return {text:'Những cuốn sách và vài mẩu ghi chú nhỏ nằm phía trên. Sau hai cánh cửa bên dưới, bạn có một góc riêng để cất giữ những kỷ vật trên hành trình ở BCN City.',actions:riBtn('Đọc ghi chú hôm nay','room-read','secondary')+riBtn('Mở tủ kỷ niệm','room-memories')+riBtn('Tài liệu học','room-learning','secondary')};
 case 'plant':case 'littleplant':{let watered=r.plants[o.id]===day;return {text:watered?'Đất còn ẩm, lá cây trông tươi tắn. Bạn đã dành chút thời gian chăm sóc chậu cây hôm nay.':'Một chậu cây xanh làm căn phòng bớt trống trải. Đất có vẻ đã hơi khô.',actions:watered?'<span class="ri-state">'+icon('check')+' Đã tưới hôm nay</span>':riBtn('Tưới một chút nước','room-water')}}
 case 'bed':return {text:'Chiếc giường ấm áp là nơi để nghỉ sau một buổi làm việc. Không cần vội vàng; bạn có thể dành thời gian cho mình.',detail:resident.claimed?'Nhu yếu phẩm tại nhà · '+stock+' ngày':'Chưa nhận bưu phẩm nhập cư',actions:resident.claimed?riBtn('Nghỉ ngơi','market-home'):riBtn('Xem tin nhắn chào mừng','phone')};
 case 'phone':return {text:'Điện thoại kết nối bạn với thành phố: tin nhắn, ngân hàng, lịch cá nhân và hồ sơ cư dân.',detail:newNotice?newNotice+' thông báo chưa đọc':'Không có thông báo mới',actions:riBtn('Mở điện thoại','phone')};
 case 'drawer':return {text:'Chiếc tủ nhỏ để giữ những điều riêng tư. Có một cuốn sổ bên trong, đủ để viết lại vài dòng về ngày hôm nay.',detail:roomJournalFor(resident,day)?'Đã viết nhật ký hôm nay':'Chưa viết nhật ký hôm nay',actions:riBtn('Mở sổ nhật ký','room-journal')};
 case 'lamp':return {text:night?'Ánh đèn bàn vàng ấm phủ lên góc làm việc. Thành phố ngoài kia đã lên đèn.':'Chiếc đèn để bàn nhỏ giúp bạn tập trung khi trời tối. Ban ngày, ánh sáng tự nhiên đã đủ cho góc làm việc.',actions:riBtn(night?'Xem phòng ban ngày':'Xem phòng ban đêm','room-light','secondary')};
 case 'computer':return {text:'Đây là nơi bạn làm việc từ xa. Dùng BCN OS để nhận việc freelance, theo dõi yêu cầu và nộp sản phẩm cho khách hàng.',detail:resident.claimed?freelanceJobs.filter(j=>['active','review','revision'].includes(j.status)).length+' job đang xử lý':'Cần nhận bưu phẩm nhập cư trước',actions:resident.claimed?riBtn('Mở BCN OS','work'):riBtn('Xem thư chào mừng','phone')};
 case 'calendar':return {text:'Lịch cá nhân ghi lại những buổi học, nhiệm vụ và thời hạn bạn đã xác nhận. Một kế hoạch vừa sức giúp bạn có thời gian cả để học lẫn nghỉ.',detail:activeQuests().length+' quest đang hoạt động',actions:resident.claimed?riBtn('Xem lịch cá nhân','calendar'):riBtn('Nhận bưu phẩm trước','phone')};
 case 'door':{const intro=introPending(),rent=waitingRent(),fine=waitingFine();
   if(intro||rent)return {text:intro?'Có tiếng gõ cửa. Bà Lan, chủ nhà, đang chờ để chào đón cư dân mới.':'Cốc, cốc! Bà Lan đến nhắc bạn về tiền nhà tháng này.',actions:riBtn('Mở cửa','resident-door')+(fine?riBtn('Đọc thư trước cửa','resident-notice','secondary',fine.id):'')+(resident.chapter==='done'?riBtn('Ra thành phố','map','secondary'):'')};
   if(fine)return {text:'Một phong bì được gửi đến trước cửa. Hãy xem thông tin trước khi quyết định xử lý.',actions:riBtn('Đọc thư','resident-notice','primary',fine.id)+riBtn('Ra thành phố','map','secondary')};
   return {text:resident.chapter==='done'?'Phía bên kia cánh cửa là Khu phố Mộc. Học viện, đấu trường, khu thương mại và các doanh nghiệp đều đang chờ bạn khám phá.':'Bạn vừa chuyển đến đây. Hãy đọc lời chào mừng trên điện thoại trước khi khám phá thành phố.',actions:resident.chapter==='done'?riBtn('Ra thành phố','map'):riBtn('Mở điện thoại','phone')}}
 case 'wardrobe':return {text:'Một chiếc tủ vừa đủ để cất quần áo và đồ dùng cá nhân. Căn hộ còn đơn giản, nhưng dần dần nó có thể mang dấu ấn của riêng bạn.'};
 case 'rug':return {text:'Tấm thảm với những đường nét lấy cảm hứng từ sóng nước. Một khoảng trống giữa phòng, nơi bạn có thể ngồi xuống và thả lỏng sau những giờ học.'};
 default:return {text:''};
 }
}
function roomDialogue(){
 const o=ROOM_OBJECTS.find(x=>x.id===roomSelected)||ROOM_OBJECTS[0],day=roomDay();
 let content=riDescription(o),title=o.name,back='';
 if(roomPage==='read'){
  const note=roomReadNote(day);title=note.title;content={text:note.text,detail:'Ghi chú theo ngày thực · '+day.split('-').reverse().join('/')};back=riBtn('Về kệ sách','room-back','secondary')
 }else if(roomPage==='window'){
  title=night?'Một đêm ở Khu phố Mộc':'Một buổi sáng ở Khu phố Mộc';content={text:night?'Những mái ngói phía dưới được viền bởi ánh đèn vàng. Xa xa, các tòa tháp vẫn sáng. Bạn đứng bên cửa sổ một lúc, không cần làm gì cả.':'Một đường tàu uốn qua những tòa tháp giữa màu xanh cây cối. Nắng phủ lên mái ngói khu phố cũ, nhắc bạn rằng thành phố không chỉ có công việc.'};back=riBtn('Về cửa sổ','room-back','secondary')
 }else if(roomPage==='journal'){
  title='Nhật ký hôm nay';content={text:'Một điều đáng nhớ, một điều bạn đã học, hoặc đơn giản là cảm giác của bạn hôm nay.',detail:'Ngày thực · '+day.split('-').reverse().join('/'),extra:'<label class="ri-journal-label" for="ri-note">Ghi lại vài dòng</label><textarea id="ri-note" maxlength="240" rows="2" placeholder="Hôm nay mình đã…">'+safeText(roomJournalFor(resident,day))+'</textarea><span class="ri-note-hint">Lưu trên trình duyệt này, tối đa 14 mục gần nhất.</span>',actions:(roomState(resident).journal.some(e=>e.date!==day)?riBtn('Những ngày trước','room-journal-history','secondary'):'')+riBtn('Lưu nhật ký','room-save-note')};back=riBtn('Quay lại','room-back','secondary')
 }else if(roomPage==='history'){
  title='Những ngày trước';const entries=roomState(resident).journal.filter(e=>e.date!==day);
  content={text:'Những dòng bạn từng ghi lại trong căn phòng này.',extra:'<div class="ri-journal-history">'+(entries.length?entries.map(e=>'<div><b>'+safeText(e.date.split('-').reverse().join('/'))+'</b><p>'+safeText(e.text)+'</p></div>').join(''):'<p>Chưa có nhật ký từ những ngày trước.</p>')+'</div>',actions:riBtn('Về nhật ký hôm nay','room-journal','secondary')};
 }
 return '<div class="ri-dialogue '+(roomPage==='journal'?'journal':'')+'"><div class="ri-dialogue-main">'+roomArt(o.art,o.tone)+'<div class="ri-dialogue-copy"><div class="ri-object-name" '+(roomPage==='inspect'?'style="display:none"':'')+'>'+safeText(o.name)+'</div><h2 id="modalTitle">'+safeText(title)+'</h2><p>'+safeText(content.text)+'</p>'+(content.detail?'<span class="ri-dialogue-detail">'+safeText(content.detail)+'</span>':'')+(content.extra||'')+(roomFlash?'<span class="ri-flash" role="status">'+safeText(roomFlash)+'</span>':'')+'</div><button class="close-btn ri-close" data-action="close" aria-label="Đóng thông tin">'+icon('close')+'</button></div><div class="ri-dialogue-actions">'+back+(content.actions||riBtn('Đóng','close','secondary'))+'</div></div>'
}
function handleRoomAction(act,b){
 if(WindowScene.handle(act))return true;
 if(act==='trash-bin'){RoomCleaning.bin();return true}
 if(handleLifeAction(act,b))return true;
 if(handleMemAction(act,b))return true;
 if(handleMusicAction(act))return true;
 if(act==='weather-toggle'){ambientWeatherToggle();return true}
 if(act==='room-motion'){resident.ambientMotion=!ambientMotion();saveResident();ambientRefresh();mobileOpen('settings');modal.querySelector('[data-action=room-motion]')?.focus({preventScroll:true});return true}
 if(act==='app-preview'&&b.dataset.app==='Cài đặt'){mobileOpen('settings');return true}
 if(act==='room-hints'){roomHints=!roomHints;render();return true}
 if(!act.startsWith('room-'))return false;
 if(act==='room-inspect'){
  if(!roomDiscover(resident,b.dataset.id))return true;
  roomSelected=b.dataset.id;roomPage='inspect';roomFlash='';roomFocusKey=roomSelected;
  if(roomSelected==='window'){closeModal();saveResident();WindowScene.open();return true}
  closeModal();render();const next={littleplant:'room-life-plant',aquarium:'room-life-fish'}[roomSelected];if(next)lifeOpen(next);else showModal('room-object');return true
 }
 if(currentModal!=='room-object')return true;
 if(act==='room-read'){roomPage='read';roomFlash=''}
 else if(act==='room-back'){roomPage='inspect';roomFlash=''}
 else if(act==='room-window'){closeModal();WindowScene.open();return true}
 else if(act==='room-journal'){roomPage='journal';roomFlash=''}
 else if(act==='room-journal-history'){roomPage='history';roomFlash=''}
 else if(act==='room-water'){let r=roomWater(resident,roomSelected,roomDay());roomFlash=r.ok?'Bạn vừa tưới cây.':r.reason==='already'?'Cây đã được tưới hôm nay.':'Không thể tưới cây.';saveResident()}
 else if(act==='room-light'){setSceneNight(!night);roomFlash='Đã đổi cảnh ngày/đêm mô phỏng.';render();return true}
 else if(act==='room-save-note'){let r=roomSaveJournal(resident,roomDay(),document.getElementById('ri-note')?.value||'');if(!r.ok){let field=document.getElementById('ri-note');if(field){field.setCustomValidity('Hãy nhập một ghi chú từ 1 đến 240 ký tự.');field.reportValidity();field.addEventListener('input',()=>field.setCustomValidity(''),{once:true})}return true}roomFlash='Đã lưu nhật ký của bạn.';saveResident()}
 else return false;
 showModal('room-object');return true
}
function roomSettingsPage(){
 const done=resident.chapter==='done';
 return mobileFrame('Cài đặt','<div class="mob-section-title">Trải nghiệm</div><div class="mob-paper" style="padding:12px 16px"><p style="margin:0;font-size:15px;color:#5f7b6d;line-height:1.5">Đồ vật chỉ có thông tin: di chuột thấy con trỏ bàn tay, bấm trực tiếp để đọc. Đồ vật có chức năng: di chuột (hoặc chạm lần đầu trên màn hình cảm ứng) để hiện nút, rồi bấm nút để sử dụng. Dấu ! đỏ chỉ hiện lần đầu; dấu vàng ở cửa báo có khách hoặc thông báo.</p></div>'+ambientSettings()+'<div class="mob-section-title">Công cụ demo</div>'+mobileRow('settings','Mô phỏng sự kiện','Thử gõ cửa, thư phạt và tin thành phố','resident-events')+'<div class="mob-paper" style="padding:12px 16px;margin-top:12px"><p style="margin:0;font-size:14px;color:#687e70">Dữ liệu thử nghiệm lưu riêng trên trình duyệt. '+(done?'Bạn đã hoàn thành nhập cư.':'Hoàn thành nhập cư trước khi thử sự kiện.')+'</p></div>','resident-phone','profile')
}

let roomHovered='';
function roomClearHover(){if(roomHovered){layout.querySelector('.ri-chip.is-hovered')?.classList.remove('is-hovered');roomHovered=''}}
function roomShowHover(id){
 if(lifeReadOnly(id))id='';
 if(id===roomHovered&&layout.querySelector('.ri-chip.is-hovered'))return;
 layout.querySelectorAll('.ri-chip.is-hovered').forEach(el=>el.classList.remove('is-hovered'));roomHovered=id;
 if(id)layout.querySelector('.ri-chip[data-id="'+id+'"]')?.classList.add('is-hovered');
}
function roomHoverPointer(e){
 if(!stage.classList.contains('room-scene')||style!=='cozy'||currentModal){roomClearHover();return}
 // Real interactive controls win over geometric hover detection.
 const element=e.target instanceof Element?e.target:null,chip=element?.closest('.ri-chip');
 if(chip){roomShowHover(chip.dataset.id);return}
 if(element?.closest('button, a, input, textarea, select, .quest-tracker, .pet-hit, .music-dock')){roomClearHover();return}
 const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
 roomShowHover(roomHoverAt((e.clientX-r.left)*1920/r.width,(e.clientY-r.top)*1080/r.height))
}
stage.addEventListener('pointermove',roomHoverPointer);
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')roomHoverPointer(e)});
stage.addEventListener('pointerleave',roomClearHover);

const PET_SPRITES={"walk0":{"w":253,"h":198,"url":"../city/assets/69ee60d497.webp"},"walk1":{"w":241,"h":200,"url":"../city/assets/a4c9b75fcd.webp"},"walk2":{"w":252,"h":198,"url":"../city/assets/d6910773b1.webp"},"walk3":{"w":247,"h":200,"url":"../city/assets/46bcbe1a32.webp"},"sit":{"w":177,"h":218,"url":"../city/assets/03eb6b4814.webp"},"loaf":{"w":217,"h":164,"url":"../city/assets/e6255414f6.webp"},"sleep":{"w":214,"h":125,"url":"../city/assets/11a2277d70.webp"},"stretch":{"w":255,"h":216,"url":"../city/assets/f79242908b.webp"},"groom":{"w":188,"h":200,"url":"../city/assets/9e31e92b74.webp"},"scratch":{"w":189,"h":206,"url":"../city/assets/766964fb94.webp"},"yawn":{"w":191,"h":215,"url":"../city/assets/f192268784.webp"},"roll":{"w":287,"h":142,"url":"../city/assets/82c0488a91.webp"},"happy":{"w":193,"h":222,"url":"../city/assets/c62f2c604d.webp"},"stalk":{"w":256,"h":202,"url":"../city/assets/f7eeb6b830.webp"}};
/* The pet is a local, optional ambient companion. It never changes wallet, quests, or needs. */
const PET_NODES=Object.freeze({
 sun:{x:794,y:850,place:'vệt nắng cạnh giường'},
 rug:{x:1045,y:922,place:'tấm thảm'},
 desk:{x:1208,y:812,place:'góc làm việc'},
 door:{x:1580,y:815,place:'gần cửa ra vào'},
 corner:{x:1510,y:962,place:'góc phòng'},
 step:{x:714,y:810,place:'bên giường'},
 bed:{x:475,y:680,place:'trên giường'}
});
const PET_LINKS=Object.freeze({sun:['rug','step','desk'],rug:['sun','desk','corner'],desk:['sun','rug','door'],door:['desk','corner'],corner:['door','rug'],step:['sun','bed'],bed:['step']});
const PET_FLOOR=['sun','rug','desk','door','corner'];
const PET_IDLE_POSES=['sit','loaf','sleep','groom','scratch','yawn','roll','stretch','stalk'];
const PET_POSE_LABEL={sit:'Đang quan sát',loaf:'Đang thư giãn',sleep:'Đang ngủ',walk:'Đang đi dạo',jump:'Đang nhảy',stretch:'Đang vươn vai',purr:'Đang thích được vuốt ve',groom:'Đang liếm chân',scratch:'Đang gãi tai',yawn:'Đang ngáp',roll:'Đang lăn ngửa',stalk:'Đang vờn đồ chơi',happy:'Đang thích được vuốt ve'};
function petSaved(state){
 if(!state.petCompanion||typeof state.petCompanion!=='object')state.petCompanion={seen:false,lastContact:'',lastKind:''};
 const p=state.petCompanion;
 p.seen=p.seen===true;
 if(typeof p.lastContact!=='string')p.lastContact='';
 if(typeof p.lastKind!=='string')p.lastKind='';
 return p
}
function petDiscover(state){const p=petSaved(state);const first=!p.seen;p.seen=true;return first}
function petRemember(state,day,kind){
 if(!['pat','play','sit','call'].includes(kind)||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const p=petSaved(state);p.lastContact=day;p.lastKind=kind;return true;
}
function petRoute(from,to){
 if(!PET_NODES[from]||!PET_NODES[to])return [];
 const queue=[[from]],visited=new Set([from]);
 for(let i=0;i<queue.length;i++){const path=queue[i],last=path.at(-1);if(last===to)return path;
  for(const next of PET_LINKS[last])if(!visited.has(next)){visited.add(next);queue.push([...path,next])}
 }
 return []
}
function petIsJump(from,to){return from==='bed'&&to==='step'||from==='step'&&to==='bed'}
function petSegment(from,to){
 const a=PET_NODES[from],b=PET_NODES[to];if(!a||!b||!PET_LINKS[from].includes(to))return null;
 const jump=petIsJump(from,to);return {from,to,jump,ms:jump?950:Math.round(Math.hypot(b.x-a.x,b.y-a.y)/103*1000)}
}
function petSegmentAt(seg,progress){
 const a=PET_NODES[seg.from],b=PET_NODES[seg.to],t=Math.max(0,Math.min(1,progress));
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t-(seg.jump?100*Math.sin(t*Math.PI):0),
 depth:a.y+(b.y-a.y)*t,face:b.x>=a.x?1:-1,air:seg.jump?Math.sin(t*Math.PI):0}
}
function petTarget(current,isNight,random=Math.random){
 if(isNight)return 'bed';
 if(current==='bed'||current==='step')return 'sun';
 const choices=PET_FLOOR.filter(p=>p!==current);
 return choices[Math.min(choices.length-1,Math.max(0,Math.floor(random()*choices.length)))]||'rug'
}
const PET_IDLE_BY_PLACE={
 sun:['groom','sleep','roll','yawn','loaf','scratch','sit'],
 rug:['roll','stalk','stretch','groom','loaf','scratch','sit'],
 desk:['sit','groom','scratch','yawn','loaf'],
 door:['sit','scratch','groom','stretch'],
 corner:['stalk','groom','roll','stretch','loaf'],
 step:['sit','stretch','groom'],bed:['sleep','yawn','loaf','groom']
};
function petRestPose(node,isNight,random=Math.random,last=''){
 if(isNight&&node==='bed')return 'sleep';
 const choices=(PET_IDLE_BY_PLACE[node]||PET_IDLE_POSES).filter(x=>x!==last);
 return choices[Math.min(choices.length-1,Math.max(0,Math.floor(random()*choices.length)))]||'sit'
}
function petRestDuration(pose,random=Math.random){
 const duration={sleep:[11000,6500],loaf:[5000,3300],sit:[2600,2400],groom:[3600,1200],scratch:[2100,650],yawn:[1700,500],roll:[3600,1100],stretch:[1900,600],stalk:[3900,850]};
 const [base,range]=duration[pose]||duration.sit;return Math.round(base+random()*range)
}
function petCanInteract(pose,kind){
 if(kind==='pat')return pose!=='jump'; // even walking or sleeping can receive a gentle pat
 if(kind==='sit')return pose==='sleep';
 return false;
}
function petModel(node='sun',isNight=false){
 const a=PET_NODES[node],pose=isNight&&node==='bed'?'sleep':'sit';
 return {node,point:{...a,depth:a.y,face:1,air:0},pose,modeNight:isNight,route:[],segment:null,elapsed:0,wait:isNight?16000:2300,poseAge:0,walkClock:0,reaction:'',reactionTime:0,retarget:false,pendingTarget:'',lastIdle:pose,paintKey:''}
}
function petEnterPose(p,pose,random=Math.random){
 p.pose=pose;p.poseAge=0;p.wait=petRestDuration(pose,random);if(PET_IDLE_POSES.includes(pose))p.lastIdle=pose;
}
function petBegin(p,target,random=Math.random){
 const path=petRoute(p.node,target);p.pendingTarget='';
 if(path.length<2){petEnterPose(p,petRestPose(p.node,p.modeNight,random,p.lastIdle),random);return}
 p.route=path.slice(1);petNext(p,random)
}
function petNext(p,random=Math.random){
 const next=p.route.shift();
 if(!next){p.segment=null;petEnterPose(p,petRestPose(p.node,p.modeNight,random,p.lastIdle),random);return}
 p.segment=petSegment(p.node,next);p.elapsed=0;p.walkClock=0;p.poseAge=0;
 if(!p.segment){p.route=[];petEnterPose(p,'sit',random);return}
 p.pose=p.segment.jump?'jump':'walk'
}
function petSetNight(p,isNight){
 if(p.modeNight===isNight)return;
 p.modeNight=isNight;p.pendingTarget='';p.route=[];p.wait=0;
 if(p.segment)p.retarget=true;else{p.retarget=false;p.poseAge=0;p.pose=isNight&&p.node==='bed'?'sleep':'sit'}
}
function petPat(p){
 if(!p||!petCanInteract(p.pose,'pat')||p.reactionTime>0)return false;
 p.reaction=p.pose==='sleep'?'sleep-touch':'pat';p.reactionTime=p.reaction==='pat'?2350:1700;
 return true;
}
function petVisiblePose(p){return p.reaction==='pat'?'happy':p.pose}
function petAdvance(p,dt,isNight=p.modeNight,random=Math.random){
 let ms=Math.max(0,Math.min(120,Number(dt)||0));petSetNight(p,isNight);
 if(p.reactionTime>0){
  const consumed=Math.min(ms,p.reactionTime);p.reactionTime-=consumed;ms-=consumed;
  if(p.reactionTime>0)return p;
  p.reaction='';// resume the exact route and elapsed position after a short purposeful reaction.
  if(!ms)return p;
 }
 p.poseAge+=ms;
 if(p.segment){
  p.elapsed+=ms;p.walkClock+=ms;
  p.point=petSegmentAt(p.segment,p.elapsed/p.segment.ms);
  if(p.elapsed>=p.segment.ms){
   p.node=p.segment.to;p.segment=null;p.elapsed=0;
   if(p.retarget){p.retarget=false;p.route=[];petBegin(p,petTarget(p.node,p.modeNight,random),random)}
   else if(p.route.length)petNext(p,random);
   else petEnterPose(p,petRestPose(p.node,p.modeNight,random,p.lastIdle),random)
  }
 }else{
  p.wait-=ms;if(p.wait<=0){
   if(p.modeNight&&p.node==='bed'){petEnterPose(p,'sleep',random);p.wait=18000}
   else if(p.pendingTarget){petBegin(p,p.pendingTarget,random)}
   else if(p.pose==='yawn'&&!p.modeNight){petEnterPose(p,'loaf',random)}
   else if(p.pose==='sleep'&&!p.modeNight){p.pendingTarget=petTarget(p.node,false,random);petEnterPose(p,'stretch',random)}
   else petBegin(p,petTarget(p.node,p.modeNight,random),random)
  }
 }
 return p
}


/* Pet simulation and UI are intentionally separate; overlays and hover do not control time. */
let petRuntime=null,petLast=0,petInterval=null;
const petHand='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V5.8a1.7 1.7 0 0 1 3.4 0v5.1-7a1.7 1.7 0 0 1 3.4 0v7-4.9a1.7 1.7 0 0 1 3.4 0v5.7-2.8a1.7 1.7 0 0 1 3.4 0v5.3c0 4.8-2.5 7.7-7.5 7.7h-1c-2.5 0-4-1.3-5.5-3L3.8 14a1.8 1.8 0 0 1 2.7-2.3L8 13Z"/></svg>';
function petMount(){
 if(style!=='cozy'||resident.chapter!=='done')return;
 if(!petRuntime)petRuntime=petModel(night?'bed':'sun',night);
 const p=petRuntime,first=!petSaved(resident).seen,world=document.createElement('div');
 world.className='pet-world';
 world.innerHTML='<div class="pet-mover" id="pet-mover"><span class="pet-shadow" aria-hidden="true"></span><button class="pet-hit '+(roomHints?'pet-reveal':'')+'" data-action="pet-pat" aria-label="Vuốt ve Mứt, mèo của bạn'+(first?' · Chưa khám phá':'')+'"><img class="pet-sprite" alt="" draggable="false"><span class="pet-hand" aria-hidden="true">'+petHand+'<span>Vuốt ve</span></span>'+(first?'<span class="pet-new" aria-hidden="true">!</span>':'')+'</button><span class="pet-ball" aria-hidden="true"></span><span class="pet-heart" aria-hidden="true">♥</span><span class="pet-zz" aria-hidden="true">z z</span></div>';
 layout.append(world);p.paintKey='';
 // A short click stays attached to the actual moving cat, not an invisible room rectangle.
 const hit=world.querySelector('.pet-hit');
 hit.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0&&!hit.disabled){try{hit.setPointerCapture(e.pointerId)}catch{}}});
 petSetNight(p,night);petPaint();
 if(!petInterval){petLast=performance.now();petInterval=setInterval(petTick,33)}
}
function petTick(){
 const now=performance.now(),dt=Math.min(120,Math.max(0,now-petLast));petLast=now;
 if(!petRuntime||document.hidden)return;
 petAdvance(petRuntime,dt,night);
 if(document.getElementById('pet-mover'))petPaint();
}
function petFrame(pose,p){
 if(pose==='walk')return 'walk'+(Math.floor(p.walkClock/155)%4);
 if(pose==='jump')return 'stretch';
 // Brief transitions between distinct authored poses; the mirrored walk frames keep the feet anchored.
 if(pose==='groom')return p.poseAge%1260<170?'sit':'groom';
 if(pose==='scratch')return p.poseAge%730<120?'sit':'scratch';
 if(pose==='yawn')return p.poseAge<180||p.wait<200?'sit':'yawn';
 if(pose==='stalk')return p.poseAge%1800>1480?'stretch':'stalk';
 return PET_SPRITES[pose]?pose:'sit';
}
function petPaint(){
 const p=petRuntime,el=document.getElementById('pet-mover');if(!p||!el)return;
 const pose=petVisiblePose(p),frame=petFrame(pose,p),asset=PET_SPRITES[frame],btn=el.querySelector('button'),img=btn.querySelector('img');
 const depth=.92+Math.max(0,Math.min(1,(p.point.depth-680)/300))*.16;
 const pat=!!p.reaction,ball=pose==='stalk';
 el.style.transform='translate3d('+p.point.x.toFixed(2)+'px,'+p.point.y.toFixed(2)+'px,0)';
 const key=[frame,pose,p.point.face,pat,ball,depth.toFixed(2)].join('|');
 if(key!==p.paintKey){
  if(img.dataset.frame!==frame){img.src=asset.url;img.dataset.frame=frame}
  btn.style.width=Math.round(asset.w*.67*depth)+'px';btn.style.height=Math.round(asset.h*.67*depth)+'px';
  img.style.setProperty('--face',p.point.face);img.style.transform='scaleX('+p.point.face+')';
  btn.dataset.pose=pose;
  el.style.setProperty('--toy-face',p.point.face);
  el.classList.toggle('playing',ball);el.classList.toggle('affection',pat);el.classList.toggle('sleeping',pose==='sleep');
  btn.disabled=pose==='jump';
  btn.setAttribute('aria-label','Vuốt ve Mứt · '+(PET_POSE_LABEL[pose]||'Đang ở trong phòng')+(!petSaved(resident).seen?' · Chưa khám phá':''));
  btn.querySelector('.pet-hand span').textContent=pose==='sleep'?'Vuốt nhẹ':'Vuốt ve';
  p.paintKey=key;
 }
 let sh=el.querySelector('.pet-shadow');sh.style.transform='translate(-50%,'+(-49+p.point.air*350)+'%) scale('+(1-p.point.air*.3)+')';sh.style.opacity=String(1-p.point.air*.65)
}
function handlePetAction(act,b){
 if(act!=='pet-pat')return false;
 const p=petRuntime;if(!p||!document.getElementById('pet-mover')||resident.chapter!=='done'||currentModal)return true;
 if(!petPat(p))return true;
 petDiscover(resident);petRemember(resident,roomDay(),'pat');saveResident();
 b.querySelector('.pet-new')?.remove();
 p.paintKey='';petPaint();return true
}

Object.values(PET_SPRITES).forEach(asset=>{let img=new Image();img.src=asset.url});
/* All furniture, curtains and plants are native static background pixels. */
function ambientEnabled(preference){return preference!==false}
function ambientNeedsFrame(active,hidden,enabled){return active&&!hidden&&enabled}
// The railway centreline follows the painted elevated loop, in original scene pixels.
const AMBIENT_RAIL_CURVES=[
 [[438,288],[345,287],[248,302],[205,323]],
 [[205,323],[179,338],[213,347],[250,351]],
 [[250,351],[301,359],[355,365],[439,371]]
];
function ambientCubic(points,t){
 const u=1-t,[a,b,c,d]=points;return {x:u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],y:u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]}
}
const AMBIENT_RAIL_POINTS=(()=>{
 const a=[];let distance=0;
 AMBIENT_RAIL_CURVES.forEach((curve,index)=>{
  for(let n=index?1:0;n<=100;n++){
   const p=ambientCubic(curve,n/100),last=a[a.length-1];
   if(last)distance+=Math.hypot(p.x-last.x,p.y-last.y);
   a.push({...p,distance,curve:index})
  }
 });return a
})();
const AMBIENT_RAIL_LENGTH=AMBIENT_RAIL_POINTS.at(-1).distance;
// Arc-length sampling keeps the train speed constant rather than speeding up on the bend.
function ambientRailPoint(d){
 if(d<0||d>AMBIENT_RAIL_LENGTH)return null;
 let lo=0,hi=AMBIENT_RAIL_POINTS.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(AMBIENT_RAIL_POINTS[mid].distance<d)lo=mid;else hi=mid}
 const a=AMBIENT_RAIL_POINTS[lo],b=AMBIENT_RAIL_POINTS[hi],f=(d-a.distance)/(b.distance-a.distance||1);
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,curve:a.curve}
}
function ambientRailPose(d,length=20){
 const p=ambientRailPoint(d),a=ambientRailPoint(d-length/2),b=ambientRailPoint(d+length/2);
 if(!p||!a||!b)return null;
 return {p,a,b}
}
// The first pass is shortly after opening the room, with real gaps and fewer trains at night.
function ambientTrainDistance(seconds,night){
 const period=night?50:34,start=4.5,duration=11.5;
 if(seconds<start)return null;
 const phase=(seconds-start)%period;
 return phase<duration?(AMBIENT_RAIL_LENGTH+65)*phase/duration:null
}
function ambientBirdFlight(seconds,night){
 if(night||seconds<19)return [];
 const t=(seconds-19)%31;
 if(t>8)return [];
 return [0,1].map((i)=>{
  const u=(t-i*.62)/7.3;
  if(u<0||u>1)return null;
  // From behind the right curtain to the distant trees, with small height variation.
  return {x:425-407*u,y:182+84*u+7*Math.sin(u*Math.PI*2+i*.6)-i*11,wing:Math.sin(seconds*12.1+i*1.2),size:1-i*.16}
 }).filter(Boolean)
}
function ambientPhoneState(previous,keys,now){
 const next=new Set(keys);
 const hasNew=[...next].some(k=>!previous.keys.has(k));
 return {keys:next,since:!next.size?-Infinity:hasNew?now:previous.since}
}
function ambientPhoneOpacity(seconds,since){
 const t=seconds-since;
 if(t<0||t>=5.6||!Number.isFinite(t))return 0;
 return Math.min(1,t/.45,(5.6-t)/1.15)
}


// A deliberately accelerated demonstration, independent of the actual local weather.
// Clear -> 4-second shower onset -> a sustained shower -> gentle clearing.
function ambientAutoWeather(seconds){
 const t=((seconds%145)+145)%145, smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 if(t<27||t>=100)return 0;
 if(t<33)return smooth((t-27)/6);
 if(t<90)return 1;
 return 1-smooth((t-90)/10);
}
function ambientWeatherTween(from,to,elapsed,duration=2.6){
 const x=Math.max(0,Math.min(1,elapsed/duration));return from+(to-from)*x*x*(3-2*x)
}
function ambientTrackIndex(index,step,total){
 if(!Number.isInteger(total)||total<=0)return 0;return ((index+step)%total+total)%total
}

/* Very small objects behind the glass. All coordinates match the painted scene; no HUD icons. */
const AMBIENT_GLASS=[
 [[31,12],[311,122],[311,514],[13,546],[23,311]],
 [[334,140],[390,163],[404,312],[415,404],[413,505],[334,514]]
];
function ambientPoly(ctx,points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function ambientGlassClip(ctx){
 ctx.beginPath();
 for(const points of AMBIENT_GLASS){points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
 ctx.clip()
}
function ambientFillPoly(ctx,points,color){ambientPoly(ctx,points);ctx.fillStyle=color;ctx.fill()}
function ambientCar(ctx,pose,night,front){
 if(!pose)return;
 const {a,b}=pose,dx=b.x-a.x,dy=b.y-a.y,mag=Math.hypot(dx,dy)||1;
 // Upright projection, with a slightly rounded streamlined roof and rounded cab corners.
 const nx=-dy/mag*2.25,ny=dx/mag*2.25,h=7.0,far=ny<0?1:-1;
 const q=(t,side,up=0)=>[a.x+dx*t+nx*side,a.y+dy*t+ny*side-up];
 const N=(t,up)=>q(t,-far,up),F=(t,up)=>q(t,far,up);
 const nose=front?.78:.9;
 const shades=night?{base:'#344f63',roof:'#a0c0ca',side:'#648da1',cab:'#769da9',stripe:'#88b1bd',glass:'#e7ca88',windscreen:'#9ecfe0'}:{base:'#5d7980',roof:'#dce9e0',side:'#afc7bf',cab:'#c4d8cb',stripe:'#76abac',glass:'#527784',windscreen:'#507f8d'};
 ambientFillPoly(ctx,[F(.04,.45),F(.96,.45),N(.96,.45),N(.04,.45)],shades.base);
 // Roof cap slopes toward the front rather than looking like a shipping container.
 ambientFillPoly(ctx,[F(.03,h-1.5),F(.13,h),F(nose,h),F(.94,h-1.2),F(1,2.3),N(1,2.3),N(.94,h-1.2),N(nose,h),N(.13,h),N(.03,h-1.5)],shades.roof);
 ambientFillPoly(ctx,[N(.03,.8),N(.015,2),N(.03,h-1.5),N(.13,h),N(nose,h),N(.94,h-1.2),N(1,2.3),N(.97,.7)],shades.side);
 ambientFillPoly(ctx,[F(.94,h-1.2),N(.94,h-1.2),N(1,2.3),N(.97,.7),F(.97,.7),F(1,2.3)],shades.cab);
 ambientFillPoly(ctx,[N(.065,1.1),N(.95,1.1),N(.97,1.9),N(.065,1.9)],shades.stripe);
 // Small panoramic windows with believable gaps between panes.
 for(const [l,r] of [[.13,.32],[.35,.54],[.57,.76]]){
  ambientFillPoly(ctx,[N(l,5.25),N(r,5.25),N(r,3),N(l,3)],shades.glass)
 }
 if(front){
  ambientFillPoly(ctx,[F(.94,4.95),N(.94,4.95),N(.995,2.8),F(.995,2.8)],shades.windscreen);
  ctx.fillStyle=night?'#dbf4f5':'#e5efe4';ctx.beginPath();ctx.arc(b.x,b.y-1.6,.72,0,Math.PI*2);ctx.fill()
 }else{
  ambientFillPoly(ctx,[N(.77,5.25),N(.89,5.25),N(.89,3),N(.77,3)],shades.glass)
 }
}
function ambientDrawTrain(ctx,seconds,night){
 const distance=ambientTrainDistance(seconds,night);if(distance===null)return;
 ctx.save();ambientGlassClip(ctx);
 // On the lower branch, the train disappears behind the painted trees to the right.
 // Apply the mask per car so the upper branch remains visible through the right pane.
 for(const [offset,front] of [[35,false],[12,true]]){
  const pose=ambientRailPose(distance-offset,22);if(!pose)continue;
  ctx.save();
  if(pose.p.curve===2){ctx.beginPath();ctx.rect(0,0,348,1080);ctx.clip()}
  ambientCar(ctx,pose,night,front);ctx.restore()
 }
 ctx.restore()
}
function ambientDrawBirds(ctx,seconds,night){
 const birds=ambientBirdFlight(seconds,night);if(!birds.length)return;
 ctx.save();ambientGlassClip(ctx);
 // Keep the birds behind the foreground tree; the route is outside the glass.
 ctx.beginPath();ctx.moveTo(22,282);ctx.lineTo(108,266);ctx.lineTo(128,250);ctx.lineTo(165,237);ctx.lineTo(185,196);ctx.lineTo(220,181);ctx.lineTo(255,148);ctx.lineTo(431,140);ctx.lineTo(435,311);ctx.lineTo(22,311);ctx.closePath();ctx.clip();
 for(const p of birds){
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.size,p.size);
  ctx.lineWidth=1.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#496b78b5';
  const f=2.4*p.wing;
  ctx.beginPath();ctx.moveTo(-5,-1-f);ctx.quadraticCurveTo(-2,-3-f,0,0);ctx.quadraticCurveTo(2,-3-f,5,-1-f);ctx.stroke();
  ctx.fillStyle='#4f6e77b0';ctx.beginPath();ctx.ellipse(0,.15,1.35,.85,0,0,Math.PI*2);ctx.fill();ctx.restore()
 }
 ctx.restore()
}
function ambientDrawPhone(ctx,alpha,night){
 if(alpha<=0)return;
 ctx.save();
 // The glass follows the perspective of the original phone on the bedside cabinet.
 ambientPoly(ctx,[[65,749],[100,739],[150,748],[115,759]]);
 ctx.clip();ctx.globalAlpha=alpha*(night?.84:.68);
 const g=ctx.createLinearGradient(85,738,125,760);g.addColorStop(0,night?'#8ebcf5':'#b6dcde');g.addColorStop(1,night?'#407a9a':'#689caa');
 ctx.fillStyle=g;ctx.fillRect(61,736,93,26);
 // A single small notification, not fake text or a new button.
 ambientFillPoly(ctx,[[80,748],[99,742],[127,747],[108,753]],night?'#dcead9':'#f7f6dc');
 ambientFillPoly(ctx,[[88,747],[98,744],[118,748],[108,751]],night?'#81aabb':'#a0c4c0');ctx.restore()
}

/* Rain exists strictly in the exterior/window glass; not a full-screen particle system. */
const AMBIENT_RAIN_PARTICLES=(()=>{
 let seed=9271;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 return Array.from({length:128},(_,i)=>({x:-15+random()*465,y:random()*690,speed:180+random()*260,length:14+random()*32,alpha:.19+random()*.34,near:i%5===0}))
})();
const AMBIENT_GLASS_DROPS=[{x:52,y:124,speed:17,phase:0},{x:118,y:197,speed:24,phase:3},{x:172,y:93,speed:13,phase:5},{x:258,y:204,speed:19,phase:1},{x:287,y:250,speed:12,phase:8},{x:350,y:176,speed:20,phase:5},{x:382,y:230,speed:14,phase:10}];
function ambientRainHaze(ctx,intensity,night){
 if(intensity<=.001)return;
 ctx.save();ambientGlassClip(ctx);ctx.globalAlpha=intensity;
 const g=ctx.createLinearGradient(0,80,0,540);
 g.addColorStop(0,night?'rgba(68,87,117,.28)':'rgba(155,163,166,.76)');
 g.addColorStop(.45,night?'rgba(77,101,127,.19)':'rgba(150,163,169,.54)');
 g.addColorStop(1,night?'rgba(70,101,115,.06)':'rgba(115,138,145,.20)');
 ctx.fillStyle=g;ctx.fillRect(0,0,430,560);ctx.restore()
}
function ambientRain(ctx,seconds,intensity,night){
 if(intensity<=.001)return;
 ctx.save();ambientGlassClip(ctx);
 const rgb=night?'179,211,229':'232,246,244';
 ctx.lineCap='round';
 for(const d of AMBIENT_RAIN_PARTICLES){
  // A fixed seed and different depths prevent flickering or uniform straight rows.
  const fall=(d.y+seconds*d.speed)%690,y=fall-77,x=d.x+fall*.075;
  ctx.globalAlpha=d.alpha*intensity*(night?.77:1);ctx.strokeStyle='rgb('+rgb+')';
  ctx.lineWidth=d.near?1.6:1.0;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d.length*.075,y+d.length);ctx.stroke()
 }
 // Sparse drops cling to the exterior of the glass and slowly slide down it.
 for(const d of AMBIENT_GLASS_DROPS){
  const t=((seconds+d.phase)*d.speed)%445,y=95+t,x=d.x+Math.sin(t*.019)*1.2;
  ctx.globalAlpha=intensity*.23;ctx.strokeStyle=night?'#9bc6db':'#eaf7f6';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(x,y-11);ctx.lineTo(x,y-2);ctx.stroke();
  ctx.globalAlpha=intensity*.5;ctx.fillStyle=night?'#a1c6dd':'#deefee';
  ctx.beginPath();ctx.ellipse(x,y,1.4,2.5,0,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=intensity*.32;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x-.45,y-.8,.4,.8,0,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}
const WEATHER_SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2 2m10.2 10.2 2 2m0-14.2-2 2M6.9 17.1l-2 2"/></svg>';
const WEATHER_RAIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15a4 4 0 1 1 1.2-7.8A6.2 6.2 0 0 1 18.3 8a3.5 3.5 0 0 1-.2 7H5m3 3-1 2m6-2-1 2m6-2-1 2"/></svg>';
function ambientWeatherIsWet(){
 const w=ambientRuntime.weather;
 return w.mode==='manual'?w.target===1:w.value>.45
}
function ambientWeatherButton(){
 const wet=ambientWeatherIsWet();
 return '<button class="room-weather'+(wet?' is-rain':'')+'" data-wet="'+wet+'" data-action="weather-toggle" type="button" title="Bấm để đổi thử thời tiết" aria-label="Đổi thử thời tiết: '+(wet?'Mưa nhẹ':'Trời quang')+'">'+(wet?WEATHER_RAIN:WEATHER_SUN)+'<span>'+(wet?'Mưa nhẹ':'Trời quang')+'</span></button>'
}
function ambientTimeButton(){
 const mode=sceneTimeMode,labels={realtime:'Realtime',day:'Ban ngày',night:'Ban đêm'};
 const next={realtime:'day',day:'night',night:'realtime'}[mode];
 const label=labels[mode],title='Chuyển sang '+labels[next];
 return '<button class="room-time-toggle is-'+mode+'" data-action="toggle-time" data-time-mode="'+mode+'" type="button" title="'+title+'" aria-label="Chế độ '+label+'. '+title+'">'+icon({realtime:'clock',day:'sun',night:'moon'}[mode])+'<span>'+label+'</span></button>'
}
function ambientWeatherUpdate(now,moving=true){
 const weather=ambientRuntime.weather,sec=(now-weather.origin)/1000;
 let amount=weather.mode==='auto'?ambientAutoWeather(sec):ambientWeatherTween(weather.from,weather.target,(now-weather.changed)/1000);
 if(!moving&&weather.mode!=='auto')amount=weather.target;
 weather.value=amount;if(lifeWorld.el)lifeWorld.el.style.setProperty('--life-rain',(1-amount*.10).toFixed(3));
 const root=ambientRuntime.root;
 if(root){
  // Refresh the static artwork's light level only when the very slow weather transition changes it.
  const rounded=amount.toFixed(3);
  if(root.dataset.rain!==rounded){
   root.dataset.rain=rounded;root.style.setProperty('--rain',rounded);root.style.setProperty('--sun-opacity',(1-amount*.94).toFixed(3));root.style.setProperty('--dust-opacity',(1-amount).toFixed(3));
   root.style.setProperty('--day-light',(1-amount*.135).toFixed(3));root.style.setProperty('--day-sat',(1-amount*.28).toFixed(3));
   root.style.setProperty('--night-light',(1-amount*.04).toFixed(3));root.style.setProperty('--night-sat',(1-amount*.08).toFixed(3))
  }
 }
 const b=layout.querySelector('.room-weather'),wet=ambientWeatherIsWet();
 if(b&&b.dataset.wet!==String(wet)){b.dataset.wet=String(wet);b.classList.toggle('is-rain',wet);b.innerHTML=(wet?WEATHER_RAIN:WEATHER_SUN)+'<span>'+(wet?'Mưa nhẹ':'Trời quang')+'</span>';b.setAttribute('aria-label','Đổi thử thời tiết: '+(wet?'Mưa nhẹ':'Trời quang'))}
 WindowScene.weatherChanged(wet);
 if(typeof worldWeatherCheck==='function')worldWeatherCheck(amount);
 return amount
}
function ambientWeatherToggle(){
 const w=ambientRuntime.weather,now=performance.now();
 w.from=w.value;w.target=(w.mode==='manual'?w.target:w.value>.45?1:0)?0:1;w.mode='manual';w.changed=now;ambientWeatherUpdate(now,ambientMotion());
 if(!ambientMotion()){ambientWeatherUpdate(now,false);if(ambientRuntime.active)ambientPaint(ambientRuntime.scenes[+night],0,false)}
}

/* A persistent, decorative room layer. Neither modal rendering nor furniture discovery restarts it. */
const ambientRuntime={root:null,scenes:[],raf:0,active:false,last:0,until:0,night:null,frames:0,weather:{origin:performance.now(),mode:"auto",value:0,from:0,target:0,changed:0},phone:{keys:new Set(),since:-Infinity}};
function ambientMotion(){return ambientEnabled(resident.ambientMotion)}
function ambientMakeCanvas(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas
}
function ambientCreate(){
 if(ambientRuntime.root)return;
 const root=document.createElement('div');root.className='room-ambient snap';root.id='room-ambient';root.setAttribute('aria-hidden','true');root.inert=true;
 const options=[{url:IMG_DAY,night:false},{url:IMG_NIGHT,night:true}];
 for(const option of options){
  const el=document.createElement('div');el.className='ambient-scene '+(option.night?'ambient-night':'ambient-day');el.style.backgroundImage='url('+option.url+')';
  const cleanLayer=document.createElement('div');cleanLayer.className='skin-art-layer skin-backplate';el.append(cleanLayer);
  const canvas=ambientMakeCanvas(1920,1080);el.append(canvas);
  const skinLayer=document.createElement('div');skinLayer.className='skin-art-layer skin-foreground';skinLayer.setAttribute('aria-hidden','true');el.append(skinLayer);
  const scene={el,canvas,cleanLayer,skinLayer,ctx:canvas.getContext('2d'),night:option.night};
  if(!option.night){
   const sun=document.createElement('div');sun.className='ambient-sunlight';el.append(sun);
   [[455,948,13,-4],[612,877,17,-9],[772,933,19,-11],[570,806,16,-2],[883,997,21,-16]].forEach(([x,y,period,delay])=>{
    const mote=document.createElement('i');mote.className='ambient-dust';mote.style.cssText='left:'+x+'px;top:'+y+'px;--period:'+period+'s;--delay:'+delay+'s';el.append(mote)
   })
  }else{
   // Existing windows in the artwork, not imaginary lamps or effects painted over the UI.
   [[20,412,4,11,19,-1],[45,413,5,12,24,-8],[83,417,7,20,29,-12],[121,417,5,18,21,-4],[190,428,5,11,26,-9],[250,433,4,10,31,-18],[294,434,5,10,23,-15],[272,270,4,4,15,-10,'#75c8ff'],[367,210,3,5,20,-9,'#a6d6ff']].forEach(([x,y,w,h,period,delay,color])=>{
    const light=document.createElement('i');light.className='ambient-city-light';light.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;--period:'+period+'s;--delay:'+delay+'s;'+(color?'--light:'+color:'');el.append(light)
   })
  }
  ambientRuntime.scenes.push(scene);root.append(el)
 }
 document.getElementById('room-bg').after(root);ambientRuntime.root=root;
}
function ambientPaint(scene,seconds,moving=true){
 if(!scene?.ctx)return;
 const ctx=scene.ctx,wet=ambientRuntime.weather.value;ctx.clearRect(0,0,1920,1080);
 if(moving){
  ambientDrawTrain(ctx,seconds,scene.night);
  if(wet<.18)ambientDrawBirds(ctx,seconds,scene.night);lifeWindowDraw(ctx,scene,wet);
 }
 ambientRainHaze(ctx,wet,scene.night);ambientRain(ctx,seconds,wet,scene.night);
 // Physical phone was replaced by the bedside aquarium; header phone still signals unread messages.
}
function ambientLoop(now){
 const r=ambientRuntime;r.raf=0;
 if(!ambientNeedsFrame(r.active,document.hidden,ambientMotion()))return;
 if(now-r.last>=31.5){
  // Weather and traffic run independently of room UI; paint both scenes only during a crossfade.
  const seconds=now/1000;ambientWeatherUpdate(now);
  // Desktop covers the room; keep weather current but avoid painting a hidden scene.
  if(currentModal!=='work'){
   if(!r.night||now<r.until)ambientPaint(r.scenes[0],seconds);
   if(r.night||now<r.until)ambientPaint(r.scenes[1],seconds);
  }
  r.last=now;r.frames++;
  r.root.dataset.frames=String(r.frames)
 }
 r.raf=requestAnimationFrame(ambientLoop)
}
function ambientRefresh(){
 lifeMotionRefresh();const r=ambientRuntime;if(!r.root)return;
 const enabled=ambientMotion();
 r.root.classList.toggle('motion-off',!enabled);r.root.classList.toggle('paused',!r.active||document.hidden||!enabled);
 if(ambientNeedsFrame(r.active,document.hidden,enabled)){if(!r.raf)r.raf=requestAnimationFrame(ambientLoop)}
 else {if(r.raf){cancelAnimationFrame(r.raf);r.raf=0}if(r.active&&!document.hidden){ambientWeatherUpdate(performance.now(),false);ambientPaint(r.scenes[+r.night],0,false)}}
}
function ambientEnter(){
 ambientCreate();
 const keys=[...(welcomePending()?['welcome']:[]),...resident.notices.filter(n=>n.status==='unread').map(n=>'notice-'+n.id),...resident.cityNews.filter(n=>!n.read).map(n=>'news-'+n.id)];
 ambientRuntime.phone=ambientPhoneState(ambientRuntime.phone,keys,performance.now()/1000);
 const r=ambientRuntime,first=!r.active,changed=r.night!==night;r.active=true;
 if(first||!ambientMotion())r.root.classList.add('snap');
 r.root.classList.toggle('is-night',night);r.night=night;
 if(changed)r.until=first?0:performance.now()+1100;
 if(first){void r.root.offsetWidth;r.root.classList.remove('snap')}else if(ambientMotion())r.root.classList.remove('snap');
 ambientRefresh()
}
function ambientLeave(){
 if(petInterval){clearInterval(petInterval);petInterval=null}
 const r=ambientRuntime;if(!r.root)return;r.active=false;ambientRefresh()
}
document.addEventListener('visibilitychange',ambientRefresh);
function ambientSettings(){
 const on=ambientMotion();
 return '<button class="mob-motion-switch" data-action="room-motion" role="switch" aria-checked="'+on+'"><span class="mob-row-icon mint">'+icon('sun')+'</span><span><strong>Chuyển động môi trường</strong><small>'+(on?'Thành phố ngoài cửa sổ và ánh sáng có chuyển động nhẹ.':'Đã tắt hiệu ứng nền, vẫn có thể tương tác.')+'</small></span><span class="mob-motion-track" aria-hidden="true"></span></button>'
}

const MUSIC_TRACKS=[{"key":"nang","title":"Nắng phố Mộc","url":"../city/assets/af0100a3e1.mp3"},{"key":"mua","title":"Mưa qua ô cửa","url":"../city/assets/6f431865f2.mp3"},{"key":"dem","title":"Đêm yên bình","url":"../city/assets/f3aaa2f9f8.mp3"}];
/* Room radio: actual embedded MP3s, never autoplay; playback survives layout redraws. */
const MUSIC_ICONS={
 prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 5h2.6v14H5zM20 5 9 12l11 7z"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 5H19v14h-2.6zM4 5l11 7-11 7z"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 4.8 20 12 8 19.2z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v12M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="15" rx="3" ry="2.5" fill="currentColor"/></svg>'
};
const musicRuntime={root:null,audio:null,index:0,wanted:false,seq:0,error:'',nameIndex:-1};
function musicStoredIndex(){try{const i=Number(localStorage.getItem('bcn-room-music-track'));return Number.isInteger(i)&&i>=0&&i<MUSIC_TRACKS.length?i:0}catch{return 0}}
function musicMount(){
 if(musicRuntime.root)return;
 const r=musicRuntime,el=document.createElement('section');el.className='music-dock';el.setAttribute('role','group');el.setAttribute('aria-label','Máy nghe nhạc BCN City');
 el.innerHTML='<div class="music-record" aria-hidden="true"><span class="music-record-disc"><i></i>'+MUSIC_ICONS.note+'</span></div><div class="music-copy"><span class="music-title"></span><small class="music-state"></small><div class="music-timeline" role="progressbar" aria-label="Tiến độ bài nhạc" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div><div class="music-controls"><button class="music-skip" type="button" data-action="music-prev" aria-label="Bài trước" title="Bài trước">'+MUSIC_ICONS.prev+'</button><button class="music-play" type="button" data-action="music-play" aria-label="Phát nhạc" title="Phát nhạc">'+MUSIC_ICONS.play+'</button><button class="music-skip" type="button" data-action="music-next" aria-label="Bài tiếp theo" title="Bài tiếp theo">'+MUSIC_ICONS.next+'</button></div>';
 layout.after(el);r.root=el;r.audio=new Audio();r.audio.preload='metadata';r.audio.volume=.82;
 ['play','playing','pause','waiting','timeupdate','loadedmetadata','seeked','canplay'].forEach(event=>r.audio.addEventListener(event,musicPaint));
 r.audio.addEventListener('ended',()=>musicLoad(ambientTrackIndex(r.index,1,MUSIC_TRACKS.length),true,1));
 r.audio.addEventListener('error',()=>{if(r.audio.error){r.wanted=false;r.error='Không thể phát bài này';musicPaint()}});
 musicLoad(musicStoredIndex(),false,0);
}
function musicPaint(){
 const r=musicRuntime,a=r.audio,el=r.root;if(!a||!el)return;
 const playing=!a.paused&&!a.ended&&r.wanted,title=MUSIC_TRACKS[r.index].title;
 el.classList.toggle('is-playing',playing);el.classList.toggle('is-error',!!r.error);el.dataset.track=MUSIC_TRACKS[r.index].key;
 if(r.nameIndex!==r.index){r.nameIndex=r.index;const t=el.querySelector('.music-title');t.textContent=title;t.title=title;t.classList.remove('music-title-up','music-title-down');void t.offsetWidth;t.classList.add(r.dir<0?'music-title-down':'music-title-up')}
 el.querySelector('.music-state').textContent=r.error||(playing?'Đang phát':r.wanted?'Đang tải…':'Radio BCN')+' · '+(r.index+1)+'/'+MUSIC_TRACKS.length;
 const b=el.querySelector('.music-play'),icon=playing||r.wanted?'pause':'play';
 if(b.dataset.icon!==icon){b.dataset.icon=icon;b.innerHTML=MUSIC_ICONS[icon];b.title=icon==='pause'?'Tạm dừng':'Phát nhạc';}b.setAttribute('aria-label',b.title+' · '+title)
 const progress=Number.isFinite(a.duration)&&a.duration>0?Math.max(0,Math.min(1,a.currentTime/a.duration)):0;
 const bar=el.querySelector('.music-timeline');bar.querySelector('i').style.transform='scaleX('+progress.toFixed(4)+')';bar.setAttribute('aria-valuenow',String(Math.round(progress*100)))
}
function musicStart(){
 const r=musicRuntime;if(!r.audio)return;r.error='';r.wanted=true;const token=++r.seq;musicPaint();
 try{const p=r.audio.play();if(p?.then)p.then(()=>{if(token===r.seq)musicPaint()}).catch(()=>{if(token===r.seq){r.wanted=false;r.error='Bấm phát để thử lại';musicPaint()}})}
 catch{if(token===r.seq){r.wanted=false;r.error='Không thể phát bài này';musicPaint()}}
}
function musicPause(){const r=musicRuntime;if(!r.audio)return;r.wanted=false;++r.seq;r.audio.pause();musicPaint()}
function musicLoad(i,autoplay,direction){
 const r=musicRuntime;if(!r.audio)return;++r.seq;r.audio.pause();r.wanted=false;r.error='';r.index=i;r.dir=direction;
 r.audio.src=MUSIC_TRACKS[i].url;try{r.audio.load()}catch{}
 try{localStorage.setItem('bcn-room-music-track',String(i))}catch{}
 musicPaint();if(autoplay)musicStart()
}
function handleMusicAction(act){
 if(!['music-play','music-prev','music-next'].includes(act))return false;
 musicMount();const r=musicRuntime;
 if(act==='music-play'){if(r.wanted)musicPause();else musicStart()}
 else{const step=act==='music-prev'?-1:1;musicLoad(ambientTrackIndex(r.index,step,MUSIC_TRACKS.length),r.wanted,step)}
 return true
}

/* Separate from coins, needs and XP. The object catalogue is data; the six display points are reusable. */
const MEM_CATALOG=[
 {id:'resident',title:'Thẻ cư dân đầu tiên',category:'Nhập cư',tone:'mint',story:'Chiếc thẻ đánh dấu ngày bạn trở thành một cư dân của BCN City. Từ một căn phòng nhỏ, bạn bắt đầu tạo nên câu chuyện của riêng mình.',requirement:'Nhận bưu phẩm chào mừng để mở khóa.'},
 {id:'arena',title:'Cúp thử thách đầu tiên',category:'Đấu trường',tone:'gold',story:'Một lần vượt qua thử thách tại Arena. Chiếc cúp nhắc bạn rằng mỗi buổi thực hành nhỏ đều góp phần tạo nên sự tiến bộ.',requirement:'Đạt thành tích đầu tiên tại Arena.'},
 {id:'academy',title:'Chứng nhận khóa học',category:'Học viện',tone:'sand',story:'Kỷ niệm một khóa học đã hoàn thành. Không chỉ là tấm chứng nhận, nó còn ghi lại những buổi bạn kiên trì học và làm bài.',requirement:'Hoàn thành một khóa học được xác nhận tại BCN Academy.'},
 {id:'photo',title:'Ảnh lưu niệm khu phố',category:'Cộng đồng',tone:'coral',story:'Một bức ảnh với những người bạn đã gặp ở BCN. Điều quý giá không chỉ là thành tích, mà còn là những người đã cùng mình trưởng thành.',requirement:'Tham gia một sự kiện cộng đồng có xác nhận.'},
 {id:'contract',title:'Hợp đồng Uside đầu tiên',category:'Sự nghiệp',tone:'mint',story:'Lá thư mời đầu tiên từ một đội sản phẩm. Đây là bước bạn chuyển từ học một mình sang cùng đồng đội chịu trách nhiệm với công việc.',requirement:'Ứng tuyển thành công và xác nhận hợp đồng đầu tiên tại Uside Studio.'},
 {id:'product',title:'Sản phẩm đầu tay',category:'Công việc',tone:'sky',story:'Mô hình nhỏ ghi nhớ sản phẩm đầu tiên được nghiệm thu. Một ý tưởng đã trở thành thứ có người sử dụng và đánh giá.',requirement:'Hoàn thành và được duyệt sản phẩm đầu tiên trong BCN Freelance.'}
];
const MEM_SLOTS=6;
const MEM_DEFAULT_SLOTS=['resident','arena',null,'photo',null,null];
const MEM_SAMPLE_IDS=['arena','academy','photo'];
function memItem(id){return MEM_CATALOG.find(x=>x.id===id)||null}
function memDateValid(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value}
function memState(resident){
 if(!resident.memories||typeof resident.memories!=='object'||Array.isArray(resident.memories))resident.memories={slots:Array(MEM_SLOTS).fill(null),earned:{},seededDisplay:false,samplesGranted:false};
 const r=resident.memories;if(!r.earned||typeof r.earned!=='object'||Array.isArray(r.earned))r.earned={};
 for(const k of Object.keys(r.earned)){const entry=r.earned[k];if(!memItem(k)||!entry||!['demo','earned'].includes(entry.source)||!memDateValid(entry.date))delete r.earned[k]}
 if(!Array.isArray(r.slots))r.slots=[];
 const seen=new Set();r.slots=Array.from({length:MEM_SLOTS},(_,i)=>{const k=r.slots[i];if(!memItem(k)||!r.earned[k]||seen.has(k))return null;seen.add(k);return k});
 return r
}
function memGrant(state,id,date,source='earned'){
 if(!memItem(id)||!memDateValid(date)||!['demo','earned'].includes(source))return false;
 const current=state.earned[id];if(current&&(current.source==='earned'||source==='demo'))return false;
 state.earned[id]={date,source};return true
}
function memSync(resident,{today,contract=false,product=false,samples=true}={}){
 const r=memState(resident),date=memDateValid(today)?today:'2027-01-04';
 if(resident.claimed){
  memGrant(r,'resident',date,'earned');
  if(samples&&!r.samplesGranted){for(const id of MEM_SAMPLE_IDS)memGrant(r,id,date,'demo');r.samplesGranted=true}
  if(contract)memGrant(r,'contract',date,'earned');
  if(product)memGrant(r,'product',date,'earned');
  if(!r.seededDisplay){r.slots=MEM_DEFAULT_SLOTS.map(id=>id&&r.earned[id]?id:null);r.seededDisplay=true}
 }
 return r
}
function memSlotIndex(state,id){return state.slots.indexOf(id)}
function memPlace(state,id,index){
 if(!memItem(id)||!state.earned[id])return {ok:false,reason:'locked'};
 if(!Number.isInteger(index)||index<0||index>=MEM_SLOTS)return {ok:false,reason:'slot'};
 const from=memSlotIndex(state,id),other=state.slots[index];
 if(from===index)return {ok:true,kind:'same',from,index};
 if(from>=0)state.slots[from]=other||null;
 state.slots[index]=id;
 return {ok:true,kind:other?(from>=0?'swap':'replace'):from>=0?'move':'place',from,index,other:other||null}
}
function memStore(state,id){
 const at=memSlotIndex(state,id);if(at<0)return false;state.slots[at]=null;return true
}


const MEM_ASSETS={"cabinet":"../city/assets/3d385a02a1.webp","items":{"resident":{"w":420,"h":259,"url":"../city/assets/f903c769b5.webp"},"arena":{"w":342,"h":347,"url":"../city/assets/d8cbc365e7.webp"},"academy":{"w":420,"h":317,"url":"../city/assets/7af1f2339e.webp"},"photo":{"w":420,"h":323,"url":"../city/assets/e518ca43ce.webp"},"contract":{"w":373,"h":359,"url":"../city/assets/74a8537d9a.webp"},"product":{"w":417,"h":335,"url":"../city/assets/f62ce36081.webp"}},"slots":[{"x":26,"y":45.3,"w":22.3,"h":29.8},{"x":50,"y":45.3,"w":22.3,"h":29.8},{"x":74,"y":45.3,"w":22.3,"h":29.8},{"x":26,"y":87,"w":22.3,"h":29.8},{"x":50,"y":87,"w":22.3,"h":29.8},{"x":74,"y":87,"w":22.3,"h":29.8}]};
// A single close-up board; object selection and arrangement never open nested windows.
const memUI={selected:'resident',mode:'view',target:-1,flash:'',justPlaced:-1};
const MEM_ICONS={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6M8 12h12"/></svg>',
 close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="10" width="13" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/></svg>',
 move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18m-12-6 3-3 3 3m-9 3-3 3 3 3m9 3-3 3-3-3m9-9 3 3-3 3"/></svg>',
 box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16v11H4zM3 4h18v5H3zm6 9h6"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>'
};
function memContext(){
 const u=resident.uside;
 return {today:roomDay(),contract:!!(u?.offer?.status==='accepted'||u?.team?.some(m=>m.id==='player'&&m.contract)),product:freelanceLedger.some(x=>x.amount>0),samples:true}
}
function memOpen(){
 const r=memSync(resident,memContext());saveResident();
 memUI.selected=memItem(memUI.selected)?memUI.selected:(r.slots.find(Boolean)||'resident');
 memUI.mode='view';memUI.target=-1;memUI.flash='';memUI.justPlaced=-1;
 showModal('room-memories')
}
function memFormatDate(value){return value?value.split('-').reverse().join('/'):'—'}
function memAsset(id,extra=''){const item=MEM_ASSETS.items[id];return item?'<img src="'+item.url+'" width="'+item.w+'" height="'+item.h+'" alt="" draggable="false" '+extra+'>':''}
function memSlotsHtml(){
 const r=memState(resident),placing=memUI.mode==='place',choosing=memUI.mode==='choose';
 return r.slots.map((id,index)=>{
  const item=memItem(id),slot=MEM_ASSETS.slots[index],selected=!!item&&memUI.selected===id&&memUI.mode==='view',target=choosing&&memUI.target===index;
  const cls=['mem-slot',item?'occupied':'vacant',selected?'is-selected':'',target?'is-target':'',placing?'can-place':'',index===memUI.justPlaced?'just-placed':''].join(' ');
  const label=placing?'Đặt '+memItem(memUI.selected).title+' vào vị trí '+(index+1)+(item&&id!==memUI.selected?', thay '+item.title:''):item?item.title:'Vị trí trống '+(index+1);
  return '<button class="'+cls+'" type="button" data-action="mem-slot" data-index="'+index+'" aria-label="'+safeText(label)+'" style="--slot-x:'+slot.x+'%;--slot-base:'+slot.y+'%;--slot-width:'+slot.w+'%;--slot-height:'+slot.h+'%">'+(item?'<span class="mem-contact-shadow"></span><span class="mem-object '+item.id+'">'+memAsset(id)+'</span><span class="mem-object-name">'+safeText(item.title)+'</span>':'<span class="mem-empty-mark">'+MEM_ICONS.plus+'</span><span class="mem-object-name">Vị trí trống</span>')+(placing?'<span class="mem-place-number">'+(index+1)+'</span>':'')+'</button>'
 }).join('')
}
function memBannerHtml(){
 if(memUI.mode==='place')return '<div class="mem-mode-copy"><strong>Đang đặt: '+safeText(memItem(memUI.selected).title)+'</strong><span>Bấm một vị trí trên kệ. Nếu đã có vật phẩm, chúng sẽ được đổi chỗ hoặc cất vào bộ sưu tập.</span></div><button class="mem-secondary mem-cancel" data-action="mem-cancel">Hủy</button>';
 if(memUI.mode==='choose')return '<div class="mem-mode-copy"><strong>Chọn kỷ vật cho vị trí '+(memUI.target+1)+'</strong><span>Bấm một kỷ vật đã mở khóa ở bên phải để đặt vào đây.</span></div><button class="mem-secondary mem-cancel" data-action="mem-cancel">Hủy</button>';
 return '<div class="mem-mode-copy"><span class="mem-instruction">'+(memUI.flash?'<span class="mem-confirm">'+MEM_ICONS.check+safeText(memUI.flash)+'</span>':Object.keys(memState(resident).earned).length?'Bấm vào kỷ vật để xem. Bấm chỗ trống để đặt thêm.':'Nhận bưu phẩm chào mừng để có kỷ vật đầu tiên.')+'</span></div><span class="mem-shelf-count">'+memState(resident).slots.filter(Boolean).length+'/6 đang trưng bày</span>'
}
function memDetailHtml(){
 const r=memState(resident),item=memItem(memUI.selected)||MEM_CATALOG[0],entry=r.earned[item.id],placed=memSlotIndex(r,item.id)>=0;
 if(memUI.mode==='choose'&&entry)return '<div class="mem-pick-card"><span class="mem-pick-icon">'+MEM_ICONS.plus+'</span><h2>Đặt kỷ vật lên kệ</h2><p>Chọn một vật phẩm trong bộ sưu tập bên dưới. Bạn cũng có thể chuyển vật phẩm từ một vị trí khác.</p></div>';
 const date=entry?'<span class="mem-date">'+icon('calendar')+' '+(entry.source==='demo'?'Mốc mẫu · ':'Ngày ghi nhận · ')+memFormatDate(entry.date)+'</span>':'<span class="mem-date">'+MEM_ICONS.lock+' Chưa mở khóa</span>';
 return '<div class="mem-detail-head"><div class="mem-detail-art '+item.tone+(entry?'':' locked')+'">'+memAsset(item.id)+(entry?'':'<span class="mem-detail-lock">'+MEM_ICONS.lock+'</span>')+'</div><div class="mem-detail-title"><span class="mem-category">'+safeText(item.category)+(entry?.source==='demo'?' · Mẫu':'')+'</span><h2>'+safeText(item.title)+'</h2>'+date+'</div></div><p class="mem-story">'+safeText(entry?item.story:item.requirement)+'</p>'+(entry?'<div class="mem-detail-actions"><button class="mem-primary" data-action="mem-arrange" '+(memUI.mode==='place'?'disabled':'')+'>'+MEM_ICONS.move+(placed?'Đổi vị trí':'Trưng bày')+'</button>'+(placed?'<button class="mem-secondary" data-action="mem-store" '+(memUI.mode==='place'?'disabled':'')+'>'+MEM_ICONS.box+' Cất đi</button>':'')+'</div>':'<div class="mem-locked-note">'+MEM_ICONS.lock+' Kỷ vật sẽ được lưu lại khi đạt cột mốc.</div>')
}
function memInventoryHtml(){
 const r=memState(resident);return MEM_CATALOG.map(item=>{
  const entry=r.earned[item.id],placed=memSlotIndex(r,item.id)>=0,cls='mem-inventory-item '+(memUI.selected===item.id?'is-selected ':'')+(entry?'':'is-locked ')+(memUI.mode==='choose'&&entry?'available ':'');
  const status=entry?(placed?'Trên kệ':'Trong bộ sưu tập'):'Chưa mở';
  return '<button type="button" class="'+cls+'" data-action="mem-select" data-id="'+item.id+'" aria-label="'+safeText(item.title+' · '+status+(entry?.source==='demo'?' · Mẫu':''))+'" aria-pressed="'+(memUI.selected===item.id)+'"><span class="mem-thumb '+item.tone+'">'+memAsset(item.id)+(entry?(placed?'<span class="mem-mini-mark">'+MEM_ICONS.check+'</span>':''):'<span class="mem-mini-lock">'+MEM_ICONS.lock+'</span>')+(entry?.source==='demo'?'<span class="mem-sample">Mẫu</span>':'')+'</span><strong>'+safeText(item.title)+'</strong><small>'+status+'</small></button>'
 }).join('')
}
function memModal(){
 const r=memState(resident),n=Object.keys(r.earned).length;
 return '<div class="mem-board"><header class="mem-header"><button class="mem-back" data-action="mem-back" aria-label="Quay lại kệ sách" title="Quay lại kệ sách">'+MEM_ICONS.back+'</button><div class="mem-heading"><h1 id="modalTitle">Tủ kỷ niệm</h1><p>Những điều nhỏ bé đánh dấu hành trình của bạn.</p></div><span class="mem-total" id="mem-total">'+n+'/'+MEM_CATALOG.length+' kỷ vật</span><button class="close-btn mem-exit" data-action="close" aria-label="Đóng tủ kỷ niệm" title="Về phòng">'+MEM_ICONS.close+'</button></header><div class="mem-content"><section class="mem-left" aria-label="Kệ trưng bày"><div class="mem-cabinet"><img class="mem-cabinet-art" src="'+MEM_ASSETS.cabinet+'" alt="" draggable="false"><div class="mem-slots" id="mem-slots">'+memSlotsHtml()+'</div></div><div class="mem-banner '+(memUI.mode==='view'?'':'active')+'" id="mem-banner" role="status" aria-live="polite">'+memBannerHtml()+'</div></section><aside class="mem-side" aria-label="Bộ sưu tập kỷ vật"><div class="mem-detail" id="mem-detail">'+memDetailHtml()+'</div><section class="mem-collection"><div class="mem-collection-heading"><h2>Bộ sưu tập</h2><span>Chọn để xem</span></div><div class="mem-inventory" id="mem-inventory">'+memInventoryHtml()+'</div><p class="mem-sample-note">Kỷ vật có nhãn “Mẫu” là dữ liệu minh họa.</p></section></aside></div></div>'
}
function memRefresh(selector){
 if(currentModal!=='room-memories')return;
 const b=modal.querySelector('#mem-banner');if(!b)return;
 modal.querySelector('#mem-slots').innerHTML=memSlotsHtml();
 modal.querySelector('#mem-detail').innerHTML=memDetailHtml();
 modal.querySelector('#mem-inventory').innerHTML=memInventoryHtml();
 b.innerHTML=memBannerHtml();b.classList.toggle('active',memUI.mode!=='view');
 modal.querySelector('#mem-total').textContent=Object.keys(memState(resident).earned).length+'/'+MEM_CATALOG.length+' kỷ vật';
 if(selector)modal.querySelector(selector)?.focus({preventScroll:true})
}
function memCancel(){
 memUI.mode='view';memUI.target=-1;memUI.justPlaced=-1;memUI.flash='';memRefresh('[data-action="mem-select"][data-id="'+memUI.selected+'"]')
}
function memPlaceHere(id,index){
 const r=memState(resident),result=memPlace(r,id,index);if(!result.ok)return false;
 memUI.selected=id;memUI.mode='view';memUI.target=-1;memUI.justPlaced=index;
 const item=memItem(id).title;
 memUI.flash=result.kind==='swap'?'Đã đổi vị trí hai kỷ vật.':result.kind==='replace'?'Đã đặt '+item+'; vật phẩm cũ được cất đi.':result.kind==='same'?'Kỷ vật vẫn ở vị trí cũ.':'Đã đặt '+item+' lên kệ.';
 saveResident();memRefresh('[data-action="mem-slot"][data-index="'+index+'"]');return true
}
function handleMemAction(act,b){
 if(act==='room-memories'){memOpen();return true}
 if(!act.startsWith('mem-'))return false;
 if(currentModal!=='room-memories')return true;
 const r=memState(resident);memUI.justPlaced=-1;
 if(act==='mem-back'){memUI.mode='view';memUI.target=-1;showModal('room-object');return true}
 if(act==='mem-cancel'){memCancel();return true}
 if(act==='mem-select'){
  const id=b.dataset.id;if(!memItem(id))return true;
  if(memUI.mode==='choose'&&r.earned[id]){memPlaceHere(id,memUI.target);return true}
  memUI.selected=id;memUI.flash='';if(memUI.mode==='place')memUI.mode='view';
  memRefresh('[data-action="mem-select"][data-id="'+id+'"]');return true
 }
 if(act==='mem-slot'){
  const i=Number(b.dataset.index);if(!Number.isInteger(i)||i<0||i>=MEM_SLOTS)return true;
  if(memUI.mode==='place'){memPlaceHere(memUI.selected,i);return true}
  const id=r.slots[i];memUI.flash='';
  if(id){memUI.selected=id;memUI.mode='view';memUI.target=-1}
  else if(Object.keys(r.earned).length){memUI.mode='choose';memUI.target=i;if(!r.earned[memUI.selected])memUI.selected=MEM_CATALOG.find(x=>r.earned[x.id])?.id||'resident'}else{memUI.mode='view';memUI.target=-1;memUI.selected='resident'}
  memRefresh('[data-action="mem-slot"][data-index="'+i+'"]');return true
 }
 if(act==='mem-arrange'&&r.earned[memUI.selected]){memUI.mode='place';memUI.target=-1;memUI.flash='';const empty=r.slots.indexOf(null);memRefresh('[data-action="mem-slot"][data-index="'+(empty<0?0:empty)+'"]');return true}
 if(act==='mem-store'&&memStore(r,memUI.selected)){memUI.flash='Đã cất '+memItem(memUI.selected).title+' vào bộ sưu tập.';memUI.mode='view';memUI.target=-1;saveResident();memRefresh('[data-action="mem-arrange"]');return true}
 return true
}

// Room-life progression is local, optional, and never touches coins or member performance.
const LIFE_PLANT_STAGES=[{name:'Lá xanh',min:0,art:'plant0'},{name:'Ra nụ',min:3,art:'plant1'},{name:'Nở hoa',min:7,art:'plant2'}];
function lifeDateValid(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d}
function lifeState(resident,day=roomDay()){
 if(!resident.roomLife||typeof resident.roomLife!=='object'||Array.isArray(resident.roomLife))resident.roomLife={};
 const r=resident.roomLife;
 if(!r.plant||typeof r.plant!=='object')r.plant={days:lifeDateValid(resident.roomDiscovery?.plants?.littleplant)?1:0,last:resident.roomDiscovery?.plants?.littleplant||''};
 if(!r.fish||typeof r.fish!=='object')r.fish={days:0,last:''};
 for(const k of ['plant','fish']){const x=r[k];x.days=Number.isFinite(x.days)?Math.max(0,Math.min(100000,Math.floor(x.days))):0;if(!lifeDateValid(x.last))x.last=''}
 // Migration starts the new feeding rule today; old saves get a full first day.
 const fish=r.fish;
 if(typeof fish.alive!=='boolean')fish.alive=true;
 if(typeof fish.publicId!=='string'||!/^[-a-z0-9]{5,80}$/.test(fish.publicId))fish.publicId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
 if(!lifeDateValid(fish.startedOn))fish.startedOn=day;
 if(!lifeDateValid(fish.diedOn))fish.diedOn='';
 return r
}
function lifeReconcileFish(owner,day=roomDay()){
 const f=lifeState(owner,day).fish;
 if(!f.alive||!lifeDateValid(day))return false;
 const now=GameTestClock.dayIndex(day),start=GameTestClock.dayIndex(f.startedOn);
 // A missed calendar day is counted only after it has fully ended.
 // Feeding on day A keeps the fish alive on day A+1, but not A+2 if A+1 is missed.
 const last=lifeDateValid(f.last)&&f.last>=f.startedOn?GameTestClock.dayIndex(f.last):start-1;
 if(now-last>GAME_TEST_CONFIG.FISH_MISSED_DAYS){
  f.alive=false;f.diedOn=day;return true
 }
 return false
}
function lifeReplaceFish(owner,day=roomDay()){
 const f=lifeState(owner,day).fish;
 lifeReconcileFish(owner,day);
 if(f.alive)return false;
 Object.assign(f,{alive:true,startedOn:day,diedOn:'',last:'',days:0,publicId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)});
 return true
}
function lifeCare(resident,kind,day){
 if(!['plant','fish'].includes(kind)||!lifeDateValid(day))return {ok:false,reason:'invalid'};
 const r=lifeState(resident,day)[kind];
 if(kind==='fish'){lifeReconcileFish(resident,day);if(!r.alive)return {ok:false,reason:'dead'}}
 if(r.last&&r.last>=day)return {ok:false,reason:r.last===day?'already':'past'};
 r.last=day;r.days=Math.min(100000,r.days+1);return {ok:true,days:r.days}
}
function lifePlantStage(days){return days>=7?2:days>=3?1:0}
const LIFE_READ_ONLY=new Set(['window','lotus','wardrobe','rug']);
function lifeReadOnly(id){return LIFE_READ_ONLY.has(id)}
// Window spectacle: clear skies only; demo time accelerated, effects confined to clear sky.
function lifeWindowEvent(seconds,night,rain){
 if(!Number.isFinite(seconds)||seconds<0||rain>.12)return null;
 if(!night){const t=(seconds%68)-8;return t>=0&&t<5.5?{kind:'shuttle',t:t/5.5}:null}
 const t=seconds%120;if(t>=7&&t<8.8)return {kind:'meteor',t:(t-7)/1.8};
 if(t>=17&&t<21.4)return {kind:'fireworks',t:t-17};return null
}


const LIFE_ASSETS={"aquarium":{"w":337,"h":263,"url":"../city/assets/ab47cbc6f1.webp"},"goldfish":{"w":352,"h":227,"url":"../city/assets/20617823a1.webp"},"bluefish":{"w":270,"h":139,"url":"../city/assets/5099dfdda3.webp"},"plant0":{"w":295,"h":322,"url":"../city/assets/2c47eb991e.webp"},"plant1":{"w":302,"h":322,"url":"../city/assets/07b150f3f0.webp"},"plant2":{"w":307,"h":322,"url":"../city/assets/c6a03471a1.webp"},"bud":{"w":40,"h":48,"url":"../city/assets/c0008b1d02.webp"},"bloom":{"w":87,"h":60,"url":"../city/assets/816860c204.webp"}};
/* Room life: one physical layer, three focused panels, no new global navigation. */
const lifeUI={flash:'',waterUntil:0,feedUntil:0};
const lifeWorld={el:null,stage:null,feedTimer:0,origin:0,night:null,fishAlive:null};
const LIFE_ICONS={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6M8 12h12"/></svg>',
 close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-12Z"/><path d="M8 15a4 4 0 0 0 3 4" stroke-linecap="round"/></svg>',
 feed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 14c3-4 6-5 10-2l5-3v10l-5-3c-4 3-7 2-10-2Z"/><circle cx="8" cy="14" r=".9" fill="currentColor"/><path d="M5 3h.1M11 5h.1M17 3h.1"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>',
 mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
};
function lifeImg(id,extra=''){const a=LIFE_ASSETS[id];return a?'<img src="'+a.url+'" width="'+a.w+'" height="'+a.h+'" alt="" draggable="false" '+extra+'>':''}
function lifeTank(extra='',owner=resident,isFeeding=performance.now()<lifeUI.feedUntil){
 const alive=lifeState(owner).fish.alive,feeding=alive&&isFeeding;
 const fish=alive?'<div class="life-fish gold">'+lifeImg('goldfish')+'</div><div class="life-fish blue">'+lifeImg('bluefish')+'</div>':'';
 return '<div class="life-tank '+extra+(feeding?' is-feeding':'')+(!alive?' is-empty':'')+'" aria-hidden="true">'+lifeImg('aquarium','class="life-tank-bg"')+'<div class="life-water">'+fish+'<i class="life-bubble b1"></i><i class="life-bubble b2"></i><i class="life-bubble b3"></i><i class="life-food f1"></i><i class="life-food f2"></i><i class="life-food f3"></i></div><div class="life-tank-glint"></div></div>'
}
function lifeBloomWorld(level){
 if(!level)return '';
 const id=level===1?'bud':'bloom',points=level===1?[[1354,467,12],[1385,477,12]]:[[1339,469,18],[1366,461,17],[1386,479,17]];
 return points.map(([x,y,w])=>lifeImg(id,'style="position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:auto"')).join('')
}
function lifeMount(){
 lifeReconcileFish(resident);const r=lifeState(resident),level=lifePlantStage(r.plant.days);
 if(!lifeWorld.el){
  const el=document.createElement('div');el.className='life-world';el.id='room-life-world';el.setAttribute('aria-hidden','true');el.inert=true;
  el.innerHTML='<div class="life-world-aqua"><div class="life-aqua-shadow"></div>'+lifeTank('compact')+'</div><div class="life-world-bloom"></div>';
  document.getElementById('room-bg').after(el);lifeWorld.el=el;lifeWorld.fishAlive=r.fish.alive;
 }
 if(lifeWorld.fishAlive!==r.fish.alive){lifeWorld.el.querySelector('.life-world-aqua').innerHTML='<div class="life-aqua-shadow"></div>'+lifeTank('compact');lifeWorld.fishAlive=r.fish.alive}
 if(lifeWorld.stage!==level){lifeWorld.el.querySelector('.life-world-bloom').innerHTML=lifeBloomWorld(level);lifeWorld.stage=level}
 lifeWorld.el.classList.toggle('motion-off',!ambientMotion());
 lifeWorld.el.classList.toggle('motion-paused',document.hidden);
 if(lifeWorld.night!==night){lifeWorld.night=night;lifeWorld.origin=performance.now()}
}
function lifeMotionRefresh(){lifeWorld.el?.classList.toggle('motion-off',!ambientMotion());lifeWorld.el?.classList.toggle('motion-paused',document.hidden);modal?.classList.toggle('life-motion-off',!ambientMotion());modal?.classList.toggle('life-motion-paused',document.hidden)}
function lifeFeedEffect(){
 lifeUI.feedUntil=performance.now()+5500;
 clearTimeout(lifeWorld.feedTimer);
 document.querySelectorAll('.life-tank').forEach(t=>t.classList.add('is-feeding'));
 lifeWorld.feedTimer=setTimeout(()=>document.querySelectorAll('.life-tank.is-feeding').forEach(t=>t.classList.remove('is-feeding')),5600)
}
function lifeHeader(title,sub,art,meta=''){
 return '<header class="life-head"><div class="life-head-art">'+lifeImg(art)+'</div><div class="life-head-copy"><h1 id="modalTitle">'+safeText(title)+'</h1><p>'+safeText(sub)+'</p></div>'+(meta?'<span class="life-head-meta">'+safeText(meta)+'</span>':'')+'<button class="close-btn life-close" data-action="close" aria-label="Về phòng">'+LIFE_ICONS.close+'</button></header>'
}
function lifeBtn(label,action,glyph='',disabled=false,id=''){return '<button type="button" class="life-main-btn" data-action="'+action+'"'+(id?' data-id="'+safeText(id)+'"':'')+(disabled?' disabled':'')+'>'+glyph+safeText(label)+'</button>'}
function lifeCareState(kind){
 const x=lifeState(resident)[kind],today=roomDay(),blocked=x.last&&x.last>=today;
 return {x,today,blocked}
}
function lifePlantPanel(){
 const {x,blocked}=lifeCareState('plant'),level=lifePlantStage(x.days),stageInfo=LIFE_PLANT_STAGES[level],next=LIFE_PLANT_STAGES[level+1],progress=next?Math.min(100,x.days/next.min*100):100,water=performance.now()<lifeUI.waterUntil;
 return '<div class="life-board">'+lifeHeader('Chậu hoa bên bàn','Một khoảng xanh nhỏ của riêng bạn.','plant0')+'<div class="life-care-body"><section class="life-plant-scene '+(water?'is-watered':'')+'" aria-label="Hình ảnh chậu cây ở giai đoạn '+stageInfo.name+'"><div class="life-plant-floor"></div><div class="life-plant-shadow"></div>'+lifeImg(stageInfo.art,'class="life-plant-big"')+'<span class="life-watering w1"></span><span class="life-watering w2"></span><span class="life-watering w3"></span><div class="life-scene-caption">'+stageInfo.name+'</div></section><section class="life-care-copy"><div class="life-eyebrow">Cây của bạn</div><h2>'+safeText(stageInfo.name)+'</h2><p>'+(level===2?'Những bông hoa nhỏ đã nở. Thành quả từ những ngày bạn dành thời gian chăm sóc.':level===1?'Những nụ hoa đầu tiên đã xuất hiện. Cây đang lớn lên từng chút một.':'Những chiếc lá xanh mướt đang đón ánh sáng. Tưới nước mỗi ngày một chút để cây dần ra nụ.')+'</p><div class="life-meter"><div class="life-meter-top"><strong>'+x.days+' ngày chăm sóc</strong><span>'+(next?'Mốc tiếp: '+next.min+' ngày':'Đã nở hoa')+'</span></div><div class="life-track"><i style="width:'+progress+'%"></i></div></div><div class="life-stages" aria-label="Các giai đoạn phát triển">'+LIFE_PLANT_STAGES.map((s,i)=>'<div class="life-stage '+(i===level?'current':'')+(i>level?' upcoming':'')+'">'+lifeImg(s.art)+'<strong>'+s.name+'</strong><small>'+s.min+' ngày</small></div>').join('')+'</div><div class="life-care-bottom"><span class="life-small-note">'+(blocked?'Đất vẫn còn ẩm. Ngày mai bạn có thể tưới thêm.':'Cây không héo khi bạn bận, cứ chăm sóc theo nhịp riêng.')+'</span>'+lifeBtn(blocked?'Đã tưới hôm nay':'Tưới một chút nước','life-water',blocked?LIFE_ICONS.check:LIFE_ICONS.drop,blocked)+'<div class="life-feedback" role="status">'+safeText(lifeUI.flash)+'</div></div></section></div></div>'
}
function lifeFishPanel(){
 lifeReconcileFish(resident);const {x,blocked}=lifeCareState('fish');
 if(!x.alive)return '<div class="life-board">'+lifeHeader('Bể cá nhỏ','Bể cá hiện đang trống.','aquarium')+'<div class="life-care-body"><section class="life-fish-scene"><div class="life-fish-floor"></div>'+lifeTank('large')+'<div class="life-scene-caption">Bể cá trống</div></section><section class="life-care-copy"><div class="life-eyebrow">Chăm sóc cá</div><h2>Cam và Lam đã mất</h2><p>Hai chú cá đã không được cho ăn trong một ngày trọn vẹn. Bể cá hiện không còn cá.</p><div class="life-fish-empty">Bạn có thể tới Tiệm Mộc ở khu thương mại để mua một cặp cá mới. Giá '+GAME_TEST_CONFIG.FISH_PAIR_PRICE+' BCN.</div><div class="life-care-bottom">'+lifeBtn('Đến khu thương mại','market-enter',icon('shop'))+'</div></section></div></div>';
 return '<div class="life-board">'+lifeHeader('Bể cá nhỏ','Một bể cá nhỏ trên tủ đầu giường.','aquarium')+'<div class="life-care-body"><section class="life-fish-scene"><div class="life-fish-floor"></div>'+lifeTank('large')+'<div class="life-scene-caption">Cam & Lam</div></section><section class="life-care-copy"><div class="life-eyebrow">Những người bạn nhỏ</div><h2>Cam và Lam</h2><p>Hai chú cá đang thong thả bơi quanh những nhánh cây thủy sinh. Đôi lúc chúng sẽ ngoi lên mặt nước khi thấy thức ăn.</p><div class="life-fish-pair"><div class="life-fish-card">'+lifeImg('goldfish')+'<strong>Cam</strong><span>Cá cảnh nhỏ</span></div><div class="life-fish-card">'+lifeImg('bluefish')+'<strong>Lam</strong><span>Cá cảnh nhỏ</span></div></div><div class="life-fish-count"><strong>'+x.days+'</strong><span>ngày đã chăm sóc</span></div><div class="life-care-bottom"><span class="life-small-note">'+(blocked?'Hai bạn đã ăn hôm nay. Bạn có thể ở lại ngắm cá.':'Một lần cho ăn mỗi ngày là đủ. Nếu bỏ ăn trọn một ngày, hai chú cá sẽ chết.')+'</span>'+lifeBtn(blocked?'Đã cho ăn hôm nay':'Cho cá ăn','life-feed',blocked?LIFE_ICONS.check:LIFE_ICONS.feed,blocked)+'<div class="life-feedback" role="status">'+safeText(lifeUI.flash)+'</div></div></section></div></div>'
}
function lifePanel(mode){
 if(mode==='room-life-plant')return lifePlantPanel();
 return lifeFishPanel()
}
function lifeOpen(mode){lifeUI.flash='';saveResident();showModal(mode);lifeMotionRefresh()}
function lifeRefresh(focus){
 if(!currentModal?.startsWith('room-life-'))return;
 const mode=currentModal;lifeMount();showModal(mode);lifeMotionRefresh();
 if(focus)modal.querySelector(focus)?.focus({preventScroll:true})
}
function handleLifeAction(act,b){
 if(!act.startsWith('life-'))return false;
 if(!currentModal?.startsWith('room-life-'))return true;
 if((act==='life-water'&&currentModal==='room-life-plant')||(act==='life-feed'&&currentModal==='room-life-fish')){
  const kind=act==='life-water'?'plant':'fish',before=lifePlantStage(lifeState(resident).plant.days),result=lifeCare(resident,kind,roomDay());
  if(result.ok){
   if(kind==='plant'){roomState(resident).plants.littleplant=roomDay();lifeUI.waterUntil=performance.now()+1500;const after=lifePlantStage(result.days);lifeUI.flash=after>before?(after===2?'Những bông hoa đầu tiên đã nở!':'Cây vừa nhú những nụ hoa đầu tiên!'):'Đã tưới cây. Hẹn gặp lại ngày mai.'}
   else{lifeFeedEffect();lifeUI.flash='Cam và Lam đang tìm những hạt thức ăn!'}
   saveResident();lifeRefresh()
  }return true
 }
 return true
}
/* New atmospheric events reuse the existing canvas loop, not a second animation timer. */
function lifeWindowDraw(ctx,scene,wet){
 const sec=Math.max(0,(performance.now()-lifeWorld.origin)/1000),event=lifeWindowEvent(sec,scene.night,wet);if(!event)return;
 ctx.save();ambientGlassClip(ctx);
 if(event.kind==='shuttle'){
  // Only open sky between the tree and the right mullion, behind the window glass.
  const t=event.t,x=234+68*t,y=142+13*t,alpha=Math.min(1,t*8,(1-t)*8)*.67;
  ctx.globalAlpha=alpha;ctx.fillStyle='#e2f4f2';ctx.beginPath();ctx.ellipse(x,y,4.8,1.8,.14,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#7298a7';ctx.fillRect(x-1,y-1,3,1.2);ctx.fillStyle='#e8d7aa';ctx.fillRect(x-4,y,1.7,1);
 }else if(event.kind==='meteor'){
  const t=event.t,x=299-53*t,y=129+31*t,a=Math.min(1,t*7,(1-t)*4)*.82;
  const g=ctx.createLinearGradient(x+17,y-10,x,y);g.addColorStop(0,'#ffffff00');g.addColorStop(.65,'rgba(162,211,244,'+(a*.38)+')');g.addColorStop(1,'rgba(244,247,224,'+a+')');
  ctx.strokeStyle=g;ctx.lineWidth=1.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+17,y-10);ctx.lineTo(x,y);ctx.stroke();
  ctx.globalAlpha=a;ctx.fillStyle='#f6f3db';ctx.beginPath();ctx.arc(x,y,1.1,0,Math.PI*2);ctx.fill()
 }else{
  // Distant small bursts, confined to gaps between the high-rise silhouettes.
  for(const [cx,cy,offset,color,size] of [[222,246,0,'255,201,143',16],[296,193,.85,'156,215,235',12],[229,230,2.1,'243,168,173',11]]){
   const t=event.t-offset;if(t<0||t>1.75)continue;const age=t/1.75;
   if(age<.13){ctx.globalAlpha=.8;ctx.fillStyle='rgb('+color+')';ctx.fillRect(cx,cy+(1-age/.13)*10,1.2,2);continue}
   const radius=size*Math.pow(age,.65),a=Math.sin(Math.PI*age)*.78;
   for(let i=0;i<14;i++){const an=i/14*Math.PI*2+(cx%17)*.09,x=cx+Math.cos(an)*radius*(.85+.15*Math.sin(i*8)),y=cy+Math.sin(an)*radius+5*age*age;ctx.globalAlpha=a*(.6+.4*Math.cos(i*7));ctx.strokeStyle='rgb('+color+')';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(cx+(x-cx)*.84,cy+(y-cy)*.84);ctx.lineTo(x,y);ctx.stroke()}
  }
 }
 ctx.restore()
}

