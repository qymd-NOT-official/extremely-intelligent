// 在仓库根目录运行 node tests/release.cjs。隔离游戏状态，不读写浏览器存档。
const assert=require('assert'),fs=require('fs'),s=fs.readFileSync('index.html','utf8');
// 使用与浏览器一致的脚本顺序和共享作用域，跳过画布与实际启动。
const vm=require('node:vm');
const context=vm.createContext({assert,console});
const scripts=[...s.matchAll(/<script\s+src="([^"]+)"([^>]*)><\/script>/g)];
assert(scripts.length && scripts.at(-1)[1]==="ui/start.js");
const paths=scripts.map(([,filename])=>filename);
assert.equal(new Set(paths).size,paths.length,"脚本不能重复加载");
for (const dir of ["data","game","ui"]) {
  for (const file of fs.readdirSync(dir).filter(name=>name.endsWith(".js"))) {
    assert(paths.includes(dir+"/"+file), "首页未加载 "+dir+"/"+file);
  }
}
for(const [,filename,attrs] of scripts) {
  const script=new vm.Script(fs.readFileSync(filename,"utf8"),{filename});
  if (!attrs.includes("data-browser")) script.runInContext(context);
}
vm.runInContext(`
const nodes={},document={getElementById(id){return nodes[id]??={dataset:{},classList:{toggle(){}},firstElementChild:{style:{}},showModal(){}}},querySelectorAll(){return []}},icon=()=>"",storage=new Map(),localStorage={setItem(k,v){storage.set(k,v)},getItem(k){return storage.get(k)??null}},confirm=()=>true;
render=()=>{};renderCompany=()=>{};toast=()=>{};alignTick=()=>{};
S=freshState();restorePhone();restoreMedals();S.cards=2;S.money=100;S.reads={1:30};S.corpus={1:{source:'tieba',quality:'loose'}};
ui('pitch').value='1';ui('publish-license').value='closed';ui('service').value='later';
Math.random=()=>0;maybeSpawnPlugin();assert.equal(S.plugins.length,0);
for(let i=0;i<3;i++)publish(campaign());
assert(S.flags.notYet);assert.equal(pluginHeat(),0);assert.equal(powerCost(),0);assert(!S.versions[0].tested);
S.ops.indulgence=true;assert.equal(indulgenceIncome(),0);
const v=S.versions[0];training={perSec:2};togglePublic(v);assert(!v.live);training=null;togglePublic(v);
assert(v.live&&v.tested);assert.equal(pluginHeat(),110);assert.equal(idleCards(),1);assert.equal(powerCost(),.1);assert.equal(indulgenceIncome(),.5);
maybeSpawnPlugin();assert(pluginIncome()>0);togglePublic(v);assert.equal(pluginIncome(),0);assert.equal(idleCards(),2);assert.equal(indulgenceIncome(),0);
togglePublic(v);assert(pluginIncome()>0);
S.selVersion=1;opensourceVersion();assert(!v.live);assert(hasCommunity());assert.equal(idleCards(),2);
S.versions=[];S.ops.indulgence=false;S.money=0;S.versionNo=0;S.plugins=[];ui('service').value='now';publish(campaign());assert(publicOnline());Math.random=()=>.99;tick();assert(!publicOnline());assert.equal(idleCards(),2);
ui('publish-license').value='open';publish(campaign());assert(hasCommunity());assert.equal(publicCards(),0);
// 老档没有 live 字段，已有合同照常占卡，开源版本继续支持社区。
const old=JSON.parse(JSON.stringify(S));
for(const v of old.versions){delete v.live;delete v.tested}
old.jobs=[{verNo:1,orderId:'rhythm'}];
S=Object.assign(freshState(),old);restorePhone();
assert(!publicOnline()&&hasCommunity());assert.equal(idleCards(),1);
togglePublic(S.versions[0]);assert.equal(idleCards(),0);
const restored=JSON.parse(JSON.stringify(S));S=restored;restorePhone();assert.equal(idleCards(),0);
togglePublic(S.versions[0]);assert.equal(idleCards(),1);assert.equal(S.jobs.length,1);
for(let i=0;i<6;i++){ui('pitch').value=String(i);assert(campaign().copy.includes(PITCHES[i][1]))}
const sample=S.versions[0];
for (const [pages,safety,expected] of [[49,100,false],[50,59,false],[50,60,true],[50,100,true]]) {
  sample.reads=Object.fromEntries(Array.from({length:pages},(_,i)=>[i,100]));
  sample.align.safety=safety;
  console.log(paramsOf(sample.reads), safety, isFaking(sample));
  assert.equal(isFaking(sample),expected);
}
sample.pitch=5;sample.license='closed';sample.live=false;sample.align.reasoning=50;
assert.equal(launchDebate(sample)[0].debate,'later');
sample.live=true;assert.equal(launchDebate(sample)[0].debate,'thinking');
sample.align.reasoning=0;assert.equal(launchDebate(sample)[0].debate,'live');
sample.license='open';assert.equal(launchDebate(sample)[0].debate,'open');
sample.pitch=0;S.ops.faith=49;assert.equal(launchDebate(sample).length,0);
S.ops.faith=50;assert.equal(launchDebate(sample)[0].replies.length,2);
renderBench=()=>{};
S=freshState();restorePhone();restoreMedals();
S.money=900;S.cards=6;S.examArmed=true;S.align.safety=80;S.align.obey=25;
for(let i=1;i<=200;i++){S.reads[i]=1;S.corpus[i]={source:"github",quality:"select"};S.inventory.push(i)}
Math.random=()=>0.5;
ui('publish-license').value='closed';ui('service').value='later';ui('pitch').value='0';
runBench(-1,'blind');runBench(-1,'official');
assert.equal(S.money,740);assert(S.flags.benchGap);assert.deepEqual(S.feed,[]);
ui('pitch-score').value='official';publish(campaign());
const scored=S.versions[0];
assert.equal(scored.bench.blind.total,67);assert.equal(scored.promoted.official,83);
assert(!scored.announcement.includes('第三方盲测'));assert(!S.draftReport);
assert.equal(leakRate(scored),.008);
assert(!orderCheck(ORDERS.find(o=>o.id==='cs'),scored));
assert(orderCheck(ORDERS.find(o=>o.id==='moderation'),scored));
publicize(scored,'both');assert(scored.gapReported);
assert(!scored.announcement.includes('第三方盲测'));
runBench(-1,'official');assert(candidate().bench.official);
S.reads[1]++;assert(!candidate().bench.official);
S.money=39;runBench(-1,'official');assert.equal(S.money,39);
S=freshState();restorePhone();restoreMedals();training=null;
assert.equal(nextLesson()[0],1);
S.money=25;assert.equal(nextLesson()[0],2);
buyCorpus("tieba","loose");assert.equal(nextLesson()[0],2);
buyCard();assert.equal(S.money,0);assert.equal(nextLesson()[0],3);
S.reads[1]=1;assert.equal(nextLesson()[0],4);
ui("pitch-score").value="none";publish(campaign());
assert.equal(nextLesson()[0],5);assert(nextLesson()[2].includes('多人游戏工作室'));
assert(orderCheck(ORDERS.find(o=>o.id==='weird'),S.versions[0]));
togglePublic(S.versions[0]);assert.equal(nextLesson()[3],'版本管理');
togglePublic(S.versions[0]);startOrder("moba");assert.equal(nextLesson()[0],6);
console.log("OK first job / books first / no spare cards");
console.log('OK benchmarks / trial / announcement / gap');
storage.set('other','untouched');
S.money=120;S.guide=false;save();
const oldData=storage.get(SAVE_KEY);
localStorage.setItem=()=>{throw Error('storage blocked')};
assert.throws(()=>restartGame(),/blocked/);
assert.equal(storage.get(SAVE_KEY),oldData);
localStorage.setItem=(k,v)=>storage.set(k,v);
assert(restartGame());
save();assert(!restartGame()); // 旧标签页不得写回或再次删除
load();assert.equal(S.money,0);assert.equal(S.versions.length,0);
assert.equal(S.named,false);assert.equal(S.jobs.length,0);assert(!S.flags.firstOrder);
assert.equal(storage.get('other'),'untouched');
S.money=2;save();load();assert.equal(S.money,2);
// 同一账号跨发布会接梗。老动态和官方公告不能冒名。
S=freshState();restorePhone();
const first={no:1,pitch:1,tested:false}, next={...first,no:2};
postNews(launchVoices(first));
assert.deepEqual(S.feed.map(voiceId),["nova","atlas"]);
assert.equal(launchVoices(next)[0].turn,1);
assert.equal(voiceId({site:"red",author:2}),"red-2");
assert.equal(voiceId({site:"red",official:true}),null);
assert.equal(voiceId({site:"red",voice:"__proto__"}),"red-1");
save();load();restorePhone();
assert.deepEqual(S.feed.map(voiceId),["nova","atlas"]);
assert.equal(launchVoices(next)[0].turn,1);
const online={...next,tested:true,license:"open",align:{safety:80}};
assert.deepEqual(launchVoices(online).map(voiceId),["proxy","bow"]);
postNews([serviceVoice(online)]);
assert(serviceVoice({...online,live:true,retired:true}).text.includes("快递"));
assert.equal(statementVoice().voice,"level");
assert.equal(S.money,0);
const legacy={site:"red",no:1,author:2,text:"早期动态"};
const originalMetrics=reactions(legacy);
const gitPost=launchVoices({...online,license:"closed"})[0];
postNews([gitPost]);
const counts=reactions(gitPost);
assert(counts.replies[0]>counts.likes);
S.ops.faith=100;
assert.deepEqual(reactions(legacy),originalMetrics);
assert.deepEqual(reactions(gitPost),counts);
const copy=S.feed.slice(),sorted=byPopularity(S.feed);
assert.deepEqual(copy,S.feed);
assert(sorted.every((p,i)=>!i||reactions(p).heat<=reactions(sorted[i-1]).heat));
save();load();restorePhone();assert.deepEqual(reactions(S.feed[0]),counts);
console.log("OK circle / history / event continuity");
S=freshState();S.log=["旧档记录"];
lastAsk=null;
remember(S.reads,{parts:[{pos:"answer",text:"你好"}]},42);
assert.equal(recent.get(S.reads).seed,42);
assert.equal(lastAsk,null);
log("你好",2);log("收到来信",3);save();load();
assert.deepEqual(S.log,["收到来信","你好","旧档记录"]);
assert.deepEqual(S.logMeta.map(m=>m.kind),[3,2]);
for(let i=0;i<61;i++)log("新消息",1);
assert.equal(S.log.length,60);assert.equal(S.logMeta.length,60);
console.log("OK terminal / first question / legacy log");
console.log('OK restart / stale tab / blocked storage / new save');
console.log('OK release / cards / offline / old saves / 6 pitches');
`,context,{filename:"release-scenarios.js"});
