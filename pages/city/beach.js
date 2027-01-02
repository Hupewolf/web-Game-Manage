const BEACH_BG="../city/assets/demo6/99bedddd8b3284d751b7.webp";
const FISH_BG="../city/assets/demo6/df673cf4fb19dcf86378.webp";
const BEACH_STICKER="../city/assets/demo6/17e6e3fca5e034e3946c.webp";
const BEACH_ZONES={"pier": [1716, 578, 204, 147], "look": [["lounger1", "Ghế nghỉ", 166, 713, 225, 183], ["lounger2", "Ghế nghỉ", 575, 716, 214, 181], ["lounger3", "Ghế nghỉ", 911, 716, 213, 181], ["umbrella1", "Dù che nắng", 6, 475, 367, 134], ["umbrella2", "Dù che nắng", 414, 481, 372, 132], ["umbrella3", "Dù che nắng", 899, 502, 366, 120], ["swim", "Khu tắm biển", 1330, 510, 310, 195], ["sand", "Bãi cát", 1250, 779, 475, 216]]};
const FISH_ART={"rod": "../city/assets/demo6/325ff4eed69163808ce3.webp", "bent": "../city/assets/demo6/b79b9acf4e114ec0e907.webp", "bucket": "../city/assets/demo6/11b3435a0286c462dff5.webp", "float": "../city/assets/demo6/2e1d919d07e4992a4eb3.webp", "sardine": "../city/assets/demo6/5480202814cf2bd550a0.webp", "mackerel": "../city/assets/demo6/67f6ef0d9eed73c7e46c.webp", "bream": "../city/assets/demo6/73e323b3976011bfe5c7.webp", "grouper": "../city/assets/demo6/36da06c07213477db951.webp"};
const FISH_ROD_TIP={rod:[1458,582],bent:[1428,699]};
/* BCN City · coastal life and C fishing */
let beachScene=false,beachFishing=false,fishFrame=0,fishRound=null,fishBucketOpen=false,fishAudioCtx=null;
if(beachFishing)beachScene=true;
const FISH_SPECIES=[
 {id:'sardine',name:'Cá mòi',weight:44},{id:'mackerel',name:'Cá thu',weight:30},{id:'bream',name:'Cá hồng',weight:18},{id:'grouper',name:'Cá mú',weight:8}
];
const FISH_CAP=12;
const FISH_QUESTIONS=[
 ['division','Kết quả biểu thức sau là gì?','7 / 2',['3'],['3.5','4','2','1','0','7','14','2.5','5','6','7.2','Lỗi'],'Hai toán hạng nguyên cho kết quả phép chia nguyên.'],
 ['modulo','Phép tính sau có kết quả bằng bao nhiêu?','17 % 5',['2'],['3','4','5','12','17','0','1','7','8','6','15','85'],'17 chia 5 dư 2.'],
 ['increment','Sau hai dòng lệnh, x bằng bao nhiêu?','int x = 4;\nx += 3;',['7'],['4','3','12','1','0','8','6','5','9','11','2','13'],'Toán tử += cộng giá trị vào biến.'],
 ['printf','Đoạn lệnh này in ra gì?','printf("%d", 2 + 3 * 4);',['14'],['20','24','9','12','10','17','5','7','16','11','18','8'],'Phép nhân thực hiện trước phép cộng.'],
 ['loop','Sau vòng lặp, s bằng bao nhiêu?','int s = 0;\nfor (int i = 1; i <= 3; i++) s += i;',['6'],['3','0','1','2','4','5','7','8','9','10','12','15'],'Tổng 1 + 2 + 3 bằng 6.'],
 ['and','Biểu thức logic sau có giá trị gì?','(5 > 2) && (3 < 1)',['0'],['1','2','3','5','-1','4','8','6','7','9','10','12'],'&& chỉ đúng khi cả hai vế đều đúng.'],
 ['or','Giá trị biểu thức này trong C là gì?','(0 || 7)',['1'],['0','7','-1','2','3','4','5','6','8','9','10','11'],'C trả về 1 cho biểu thức logic đúng.'],
 ['not','Giá trị biểu thức sau là gì?','!0',['1'],['0','-1','2','3','4','5','6','7','8','9','10','11'],'Phủ định của 0 là 1 (đúng).'],
 ['array','Phần tử a[2] có giá trị gì?','int a[] = {4, 8, 12, 16};',['12'],['4','8','16','2','0','1','3','20','24','6','14','32'],'Chỉ số mảng bắt đầu từ 0.'],
 ['array-index','Chỉ số hợp lệ của mảng sau là những số nào?','int a[3];',['0','1','2'],['-1','3','4','5','6','7','8','9','10','11','12'],'Mảng ba phần tử có các chỉ số 0, 1, 2.'],
 ['identifier','Tên biến cục bộ nào hợp lệ trong C?','',['total','score_2','item_count'],['2score','int','my-score','float','return','a.b','a b','3x','a+b','char','%x'],'Tên biến không bắt đầu bằng số và không phải từ khóa.'],
 ['comparison','Biểu thức nào có kết quả đúng (1)?','',['3 == 3','2 < 5','7 != 4'],['3 > 5','2 == 5','4 != 4','0 > 1','5 < 2','6 == 7','8 <= 2','9 < 0','1 > 1','4 < 4'],'So sánh bằng, bé hơn và khác với giá trị phù hợp.'],
 ['type','Kiểu dữ liệu nào là kiểu số nguyên trong C?','',['int','short','long'],['float','double','void','string','decimal','number','bool*','text','real','array'],'int, short và long là các kiểu số nguyên.'],
 ['if','Giá trị của x sau đoạn lệnh là gì?','int x = 2;\nif (x > 3) x = 9; else x = 5;',['5'],['2','3','9','0','1','4','6','7','8','10','11','12'],'Điều kiện sai nên nhánh else được thực hiện.'],
 ['post','Sau đoạn lệnh, y bằng bao nhiêu?','int x = 4;\nint y = x++;',['4'],['5','3','0','1','2','6','7','8','9','10','11','12'],'Hậu tố ++ trả về giá trị cũ rồi mới tăng x.'],
 ['pre','Sau đoạn lệnh, y bằng bao nhiêu?','int x = 4;\nint y = ++x;',['5'],['4','3','0','1','2','6','7','8','9','10','11','12'],'Tiền tố ++ tăng x rồi trả về giá trị mới.'],
 ['string','strlen("BCN") trả về bao nhiêu?','',['3'],['0','1','2','4','5','6','7','8','9','10','11','12'],'strlen đếm ký tự trước ký tự kết thúc chuỗi.'],
 ['header','Hàm printf được khai báo trong tệp tiêu đề nào?','',['stdio.h'],['stdlib.h','string.h','math.h','time.h','ctype.h','limits.h','assert.h','errno.h','float.h','stdint.h','stddef.h'],'printf thuộc thư viện nhập xuất chuẩn stdio.h.'],
 ['scanf','Định dạng nào đọc số nguyên thập phân có dấu (int) qua scanf?','',['%d'],['%f','%c','%s','%lf','%e','%g','%p','%n','%x','%o','%u'],'%d đọc số nguyên thập phân có dấu.'],
 ['equal','Toán tử nào dùng kiểm tra hai giá trị bằng nhau?','',['=='],['=','!=','<=','>=','+=','-=','&&','||','++','--','%'],'== so sánh bằng, = là phép gán.'],
 ['break','Từ khóa nào thoát khỏi vòng lặp gần nhất?','',['break'],['continue','int','else','case','if','for','while','do','switch','static','sizeof'],'break kết thúc vòng lặp gần nhất.'],
 ['continue','Từ khóa nào bỏ qua phần còn lại của lượt lặp hiện tại?','',['continue'],['break','return','if','for','while','do','case','else','void','switch','sizeof'],'continue tiếp tục với lượt lặp kế tiếp.'],
 ['while','Vòng lặp sau chạy bao nhiêu lần?','int i = 0;\nwhile (i < 4) i++;',['4'],['0','1','2','3','5','6','7','8','9','10','11','12'],'i lần lượt có giá trị 0, 1, 2, 3 khi vào thân vòng lặp.'],
 ['do','Đoạn lệnh dưới đây thực hiện thân vòng lặp bao nhiêu lần?','int i = 9;\ndo { i++; } while (i < 3);',['1'],['0','2','3','4','5','6','7','8','9','10','11','12'],'do…while thực hiện thân ít nhất một lần.'],
 ['cast','Phép tính sau cho kết quả bao nhiêu?','(int) 5.9',['5'],['6','5.9','0','1','2','3','4','7','8','9','10','11'],'Chuyển sang int loại bỏ phần lẻ.'],
 ['parity','Với n % 2 == 0, giá trị n nào làm điều kiện đúng?','',['8','14','20'],['1','3','5','7','9','11','13','15','17','19','21'],'Số chẵn chia 2 có phần dư bằng 0.'],
 ['char','Ký tự nào kết thúc chuỗi C?','',['\\0'],['\\n','\\t','0 (chữ số)','\\r','\\a','\\b','\\f','\\v','EOF','NULL (con trỏ)','Khoảng trắng'],'Chuỗi C kết thúc bằng ký tự null có giá trị 0.'],
 ['function','Hàm dưới đây trả về gì với f(3)?','int f(int n) { return n * n; }',['9'],['3','6','0','1','2','4','5','7','8','10','12','27'],'Hàm trả về bình phương đối số.'],
 ['compound','Giá trị cuối cùng của a?','int a = 12;\na /= 3;',['4'],['12','3','36','9','0','1','2','5','6','7','8','10'],'a /= 3 tương đương a = a / 3.'],
 ['negative','Phép tính sau bằng bao nhiêu trong C99 trở lên?','-7 / 2',['-3'],['-4','-3.5','3','4','0','-1','1','2','7','-7','-2','5'],'Phép chia nguyên cắt phần lẻ về phía 0.'],
 ['true','Giá trị nào được xem là đúng khi dùng làm điều kiện?','',['-1','2','100'],['0','0.0','0U','0L','0x0','0LL','0.00','0UL','0.0f','0.0L','0x00'],'Mọi giá trị số khác 0 đều đúng.'],
 ['length','Mảng sau có bao nhiêu phần tử?','int values[] = {9, 1, 4, 8, 6};',['5'],['0','1','2','3','4','6','7','8','9','10','11','12'],'Danh sách khởi tạo có năm phần tử.'],
 ['logic','Toán tử logic nào là toán tử hai ngôi trong C?','',['&&','||'],['!','~','++','--','%','*','/','+','-','==','&'],'&& và || là toán tử logic hai ngôi; ! là toán tử logic một ngôi.']
].map(([id,prompt,code,correct,wrong,why])=>({id,prompt,code,correct,wrong,why}));
function fishState(r=resident){
 if(!r.fishing||r.fishing.v!==1)r.fishing={v:1,seen:false,bucket:[],seq:0,recent:[],caughtTotal:0};
 const s=r.fishing; if(!Array.isArray(s.bucket))s.bucket=[];if(!Array.isArray(s.recent))s.recent=[];
 s.seq=Math.max(0,Number(s.seq)||0);s.caughtTotal=Math.max(0,Number(s.caughtTotal)||0);return s;
}
function fishShuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function fishPick(s,rng=Math.random){
 let pool=FISH_QUESTIONS.filter(x=>!s.recent.includes(x.id));if(!pool.length){s.recent=[];pool=FISH_QUESTIONS}
 const question=pool[Math.floor(rng()*pool.length)];
 s.recent=[...s.recent,question.id].slice(-Math.min(14,FISH_QUESTIONS.length-1));
 const opts=fishShuffle([...question.correct,...fishShuffle(question.wrong,rng).slice(0,12-question.correct.length)],rng).map((answer,id)=>({id:String(id),answer,correct:question.correct.includes(answer)}));
 return {question,opts}
}
function fishSpecies(rng=Math.random){let n=rng()*100;for(const p of FISH_SPECIES){n-=p.weight;if(n<0)return p.id}return FISH_SPECIES[0].id}
function fishAward(s,kind,at=GameTestClock.now()){if(s.bucket.length>=FISH_CAP)return null;const item={id:'f'+(++s.seq),kind,at};s.bucket.push(item);s.caughtTotal++;return item}
function fishAnswerResult(round,id,now){if(round?.phase!=='bite')return 'ignored';if(now>=round.deadline)return 'timeout';const option=round.opts.find(x=>x.id===id);if(!option||round.selected.has(id))return 'ignored';if(!option.correct)return 'wrong';round.selected.add(id);return round.selected.size===round.question.correct.length?'success':'correct'}
function beachHotspot(id,name,x,y,w,h,action,first){const label=safeText(name);return '<'+(action?'button':'div')+' class="beach-zone '+(action?'beach-interact':'beach-look')+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px" '+(action?'data-action="'+action+'" aria-label="'+label+'"':'tabindex="0" aria-label="'+label+'"')+'>'+ (first?'<span class="beach-discover" aria-hidden="true">!</span>':'')+'<span class="beach-zone-label">'+label+(action?' <small>↗</small>':'')+'</span></'+(action?'button':'div')+'>'}
function beachBG(src,className){stage.className='stage cozy '+className+(night?' night':'');document.getElementById('room-bg').style.backgroundImage='url("'+src+'")';}
function renderBeach(){
 if(worldRainLocked()){worldBeachLeaveRain();return}
 if(beachFishing){renderFishing();return}
 beachBG(night?BEACH_NIGHT_BG:BEACH_BG,'beach-scene');
 layout.innerHTML=roomHeader()+'<div class="beach-shade"></div><div class="beach-location"><span>BCN City</span><strong>Bãi biển An Hải</strong></div><button class="beach-back" data-action="beach-exit" aria-label="Về bản đồ">'+icon('arrow')+'<span>Bản đồ</span></button>'+beachHotspot('pier','Câu cá',BEACH_ZONES.pier[0],BEACH_ZONES.pier[1],BEACH_ZONES.pier[2],BEACH_ZONES.pier[3],'beach-fish',!fishState().seen)+BEACH_ZONES.look.map(o=>beachHotspot(o[0],o[1],...o.slice(2))).join('');
 worldLocalEnter("beach");if(currentModal)showModal(currentModal);saveResident();
}
function fishSfx(type){try{const ac=fishAudioCtx||(fishAudioCtx=new (window.AudioContext||window.webkitAudioContext)());if(ac.state==='suspended')ac.resume().catch(()=>{});const t=ac.currentTime,osc=ac.createOscillator(),g=ac.createGain();osc.type='sine';const tones={cast:[330,175,.18],bite:[440,780,.17],pop:[780,460,.12],success:[480,1040,.28],fail:[200,75,.22]};const [a,b,d]=tones[type]||tones.pop;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+d+.03)}catch{}}
function fishCancel(){cancelAnimationFrame(fishFrame);fishFrame=0;fishRound=null;fishBucketOpen=false}
function renderFishing(){
 if(fishRound&&stage.classList.contains('fishing-scene')&&document.getElementById('fish-water')){beachBG(night?FISH_NIGHT_BG:FISH_BG,'fishing-scene');const hud=layout.querySelector('.coastal-fish-controls');if(hud)hud.innerHTML=ambientWeatherButton()+ambientTimeButton()+testDayButton();return}
 fishCancel();beachBG(night?FISH_NIGHT_BG:FISH_BG,'fishing-scene');
 layout.innerHTML='<div class="coastal-fish-controls">'+ambientWeatherButton()+ambientTimeButton()+testDayButton()+'</div><div class="fish-vignette"></div><div class="fish-location"><span>Bãi biển An Hải</span><strong>Cầu câu cá</strong></div><button class="beach-back fish-back" data-action="fish-back" aria-label="Về bãi biển">'+icon('arrow')+'<span>Bãi biển</span></button><canvas id="fish-water" width="1920" height="1080" aria-hidden="true"></canvas><div class="fish-rod"><img id="fish-rod-img" alt="" src="'+FISH_ART.rod+'"></div><button class="fish-bucket" data-action="fish-bucket" aria-label="Mở thùng cá"><img src="'+FISH_ART.bucket+'" alt=""><span class="fish-bucket-count" id="fish-count">'+fishState().bucket.length+'/'+FISH_CAP+'</span><span class="fish-bucket-label">Thùng cá</span></button><div id="fish-fx" aria-hidden="true"></div><div class="fish-bubbles" id="fish-bubbles"></div><div id="fish-panel" class="fish-panel" aria-live="polite"></div><div id="fish-bucket-slot"></div>';
 worldLocalEnter('fishing');fishRound={phase:'idle',at:performance.now()};fishPanel();fishFrame=requestAnimationFrame(fishTick);
}
function fishPanel(){
 const el=document.getElementById('fish-panel');if(!el||!fishRound)return;const r=fishRound,s=fishState();
 if(r.phase==='idle')el.innerHTML='<div class="fish-caption"><strong>Thả câu</strong><span>Chờ phao động, rồi bắt đúng bong bóng đáp án.</span></div><button class="fish-primary" data-action="fish-cast" '+(s.bucket.length>=FISH_CAP?'disabled':'')+'>'+ (s.bucket.length>=FISH_CAP?'Thùng đã đầy':'Quăng cần')+' <span aria-hidden="true">↗</span></button>';
 else if(r.phase==='casting'||r.phase==='waiting')el.innerHTML='<div class="fish-wait"><i></i><span>'+ (r.phase==='casting'?'Đang thả câu':'Đợi cá cắn câu')+'<small>Quan sát phao trên mặt nước.</small></span></div>';
 else if(r.phase==='bite')el.innerHTML='<div class="fish-question-top"><span class="fish-bite-tag"><i></i> Cá cắn câu!</span><span id="fish-pick-count">0 / '+r.question.correct.length+' đáp án</span><strong id="fish-time">10.0s</strong></div><div class="fish-timer"><i id="fish-timer-fill"></i></div><div class="fish-question"><strong>'+safeText(r.question.prompt)+'</strong>'+(r.question.code?'<pre>'+safeText(r.question.code)+'</pre>':'')+'</div><small>Chạm vỡ '+r.question.correct.length+' bong bóng đúng • Chọn sai sẽ đứt dây.</small>';
 else if(r.phase==='success'){const kind=FISH_SPECIES.find(x=>x.id===r.caught.kind);el.innerHTML='<div class="fish-result"><img src="'+FISH_ART[r.caught.kind]+'" alt=""><div><strong>Bắt được '+safeText(kind.name)+'!</strong><span>Cá đã vào thùng. '+safeText(r.question.why)+'</span></div></div><button class="fish-primary" data-action="fish-cast" '+(s.bucket.length>=FISH_CAP?'disabled':'')+'>'+(s.bucket.length>=FISH_CAP?'Thùng đã đầy':'Câu tiếp')+' ↗</button>'}
 else if(r.phase==='fail')el.innerHTML='<div class="fish-result fish-failed"><span class="fish-line-break">〰</span><div><strong>Đứt dây câu! '+(r.reason==='timeout'?'Cá đã thoát.':'Chọn nhầm bong bóng.')+'</strong><span>Đáp án: '+safeText(r.question.correct.join(' · '))+' — '+safeText(r.question.why)+'</span></div></div><button class="fish-primary" data-action="fish-cast">Thử lại ↗</button>';
 el.classList.toggle('fish-question-panel',r.phase==='bite');
}
function fishCast(){
 if(worldRainLocked()||!fishRound||!['idle','success','fail'].includes(fishRound.phase)||fishBucketOpen)return;
 const s=fishState();if(s.bucket.length>=FISH_CAP){notify('Thùng cá đã đầy. Mang cá về bếp hoặc bán ở Tiệm Mộc trước khi câu tiếp.');return}
 const now=performance.now();fishRound={phase:'casting',at:now,biteAt:now+2600+Math.random()*2300,floatX:905+Math.random()*160,floatY:510+Math.random()*50,selected:new Set()};
 document.getElementById('fish-bubbles').innerHTML='';document.getElementById('fish-fx').innerHTML='';document.getElementById('fish-rod-img').src=FISH_ART.rod;fishSfx('cast');fishPanel();
}
function fishBeginBite(now){
 const r=fishRound;if(!r||r.phase!=='waiting')return;
 Object.assign(r,fishPick(fishState()),{phase:'bite',at:now,deadline:now+10000,selected:new Set()});
 saveResident();document.getElementById('fish-rod-img').src=FISH_ART.bent;
 const el=document.getElementById('fish-bubbles');
 el.innerHTML=r.opts.map((o,i)=>{const col=i%6,row=Math.floor(i/6),x=82+col*298+(row===1?26:0),y=(row===0?325:565)+(i%3)*10;return '<button class="fish-bubble" data-action="fish-answer" data-id="'+o.id+'" style="left:'+x+'px;top:'+y+'px;--sway:'+((i%2?1:-1)*(7+(i%3)*4))+'px" aria-label="'+safeText(o.answer)+'"><span>'+safeText(o.answer)+'</span><i aria-hidden="true"></i></button>'}).join('');
 fishPanel();fishSfx('bite');
}
function fishFinish(result,why,now=performance.now()){
 const r=fishRound;if(!r||r.phase!=='bite')return;
 r.phase=result;r.at=now;r.reason=why;
 if(result==='success'&&worldRainLocked()){result='fail';r.phase='fail';r.reason='rain'}
 if(result==='success'){
  r.caught=fishAward(fishState(),fishSpecies());if(!r.caught){r.phase='fail';r.reason='full';}
  else{saveResident();document.getElementById('fish-count').textContent=fishState().bucket.length+'/'+FISH_CAP;const fx=document.getElementById('fish-fx');fx.insertAdjacentHTML('beforeend','<img class="fish-catch-flight" src="'+FISH_ART[r.caught.kind]+'" style="--sx:'+r.floatX+'px;--sy:'+r.floatY+'px" alt="">');fishSfx('success');const bucket=layout.querySelector('.fish-bucket');if(bucket){bucket.classList.remove('fish-bucket-catch');void bucket.offsetWidth;bucket.classList.add('fish-bucket-catch');bucket.addEventListener('animationend',()=>bucket.classList.remove('fish-bucket-catch'),{once:true})}}
 }else fishSfx('fail');
 document.getElementById('fish-rod-img').src=FISH_ART.rod;
 document.getElementById('fish-bubbles').innerHTML='';fishPanel();
}
function fishPopFX(button,bad=false){
 const b=button.getBoundingClientRect(),st=stage.getBoundingClientRect(),x=(b.left+b.width/2-st.left)*1920/st.width,y=(b.top+b.height/2-st.top)*1080/st.height;
 const fx=document.getElementById('fish-fx');if(!fx)return;const spark=document.createElement('div');spark.className='fish-pop-fx'+(bad?' bad':'');spark.style.left=x+'px';spark.style.top=y+'px';spark.innerHTML='<i></i>'+Array.from({length:8},(_,i)=>'<b style="--angle:'+i*45+'deg"></b>').join('');fx.appendChild(spark);spark.addEventListener('animationend',()=>spark.remove(),{once:true});
}
function fishAnswer(id,button){if(worldRainLocked())return;const r=fishRound,result=fishAnswerResult(r,id,performance.now());if(result==='ignored')return;if(result==='timeout'){fishFinish('fail',result);return}fishPopFX(button,result==='wrong');button.classList.add('popped');button.disabled=true;if(result==='wrong'){fishFinish('fail',result);return}fishSfx('pop');const count=document.getElementById('fish-pick-count');if(count)count.textContent=r.selected.size+' / '+r.question.correct.length+' đáp án';if(result==='success')fishFinish('success','correct')}
// Animate the entire rod around its handle. Rotate the line's attachment
// point with the sprite so the line never floats away from the rod tip.
function fishRodAngle(phase,elapsed){
 const t=Math.max(0,elapsed);
 if(phase==='casting'){
  if(t<170)return 14*Math.sin(t/170*Math.PI/2);
  if(t<410)return 14-34*(.5-.5*Math.cos((t-170)/240*Math.PI));
  return -20*Math.pow(Math.max(0,1-(t-410)/350),2);
 }
 if(phase==='bite')return Math.sin(t/46)*1.7+Math.sin(t/170)*2.1;
 if(phase==='success')return -13*Math.sin(Math.min(1,t/540)*Math.PI);
 if(phase==='fail')return 7*Math.sin(Math.min(1,t/520)*Math.PI);
 return 0;
}
function fishRodTip(phase,angle){
 const [x,y]=phase==='bite'?FISH_ROD_TIP.bent:FISH_ROD_TIP.rod;
 const px=1893,py=1022,rad=angle*Math.PI/180,dx=x-px,dy=y-py;
 return [px+dx*Math.cos(rad)-dy*Math.sin(rad),py+dx*Math.sin(rad)+dy*Math.cos(rad)];
}
function fishSplash(ctx,x,y,elapsed){
 const t=elapsed/800;if(t<0||t>=1)return;
 ctx.save();ctx.strokeStyle='rgba(245,255,255,'+(.75*(1-t))+')';ctx.lineWidth=3;
 ctx.beginPath();ctx.ellipse(x,y+6,12+t*62,4+t*17,0,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<10;i++){const a=i*Math.PI*2/10;ctx.fillStyle='rgba(244,255,255,'+(.85*(1-t))+')';ctx.beginPath();ctx.ellipse(x+Math.cos(a)*t*58,y+Math.sin(a)*t*13-Math.sin(t*Math.PI)*44,3.1*(1-t)+1,5*(1-t)+1,a,0,Math.PI*2);ctx.fill()}
 ctx.restore();
}
function fishDraw(now){
 const canvas=document.getElementById('fish-water'),r=fishRound;if(!canvas||!r)return;const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,1920,1080);
 // Subtle water glints and expanding ripples: fixed stage coordinates.
 for(let i=0;i<13;i++){const x=190+((i*293)%1550),y=330+((i*67)%315),a=.055+.047*Math.sin(now/1100+i);ctx.strokeStyle='rgba(244,255,243,'+a+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,12+i%3*6,2.7,0,0,Math.PI*2);ctx.stroke()}
 const p=r.phase,elapsed=now-r.at,angle=fishRodAngle(p,elapsed),rod=layout.querySelector('.fish-rod');
 if(rod)rod.style.transform='rotate('+angle.toFixed(2)+'deg)';
 if(p==='idle'||(p==='success'&&elapsed>950)||(p==='fail'&&elapsed>1100))return;
 let x=r.floatX,y=r.floatY+Math.sin(now/230)*4;const [tx,ty]=fishRodTip(p,angle);
 if(p==='casting'){const progress=Math.max(0,Math.min(1,(elapsed-170)/590)),ease=1-Math.pow(1-progress,1.45);x=tx+(x-tx)*ease;y=ty+(y-ty)*ease-Math.sin(ease*Math.PI)*205}
 if(p==='waiting')fishSplash(ctx,x,y,elapsed);
 if(p==='bite'){x+=Math.sin(now/55)*9;y+=17+Math.sin(now/70)*7}
 if(p==='success'){let progress=Math.min(1,elapsed/420);x=x+(tx-x)*progress;y=y+(ty-y)*progress-Math.sin(progress*Math.PI)*100}
 ctx.lineWidth=3.2;ctx.strokeStyle='rgba(249,255,239,.9)';ctx.shadowColor='rgba(26,65,61,.7)';ctx.shadowBlur=2;ctx.beginPath();ctx.moveTo(tx,ty);
 if(p==='fail'){const d=Math.min(1,elapsed/700);ctx.quadraticCurveTo(tx-30,ty+70*d,(tx+x)/2+60,ty+105*d);ctx.stroke();ctx.beginPath();ctx.moveTo(x-35,y-25);ctx.quadraticCurveTo(x-8,y+8,x,y+40*d);ctx.stroke()}
 else if(p==='bite'||p==='success'){ctx.lineTo(x,y);ctx.stroke()}
 else{ctx.quadraticCurveTo((tx+x)/2,Math.min(ty,y)+70,x,y);ctx.stroke()}
 ctx.shadowBlur=0;
 if(p!=='success'&&p!=='casting'){
  for(let i=0;i<3;i++){const t=((now/800+i/3)%1);ctx.strokeStyle='rgba(240,255,248,'+((1-t)*(p==='bite'?.72:.32))+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+12,12+t*43,3+t*12,0,0,Math.PI*2);ctx.stroke()}
 }
 if(p==='bite'){for(let i=0;i<7;i++){const t=((now/300+i/7)%1),a=i*2.4;ctx.fillStyle='rgba(242,255,255,'+(.65*(1-t))+')';ctx.beginPath();ctx.arc(x+Math.cos(a)*t*43,y-Math.sin(t*Math.PI)*32+Math.sin(a)*t*9,2.5,0,Math.PI*2);ctx.fill()}}
 if(p!=='fail'||elapsed<600){const alpha=p==='fail'?1-elapsed/600:1;ctx.save();ctx.globalAlpha=Math.max(0,alpha);ctx.translate(x,y);ctx.rotate(p==='bite'?.22*Math.sin(now/70):.08);if(fishFloatImage.complete&&fishFloatImage.naturalWidth)ctx.drawImage(fishFloatImage,-12,-34,24,45);else{ctx.fillStyle='#f7ebd3';ctx.fillRect(-6,-21,12,28);ctx.fillStyle='#e06d58';ctx.fillRect(-6,-21,12,12)}ctx.restore()}
}
function fishTick(now){
 if(!beachScene||!beachFishing||!fishRound)return;
 const r=fishRound;
 if(r.phase==='casting'&&now-r.at>=760){r.phase='waiting';r.at=now;fishPanel()}
 if(r.phase==='waiting'&&now>=r.biteAt&&document.visibilityState!=='hidden')fishBeginBite(now);
 if(r.phase==='bite'){
  const remaining=Math.max(0,r.deadline-now),t=document.getElementById('fish-time'),bar=document.getElementById('fish-timer-fill');
  if(t)t.textContent=(remaining/1000).toFixed(1)+'s';if(bar)bar.style.transform='scaleX('+remaining/10000+')';
  if(remaining<=0)fishFinish('fail','timeout',now)
 }
 fishDraw(now);fishFrame=requestAnimationFrame(fishTick)
}
const fishFloatImage=new Image();fishFloatImage.src=FISH_ART.float;
function fishBucket(){
 const r=fishRound;if(!r||['casting','waiting','bite'].includes(r.phase)){notify('Hãy đợi lượt câu kết thúc.');return}
 fishBucketOpen=true;const s=fishState(),el=document.getElementById('fish-bucket-slot');
 el.innerHTML='<div class="fish-bucket-scrim"></div><section class="fish-bucket-drawer" role="dialog" aria-label="Thùng cá"><header><div><strong>Thùng cá</strong><span>'+s.bucket.length+' / '+FISH_CAP+' chỗ • Đã câu '+s.caughtTotal+' con</span></div><button data-action="fish-bucket-close" aria-label="Đóng">'+icon('close')+'</button></header><div class="fish-bucket-grid">'+(s.bucket.length?s.bucket.map(item=>{const kind=FISH_SPECIES.find(k=>k.id===item.kind);return '<article><img src="'+FISH_ART[item.kind]+'" alt=""><strong>'+safeText(kind?.name||'Cá')+'</strong><small>'+fishPrice(item.kind)+' BCN tại Tiệm Mộc</small></article>'}).join(''):'<div class="fish-empty"><img src="'+FISH_ART.bucket+'" alt=""><strong>Chưa có cá</strong><span>Thả câu để bắt con cá đầu tiên.</span></div>')+'</div><footer class="coastal-bucket-actions"><button class="k-btn primary" data-action="coastal-go-sell">Đến Tiệm Mộc bán cá</button><button class="k-btn" data-action="coastal-go-fridge">Về bếp cất tủ lạnh</button></footer></section>';
}
function handleBeachAction(act,b){
 if(act==='beach-enter'){
  ambientWeatherUpdate(performance.now(),ambientMotion());
  if(worldRainLocked()){notify('Bãi biển đóng cửa vì trời mưa. Hãy quay lại khi trời quang.');return true}
  if(!resident.claimed||resident.chapter!=='done'){notify('Hãy hoàn thành phần chào mừng trước nhé.');return true}
  if(templeScene)templeScene=false;
  beachScene=true;beachFishing=false;cityScene=academyScene=marketScene=kitchenScene=false;citySelection=null;closeModal();render();return true;
 }
 if(!beachScene)return false;
 if(worldRainLocked()&&act!=='beach-exit'){worldBeachLeaveRain();return true}
 if(act==='beach-exit'){fishCancel();beachScene=beachFishing=false;cityScene=true;citySelection=null;closeModal();render();return true}
 if(act==='beach-fish'){fishState().seen=true;saveResident();beachFishing=true;closeModal();render();return true}
 if(act==='fish-back'){fishCancel();beachFishing=false;render();return true}
 if(act==='fish-cast'){fishCast();return true}
 if(act==='fish-answer'){fishAnswer(b.dataset.id,b);return true}
 if(act==='fish-bucket'){fishBucket();return true}
 if(act==='fish-bucket-close'){fishBucketOpen=false;document.getElementById('fish-bucket-slot').innerHTML='';return true}
 
 if(['map','city-home','academy-enter','market-enter','temple-enter','kitchen-enter','room-kitchen'].includes(act)){fishCancel();beachScene=beachFishing=false;return false}
 return false
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&beachScene&&beachFishing&&fishBucketOpen){e.stopImmediatePropagation();handleBeachAction('fish-bucket-close',{dataset:{}})}},true);

