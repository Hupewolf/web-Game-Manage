/* Lịch báo đúng thời điểm VN, giữ chuông sống qua render/đổi khu vực.
   AudioContext cần một lần tương tác theo chính sách autoplay trình duyệt. */
const ScheduleAlarm=(()=>{
 let context=null,ringTimer=0,active=[],root=null,voices=[];
 const alarmState=()=>resident.scheduleAlarm??={dismissed:[]};
 function when(q){
  if(q.type!=='event'||!roomValidDay(q.date)||!Number.isInteger(q.start)||q.start<0||q.start>=1440)return NaN;
  return Date.parse(q.date+'T'+hm(q.start)+':00+07:00');
 }
 function due(items,now,dismissed){
  return items.filter(q=>questStatus(q)==='active'&&!dismissed.includes(q.id)&&Number.isFinite(when(q))&&when(q)<=now&&(q.assigned||when(q)>now-86400000)).sort((a,b)=>when(a)-when(b));
 }
 function unlock(){
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;if(!context)context=new Audio();if(context.state==='suspended')context.resume().catch(()=>{});}catch{}
 }
 function stopVoices(){for(const o of voices){try{o.stop()}catch{}}voices=[]}
 function bell(){
  if(!context||context.state!=='running'||!active.length)return;
  stopVoices();const t=context.currentTime;
  // Nonmusical, traditional two-pulse alarm sound.
  for(const delay of [0,.21,.46,.67]){
   const g=context.createGain(),o=context.createOscillator();o.type='triangle';o.frequency.setValueAtTime(1060,t+delay);g.gain.setValueAtTime(.001,t+delay);g.gain.exponentialRampToValueAtTime(.105,t+delay+.015);g.gain.exponentialRampToValueAtTime(.001,t+delay+.18);o.connect(g);g.connect(context.destination);o.start(t+delay);o.stop(t+delay+.19);voices.push(o);
  }
 }
 function stop(){clearInterval(ringTimer);ringTimer=0;stopVoices()}
 function mount(){
  if(root)return;root=document.createElement('button');root.type='button';root.className='schedule-alarm';root.dataset.action='schedule-alarm';root.hidden=true;root.setAttribute('aria-live','assertive');stage.append(root);
 }
 function update(){
  mount();if(!tutorialFinished())return;
  const old=active.map(q=>q.id).join('|');active=due(quests,AdminTasks.isAdmin()?GameTestClock.now():Date.now(),alarmState().dismissed||[]);
  const key=active.map(q=>q.id).join('|');
  if(!active.length){root.hidden=true;stop();return}
  if(key!==old||root.hidden){const q=active[0];root.innerHTML='<span class="alarm-clock">'+icon('clock')+'</span><span><strong>Đến giờ: '+safeText(q.title)+'</strong><small>'+shortDate(q.date)+' · '+hm(q.start)+(active.length>1?' · +'+(active.length-1)+' lịch':'')+' · Bấm để tắt</small></span>';root.hidden=false;notify('Đến lịch: '+q.title)}
  if(!ringTimer){bell();ringTimer=setInterval(bell,1800)}
 }
 function dismiss(id){const s=alarmState();if(!Array.isArray(s.dismissed))s.dismissed=[];if(!s.dismissed.includes(id))s.dismissed.push(id);saveResident();update()}
 function click(){
  if(!active.length)return;
  const q=active[0],s=alarmState();s.dismissed=[...new Set([...(s.dismissed||[]),...active.map(x=>x.id)])];stop();active=[];if(root)root.hidden=true;saveResident();notify('Đã tắt báo thức · '+q.title);
  // Open the exact appointment even from city, school or shop.
  selectedQuest=q.id;selectedDate=q.date;calendarDate=fromKey(q.date);calendarDate.setDate(1);
  if(WindowScene.active())WindowScene.reset();if(skinUI.editing){skinReset();render()}showModal('quest');
 }
 function init(){mount();document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);update();setInterval(update,1000)}
 return {init,update,click,dismiss,due,when}
})();
