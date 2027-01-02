// TEMPORARY TEST SETTINGS — chỉnh ở đây khi chuyển sang thời gian thật.
const GAME_TEST_CONFIG = Object.freeze({
    SHOW_ADD_DAY: true,             // false để ẩn nút mô phỏng +1 ngày
    DIRT_INTERVAL_MS: 5 * 1000,     // test: 5 giây. Thật: 6 * 60 * 60 * 1000
    DIRT_MAX: 4,                    // số mẩu rác tối đa (0–4)
    FISH_MISSED_DAYS: 1,            // bỏ ăn trọn một ngày thì cá chết
    FISH_PAIR_PRICE: 4               // giá một cặp cá mới ở Tiệm Mộc (BCN)
});
const GameTestClock = (() => {
    const DAY_MS = 86400000;
    let state = null;
    function day(at = now()) {
        const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at));
        const part = t => parts.find(x => x.type === t)?.value;
        return part('year')+'-'+part('month')+'-'+part('day');
    }
    const dayIndex = key => Math.floor(Date.parse(key+'T00:00:00Z') / DAY_MS);
    const shiftDay = (key, days) => new Date((dayIndex(key)+days)*DAY_MS).toISOString().slice(0,10);
    function bind(resident) {
        const old = resident.testClock;
        let offset = Number.isSafeInteger(old?.offsetDays) && old.offsetDays >= 0 ? old.offsetDays : 0;
        // Only Admin can simulate the day. Migrate previous TSV test saves
        // without losing fish/plant progress or accumulated supplies.
        if(offset && !AdminTasks.isAdmin()){
            const delta=offset,shift=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(dayIndex(v))?shiftDay(v,-delta):v;
            for(const item of [resident.roomLife?.fish,resident.roomLife?.plant]){
                if(item)for(const k of ['last','startedOn','diedOn'])if(item[k])item[k]=shift(item[k]);
            }
            const plants=resident.roomDiscovery?.plants;
            if(plants)for(const k of Object.keys(plants))plants[k]=shift(plants[k]);
            if(Number.isFinite(resident.roomClean?.checkedAt))resident.roomClean.checkedAt-=delta*DAY_MS;
            for(const item of resident.kitchen?.items||[])if(Number.isFinite(item.lastAt))item.lastAt-=delta*DAY_MS;
            for(const item of resident.fishing?.bucket||[])if(Number.isFinite(item.at))item.at-=delta*DAY_MS;
            for(const key of ['started','finish'])if(Number.isFinite(resident.kitchen?.pending?.[key]))resident.kitchen.pending[key]-=delta*DAY_MS;
            if(resident.kitchen?.satedUntil>0)resident.kitchen.satedUntil-=delta*DAY_MS;
            if(resident.market&&!['rent','fine'].includes(resident.scenario)){
                if(Number.isFinite(resident.market.until))resident.market.until-=delta;
                if(resident.market.demoDate)resident.market.demoDate=shift(resident.market.demoDate);
                if(resident.market.supportUsedOn)resident.market.supportUsedOn=shift(resident.market.supportUsedOn);
            }
            offset=0;
        }
        const anchor = typeof old?.anchorDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(old.anchorDay) && Number.isFinite(dayIndex(old.anchorDay)) ? old.anchorDay : day(Date.now());
        state = resident.testClock = {offsetDays:offset,anchorDay:anchor};
    }
    function now() { return Date.now() + (state?.offsetDays || 0)*DAY_MS; }
    function advance() { if (state) state.offsetDays++; return day(); }
    return {bind,now,day,dayIndex,shiftDay,advance,offset:()=>state?.offsetDays||0,anchorDay:()=>state?.anchorDay||day(Date.now())};
})();
function testDayButton(){
    return GAME_TEST_CONFIG.SHOW_ADD_DAY && AdminTasks.isAdmin() ? '<button type="button" class="room-add-day" data-action="test-add-day" title="Mô phỏng sang ngày tiếp theo" aria-label="Mô phỏng cộng một ngày">+1 ngày</button>' : '';
}
