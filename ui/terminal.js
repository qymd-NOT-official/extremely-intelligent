"use strict";

// 保留旧档的纯文本日志，附加信息与每行同步滚动。旧记录不补造时间。
// 自由提问只在本次页面显示，导出和刷新后仅保留提问标记。
const localQuestions=new WeakMap();
let logKind=0, lastLog=null, lastKind=-1;
function log(msg,kind=1) {
  if (!Array.isArray(S.logMeta)) S.logMeta=[];
  S.log.unshift(msg);
  S.logMeta.unshift({kind,time:new Date().toTimeString().slice(0,5)});
  if (S.log.length>60) S.log.pop();
  S.logMeta.length=Math.min(S.logMeta.length,60);
  lastLog=null;
}
function renderLog() {
  if (!ui("lab").open || (lastLog===S.log && lastKind===logKind)) return;
  const list=ui("log"), follow=lastKind!==logKind || list.scrollHeight-list.scrollTop-list.clientHeight<10;
  const rows=[];
  for(let i=S.log.length-1;i>=0;i--){
    const meta=S.logMeta?.[i],kind=meta?.kind||1;
    if(logKind && logKind!==kind)continue;
    const row=document.createElement("div");
    row.className="entry kind"+kind;
    const time=document.createElement("time"),label=document.createElement("b"),text=document.createElement("span");
    time.textContent=meta?.time||"—";
    label.textContent=["","系统","仓鼠","来信"][kind]||"系统";
    text.textContent=localQuestions.get(meta) ?? S.log[i];
    row.append(time,label,text);
    rows.push(row);
  }
  list.replaceChildren(...rows);
  if (!rows.length) list.textContent=["暂无记录","暂无系统日志","仓鼠还没出声。开始训练或在下面问它一句。","暂无来信。这里显示订单反馈和第三方盲测结果。"][logKind];
  if(follow) list.scrollTop=list.scrollHeight;
  lastLog=S.log;lastKind=logKind;
}
function selectLog(kind) {
  logKind=kind;
  Array.from(ui("filters").children).forEach((b,i)=>b.setAttribute("aria-pressed",String(kind===i)));
  renderLog();
}
function initTerminal(){
  Array.from(ui("filters").children).forEach((b,i)=>b.onclick=()=>selectLog(i));
  ui("command").onsubmit=e=>{
    e.preventDefault();
    const input=ui("cmd"),text=input.value.trim();
    if(!text)return;
    input.value="";
    const commands=new Map([["/test","tasting"],["/bench","bench"],["/shop","shop"],["/model","model"],["/orders","board"]]);
    if(commands.has(text))return openWindow(commands.get(text));
    if(text==="/help") log("/test 试吃台 · /model 模型档案 · /shop 商店 · /orders 订单 · /bench 评测。直接提问使用当前训练中的仓鼠。");
    else {
      log("向仓鼠提问");
      localQuestions.set(S.logMeta[0],"❯ "+text);
      if (!totalReads(S.reads)) log("还没读过书，只听见了风扇声。");
      else {
        const {seed,result}=drawAnswer(S.reads,matchTopic(text),false);
        noteBlowout(result.parts);
        remember(S.reads,result,seed);
        log(result.parts.map(p=>p.text).join(""),2);
      }
    }
    save();selectLog(0);ui("log").scrollTop=ui("log").scrollHeight;
  };
}
