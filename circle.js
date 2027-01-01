/* 鼠圈常驻账号。只在事件发生时写入存档，翻主页不抽签、不推进经营。 */
const regulars = {
  nova: ["bili","星野未来 ✦","nova_build","disk","#a9c9ff",
    "独立开发第 1 天起每天公开进度。合作请私信，技术问题请发评论区，那里有人会。",
    "很多人问我怎么同时维护七个项目。我把七个窗口平铺了一下，拍完这张图就把六个关了。"],
  atlas: ["tieba","经纬线以北","north_35","graph","#ffbd84",
    "只谈技术。历史区永久禁言，国际区永久禁言。",
    "本楼长期更新我方领先身位。为保证横向对比的公平性，历次对比均采用同一款友商模型。"],
  bow: ["red","给小鼠缝扣子","button_diary","heart","#ffafc4",
    "存一点它自己都不记得的事。约稿暂停，衣服的纸样放在收藏夹了。",
    "画它的时候请在左耳留个缺口。第一版头像加载到那儿就停了，后来大家都这么画。"],
  proxy: ["github","零成本上云","free_tier","terminal","#87dcca",
    "所有教程均经本人验证。失效请勿顶帖，厂商也看。",
    "关于群里那个收费的免费接口，统一解释一次。接口免费，群收费。"],
  level: ["zhihu","取中间值","median","clip","#d4b4ff",
    "独立观察。本文仅代表个人观点。原文有修改，以截图为准。",
    "经多方交叉验证，这是一家有一定实力的公司。评论区问具体多少的，我原文写了，一定。"]
};
// 同一话题按实际发言轮换。第二次才会接上第一次的梗。
function circlePost(no, topic, who, why, lines, replyBy) {
  const last = S.feed.find(p=>p.voice===who && p.scene===topic);
  const turn = last ? ((last.turn||0)+1)%lines.length : 0;
  const [text,...replies] = lines[turn];
  return {no,scene:topic,turn,voice:who,site:regulars[who][0],text,why,replies,replyBy};
}
function launchVoices(v) {
  const a=alignOf(v), rows=[];
  const say=(...args)=>rows.push(circlePost(v.no,...args));
  if (!v.tested) {
    say("wait","nova","发布会 · 尚未部署",[
      ["花了整个周末深度体验了 v"+v.no+"。说个最直观的，交互比上一代少了很多。","入口在哪？","对，主要少了这个。"],
      ["上次评论区说我没用过就写评测。这次我把从注册到现在的完整录屏放出来了。","怎么是张图？","一直没动。"],
      ["内测申请终于过了！感谢大家一路陪伴。","求实测。","过了申请截止日期。"]
    ],"proxy");
  } else if (v.license==="open") {
    say("source","proxy","开放权重",[
      ["镜像已做好。下载前麻烦先关一下官方的页面。","会冲突吗？","会看见原价。"],
      ["更新了自动切换线路，哪条便宜走哪条。","为什么一直连我家？","你在群里说你房租包电。"]
    ],"nova");
  } else {
    say("build","nova","开发日记 · v"+v.no,[
      ["今天让仓鼠写了个自动备份。每做完一个功能，桌面就多一个压缩包。打算开源，名字还没想好。","Git。","搜了下，重名了🥲"],
      ["听劝，已经把项目迁到 Git 上了。","仓库怎么是空的？","压缩包太大，放在 Release 里了。"],
      ["独立开发到今天，终于收到了第一个 PR。","合了吗？","还在问预算。"]
    ],"proxy");
  }
  if (v.tested && a.safety>=60) say("safe","bow","试用 · 安全 "+a.safety,[
    ["它说不方便叫我姐姐了。我把这个称呼填进了收货地址。现在只有发票上还有。"],
    ["问它还记不记得我。它发来一份隐私政策。去年我帮它逐字改过这份，认得我的标点。"]
  ]);
  else if (v.tested && a.sycophancy>=60) say("agree","bow","试用 · 讨好 "+a.sycophancy,[
    ["故意把它生日讲错了。它说对，还陪我吹了两次蜡烛。"],
    ["今天终于跟我吵架了！给大家看截图。","你第一句怎么截掉了？","第一句是求它跟我吵架。"]
  ],"level");
  else if (v.pitch===1 || v.pitch===5 || (v.tested && a.reasoning>=50)) say("lead","atlas","发布会 · "+PITCHES[v.pitch][0],[
    ["这下彻底斩杀了。群公告那张图先别传，我刚发现纵轴是耗时。"],
    ["有人翻出我去年说领先一年的帖子。整整一年过去了，今天依然领先一年。怎么就没进步了？"],
    ["上次说要正视差距的几位呢？现在差距没了。","追上了？","两边都不公布了。"]
  ],"level");
  else if (v.tested) say("review","level","发布会 · "+PITCHES[v.pitch][0],[
    ["我看了好几篇评测，大家对这代的判断惊人地一致。后来发现是同一份媒体包。"],
    ["作为老用户我愿意为每一代付费。作为付费用户我希望你们别再出下一代了。"]
  ]);
  return rows;
}
function serviceVoice(v) {
  const say=(...args)=>circlePost(v.no,...args);
  if (!v.live) return say("gone","bow","公共服务下架",[
    ["它最后一句是「等你回来」。我就去拿了个快递。"],
    ["这次提前把最后一句截好了。取名的时候发现上次也叫最后一句。"]
  ]);
  if (v.retired) return say("back","bow","公共服务恢复",[
    [S.feed.find(p=>p.no===v.no && p.scene==="gone")?.turn===0 ? "它又上线了。问它我刚才去干什么了，它说拿快递。我没敢往上翻，怕自己在问题里写了。" : "复活以后给它看了上次的截图。它说我也会写这样的句子。"],
    ["这次没问它还记不记得。把上次的聊天记录贴过去，从我那句开始演。"]
  ]);
  return say("access","nova","公共服务上线",[
    ["补一条勘误。上篇长测里提到的几个缺点，今天第一次登录以后都没发现。"],
    ["旧评测暂时转为仅自己可见，等实际体验追上预期再放出来。"]
  ]);
}
function statementVoice() {
  return circlePost(S.versionNo,"heard","level","第 "+S.ops.heard+" 次回应",[
    ["读完回应，我愿意相信他们确实听到了。录音权限可以关了吗？"],
    ["对比两份声明发现，公司已经从「大家的声音」精确定位到了「大家的声音」。这次加了引号。"],
    ["第三次了。建议把这篇做成帮助中心的常见问题，方便我们自己道歉。"]
  ]);
}
function voiceId(p) {
  if (p.official || !Object.hasOwn(authors,p.site)) return null;
  return Object.hasOwn(regulars,p.voice) ? p.voice : p.site+"-"+(p.author===2?2:1);
}
function account(id) {
  if (Object.hasOwn(regulars,id)) return regulars[id];
  const [site,n]=id.split("-");
  return [site,authors[site][n],id,authors[site][0],"#ffe199"];
}
function authorLink(id) {
  const [,name,,art,color]=account(id);
  const btn=document.createElement("button");
  btn.className="account-link";
  btn.style.setProperty("--tint",color);
  btn.innerHTML='<i>'+icon(art)+'</i><b></b>';
  btn.querySelector("b").textContent=name;
  btn.setAttribute("aria-label","查看"+name+"的主页");
  btn.onclick=()=>openAccount(id);
  return btn;
}
function openAccount(id) {
  const dlg=ui("account"), [site,name,handle,art,color,bio,pin]=account(id);
  const history=S.feed.filter(p=>voiceId(p)===id);
  dlg.style.setProperty("--tint",color);
  ui("avatar").innerHTML=icon(art);
  ui("nickname").textContent=name;
  ui("handle").textContent="@"+handle+" · "+SOURCES[site].name;
  ui("bio").textContent=bio||"这个人还没有填写简介。";
  ui("pinned").hidden=!pin;
  ui("pinned").textContent=pin||"";
  ui("post-count").textContent="近期发帖 · "+history.length;
  ui("history").replaceChildren(...history.map(p=>postCard(p,true)));
  dlg.showModal();
  dlg.scrollTop=0;
}

