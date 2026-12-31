const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = cents => `¥${(cents / 100).toFixed(2)}`;
const products = [
  { name: "焕亮修护精华", category: "精华", variant: "30ml", priceCents: 29800, stock: 18 },
  { name: "柔润保湿面霜", category: "面霜", variant: "50ml", priceCents: 22800, stock: 24 },
  { name: "氨基酸洁面乳", category: "洁面", variant: "120g", priceCents: 12800, stock: 32 },
  { name: "轻透防晒乳", category: "防晒", variant: "40ml", priceCents: 16800, stock: 20 },
];
const orders = [
  { id: "D26A81B2", items: "焕亮修护精华 × 1", amount: 29800, status: "待备货", tone: "", time: "10:42" },
  { id: "C51F9047", items: "柔润保湿面霜 × 1", amount: 22800, status: "待自提", tone: "green", time: "10:18" },
  { id: "B2047EA9", items: "氨基酸洁面乳 × 2", amount: 25600, status: "待备货", tone: "", time: "09:56" },
  { id: "A1873DC5", items: "轻透防晒乳 × 1", amount: 16800, status: "已完成", tone: "gray", time: "09:21" },
];
const viewTitles = { overview: "经营概览", orders: "订单备货", pickup: "自提核销台", products: "商品管理", coupons: "优惠券管理" };

function orderTable(rows) {
  return `<div class="table-wrap"><table><thead><tr><th>订单号</th><th>商品</th><th>实付金额</th><th>状态</th><th>时间</th></tr></thead><tbody>${rows.map(order => `<tr><td>${order.id}</td><td>${order.items}</td><td>${money(order.amount)}</td><td><span class="status ${order.tone}">${order.status}</span></td><td>今天 ${order.time}</td></tr>`).join("")}</tbody></table></div>`;
}

function overview() {
  const dailyBars = [36, 54, 43, 68, 48, 77, 60, 88, 55, 72, 45, 62];
  return `<div class="metrics">
    <article class="metric"><div class="metric-label">今日实收</div><div class="metric-value">¥1,286.00</div><div class="metric-note">示例统计 · 今日</div></article>
    <article class="metric"><div class="metric-label">待备货</div><div class="metric-value">2</div><div class="metric-note">等待门店准备商品</div></article>
    <article class="metric"><div class="metric-label">待自提</div><div class="metric-value">3</div><div class="metric-note">等待顾客到店核销</div></article>
    <article class="metric"><div class="metric-label">已完成</div><div class="metric-value">18</div><div class="metric-note">示例累计订单</div></article>
  </div>
  <div class="split">
    <div><div class="section-head"><div><h2>最近订单</h2><p>示例顾客订单，不涉及真实业务</p></div></div>${orderTable(orders.slice(0, 4))}</div>
    <div><div class="section-head"><div><h2>销售趋势</h2><p>近 12 小时 · 示意数据</p></div></div><div class="panel"><div class="chart">${dailyBars.map((height, index) => `<div class="bar-wrap"><div class="bar ${index === dailyBars.length - 1 ? "today" : ""}" style="height:${height}%"></div><span class="bar-label">${index * 2}时</span></div>`).join("")}</div><div class="chart-caption"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>当前</span></div></div></div>
  </div>`;
}

function orderView() {
  return `<div class="section-head"><div><h2>备货订单</h2><p>查看示例订单流程；此页面不会变更真实订单状态</p></div></div>${orderTable(orders)}`;
}

function pickupView() {
  return `<div class="section-head"><div><h2>到店自提核销</h2><p>界面示意，不校验或核销真实自提码</p></div></div>
    <div class="panel pickup-box"><div class="pickup-icon">⌁</div><h2>顾客到店后出示核销码</h2><p>正式系统会由店员输入或扫描顾客核销码，服务端校验订单状态后完成核销。演示页面不接受真实订单码，也不会更新数据。</p><div class="demo-code">DEMO · HAI-001</div><div class="readonly-note">虚构示例码，不可用于真实核销</div></div>`;
}

function productView() {
  return `<div class="section-head"><div><h2>商品与库存</h2><p>只读示例目录 · 不连接门店库存</p></div></div>
    <div class="panel"><div class="panel-title">示例在售商品</div><div>${products.map(product => `<div class="inventory-row"><span>${product.name}</span><span>${product.category} · ${product.variant}</span><span>${money(product.priceCents)}</span><span>${product.stock} 件</span></div>`).join("")}</div></div>`;
}

function couponView() {
  const coupons = [
    { name: "新客立减 ¥20", rule: "满 ¥100 可用 · 示例优惠券", amount: 2000, claimed: 36 },
    { name: "满 ¥300 减 ¥30", rule: "满 ¥300 可用 · 示例优惠券", amount: 3000, claimed: 12 },
  ];
  return `<div class="section-head"><div><h2>优惠券管理</h2><p>只读示例券，不可领取或抵扣</p></div></div>
    <div class="panel"><div class="panel-title">活动中的示例优惠券</div>${coupons.map(coupon => `<div class="coupon-card"><div><strong>${coupon.name}</strong><small>${coupon.rule} · 已领取 ${coupon.claimed} 张</small></div><span class="coupon-value">−${money(coupon.amount)}</span></div>`).join("")}</div>`;
}

const views = { overview, orders: orderView, pickup: pickupView, products: productView, coupons: couponView };

function showView(name) {
  $("#page-title").textContent = viewTitles[name];
  $$(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === name));
  $$(".view").forEach(section => section.classList.toggle("hidden", section.id !== `view-${name}`));
  $(`#view-${name}`).innerHTML = views[name]();
}

$("#nav").addEventListener("click", event => {
  const button = event.target.closest("[data-view]");
  if (button) showView(button.dataset.view);
});

showView("overview");
