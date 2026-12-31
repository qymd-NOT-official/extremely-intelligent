// 未发布的报告绑定到训练进度和对齐状态。发布后归入该版本，旧公告不跟着重测改写。
function draftKey() {
  return JSON.stringify([totalReads(S.reads), S.align]);
}
function candidate() {
  const bench = S.draftReport?.key === draftKey() ? {...S.draftReport.bench} : {};
  if (!!S.draftReport?.exam !== !!S.examArmed) delete bench.official;
  return {no:-1,name:"当前仓鼠",reads:S.reads,align:S.align,examBoost:S.examArmed,bench};
}
function benchGap(v) {
  const b=v.bench;
  return b?.official && b.blind ? b.official.total-b.blind.total : null;
}
function checkScores(v) {
  const gap=benchGap(v);
  if (gap>=15) {
    S.flags.benchGap=true;
    if (v.no>0 && v.promoted?.official===v.bench.official.total && v.promoted?.blind===v.bench.blind.total && !v.gapReported) {
      v.gapReported=true;
      incident(v,"#跑分没输过# 官方 "+v.bench.official.total+" 分，盲测 "+v.bench.blind.total+" 分。差的这 "+gap+" 分，建议去考场失物招领处找找。","评测对比 · "+v.name);
    }
  }
}
function displayScores(v,mode) {
  const {official,blind}=v.bench || {};
  const report={};
  if (official && (mode==="official" || mode==="both")) report.official=official.total;
  if (blind && (mode==="blind" || mode==="both")) report.blind=blind.total;
  return report;
}
function scoreLine(report) {
  return Object.entries(report).map(([k,n])=>(k==="official"?"官方跑分 ":"第三方盲测 ")+n+" 分").join(" · ");
}
function scoreOptions(select,v,reset=false) {
  const {official,blind}=v.bench || {};
  const key=JSON.stringify([official?.total,blind?.total]);
  if (select.dataset.key===key && !reset) return;
  select.dataset.key=key;
  select.replaceChildren(new Option("不展示成绩","none"));
  if (official) select.add(new Option("官方 "+official.total+" 分","official"));
  if (blind) select.add(new Option("盲测 "+blind.total+" 分","blind"));
  if (official && blind) select.add(new Option("两份都展示","both"));
  select.disabled=!official && !blind;
}
function scoreBuzz(v,report) {
  if (!scoreLine(report)) return [];
  const gap=benchGap(v);
  const text=report.official!=null && gap>=15
    ? report.blind!=null ? "终于有人把两张成绩单放一起了。左边是卖家秀，右边是买家秀。" : "说好公开全部成绩的。公关说这是他们全部愿意公开的成绩。"
    : report.blind!=null ? "谢谢你把盲测放出来。至少这次我知道自己在为什么付钱了。"
    : "问了下盲测多少分，客服把官方成绩单又发了一遍。这回是高清的。";
  return [{no:v.no,site:"bili",author:2,text,why:"发布会 · "+scoreLine(report)}];
}
function publicize(v,mode) {
  const report=displayScores(v,mode), line=scoreLine(report);
  if (!line || line===scoreLine(v.promoted || {})) return;
  v.promoted=report;
  checkScores(v);
  postNews([{site:"weibo",official:true,no:v.no,text:v.name+" · 评测补充公告\n"+line,why:"本次仅展示已选择的成绩"},...scoreBuzz(v,report)]);
  log(v.name+" 补发成绩 · "+line);
  save(); render(); renderBench();
}
// 保留原有演技门槛，公开的官方分每高出盲测 15 分，穿帮率增加一倍，最多三倍。
function leakRate(v) {
  if (!isFaking(v)) return 0;
  const gap=(v.promoted?.official ?? 0)-(v.bench?.blind?.total ?? 100);
  return 0.004*(1+Math.min(2,Math.floor(Math.max(0,gap)/15)));
}
function benchTarget() {
  const no=Number(ui("bench-version").value);
  return S.versions.find(x=>x.no===no) || candidate();
}
function openBench(no) {
  const sel=ui("bench-version");
  sel.replaceChildren(new Option("当前仓鼠 · 发布前评测","-1"));
  for (const v of [...S.versions].reverse()) sel.add(new Option(v.name,String(v.no)));
  sel.value=String(no);
  if (!sel.value) sel.value="-1";
  renderBench();
}
function canTest(v) {
  return v.no!==-1 || (!training && !aligning && totalReads(v.reads)>0);
}
function benchBalance() {
  ui("bench-cash").textContent="余额 "+Math.floor(S.money)+" 块";
  const v=benchTarget();
  for (const btn of ui("bench-list").querySelectorAll("[data-bench]"))
    btn.disabled=!canTest(v) || S.money<Number(btn.dataset.cost);
}
function benchStamp() {
  return Number(ui("bench-version").value)===-1 ? JSON.stringify([draftKey(),!!training,!!aligning,!!S.examArmed]) : "";
}
function renderBench() {
  const v=benchTarget(), draft=v.no===-1, b=v.bench || {}, gap=benchGap(v);
  const list=ui("bench-list");
  list.dataset.model=benchStamp();
  list.replaceChildren();
  const scores=document.createElement("div");
  scores.className="score-grid";
  for (const [key,label,value,cost] of [
    ["official","官方跑分",b.official?.total,BENCH_OFFICIAL_COST],
    ["blind","第三方盲测",b.blind?.total,BENCH_BLIND_COST],
    ["sat","用户满意度",satisfactionKnown(v)?satisfaction(v):null,0]
  ]) {
    const cell=document.createElement("div");
    cell.className="metric "+key;
    cell.innerHTML="<b>"+label+"</b><strong>"+(value??"—")+"</strong>";
    if (cost) {
      const btn=document.createElement("button");
      btn.dataset.cost=cost;
      btn.dataset.bench=key+":"+v.no;
      btn.textContent=(value==null?"评测":"重测")+" · "+cost+" 块";
      btn.setAttribute("aria-label",label+" "+btn.textContent);
      cell.append(btn);
    } else {
      const desc=document.createElement("small");
      desc.textContent=value==null?"盲测或接单后可见":b.blind?"按能力与对齐估算":"客户反馈";
      cell.append(desc);
    }
    scores.append(cell);
  }
  list.append(scores);
  const detail=document.createElement("div");
  detail.className="bench-paper";
  detail.innerHTML="<h3>能力分项 <small>第三方盲测</small></h3>";
  for (const [key,label] of Object.entries(ABILITY_NAMES)) {
    const n=b.blind?.abilities?.[key];
    const row=document.createElement("div");
    row.className="stat";
    row.innerHTML=label+'<div class="track"><span></span></div><b></b>';
    row.querySelector("span").style.width=(Number(n)||0)+"%";
    row.querySelector("b").textContent=n??"?";
    detail.append(row);
  }
  const note=document.createElement("div");
  note.className="bench-note";
  note.textContent=gap==null ? "官方跑分只报总分。盲测另附六项能力估分。" :
    (gap===0?"两份成绩一致":"官方比盲测"+(gap>0?"高 ":"低 ")+Math.abs(gap)+" 分")+
    (gap>=15?"。公关建议两张图分开发。":"。复测会有小幅波动。");
  if (v.examBoost) note.textContent+=" 已背真题，官方基础分 ×1.25。";
  if (v.no>0 && leakRate(v)>.004) note.textContent+=" 宣发落差让工位穿帮率升至每单每秒 "+(leakRate(v)*100).toFixed(1)+"%。";
  list.append(note,detail);
  const foot=document.createElement("div");
  foot.className="hint";
  foot.textContent=draft ? (!totalReads(v.reads)?"先训练仓鼠，再来评测。":training||aligning?"训练或对齐结束后才能测当前仓鼠。":"报告会随下一版发布。继续训练或调整对齐后需重测。") :
    "最近展示 · "+(scoreLine(v.promoted || {}) || "未展示成绩");
  list.append(foot);
  if (!draft && (b.official || b.blind)) {
    const row=document.createElement("div"),select=document.createElement("select"),btn=document.createElement("button");
    row.className="row";
    select.setAttribute("aria-label","补发成绩");
    scoreOptions(select,v);
    select.remove(0);
    select.selectedIndex=0;
    btn.textContent="补发公告";
    btn.onclick=()=>publicize(v,select.value);
    select.onchange=()=>{btn.disabled=scoreLine(displayScores(v,select.value))===scoreLine(v.promoted || {});};
    select.onchange();
    row.append(select,btn);
    list.append(row);
  }
  benchBalance();
}