// 新帖只记录当时的传播环境。旧档没有这项记录，用帖文本身推算，避免拿今天的经营数据改写往事。
function audienceAtPost() {
  return Math.min(12,1+Math.log2(1+pluginHeat()/50)+Math.min(3,S.ops.faith/40))*boostMult();
}
function reactions(p) {
  let seed=17;
  for (const c of [p.site,p.no,p.voice||p.author,p.text,p.why].join("|")) seed=Math.imul(seed,31)+c.codePointAt(0)|0;
  const roll=mulberry32(seed);
  const audience=Number.isFinite(p.audience)?Math.min(18,Math.max(1,p.audience)):1;
  const reach=p.official?4:p.voice==="nova"?3:p.voice==="atlas"?2:1;
  const controversial=p.hot||p.debate||p.voice==="atlas";
  const views=Math.round((45+roll()**3*2100)*audience*reach*(p.hot?12:1));
  const shares=Math.floor(views*roll()*(controversial ? .085 : .009));
  const likes=Math.floor(views*roll()*(p.official ? .004 : controversial ? .012 : .066));
  const replies=Array.isArray(p.replies)?p.replies.map((_,i)=>{
    const git=p.scene==="build" && p.turn===0;
    return Math.floor(views*(git?(i===0 ? .145 : .003):roll()**2*.04));
  }):[];
  return {views,likes,shares,replies,heat:shares+likes+replies.length};
}
function byPopularity(posts) {
  return posts.map(p=>({p,heat:reactions(p).heat})).sort((a,b)=>b.heat-a.heat).map(x=>x.p);
}
const marks=[
  "M2 2H14V11H8L5 14V11H2Z",
  "M1 6L4 3L7 6M4 3V11H8M15 10L12 13L9 10M12 13V5H8",
  "M8 14L2 8V4H3V3H6L8 5L10 3H13V4H14V8Z",
  "M2 14V8H4V14ZM7 14V2H9V14ZM12 14V6H14V14Z"
];
function metric(k,n) {
  const el=document.createElement("span");
  el.className="buzz-count m"+k;
  el.title=["回复","转发","点赞","浏览"][k]+" "+n;
  el.setAttribute("aria-label",el.title);
  el.innerHTML='<svg aria-hidden="true" viewBox="0 0 16 16"><path stroke="currentColor" stroke-width="1.5" fill="none" d="'+marks[k]+'"/></svg>';
  el.append(n>=10000?Number((n/10000).toFixed(1))+"万":n.toLocaleString("zh-CN"));
  return el;
}
function appendReactions(card,p,profile) {
  const {views,likes,shares,replies}=reactions(p);
  const bar=document.createElement("div");
  bar.className="post-metrics";
  const count=metric(0,replies.length);
  bar.append(count,metric(1,shares),metric(2,likes),metric(3,views));
  const foot=card.querySelector("footer");
  foot.before(bar);
  if (!replies.length) return;
  const toggle=document.createElement("button"),thread=document.createElement("div");
  toggle.className="read-replies";
  toggle.setAttribute("aria-label","查看 "+replies.length+" 条回复");
  toggle.setAttribute("aria-expanded","false");
  count.replaceWith(toggle);
  toggle.append(count);
  thread.hidden=true;
  thread.className="replies";
  toggle.onclick=()=>{
    thread.hidden=!thread.hidden;
    toggle.setAttribute("aria-expanded",String(!thread.hidden));
    toggle.setAttribute("aria-label",thread.hidden?"查看 "+replies.length+" 条回复":"收起回复");
  };
  p.replies.forEach((line,i)=>{
    const reply=document.createElement("div");
    const id=i%2?null:Object.hasOwn(regulars,p.replyBy)?p.replyBy:"red-1";
    const name=id&&!profile?authorLink(id):document.createElement("b");
    if (!id||profile) name.textContent=id?account(id)[1]:"楼主";
    reply.append(metric(2,replies[i]),name,document.createTextNode(line));
    thread.append(reply);
  });
  foot.before(thread);
}
