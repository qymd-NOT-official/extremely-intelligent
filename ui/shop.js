"use strict";

function showShelf(name) {
  const shop = document.getElementById("corpus-shop");
  for (const tab of document.querySelectorAll("#shelves button"))
    tab.setAttribute("aria-pressed", String(tab.textContent === name));
  shop.replaceChildren();
  for (const src of SHELVES[name]) {
    const div = document.createElement("div");
    div.className = "shop-item";
    const {name: label, color, hint} = SOURCES[src];
    div.innerHTML = `<span class="name"><i>${icon("book").replaceAll(colors.b, colors[color])}</i><span>${label}<small>${hint}</small></span></span>
      <div class="buy"><button data-src="${src}" data-q="loose"></button><button data-src="${src}" data-q="select"></button></div>`;
    for (const button of div.querySelectorAll(".buy button")) {
      const fresh = PACK_FRESH[button.dataset.q];
      const contents = document.createElement("span");
      contents.className = "contents";
      contents.textContent = fresh === PACK_SIZE ? fresh + " 页全新" : "新页 " + fresh + " · 重复 " + (PACK_SIZE - fresh);
      button.append(document.createElement("span"), contents);
    }
    shop.appendChild(div);
  }
  updatePrices();
}
function updatePrices(){
  for (const b of document.querySelectorAll("#corpus-shop button")) {
    const {src,q} = b.dataset;
    const price = corpusPrice(src,q);
    b.firstElementChild.textContent = (q === "loose" ? "散装 " : "精选 ") + price + " 块";
    b.disabled = S.money < price;
  }
}
function initShop(){
  document.getElementById("pack-pages").textContent = PACK_SIZE;
  for (const name of Object.keys(SHELVES)) {
    const tab = document.createElement("button");
    tab.textContent = name;
    tab.onclick = () => showShelf(name);
    document.getElementById("shelves").appendChild(tab);
  }
  document.getElementById("corpus-shop").onclick = e => {
    const b = e.target.closest("button");
    if (b) buyCorpus(b.dataset.src,b.dataset.q);
  };
  showShelf("常逛");
}
