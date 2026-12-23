// Commerce Brain — pure business logic (no DOM). Testable in Node and browser.
(function (root) {
  "use strict";
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || 0));
  const round2 = (v) => Math.round(v * 100) / 100;

  // --- Product research scoring (0-100) ---
  // Inputs are 0-10 ratings except marginPct / competition (0-10, higher = worse).
  function scoreProduct(p) {
    const demand = clamp(p.demand, 0, 10);
    const wow = clamp(p.wowFactor, 0, 10);
    const margin = clamp(p.marginPct, 0, 90); // % gross margin
    const competition = clamp(p.competition, 0, 10);
    const shippingEase = clamp(p.shippingEase, 0, 10);
    const repeat = clamp(p.repeatPurchase, 0, 10);
    const parts = {
      demand: demand * 2.5,                 // 25
      wowFactor: wow * 2.0,                 // 20
      margin: (margin / 90) * 20,           // 20
      lowCompetition: (10 - competition) * 1.5, // 15
      shippingEase: shippingEase * 1.0,     // 10
      repeatPurchase: repeat * 1.0          // 10
    };
    const score = round2(Object.values(parts).reduce((a, b) => a + b, 0));
    const verdict = score >= 75 ? "Winner candidate — test fast"
      : score >= 60 ? "Promising — validate with small ad test"
      : score >= 45 ? "Risky — fix margin or angle first"
      : "Skip — weak fundamentals";
    const weakest = Object.entries(parts).sort((a, b) => a[1] - b[1])[0][0];
    return { score, verdict, parts, weakest };
  }

  // --- Supplier trust score (0-100) ---
  function supplierTrust(s) {
    const rating = clamp(s.rating, 0, 5);            // marketplace rating
    const years = clamp(s.yearsActive, 0, 20);
    const onTime = clamp(s.onTimePct, 0, 100);
    const defect = clamp(s.defectPct, 0, 100);
    const responseHrs = clamp(s.responseHrs, 0, 168);
    const parts = {
      rating: (rating / 5) * 30,
      trackRecord: (Math.min(years, 10) / 10) * 15,
      onTime: (onTime / 100) * 25,
      quality: (1 - defect / 100) * 20,
      responsiveness: (1 - Math.min(responseHrs, 72) / 72) * 10
    };
    const score = round2(Object.values(parts).reduce((a, b) => a + b, 0));
    const grade = score >= 85 ? "A — scale with confidence"
      : score >= 70 ? "B — reliable, keep a backup"
      : score >= 55 ? "C — small orders only"
      : "D — avoid for paid ads";
    return { score, grade, parts };
  }

  // --- Pricing / profit with India COD + RTO reality ---
  // Per 100 orders shipped: delivered = 100 - rtoPct. RTO orders cost forward+return shipping.
  function pricing(input) {
    const price = Math.max(0, Number(input.sellingPrice) || 0);
    const productCost = Math.max(0, Number(input.productCost) || 0);
    const shipFwd = Math.max(0, Number(input.shippingForward) || 0);
    const shipRto = Math.max(0, Number(input.shippingRto) || 0);
    const codFee = Math.max(0, Number(input.codFee) || 0);
    const rtoPct = clamp(input.rtoPct, 0, 95);
    const adCostPerOrder = Math.max(0, Number(input.adCostPerOrder) || 0); // CAC per shipped order
    const gstPct = clamp(input.gstPct ?? 18, 0, 40);

    const deliveredRate = 1 - rtoPct / 100;
    // Revenue actually collected per shipped order (COD collected only on delivery)
    const collected = price * deliveredRate;
    // Costs per shipped order
    const shippingCost = shipFwd + shipRto * (rtoPct / 100);
    const codCost = codFee * deliveredRate;
    const productCostEffective = productCost; // stock returns on RTO but capital is blocked; count once
    const gstOnDelivered = deliveredRate > 0 ? (price / (1 + gstPct / 100)) * (gstPct / 100) * deliveredRate : 0;
    const totalCost = productCostEffective + shippingCost + codCost + adCostPerOrder;
    const profitPerShipped = collected - totalCost;
    const profitPerDelivered = deliveredRate > 0 ? profitPerShipped / deliveredRate : 0;
    const marginPct = collected > 0 ? (profitPerShipped / collected) * 100 : 0;
    // Break-even ROAS on collected revenue basis: revenue needed per rupee of ad spend
    const breakEvenRoas = adCostPerOrder > 0 && (collected - (totalCost - adCostPerOrder)) > 0
      ? collected / (collected - (totalCost - adCostPerOrder)) : null;
    // Max CAC you can afford and still break even
    const maxCac = collected - (totalCost - adCostPerOrder);
    return {
      deliveredRate: round2(deliveredRate * 100),
      collectedPerShipped: round2(collected),
      shippingCostPerShipped: round2(shippingCost),
      gstPerShipped: round2(gstOnDelivered),
      totalCostPerShipped: round2(totalCost),
      profitPerShipped: round2(profitPerShipped),
      profitPerDelivered: round2(profitPerDelivered),
      marginPct: round2(marginPct),
      maxCac: round2(maxCac),
      breakEvenRoas: breakEvenRoas ? round2(breakEvenRoas) : null,
      healthy: profitPerShipped > 0
    };
  }

  // --- Ad ROAS simulator: what happens at a given daily budget / CPC / CVR ---
  function roasSim(input) {
    const budget = Math.max(0, Number(input.dailyBudget) || 0);
    const cpc = Math.max(0.01, Number(input.cpc) || 0);
    const cvrPct = clamp(input.cvrPct, 0, 100);
    const aov = Math.max(0, Number(input.aov) || 0);
    const rtoPct = clamp(input.rtoPct, 0, 95);
    const clicks = budget / cpc;
    const orders = clicks * (cvrPct / 100);
    const delivered = orders * (1 - rtoPct / 100);
    const grossRevenue = orders * aov;
    const collectedRevenue = delivered * aov;
    const roasGross = budget > 0 ? grossRevenue / budget : 0;
    const roasCollected = budget > 0 ? collectedRevenue / budget : 0;
    const cac = orders > 0 ? budget / orders : 0;
    return {
      clicks: Math.round(clicks), orders: round2(orders), delivered: round2(delivered),
      grossRevenue: round2(grossRevenue), collectedRevenue: round2(collectedRevenue),
      roasGross: round2(roasGross), roasCollected: round2(roasCollected), cac: round2(cac)
    };
  }

  // --- Order / inventory tracker stats ---
  function orderStats(orders) {
    const list = Array.isArray(orders) ? orders : [];
    const by = { pending: 0, shipped: 0, delivered: 0, rto: 0, cancelled: 0 };
    let revenue = 0, cost = 0;
    for (const o of list) {
      if (by[o.status] !== undefined) by[o.status]++;
      if (o.status === "delivered") revenue += Number(o.amount) || 0;
      if (o.status !== "cancelled") cost += Number(o.cost) || 0;
    }
    const shipped = by.shipped + by.delivered + by.rto;
    const rtoRate = shipped > 0 ? round2((by.rto / shipped) * 100) : 0;
    return { total: list.length, by, revenue: round2(revenue), cost: round2(cost),
             profit: round2(revenue - cost), rtoRatePct: rtoRate };
  }

  const api = { scoreProduct, supplierTrust, pricing, roasSim, orderStats, clamp };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CommerceCore = api;
})(typeof window !== "undefined" ? window : globalThis);
