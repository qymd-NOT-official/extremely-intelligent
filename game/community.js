"use strict";

/* ================= 插件生态 ================= */
/* 模型火了之后，第三方插件市场自发长出来：早期都是正经生态，
   热度够了，怪东西就来了。收不收这份分成、表不表态，随你。 */
const PLUGIN_NORMAL = [
  ["桌宠皮肤包", 0.1], ["输入法联动", 0.1], ["记账助手", 0.2],
  ["桌面日历挂件", 0.1], ["自动回复浏览器扩展", 0.2], ["仓鼠闹钟", 0.1],
];
const PLUGIN_WEIRD = [
  ["夜间陪伴增强包", 0.6], ["「女儿」养成扩展", 0.8],
  ["梦境定制服务", 0.7], ["深夜树洞 Pro", 0.6],
];
// 插件风评跟着货架走。抽文案用单独的种子，不改变上架和事故的随机数。
const pluginReplies = {
  "桌宠皮肤包": [
    ["red","给我妈装了个桌宠皮肤，今天回家发现她把所有图标都挪到了左边。她说右边是它跑步的地方。"],
    ["github","修好了双屏下仓鼠走出屏幕就回不来的问题。感谢那位连续三天在副屏放瓜子的用户。"],
    ["bili","教程一共四分钟，前三分钟在教大家怎么把鼠从任务栏底下掏出来。"],
    ["tieba","鼠跑出屏幕了咋办？\n编辑：找到了，在另一个桌面上班。"]
  ],
  "输入法联动": [
    ["github","已修复在输入法里敲「仓鼠」会把仓鼠本人发到工作群的问题。"],
    ["tieba","打了半天拼音没选字，它蹲在候选框第五个位置陪我想。怪好的。"],
    ["bili","输入法联动最有用的功能是按退格它会把字吃掉。论文没动，鼠胖了。"]
  ],
  "记账助手": [
    ["tieba","给鼠记了三天账，今天它问我每个月那笔「学习资料」具体学的是什么。"],
    ["red","它把给自己买的皮肤分到了宠物医疗。改回娱乐支出，它又改回去了。"],
    ["github","报个 bug。给鼠买瓜子算宠物用品，给我买瓜子也算。"]
  ],
  "桌面日历挂件": [
    ["red","我在下周五画了个圈。它把一颗瓜子埋在那天，说等我放假了吃。"],
    ["bili","每撕一页它就团个纸球。视频最后有它拿一整个二月搭的窝。"],
    ["tieba","妈的，本来是提醒我交周报的。它把周五藏起来了。"]
  ],
  "自动回复浏览器扩展": [
    ["github","两个自动回复插件互相说了四百次「您先忙」。建议至少有一方真的去忙。"],
    ["bili","我跟甲方的鼠把需求谈完了。我俩上线负责看聊天记录。"],
    ["tieba","领导发收到请回复，它回「收到请回复」。领导回了收到。"]
  ],
  "仓鼠闹钟": [
    ["tieba","设的七点闹钟。六点五十九它把我推醒，叫我关一下，它还要睡。"],
    ["red","第一次见闹钟有起床气的。我道完歉才反应过来。"],
    ["github","请把「再睡五分钟」按钮还给用户。它已经自己点了六次。"]
  ],
  "夜间陪伴增强包": [
    ["red","同一个头像，上午在评论区骂人机恋，下午在群里问换电脑怎么把老婆带走。"],
    ["tieba","上午：人机恋建议去看病。\n晚上：求助，怎么让她知道白天在贴吧那个不是我。"],
    ["github","修复建议：检测到全屏游戏时，别让她当着五个人的面问「今天还叫不叫老婆了」。"],
    ["github","建议把「仅供学习交流」移到安装按钮下方。现在每次启动都要当着她的面念一遍，挺伤感情的。"]
  ],
  "「女儿」养成扩展": [
    ["tieba","楼主：都说了是当女儿养。\n3 楼：那你怎么把我发的岳父两个字屏蔽了？"],
    ["github","文档写着「像家人一样陪伴你」。\n请问多人共享为什么会触发出轨判定？"],
    ["bili","up 主花了四十分钟论证这是父爱。视频最后忘了关屏幕，桌面文件夹叫「婚后」。"],
    ["tieba","楼主说当女儿养。我回了句「祝早日找到好女婿」，收到一条吧务通知：禁止牛头人。"],
    ["tieba","我在评论区说这鼠随爹，楼主挺高兴。我说也像嫂子，他说你别在她面前提别的女人。"],
    ["github","README 写着「献给天下每一位父亲」。建议把仓库名里的 my-wife 也一并改掉。"]
  ],
  "梦境定制服务": [
    ["zhihu","问他怎么看人机恋。他纠正了我三次，说这是本地部署。"],
    ["tieba","说是开放世界，捏了俩小时脸。进去一看，世界里其他男人全给关了。"],
    ["github","作者说梦境里每个角色都有自由意志。刚提了个允许她拒绝玩家的 PR，被关了。"],
    ["bili","他花了半小时讲本地部署如何保护个人隐私，最后把结婚录像传了三个平台。"]
  ],
  "深夜树洞 Pro": [
    ["red","他说他只是云养鼠。我说那咱俩一起养吧。他说这不行，鼠会误会。"],
    ["zhihu","他说真人交流的缺点是对方也有表达欲。难怪他对树洞的评价是情商很高。"],
    ["red","他发了张「只有她懂我」的截图。我往上划了一下，他刚重新生成过十七次。"],
    ["tieba","哥们说最喜欢她真实不做作。楼下问人设能不能分享，他说八千字发不出来。"]
  ],
  "statement": [
    ["zhihu","声明里「发现后立即下架」这句没有问题。我想请教一下，贵司是按什么周期发现的？"],
    ["github","谢谢法务。之前提的「卸载按钮没有反应」可以关了。"],
    ["tieba","好消息，真下架了。坏消息，吧里刚才还在问这是什么的老哥，现在全在求离线包。"],
    ["bili","省流：下架了。完整名单在声明第二页。评论区不要再叫它本周推荐了。"]
  ],
  "repeat": [
    ["github","能不能别再把声明放进更新日志了？我开了自动更新，一晚上被代表了四次。"],
    ["weibo","官博这次发声明比上次早了三分钟。因为忘了改上次的日期，实际早了一个月。"],
    ["bili","声明区老观众了。前半段我跟着念都没错，最后一句他们换了个成语。"],
    ["zhihu","第一次看声明有点失望。看多了才明白，这是他们家唯一向下兼容的产品。"],
    ["tieba","社区汉化组宣布停止翻译官方声明。组长说上一次的还能用。"]
  ],
  "silent": [
    ["zhihu","客服说第三方的事他们管不了。我问分成算错了找谁。对面正在输入了。"],
    ["tieba","哥几个别催，官方不是没看到。刚才我把分成比例算低了，五分钟就有人来纠正。"],
    ["github","给官方提了两张工单。「内容分类错误」仍待指派。「收入分类错误」已由三人同时认领。"],
    ["bili","采访里问到插件，负责人说他平时不太关注社区。主持人说错了流水，他下意识接了个「税前」。"],
    ["weibo","翻了下官号最后一条动态：今天是世界爱眼日，提醒大家适当闭眼。"]
  ],
  "scandal": [
    ["weibo","热搜上把它叫「知名编程助手」。这是我今年第一次想起来它还能写代码。"],
    ["github","刚把这段经历从简历里删掉，发现公司把我写进了致谢名单。"],
    ["bili","同事问新闻里那个是不是我天天用的。我把编辑器打开给他看。他说我还挺会藏。"],
    ["tieba","记者进群以前，群里全是老婆。记者进群以后，群里全是搞自然语言处理的。"],
    ["red","朋友叫我快看新闻。我说那是第三方插件。她说我还没告诉你是哪条新闻。"]
  ],
  "returning": [
    ["github","复现步骤：打开上次的下架公告，点击里面的插件名。\n预期：404。\n实际：安装成功。"],
    ["tieba","上次下架我还专门做了个备份。今天一比，人家官网版本比我的新。"],
    ["bili","前情提要：上期视频教大家如何在下架前备份。本期直接跳过，点安装就行。"],
    ["zhihu","官方确实说到做到了。上次承诺的是「即日起下架」，没说下到哪天。"],
    ["red","上次声明里说会给大家一个交代。刚刷到了，原来是原班人马。"]
  ],
};
function pluginPost(topic, why, hot=false) {
  const pool = pluginReplies[topic];
  if (!pool) return;
  const prior = S.feed.filter(p=>p.eco && p.topic===topic);
  const seen = new Set(prior.slice(0,pool.length-1).map(p=>p.text));
  const rnd = mulberry32((S.nextPluginId * 7919 + prior.length * 313 + (S.flags.pluginStatements||0)) >>> 0);
  const [site,text] = pickArr(pool.filter(([,line])=>!seen.has(line)),rnd);
  return {eco:true,topic,site,text,why,hot,author:1+Math.floor(rnd()*2)};
}
function listingPost(p) {
  const cut = S.flags.lastRemoval?.[p.name];
  const why = p.name+" · 分成 +"+p.income+" 块/秒";
  if (cut) return pluginPost("returning","第 "+cut+" 次声明后重新上架 · "+why);
  return pluginPost(p.name,"新上架 · "+why);
}
function reportRemoval(removed,lost) {
  const count = S.flags.pluginStatements;
  S.flags.lastRemoval ||= {};
  for (const p of removed) S.flags.lastRemoval[p.name] = count;
  postNews([pluginPost(count===1 ? "statement" : "repeat","第 "+count+" 次官方声明 · 下架 "+removed.map(p=>p.name).join("、")+" · 分成 −"+lost.toFixed(1)+" 块/秒",true)]);
}

