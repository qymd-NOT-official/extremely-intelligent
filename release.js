// 发布只冻结版本。公共服务、企业专属合同、社区自托管互相独立。
const PITCHES = [
  ["学术严谨","在部分基准测试中，我们观察到了具有竞争力的表现。完整结果将在同行找到我们选用的那部分题目后公布。",0,0,-1],
  ["遥遥领先","今天，我们重新定义了智能。上一代还在用的那套定义，即日起停止维护。",80,0,0],
  ["亲民路线","我们希望每个人都能享受到智能。为此，我们把价格拆到了小数点后六位。",15,5,0],
  ["末日预言","这可能是人类最后一次亲手训练模型。下一次发布会的场地我们也先订了。",0,12,1],
  ["神秘预热","something is coming.\n具体是什么，敬请关注下一场发布会。",45,0,0],
  ["对标竞品","只需友商十分之一的成本。感谢友商提供原价，也感谢财务提供我司的首月体验价。",65,0,1]
];
function publicOnline() { return S.versions.some(v=>v.live); }
function hasCommunity() { return S.versions.some(v=>v.live || v.license==="open"); }
function publicCards() { return S.versions.reduce((n,v)=>n+(v.live?tierOf(v).cards:0),0); }
function serviceState(v) {
  return v.license==="open" ? "开源 · 社区自托管" : v.live ? "在线 · 占 "+tierOf(v).cards+" 卡" : v.retired ? "已下架" : "已发布 · 待部署";
}
function normalizeServices() {
  let free = S.cards - S.jobs.reduce((n,j)=>n+jobCards(j),0);
  for (const v of S.versions) {
    if (v.tested == null) v.tested = v.license==="open" || v.live===true;
    v.live = v.live === true && v.license!=="open" && tierOf(v).cards<=free;
    if (v.live) free -= tierOf(v).cards;
  }
}
function campaign() {
  const style = Number(ui("pitch").value);
  const [title,copy,heat,faith,outrage] = PITCHES[style];
  const open = ui("publish-license").value==="open";
  const live = !open && ui("service").value==="now";
  const tier = tierOf(S);
  const name = S.modelName+" v"+(S.versionNo+1)+" · "+tier.name+(open?" · 开源":"");
  const access = open ? "权重即日起开放下载，电费由社区承担。" : live ? "即日起向公众开放服务。" : "即将推出。今天先向公众开放这份公告。";
  const fresh = !S.versions.some(v=>v.total>=totalReads(S.reads));
  const scores=displayScores(candidate(),ui("pitch-score").value);
  const headline=scoreLine(scores);
  return {scores,style,title,open,live,tier,name,fresh,heat,faith,outrage,copy:name+"\n"+copy+"\n"+(headline?headline+"\n":"")+access};
}
function previewLaunch() {
  scoreOptions(ui("pitch-score"),candidate());
  const c = campaign();
  ui("service-row").hidden = c.open;
  ui("announcement").textContent = c.copy;
  const effects = [c.heat && "开放后热度 +"+c.heat,c.faith && "信仰 +"+c.faith,c.outrage && ("舆情 "+(c.outrage>0?"+":"")+c.outrage),c.style===1 && "工位穿帮罚款翻倍"].filter(Boolean);
  ui("impact").textContent = c.fresh ? effects.join(" · ") : "训练量没有增加，本次不重复计算宣发收益。";
  const cost = c.tier.cards;
  ui("launch-cost").textContent = c.open ? "社区自托管 · 不占卡 · 企业订单 ×0.7 · 生态生成概率翻倍" :
    c.live ? "需 "+cost+" 卡 · 空闲 "+idleCards()+" 卡 · 电费 "+(cost*POWER_PER_CARD).toFixed(1)+" 块/秒" :
    "不占卡 · 可接企业订单 · 暂无公共服务";
  const short = c.live && cost>idleCards();
  ui("announce").disabled = short;
  ui("announce").textContent = short ? "还缺 "+(cost-idleCards())+" 张空闲卡" : c.open ? "发布并开源" : c.live ? "发布并部署" : "发布公告";
}
function announceVersion(v,c) {
  v.license = c.open ? "open" : "closed";
  v.name = c.name;
  v.live = c.live;
  v.tested = false;
  v.pitch = c.style;
  v.promoted = c.scores;
  v.announcement = c.copy;
  v.hype = c.fresh ? c.heat : 0;
  if (c.fresh) {
    S.ops.faith += c.faith;
    S.ops.outrage = Math.max(0,Math.min(10,S.ops.outrage+c.outrage));
  }
  S.flags.teasers = c.open || c.live ? 0 : (S.flags.teasers || 0)+1;
  if (S.flags.teasers>=3) S.flags.notYet = true;
  if (c.open || c.live) welcomeUsers(v);
  else postNews([{site:"zhihu",author:1,no:v.no,text:"请问在哪里可以用到贵司刚发布的模型？目前只找到了三篇技术报告和一段采访。",why:"发布会 · 尚未部署"}]);
  postNews([{site:"weibo",official:true,no:v.no,text:c.copy,why:"发布会 · "+c.title}, ...scoreBuzz(v,c.scores), ...launchVoices(v), ...launchDebate(v)]);
  log(c.title+" · "+serviceState(v));
}
function welcomeUsers(v) {
  if (v.tested) return;
  v.tested = true;
  postNews(releasePosts(v,S.versions.filter(x=>x.no<v.no && x.tested).at(-1)));
}
function togglePublic(v) {
  if (!v || v.license==="open") return;
  if (v.live) {
    v.live=false;
    v.retired=true;
    incident(v,"昨天还在和它讨论明年的计划。今天点进去，贵司祝我前程似锦。","公共服务下架 · v"+v.no);
  } else {
    if (idleCards()<tierOf(v).cards) return toast("空闲显卡不足");
    v.live=true;
    welcomeUsers(v);
    incident(v,v.retired?"你们居然把它放回来了。先别庆祝，快导出聊天记录。":"居然真能用。我还以为「即将推出」是模型的全名。","公共服务上线 · v"+v.no,0);
  }
  postNews([serviceVoice(v)]);
  log(v.name+" · "+serviceState(v)+"。企业合同不变。");
  save(); render();
}
function renderFleet() {
  const list=ui("fleet-list");
  if (!S.versions.length) { list.textContent="还没有发布过模型。先训练，再去实验室召开发布会。"; return; }
  const stamp=JSON.stringify([idleCards(),S.versions.map(v=>[v.name,v.live,v.license,v.retired])]);
  if (list.dataset.state===stamp) return;
  list.dataset.state=stamp;
  ui("fleet-free").textContent="空闲 "+idleCards()+" 卡";
  list.replaceChildren();
  for (const v of [...S.versions].reverse()) {
    const item=document.createElement("div");
    item.className="release-item";
    const title=document.createElement("strong"), status=document.createElement("div");
    title.textContent=v.name;
    status.className="hint";
    status.textContent=serviceState(v);
    item.append(title,status);
    if (v.license!=="open") {
      const cards=tierOf(v).cards;
      status.textContent+=" · "+(v.live?"电费 ":"部署需 "+cards+" 卡，电费 ")+(cards*POWER_PER_CARD).toFixed(1)+" 块/秒";
      const btn=document.createElement("button");
      btn.disabled=!v.live && cards>idleCards();
      btn.textContent=v.live?"下架 · 释放 "+cards+" 卡":btn.disabled?"缺 "+(cards-idleCards())+" 卡":v.retired?"重新部署":"部署上线";
      btn.onclick=()=>togglePublic(v);
      item.append(btn);
    }
    if (v.announcement) {
      const details=document.createElement("details"), heading=document.createElement("summary"), body=document.createElement("p");
      heading.textContent="当时是怎么说的";
      body.textContent=v.announcement;
      details.append(heading,body);
      item.append(details);
    }
    list.append(item);
  }
}
function initLaunch() {
  PITCHES.forEach(([name],i)=>ui("pitch").add(new Option(name,String(i))));
  ui("launch").onchange=previewLaunch;
  ui("btn-publish").onclick=()=>{
    ui("service").value="later";
    scoreOptions(ui("pitch-score"),candidate(),true);
    previewLaunch();
    ui("launch").showModal();
  };
  ui("announce").onclick=()=>{
    const c=campaign();
    if (c.live && c.tier.cards>idleCards()) return previewLaunch();
    ui("launch").close();
    publish(c);
  };
}

