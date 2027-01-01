"use strict";

/* ================= 存档导入导出 ================= */
function resetConsent() {
  ui("erase-ok").checked=false;
  ui("erase-save").disabled=true;
  ui("erase-error").textContent="";
}
function initSaves() {
  const clear=()=>{ui("restart").open=false;resetConsent();};
  ui("saves").onclose=clear;
  ui("restart").ontoggle=resetConsent;
  ui("keep-save").onclick=clear;
  ui("erase-ok").onchange=()=>{ui("erase-save").disabled=!ui("erase-ok").checked;};
  ui("erase-save").onclick=()=>{
    if (!ui("restart").open || !ui("erase-ok").checked) return;
    try {
      if (restartGame()) return location.reload();
      ui("erase-error").textContent="其他页面已重开，请刷新后查看。";
    } catch {
      ui("erase-error").textContent="无法写入新存档，本次未重开。请先导出备份。";
    }
  };
  window.addEventListener("storage",e=>{
    if (e.key===SAVE_KEY && e.newValue && currentRun()!==runId) location.reload();
  });
}
function exportSave() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "extremely-intelligent-save.json";
  a.click();
  URL.revokeObjectURL(a.href);
}
function importSave(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const data = JSON.parse(rd.result);
      if (typeof data.money !== "number" || !data.corpus) throw new Error("bad save");
      S = Object.assign(freshState(), data, {runId});
      ui("saves").close();
      restorePhone();
      restoreMedals();
      training = null; aligning = null; lastAsk = null; previousSeed = null;
      resetProgress();
      for (const sel of document.querySelectorAll(".cmp select")) sel.dataset.rebuild = "1";
      save(); render(); resetQuestion(); refreshWire();
      selectLog(0);openPhone(true);ui("cmd").value="";
      toast("存档已导入");
    } catch (e) { toast("存档文件读不懂，它可能来自另一个宇宙"); }
  };
  rd.readAsText(file);
}
