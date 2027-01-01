"use strict";

function renderOrders() {
  const obox = document.getElementById("orders");
  // 收入每秒更新，保持订单按钮焦点和滚动位置。
  const state = JSON.stringify([S.selVersion, idleCards(), S.jobs, S.selVersion === -1 && [totalReads(S.reads), S.align]]);
  if (obox.dataset.state === state && obox._versions === S.versions) return;
  obox.dataset.state = state;
  obox._versions = S.versions;
  obox.innerHTML = "";
  const selV = S.versions.find(x => x.no === S.selVersion);
  const preview = selV || { reads:S.reads, align:S.align, ...snapshotFeatures(S.reads) };
  if (selV && isMediocre(selV)) {
    const banner = document.createElement("div");
    banner.className = "order";
    banner.innerHTML = `<div class="desc" style="grid-column:1/-1">全行业评估：高不成低不就，门门 60 分。</div>`;
    obox.appendChild(banner);
  }
  for (const o of ORDERS) {
    const active = S.jobs.find(j => j.orderId === o.id);
    const owner = active ? S.versions.find(v => v.no === active.verNo) : preview;
    const qualified = owner && orderCheck(o, owner);
    const pay = active || qualified ? "+" + o.pay * tierOf(owner).mult : "底价 " + o.pay;
    const div = document.createElement("div");
    div.className = active ? "order active" : "order";
    div.innerHTML = `<i>${icon(({moba:"game",otome:"heart",rhythm:"music",weird:"weird",moderation:"clip"})[o.id] || "headset")}</i><div class="title">${o.name} <span class="reward">${pay} 块/秒</span></div>
      <div class="desc">${o.desc}</div>`;
    if (active && !qualified) {
      const note = document.createElement("div");
      note.className = "criteria";
      note.textContent = "旧合同继续履行，重新接单需满足新条件。";
      div.append(note);
    }
    div.append(orderCriteria(o, owner, active));
    const btn = document.createElement("button");
    if (active) { btn.textContent = `停止合作 · v${active.verNo}`; btn.addEventListener("click", () => stopOrder(o.id)); }
    else {
      const t = selV ? tierOf(selV) : null;
      btn.textContent = !t ? "先发布并选中版本" : qualified ? `接单（占 ${t.cards} 卡）` : "试着投简历";
      btn.disabled = !t || idleCards() < t.cards;
      btn.addEventListener("click", () => startOrder(o.id));
    }
    div.appendChild(btn);
    obox.appendChild(div);
  }


}
