import assert from 'node:assert/strict';
import {executeBankTransfer,coinOf,txs} from '../share/bankTransfer.mjs';
const copy=x=>structuredClone(x);
function fake({failReceiver=false,lostResponse=false,legacy=false,failFinalize=false}={}){
 const records={a:{id:'a',name:'An',values:{coin:100,level:3},role:'tsv',inbox:[{task:1}],transactions:[]},b:{id:'b',name:'Bình',values:{coin:40,xp:10},role:'admin',transactions:[]}};
 if(legacy){records.b.coin=40;delete records.b.values}
 let fail=failReceiver,lost=lostResponse,final=failFinalize;
 return {records,allow(){fail=false;final=false},async fetchAccount(id){if(!records[id])throw Error('missing');return copy(records[id])},async putAccount(id,p){if(fail&&id==='b')throw Error('offline');if(final&&id==='a'&&p.transactions[0]?.status==='success')throw Error('offline');Object.assign(records[id],copy(p));if(lost){lost=false;throw Error('lost response')}return {ok:true}}}
}
const order=(id='t1',amount=15)=>({senderId:'a',recipientId:'b',id,amount,note:'Cảm ơn!',at:Date.now()});
let api=fake();
let r=await executeBankTransfer(api,order());assert(r.ok);assert.equal(coinOf(api.records.a),85);assert.equal(coinOf(api.records.b),55);assert.equal(txs(api.records.a)[0].amount,-15);assert.equal(txs(api.records.b)[0].amount,15);assert.equal(api.records.a.values.level,3);assert.equal(api.records.a.inbox[0].task,1);assert.equal(api.records.b.role,'admin');
r=await executeBankTransfer(api,order());assert(r.ok);assert.equal(coinOf(api.records.a),85);assert.equal(coinOf(api.records.b),55);assert.equal(txs(api.records.a).length,1);
assert(!(await executeBankTransfer(api,order('t2',90))).ok);assert(!(await executeBankTransfer(api,{...order(),recipientId:'a'})).ok);assert(!(await executeBankTransfer(api,order('t3',0))).ok);assert(!(await executeBankTransfer(api,order('t4',60),-30)).ok);
api=fake({failReceiver:true});r=await executeBankTransfer(api,order());assert(r.pending);assert.equal(coinOf(api.records.a),85);assert.equal(coinOf(api.records.b),40);assert.equal(txs(api.records.a)[0].status,'pending');api.allow();r=await executeBankTransfer(api,order());assert(r.ok);assert.equal(coinOf(api.records.a),85);assert.equal(coinOf(api.records.b),55);
api=fake({lostResponse:true,legacy:true});r=await executeBankTransfer(api,order());assert(r.ok);assert.equal(coinOf(api.records.a),85);assert.equal(api.records.b.coin,55);
api=fake({failFinalize:true});r=await executeBankTransfer(api,order());assert(r.pending);assert.equal(coinOf(api.records.b),55);api.allow();r=await executeBankTransfer(api,order());assert(r.ok);assert.equal(coinOf(api.records.a),85);assert.equal(coinOf(api.records.b),55);
console.log('PASS bank transfer, invalid inputs, repeat, pending retry, response loss, legacy coin and unrelated fields');