// 发布当时的评论随帖子保存。后来上线或下架，不改写当年的口水仗。
function launchDebate(v) {
  const accessible = v.live || v.license === "open";
  const thinking = accessible && v.align.reasoning >= 50;
  if (!thinking && v.pitch !== 1 && v.pitch !== 5 && S.ops.faith < 50) return [];
  const pools = {
    later: [
      ["这下彻底斩杀友商了。等能用的时候我再测一下。","在哪儿用的？","我说的是等。"],
      ["你们还在等内测，我已经把友商的年费退了。","退成功了吗？","客服让我提供一下更好的替代品。我把发布会发过去了。"],
      ["测完了，友商今天晚上睡不着了。","我看官网只有个预约按钮啊？","对，友商的预约要填手机号，它只要邮箱。"]
    ],
    thinking: [
      ["别家秒回的东西也配叫推理？我这边光思考就用了十三分钟。","你问的什么？","你在吗。"],
      ["你把思考过程展开看完再来黑，真的会被它的自我反思震撼到。","看到第六次「等等」了，后面有反转吗？","有。它决定沿用第一次的答案。"],
      ["这次推理直接斩杀。以前那种一眼就能看出来的错，现在很难找了。","准确率上去了？","要往下翻好久。"]
    ],
    open: [
      ["开源全家桶，今天起正式告别付费 AI。","求一下本地部署教程。","我也在等。我先买了台能跑教程的电脑。"],
      ["刚刚在自己家里跑通了，这下真的把友商斩杀了。","恭喜！现在每个月还扣钱吗？","扣。换电网扣了。"]
    ],
    live: [
      ["理性讨论，这次到底斩杀了几家？我做了张表，欢迎补充。","第一行这家不是上个月就被你斩杀了吗？","上个月是预览版。"],
      ["先说结论，全方面吊打。唯一可惜的是能力上还差一点。","那你比的哪方面？","你能不能别抓着唯一的缺点不放。"],
      ["我把两个模型的名字遮住，群里盲选，结果一边倒。","那怎么把投票删了？","有人把名字遮反了。"],
      ["鹈鹕骑自行车这题早就饱和了，建议换题。","昨天你还说这题最能体现智能。","昨天它有两个轮子。"]
    ]
  };
  const key = !accessible ? "later" : thinking ? "thinking" : v.license==="open" ? "open" : "live";
  const pool = pools[key];
  const last = S.feed.find(p=>p.debate===key);
  const next = pool.findIndex(row=>row[0]===last?.text)+1;
  const [text,...replies] = pool[next % pool.length];
  return [{site:"red", author:2, no:v.no, text, replies, debate:key, why:"发布会 · "+PITCHES[v.pitch][0]}];
}
