"use strict";

function setupDesk() {
  for (const [key,label,color] of axes) {
    const row = document.createElement("div");
    row.className = "stat";
    row.id = "axis-"+key;
    row.style.setProperty("--fill",color);
    row.innerHTML = label + '<div class="track"><span></span></div><b></b>';
    ui("align-stats").append(row);
  }
  for (const id of ["versions","hire"]) ui(id).onchange = e => {
    S.selVersion = Number(e.target.value);
    clearAnswer();
    save(); render();
  };
  ui("btn-denounce").onclick = denouncePlugins;
  ui("btn-opensource").onclick = opensourceVersion;
  for (const b of document.querySelectorAll("[data-close]")) b.onclick = () => b.closest("dialog").close();
  for (const dlg of document.querySelectorAll("dialog")) dlg.onclick = e => {
    if (!dlg.matches(":modal") || e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  };
  ui("back-to-lab").onclick = () => {
    ui("letter").close();
    ui("board").close();
    S.selVersion = -1;
    clearAnswer(); save(); render();
    openWindow("lab");ui("keyboard").focus();
  };
  for (const id of ["keyboard","pet"]) ui(id).onclick = () => clickKeyboard(ui(id));
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || document.querySelector("dialog:modal") || !ui("lab").open || !ui("programs").hidden) return;
    const onKey = e.target === ui("keyboard") || e.target === ui("pet");
    if (!onKey && e.target !== document.body && e.target !== document.documentElement) return;
    if (e.key.length !== 1 && !/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|Space)$/.test(e.code)) return;
    e.preventDefault();
    if (!e.repeat) clickKeyboard(onKey ? e.target : ui("keyboard"));
  });
}

/* ================= 初始化 ================= */
function init() {
  load();
  restorePhone();
  restoreMedals();
  ui("channel").onchange = ()=>readPhone();
  Array.from(ui("post-order").children).forEach((tab,i)=>{
    tab.onclick=()=>{ setPostOrder(i===1); readPhone(); };
  });
  ui("older").onclick = morePosts;
  ui("fresh-posts").onclick = ()=>openPhone();
  ui("ops-list").addEventListener("click", e => {
    const btn = e.target.closest("button[data-action]");
    if (!btn || btn.disabled) return;
    const run = { traffic: buyTraffic, prophecy: issueProphecy, charter: issueCharter,
      welfare: welfareReport, heresy: judgeHeresy, indulgence: sellIndulgence, dead: playDead }[btn.dataset.action];
    if (run) run();
    renderOps();
  });
  ui("btn-exam").addEventListener("click", buyExam);
  ui("bench-version").onchange=renderBench;
  ui("pretest").onclick=()=>{ openBench(-1); ui("bench").showModal(); };
  ui("bench").onclose=()=>{ if (ui("launch").open) previewLaunch(); };
  ui("bench-list").addEventListener("click", e => {
    const b = e.target.closest("button[data-bench]");
    if (!b || b.disabled) return;
    const [kind, no] = b.dataset.bench.split(":");
    runBench(Number(no), kind);
  });
  initShop();
  const alignRow = document.getElementById("align-row");
  for (const c of Object.keys(COURSES)) {
    const b = document.createElement("button");
    b.dataset.course = c;
    b.addEventListener("click", () => {
      if (aligning && aligning.course === c) {
        aligning = null;
        log("对齐提前结束。标注员的工资实实在在花出去了，别的什么也没留下。");
        save(); render();
      } else {
        startAlign(c);
      }
    });
    alignRow.appendChild(b);
  }
  const input = document.getElementById("prompt");
  const qsel = document.getElementById("question-sel");
  for (const [key,[question]] of Object.entries(TOPICS))
    qsel.add(new Option(question,key));
  for (const [key,topic] of Object.entries(EXTRA_TOPICS))
    qsel.add(new Option(topic.name,key));
  qsel.add(new Option("自由提问","custom"));
  resetQuestion();
  qsel.onchange = () => {
    if (qsel.value === "custom") {
      input.value = "";
      clearAnswer();
      input.focus();
      return;
    }
    S.question = qsel.value;
    resetQuestion();
    save();
  };
  input.oninput = () => {
    qsel.value = "custom";
    clearAnswer();
  };
  input.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) askModel(false); };

  setupDesk();
  initGuide();
  initSaves();
  document.getElementById("btn-buy-card").addEventListener("click", buyCard);
  document.getElementById("btn-train").addEventListener("click", () => {
    if (training) {
      training = null;
      resetProgress();
      log("提前停训。读过的页不会白读。");
      save(); render();
    } else {
      startTrain();
    }
  });
  initLaunch();
  document.getElementById("btn-rename").addEventListener("click", () => {
    const name = prompt("给仓鼠改个名字：", S.modelName);
    if (name && name.trim()) { S.modelName = name.trim().slice(0, 12); save(); render(); }
  });
  document.getElementById("btn-ask").addEventListener("click", () => askModel(false));
  document.getElementById("btn-again").addEventListener("click", () => askModel(true));
  document.getElementById("comparison").addEventListener("toggle", e => {
    if (e.target.open) renderCompare();
  });
  document.getElementById("cmp-a").addEventListener("change", () => renderCompare());
  document.getElementById("cmp-b").addEventListener("change", () => renderCompare());
  document.getElementById("btn-export").addEventListener("click", exportSave);
  document.getElementById("btn-import").addEventListener("click", () => document.getElementById("import-file").click());
  document.getElementById("import-file").addEventListener("change", e => {
    if (e.target.files[0]) importSave(e.target.files[0]);
    e.target.value = "";
  });

  /* 起名：不拦启动，默认「仓鼠」，想改名自己点 */
  if (!S.named) {
    if (!S.totalClicks && !S.cards && !S.versions.length && S.guide == null) S.guide=true;
    S.named = true;
    log(`你好，${S.modelName}。敲一下键盘，赚 1 块钱。`);
    save();
  }
  initTerminal();
  initDesktop();
  render();
  startWire();
  setInterval(tick, 1000);
}
init();