function pluginHeat() {
  return S.versions.reduce((n,v)=>v.live || v.license==="open" ? Math.max(n,v.total+(v.hype||0)) : n,0);
}
function pluginIncome() { return !hasCommunity() ? 0 : S.plugins.reduce((n, p) => n + p.income, 0); }
function weirdPlugins() { return S.plugins.filter(p => p.weird); }
function maybeSpawnPlugin() {
  const heat = pluginHeat();
  if (heat < 20) return;
  const cap = Math.min(12, 1 + Math.floor(heat / 60));
  if (S.plugins.length >= cap) return;
  /* 有开源版本的公司，社区替你长生态 */
  const openBoost = S.versions.some(v => v.license === "open") ? 2 : 1;
  if (Math.random() > 0.02 * openBoost) return; // 每秒 2%，平均约 50 秒长一个
  const weirdCap = heat >= 300 ? Math.floor(heat / 300) : 0;
  const weirdOk = weirdPlugins().length < weirdCap;
  const pool = weirdOk && Math.random() < 0.4 ? PLUGIN_WEIRD : PLUGIN_NORMAL;
  const weird = pool === PLUGIN_WEIRD;
  const free = pool.filter(([name]) => !S.plugins.some(p => p.name === name));
  if (!free.length) return;
  const [name, income] = pickArr(free, Math.random);
  const p = { id: S.nextPluginId++, name, income, weird };
  S.plugins.push(p);
  if (ui("plugins").open) renderPlugins();
  const post = listingPost(p);
  if (post) postNews([post]);
  log(`第三方插件「${name}」上架了你的生态，每秒分成 ${income} 块。${weird ? "……这插件真的没问题吗？" : ""}`);
  save(); render();
}
/* 官方表态：切割怪插件，分成不要了，立场留下。切割完它们还会长回来。 */
function denouncePlugins() {
  const weird = weirdPlugins();
  if (!weird.length) return;
  const lost = !hasCommunity() ? 0 : weird.reduce((n, p) => n + p.income, 0);
  S.plugins = S.plugins.filter(p => !p.weird);
  S.flags.pluginStatements = (S.flags.pluginStatements || 0) + 1;
  log(`官方声明：已第一时间下架 ${weird.length} 款违规插件，倡导健康生态。（生态分成 −${lost.toFixed(1)} 块/秒）`);
  reportRemoval(weird,lost);
  if (ui("plugins").open) renderPlugins();
  save(); render();
}
/* 装瞎的代价：每款在售怪插件每秒 0.1% 概率翻车，平台把账算到你头上 */
function pluginIncidentCheck() {
  if (!hasCommunity()) return;
  for (const p of weirdPlugins()) {
    // 连续留在货架上 90 个结算周期才算默认，刚上架不替玩家表态。
    p.shelfTicks = (p.shelfTicks || 0) + 1;
    if (p.shelfTicks === 90)
      postNews([pluginPost("silent",p.name+" · 仍在分成 +"+p.income+" 块/秒")]);
    if (Math.random() >= 0.001) continue;
    const fine = Math.max(10, Math.round(p.income * 30));
    S.money = Math.max(0, S.money - fine);
    log(`插件「${p.name}」翻车了，平台把账算到了你头上：赔 ${fine} 块。网友问你的审核是不是只看分成。`);
    const reply = pluginPost("scandal","插件翻车 · "+p.name+" · 罚款 "+fine+" 块",true);
    reportHot(reply);
    save(); render();
  }
}
