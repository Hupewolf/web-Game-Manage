// Entry point loaded after city and room scene definitions.
restoreResident();
GameTestClock.bind(resident);
DEMO_TODAY=roomDay();
selectedDate=DEMO_TODAY;calendarDate=fromKey(selectedDate);calendarDate.setDate(1);
syncAccountToDemo();
let hadFinishedTutorial=tutorialFinished();
roomState(resident);lifeState(resident);usideInit(resident);mobileInit(resident);musicMount();
if(resident.claimed)marketInit(resident,marketDate());
FriendVisits.applyIncoming(accountNow().inbox||[]);
const fishDiedAtStart=lifeReconcileFish(resident);
syncUnread();
window.addEventListener("resize", resizeGame);
resizeGame();
night = realSceneNight();
render();
warmNearbyScene();
document.addEventListener('tutorial:account-change',()=>{syncAccountToDemo();render()});
document.addEventListener('wallet:change',()=>{syncAccountToDemo();render()});
document.addEventListener('tutorial:complete',()=>{syncAccountToDemo();marketInit(resident,marketDate());if(!hadFinishedTutorial)RoomCleaning.state(resident).checkedAt=GameTestClock.now();hadFinishedTutorial=true;syncUnread();render();warmNearbyScene();AdminTasks.poll()});
if(q.get("open")==="calendar")showModal("calendar");
else if(q.get("open")==="phone")showModal("phone");

let lastGameDay=roomDay();
function syncGameDay(){
    const day=roomDay();
    if(day===lastGameDay)return false;
    lastGameDay=DEMO_TODAY=day;
    selectedDate=day;calendarDate=fromKey(day);calendarDate.setDate(1);
    const died=lifeReconcileFish(resident,day);
    RoomCleaning.accrue(resident);
    if(died){lifeUI.feedUntil=0;lifeUI.flash=''}
    render();saveResident();ScheduleAlarm.update();
    if(died)notify('Cam và Lam đã mất vì bỏ ăn. Mua cá mới tại Tiệm Mộc.');
    return died;
}
function advanceTestDay(){
    if(!GAME_TEST_CONFIG.SHOW_ADD_DAY||!AdminTasks.isAdmin())return;
    if(!tutorialFinished()){notify('Hoàn thành hướng dẫn trước khi mô phỏng ngày mới.');return}
    // The shop has older demonstration scenarios as well; move its current
    // inventory date forward once, without repeatedly adding the offset.
    const before=marketDate();
    GameTestClock.advance();
    if(resident.market)resident.market.demoDate=GameTestClock.shiftDay(before,1);
    const died=syncGameDay();
    notify('Đã cộng 1 ngày · '+humanDate(roomDay())+(died?' · Cá đã chết, hãy ghé Tiệm Mộc.':''));
}
function syncRealTime(){
    if(sceneTimeMode!=='realtime')return;
    const dark=realSceneNight();
    if(dark!==night){night=dark;render()}
}
syncRealTime();
setInterval(()=>{syncGameDay();syncRealTime();document.querySelectorAll('.cozy-utilities .stat:first-child strong').forEach(el=>{const t=currentTime();if(el.textContent!==t)el.textContent=t})},1000);
setInterval(()=>RoomCleaning.tick(),500);

const firstRoomSync=AdminTasks.initial();ScheduleAlarm.init();FriendVisits.init();
if(fishDiedAtStart)Promise.resolve(firstRoomSync).then(()=>{if(!lifeState(resident).fish.alive)notify('Cam và Lam đã mất vì bỏ ăn. Bạn có thể mua cá mới tại Tiệm Mộc.')});
