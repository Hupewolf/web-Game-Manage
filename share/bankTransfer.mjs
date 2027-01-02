// MockAPI has no atomic multi-account transaction. Persist the debit receipt
// first; a stable transfer ID makes interrupted transfers recoverable.
export const coinOf = u => {
    const n = Number(u?.values?.coin ?? u?.coin ?? 0);
    return Number.isSafeInteger(n) && n >= 0 ? n : 0;
};
export const txs = u => Array.isArray(u?.transactions) ? u.transactions : [];
const nameOf = u => String(u.name || u.username || 'Cư dân BCN').slice(0,80);
const find = (u,id) => txs(u).find(t=>t.id===id);
const payload = (u,coin,transactions) => ({
    ...(u.values && typeof u.values==='object' || !Object.hasOwn(u,'coin')
        ? {values:{...(u.values||{}),coin}} : {coin}),
    transactions
});
const reject = error => ({ok:false,pending:false,error});
const pending = () => ({ok:false,pending:true,error:'Chưa thể xác nhận hoàn tất. Kiểm tra lại giao dịch để tiếp tục, không tạo giao dịch mới.'});
const matches = (t, amount, peer) => t && Math.abs(Number(t.amount))===amount && String(t.peerId)===String(peer);
async function writeVerify(api,u,coin,transactions,check) {
    try {await api.putAccount(u.id,payload(u,coin,transactions))} catch {}
    // A lost HTTP response does not prove the write failed.
    const fresh=await api.fetchAccount(u.id);
    if(!check(fresh))throw Error('Chưa xác minh được giao dịch');
    return fresh;
}
export async function executeBankTransfer(api, order, localDelta=0) {
    const {senderId,recipientId,id,amount,note='',at=Date.now()}=order;
    if(!senderId||!recipientId||String(senderId)===String(recipientId)||!Number.isSafeInteger(amount)||amount<=0||!id)return reject('Thông tin giao dịch không hợp lệ.');
    const sid=id+'_s',rid=id+'_r';
    const date=new Date(at).toISOString();
    let sender,recipient;
    try {
        sender=await api.fetchAccount(senderId);
        recipient=await api.fetchAccount(recipientId);
        if(String(sender.id)!==String(senderId)||String(recipient.id)!==String(recipientId))return pending();
    } catch {return pending()}
    let debit=find(sender,sid),credit=find(recipient,rid);
    if(debit&&!matches(debit,amount,recipientId)||credit&&!matches(credit,amount,senderId))return pending();
    if(!debit){
        if(credit)return pending();
        if(txs(sender).some(t=>t.type==='send'&&t.status==='pending'&&t.id!==sid))return reject('Bạn còn giao dịch đang chờ xác nhận.');
        const available=Math.min(coinOf(sender),Math.max(0,coinOf(sender)+Math.min(0,localDelta)));
        if(amount>available)return reject('Số dư tài khoản không đủ để chuyển.');
        if(!Number.isSafeInteger(coinOf(recipient)+amount))return reject('Số dư người nhận vượt giới hạn.');
        debit={id:sid,transferId:id,type:'send',title:'Chuyển cho '+nameOf(recipient),subtitle:nameOf(recipient),peerId:String(recipientId),toName:nameOf(recipient),amount:-amount,note:String(note).slice(0,80),date,timestamp:at,status:'pending'};
        try {sender=await writeVerify(api,sender,coinOf(sender)-amount,[debit,...txs(sender)],u=>matches(find(u,sid),amount,recipientId))}
        catch{return pending()}
    }
    if(!credit){
        try {
            // Refresh before crediting, preserving other receipts and values.
            recipient=await api.fetchAccount(recipientId);
            credit=find(recipient,rid);
            if(credit&&!matches(credit,amount,senderId))return pending();
            if(!credit){
                if(!Number.isSafeInteger(coinOf(recipient)+amount))return pending();
                credit={id:rid,transferId:id,type:'receive',title:'Nhận từ '+nameOf(sender),subtitle:nameOf(sender),peerId:String(senderId),fromName:nameOf(sender),amount,note:String(note).slice(0,80),date,timestamp:at,status:'success'};
                recipient=await writeVerify(api,recipient,coinOf(recipient)+amount,[credit,...txs(recipient)],u=>matches(find(u,rid),amount,senderId));
            }
        }catch{return pending()}
    }
    try{
        sender=await api.fetchAccount(senderId);
        debit=find(sender,sid);
        if(!matches(debit,amount,recipientId))return pending();
        if(debit.status!=='success')sender=await writeVerify(api,sender,coinOf(sender),txs(sender).map(t=>t.id===sid?{...t,status:'success'}:t),u=>find(u,sid)?.status==='success');
        return {ok:true,sender,receipt:{id,amount:-amount,to:String(recipientId),toName:nameOf(recipient),note,postedAt:at,after:coinOf(sender)}};
    }catch{return pending()}
}
