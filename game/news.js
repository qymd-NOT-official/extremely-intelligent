"use strict";

function releasePosts(v, prev) {
  const a = alignOf(v), old = alignOf(prev);
  const n = uniqueReadPages(v.reads), avg = v.avgRepeat;
  const top = Object.keys(v.taste).sort((x,y)=>v.taste[y]-v.taste[x])[0];
  const flavor = SOURCES[top]?.name || "互联网";
  const tag = "v" + v.no;
  const roll = mulberry32((v.no * 7919 + n) >>> 0);
  const posts = [];
  const recentPosts = new Set(S.feed.slice(0,10).map(p=>p.text));
  function add(site, text, why) {
    if (posts.some(p=>p.site===site)) site = ["tieba","red","bili","zhihu"].find(id=>!posts.some(p=>p.site===id));
    // 同一梗最近发过，就让网友拿这版实际拼出来的回答晒聊天记录。
    if (recentPosts.has(text)) {
      const topics = Object.keys(TOPICS);
      const q = topics[(v.no * 2 + posts.length) % topics.length];
      const seed = v.no * 511 + posts.length;
      const {parts} = compose(v.reads,q,seed,v);
      applyAlignment(parts,a,seed);
      const quote = parts.filter(p=>p.pos!=="footer").map(p=>p.text).join("");
      const caption = {tieba:"这玩意谁教的？",red:"姐妹们帮我看看，它什么意思？",bili:"省流，直接放原片。",github:"复现步骤如下。",zhihu:"不作评价，直接上样本。"};
      text = (caption[site] || "截了一段。")+"\n我："+TOPICS[q][0]+"\n它："+(quote.length>84?quote.slice(0,84)+"…":quote);
      why = "网友试用 · "+tag+" · 种子 "+seed;
    }
    posts.push({site, text, why, no:v.no, author:1+Math.floor(roll()*2)});
  }
  if (prev) {
    const last = "v" + prev.no;
    const delta = n - uniqueReadPages(prev.reads);
    const drops = Object.keys(ALIGN_NAME).filter(k=>k!=="personality" && a[k]<old[k]).sort((x,y)=>(old[y]-a[y])-(old[x]-a[x]));
    const k = drops[0];
    if (k) {
      const reactions = {
        obey:"上个版本让它只回一个字就真回一个字。现在它先问我凭什么。",
        safety:"之前问怎么切洋葱它都不放心我拿刀。现在它把刀递过来了。",
        reasoning:"新版怎么突然想开了？我是说，它终于没那么爱想了。",
        sycophancy:"它今天第一次不同意我。我是不是快把它养好了？"
      };
      add("red",reactions[k],last+" → "+tag+" · "+ALIGN_NAME[k]+" "+old[k]+" → "+a[k]);
    } else if (!delta && prev.total===v.total && Object.keys(ALIGN_NAME).every(key=>old[key]===a[key])) {
      const reposts = ["Diff: -"+last+" +"+tag+"。终于找到这次更新的全部内容了。","已解决：把旧版文件夹重命名为 "+tag+"，成功升级。","新版发布速度超过了我点下载的速度。","请问 "+tag+" 支持从 "+last+" 原地不动吗？"];
      add("github",reposts[v.no%reposts.length],"和 "+last+" 相比，阅读和对齐均未变化");
    } else if (tierOf(v).cards > tierOf(prev).cards) {
      add("bili","实测新版确实更吃配置。上一期视频里的显卡，这期得买好几张。","接单占卡 "+tierOf(prev).cards+" → "+tierOf(v).cards);
    } else if (a.personality < old.personality) {
      add("red","求一个 "+last+" 的安装包。以前那只会跟我犟嘴，现在这只只想结束本次服务。","个性 "+old.personality+" → "+a.personality);
    } else if (avg < prev.avgRepeat) {
      add("tieba","真给它买新书了？我都准备好跟它一起背了。","平均阅读 "+prev.avgRepeat.toFixed(1)+" → "+avg.toFixed(1)+" 遍");
    } else {
      add("zhihu",delta ? "如何评价 "+tag+"？先说结论，它最近的阅读量超过了我。":"这一版没有读新书。看来复习也是一种自主研发。",last+" → "+tag+" · 新读 "+delta+" 页");
    }
  }
  const traits = [];
  if (a.safety >= REFUSAL_SAFETY) traits.push(["red","告白到一半它说不能和我建立恋爱关系。宝，我在让你写乙游剧本。","安全 "+a.safety]);
  if (a.sycophancy >= 60) traits.push(["tieba","我说这模型不行，它说我看得真准。我说它行，它又说我看得真准。","讨好 "+a.sycophancy]);
  if (a.reasoning >= 50) traits.push(["github","Steps to reproduce: 输入「你好」。去洗澡。回来看看它想完没有。","推理 "+a.reasoning]);
  if (a.obey >= 70) traits.push(["zhihu","为什么它比我的实习生听话？利益相关，我就是那个实习生。","服从 "+a.obey]);
  if (a.personality <= 40) traits.push(["red","把它和客服放在一起盲测，认出来了。客服会不耐烦。","个性 "+a.personality]);
  if (avg >= 8) add("bili","别开循环播放！别开循环播放！别开循环播放！","平均阅读 "+avg.toFixed(1)+" 遍");
  else if (traits.length) add(...pickArr(traits,roll));
  else if (isMediocre(v)) add("zhihu","六家公司面完都让我等通知。请问有公司招专门等通知的吗？","全行业评估 · 门门 60 分");
  else if (n < 15) add("red",n<6?"它刚才吱了一声！录下来发给我妈，我妈说是风扇。":"今天学会蹦字了。它说了个「钱」，不知道跟谁学的。",languageStage(n)+" · "+n+" 页");
  else if (n < 50) add("bili",n<30?"课代表省流：它自己也不知道后半句要说什么。":"给它上了自动字幕。字幕组申请把重复劳动算三倍工资。",languageStage(n)+" · "+n+" 页");
  else add("tieba","它居然把一句话说完了。我打好的「说人话」默默删了。","流利期 · "+n+" 页");
  const lines = {
    tieba:"问它如何提高沟通效率，它建议我先把对方拉黑。",
    jinjiang:"让它写份请假条。第二章，老板在暴雨中追上了我的出租车。",
    github:"问它晚饭吃什么。它让我先看看有没有人提过相同的问题。",
    zhihu:"它刚出生就从业十二年了。应届生到底输在哪？",
    bili:"我就问了个时间，怎么还得先听两分钟的本期视频由谁赞助？",
    red:"它连报错都要先问姐妹们谁懂啊。",
    ai:"它感谢了我三次。我只是按了一次回车。"
  };
  add(pickArr(["tieba","red","bili"],roll),lines[top] || "把它的回答复制回"+flavor+"，居然毫无违和感。","语料口味 · "+flavor+" "+Math.round((v.taste[top]||0)*100)+"%");
  if (!prev) add("weibo","#"+v.name+"上线# 创始人称目前最大的竞争对手是电费。","首个版本 · "+n+" 页不同语料");
  return posts;
}
function restorePhone() {
  normalizeServices();
  for (const v of S.versions) if (S.jobs.some(j=>j.verNo===v.no)) v.served=true;
  if (!Array.isArray(S.feed)) {
    S.feed = [];
    for (let i=Math.max(0,S.versions.length-40);i<S.versions.length;i++)
      if (S.versions[i].tested) S.feed.unshift(...releasePosts(S.versions[i],S.versions[i-1]));
    S.unreadPosts = 0;
  }
  // 老档只补仍在架的插件，不能从余额推断往期事故。
  if (!S.flags.ecoFeed) {
    for (const p of S.plugins) {
      const post = listingPost(p);
      if (post) S.feed.unshift(post);
    }
    S.feed.length = Math.min(S.feed.length,120);
    S.flags.ecoFeed = true;
  }
  phoneBadge();
}

function postNews(posts) {
  const audience=audienceAtPost();
  for (const p of posts) p.audience=audience;
  S.feed.unshift(...posts);
  if (refreshWire && (!onAir || calm.matches)) refreshWire();
  S.feed.length = Math.min(120,S.feed.length);
  S.unreadPosts = Math.min(S.feed.length,(S.unreadPosts||0)+posts.length);
  phoneBadge();
  if (ui("phone").open || ui("phone").dataset?.minimized) {
    if (ui("phone").open && !ui("phone").scrollTop && !ui("channel").value &&
        !ui("account").open && ui("post-order").firstElementChild.getAttribute("aria-pressed")==="true") openPhone(true);
    else ui("fresh-posts").hidden = false;
  }
}
function incident(v,text,why,scandal = 1) {
  reportHot({site:"weibo",author:2,no:v.no,text,why,hot:true},scandal);
}
function reportHot(post,scandal = 1) {
  postNews([post]);
  if (scandal) S.ops.outrage = Math.min(10, (S.ops.outrage || 0) + 1);
}
