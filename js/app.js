(function () {
  "use strict";
  const C = window.CommerceCore;
  const $ = (id) => document.getElementById(id);
  const num = (id) => Number($(id).value) || 0;
  const inr = (v) => "₹" + Number(v).toLocaleString("en-IN");

  function renderProduct() {
    ["pDemand","pWow","pMargin","pComp","pShip","pRepeat"].forEach(id => {
      $(id).nextElementSibling.textContent = $(id).value;
    });
    const r = C.scoreProduct({ demand: num("pDemand"), wowFactor: num("pWow"),
      marginPct: num("pMargin"), competition: num("pComp"),
      shippingEase: num("pShip"), repeatPurchase: num("pRepeat") });
    $("productResult").innerHTML =
      `<span class="big ${r.score>=60?"good":"bad"}">${r.score}/100</span><br>${r.verdict}<br>` +
      `Weakest link: <b>${r.weakest}</b> — fix this first.`;
  }
  function renderSupplier() {
    const r = C.supplierTrust({ rating: num("sRating"), yearsActive: num("sYears"),
      onTimePct: num("sOnTime"), defectPct: num("sDefect"), responseHrs: num("sResponse") });
    $("supplierResult").innerHTML =
      `<span class="big ${r.score>=70?"good":"bad"}">${r.score}/100</span><br>Grade <b>${r.grade}</b>`;
  }
  function renderPricing() {
    const r = C.pricing({ sellingPrice: num("prPrice"), productCost: num("prCost"),
      shippingForward: num("prShipF"), shippingRto: num("prShipR"), codFee: num("prCod"),
      rtoPct: num("prRto"), adCostPerOrder: num("prCac"), gstPct: num("prGst") });
    $("pricingResult").innerHTML =
      `<span class="big ${r.healthy?"good":"bad"}">${inr(r.profitPerShipped)}</span> profit / shipped order<br>` +
      `Collected per shipped order: <b>${inr(r.collectedPerShipped)}</b> (delivery rate ${r.deliveredRate}%)<br>` +
      `Total cost per shipped order: ${inr(r.totalCostPerShipped)} · shipping burden ${inr(r.shippingCostPerShipped)}<br>` +
      `Profit per delivered order: ${inr(r.profitPerDelivered)} · margin ${r.marginPct}%<br>` +
      `Max affordable CAC: <b>${inr(r.maxCac)}</b>` +
      (r.breakEvenRoas ? ` · break-even ROAS <b>${r.breakEvenRoas}×</b>` : " · <b>no CAC works — reprice</b>");
  }
  function renderRoas() {
    const r = C.roasSim({ dailyBudget: num("rBudget"), cpc: num("rCpc"),
      cvrPct: num("rCvr"), aov: num("rAov"), rtoPct: num("rRto") });
    $("roasResult").innerHTML =
      `<span class="big">${r.roasCollected}×</span> collected ROAS (gross ${r.roasGross}×)<br>` +
      `${r.clicks} clicks → ${r.orders} orders → ${r.delivered} delivered<br>` +
      `Collected revenue ${inr(r.collectedRevenue)} · CAC ${inr(r.cac)}`;
  }

  // Orders (localStorage)
  const KEY = "commerce-brain-orders";
  let orders = [];
  try { orders = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { orders = []; }
  function saveOrders() { localStorage.setItem(KEY, JSON.stringify(orders)); }
  function renderOrders() {
    const s = C.orderStats(orders);
    $("orderStats").innerHTML =
      `<b>${s.total}</b> orders · delivered ${s.by.delivered} · RTO ${s.by.rto} (${s.rtoRatePct}%)<br>` +
      `Revenue ${inr(s.revenue)} · cost ${inr(s.cost)} · ` +
      `<span class="${s.profit>=0?"good":"bad"}"><b>profit ${inr(s.profit)}</b></span>`;
    $("orderList").innerHTML = orders.slice(-12).reverse().map((o, i) =>
      `<li><span>${o.product} — ${o.status}</span><span>${inr(o.amount)} ` +
      `<button data-del="${orders.length-1-i}">✕</button></span></li>`).join("");
    document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      orders.splice(Number(b.dataset.del), 1); saveOrders(); renderOrders();
    });
  }
  $("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    orders.push({ product: $("oProduct").value.trim(), amount: num("oAmount"),
      cost: num("oCost"), status: $("oStatus").value, at: new Date().toISOString() });
    saveOrders(); renderOrders();
  });
  $("exportOrders").onclick = () => {
    const blob = new Blob([JSON.stringify(orders, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "commerce-brain-orders.json"; a.click();
    URL.revokeObjectURL(a.href);
  };

  const PRESETS = {
    indiaCod: { pDemand:8,pWow:7,pMargin:65,pComp:6,pShip:8,pRepeat:4,
      prPrice:999,prCost:320,prShipF:70,prShipR:70,prCod:40,prRto:28,prCac:180,prGst:18,
      rBudget:2000,rCpc:18,rCvr:2.4,rAov:999,rRto:28 },
    beauty: { pDemand:7,pWow:6,pMargin:72,pComp:8,pShip:9,pRepeat:9,
      prPrice:699,prCost:180,prShipF:60,prShipR:60,prCod:35,prRto:22,prCac:150,prGst:18,
      rBudget:1500,rCpc:14,rCvr:3.1,rAov:699,rRto:22 },
    global: { pDemand:9,pWow:8,pMargin:70,pComp:7,pShip:5,pRepeat:3,
      prPrice:2499,prCost:700,prShipF:350,prShipR:350,prCod:0,prRto:8,prCac:600,prGst:0,
      rBudget:5000,rCpc:45,rCvr:1.8,rAov:2499,rRto:8 }
  };
  document.querySelectorAll("[data-preset]").forEach(b => b.onclick = () => {
    Object.entries(PRESETS[b.dataset.preset]).forEach(([id, v]) => { $(id).value = v; });
    renderAll();
  });

  function renderAll() { renderProduct(); renderSupplier(); renderPricing(); renderRoas(); renderOrders(); }
  document.querySelectorAll("input,select").forEach(el =>
    el.addEventListener("input", renderAll));
  renderAll();
})();
