"use strict";

/* 本地动态只在发版或事故发生时写入，打开手机不重抽。 */
const authors = {
  tieba:["game","键盘批发部","鼠吧十年老粉"],
  zhihu:["graph","不愿透露姓名的甲方","前大厂标注员"],
  github:["terminal","bug-feeder","works-on-my-pc"],
  red:["heart","一口布丁","打工鼠饲养员"],
  weibo:["bolt","鼠圈观察","机房那点事"],
  bili:["headset","显卡测评室","三连再走"]
};

function phoneBadge() {
  const badge = ui("buzz");
  badge.classList.toggle("new", !!S.unreadPosts);
  badge.textContent = S.unreadPosts ? "● "+S.unreadPosts+" 条新动态" : S.feed.length ? "网上都在说什么" : "等待首次发布";
}

let phoneView = [], shownPosts = 0;
function postCard(p,profile=false) {
    const [art] = authors[p.site];
    const card = document.createElement("article");
    card.className = p.hot ? "post hot" : "post";
    card.innerHTML = `<div class="byline">${p.official && !profile ? `<i>${icon(art)}</i><b>仓鼠官方</b>` : ""}<span class="src-tag src-${p.site}">${SOURCES[p.site].name}</span><small></small></div><p></p><footer></footer>`;
    card.querySelector("small").textContent = (p.hot?"热搜 · ":"")+(p.eco?"社区生态":p.no?"v"+p.no:"公司动态");
    if (p.official) {
      card.classList.add("official");
      card.querySelector(".src-tag").textContent = "公告";
    }
    const by=card.querySelector(".byline");
    if (!profile && !p.official) by.prepend(authorLink(voiceId(p)));
    card.querySelector("p").textContent = p.text;
    appendReactions(card,p,profile);
    card.querySelector("footer").textContent = p.why;
    return card;
}
function morePosts() {
  const list=ui("timeline");
  for (const p of phoneView.slice(shownPosts,shownPosts+12)) {
    if (p && Object.hasOwn(authors,p.site)) list.append(postCard(p));
  }
  shownPosts += 12;
  ui("older").hidden = shownPosts >= phoneView.length;
}
function readPhone(preview=false) {
  const filter = ui("channel").value;
  phoneView = S.feed.filter(p=>!filter || (p.eco ? "eco" : String(p.no))===filter);
  if (ui("post-order").lastElementChild.getAttribute("aria-pressed")==="true") phoneView=byPopularity(phoneView);
  shownPosts = 0;
  ui("timeline").replaceChildren();
  if (!phoneView.length) ui("timeline").innerHTML = '<div class="quiet"><i>'+icon("chat")+'</i><b>还没有人讨论你的仓鼠</b><br>先发布一个版本，再来刷手机。</div>';
  morePosts();
  ui("phone").scrollTop = 0;
  if (!filter) ui("fresh-posts").hidden = true;
  if (!preview) acknowledgePhone();
}
function acknowledgePhone() {
  if (!ui("channel").value && ui("fresh-posts").hidden && S.unreadPosts) {
    S.unreadPosts = 0;
    ui("fresh-posts").hidden = true;
    phoneBadge();
    save();
  }
}
function setPostOrder(hot) {
  const tabs=ui("post-order");
  tabs.firstElementChild.setAttribute("aria-pressed",String(!hot));
  tabs.lastElementChild.setAttribute("aria-pressed",String(hot));
}
function openPhone(preview=false) {
  setPostOrder(false);
  const channel=ui("channel");
  channel.replaceChildren(new Option("全部动态",""));
  if (S.feed.some(p=>p.eco)) channel.add(new Option("社区生态","eco"));
  if (S.feed.some(p=>!p.eco && p.no===0)) channel.add(new Option("公司动态","0"));
  for (const no of [...new Set(S.feed.filter(p=>!p.eco && p.no).map(p=>p.no))].sort((a,b)=>b-a))
    channel.add(new Option(S.versions.find(v=>v.no===no)?.name || "v"+no,String(no)));
  readPhone(preview);
}
