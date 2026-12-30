const state = {
  products: [], categories: [], category: "全部", query: "", screen: "home",
  product: null, skuId: "", quantity: 1, cart: JSON.parse(localStorage.getItem("preview_cart") || "[]"),
  claimed: localStorage.getItem("preview_coupon") === "true",
};
const content = document.querySelector("#content");
const titles = { home: "翟店海世界", detail: "商品详情", cart: "购物袋", coupons: "优惠券中心", orders: "我的订单" };
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const money = cents => `¥${(cents / 100).toFixed(2)}`;

async function loadProducts() {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "全部") params.set("category", state.category);
  try {
    if (document.body.dataset.staticCatalog === "true") {
      const response = await fetch("./catalog.json");
      if (!response.ok) throw new Error("示例商品暂时无法加载");
      const catalog = await response.json();
      state.products = catalog.products.filter(product =>
        (!state.category || state.category === "全部" || product.category === state.category) &&
        (!state.query || `${product.name} ${product.description}`.includes(state.query)),
      );
      state.categories = ["全部", ...new Set(catalog.products.map(product => product.category))];
    } else {
      const response = await fetch(`/api/products${params.size ? `?${params}` : ""}`);
      if (!response.ok) throw new Error("商品暂时无法加载");
      const result = await response.json();
      state.products = result.products;
      state.categories = ["全部", ...result.categories];
    }
    render();
  } catch (error) {
    content.innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
  }
}

function setScreen(screen) {
  state.screen = screen;
  render();
  content.scrollTop = 0;
}

function productCard(product) {
  return `<article class="product-card" data-product="${escapeHtml(product.id)}">
    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
    <div class="product-card-copy"><span class="product-type">${escapeHtml(product.category)}</span><b class="product-name">${escapeHtml(product.name)}</b><small class="product-description">${escapeHtml(product.description)}</small>
      <div class="product-footer"><span class="price">${money(product.variants[0].priceCents)}</span><button class="quick-add" data-add="${escapeHtml(product.id)}" aria-label="加入购物袋">＋</button></div>
    </div>
  </article>`;
}

function homeView() {
  return `<section class="hero"><small class="hero-kicker">翟店海世界 · 门店自提</small>
    <div class="hero-title">让日常护理<br>多一点 <em>喜欢</em></div><div class="hero-subtitle">甄选好物 · 线上选购 · 到店自提</div>
    <label class="search-box"><b>⌕</b><input id="search" placeholder="搜索商品与品牌" value="${escapeHtml(state.query)}"></label>
  </section>
  <div class="pickup-banner"><span class="pickup-icon">✳</span><div class="pickup-copy"><b>门店自提 · 省心安心</b><small>支付后备货完成，到店出示核销码即可取货</small></div><span>›</span></div>
  <nav class="categories">${state.categories.map(category => `<button class="category ${state.category === category ? "selected" : ""}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join("")}</nav>
  <div class="section-row"><div><small>CURATED FOR YOU</small><h2>日常精选</h2></div><span>${state.products.length} 件好物</span></div>
  <div class="product-grid">${state.products.map(productCard).join("") || '<div class="empty">没有找到相关商品</div>'}</div>`;
}

function detailView() {
  const product = state.product;
  const sku = product.variants.find(item => item.id === state.skuId) || product.variants[0];
  return `<img class="detail-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
    <div class="detail-body"><small class="detail-kicker">${escapeHtml(product.category)} · 翟店海世界精选</small>
      <div class="detail-name">${escapeHtml(product.name)}</div><div class="detail-description">${escapeHtml(product.description)}</div>
      <div class="price detail-price">${money(sku.priceCents)}</div><div class="divider"></div><div class="detail-label">选择规格</div>
      <div class="variants">${product.variants.map(variant => `<button class="variant ${variant.id === sku.id ? "selected" : ""}" data-sku="${escapeHtml(variant.id)}">${escapeHtml(variant.label)} · ${money(variant.priceCents)}</button>`).join("")}</div>
      <div class="detail-pickup">✳　门店到店自提　·　下单后门店备货，凭核销码到店领取</div><div class="divider"></div>
      <div class="detail-label">购买数量　·　库存 ${sku.stock}</div><div class="quantity-control"><button data-quantity="-1">−</button><span>${state.quantity}</span><button data-quantity="1">＋</button></div>
    </div>
    <div class="bottom-action"><span class="price">${money(sku.priceCents * state.quantity)}</span><button class="button-primary" data-detail-add>加入购物袋</button></div>`;
}

function cartView() {
  const subtotal = state.cart.reduce((total, item) => total + item.priceCents * item.quantity, 0);
  const discount = state.claimed && subtotal >= 10000 ? 2000 : 0;
  if (!state.cart.length) return `<div class="orders-empty"><div>♡</div><b>购物袋还是空的</b><p>去挑几件喜欢的日常好物吧</p><button class="button-primary" data-tab="home">去逛一逛</button></div>`;
  return `<div class="cart-list">${state.cart.map((item, index) => `<article class="cart-item"><img src="${escapeHtml(item.image)}" alt=""><div class="cart-copy"><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.variant)}</small><span class="price">${money(item.priceCents)}</span><div class="quantity-control"><button data-cart-index="${index}" data-quantity="-1">−</button><span>${item.quantity}</span><button data-cart-index="${index}" data-quantity="1">＋</button></div></div><button class="remove-item" data-remove="${index}">×</button></article>`).join("")}</div>
    <button class="coupon-row" data-screen="coupons"><span>▧　优惠券　${state.claimed ? "新客立减 ¥20" : "选择可用优惠券"}</span><span>›</span></button>
    <div class="pickup-row"><span>领取方式</span><b>到店自提 · 免配送费</b></div>
    <div class="summary"><div class="summary-line muted"><span>商品小计</span><span>${money(subtotal)}</span></div><div class="summary-line muted"><span>优惠抵扣</span><span>−${money(discount)}</span></div><div class="summary-line total"><span>应付金额</span><span class="price">${money(subtotal - discount)}</span></div></div>
    <div class="checkout-area"><button class="button-primary" data-checkout>提交订单并支付</button></div>`;
}

function couponsView() {
  return `<div class="page-heading"><small>A LITTLE SOMETHING FOR YOU</small><h2>优惠券中心</h2><span class="detail-description">领取优惠，下一份心意更划算</span></div>
    <div class="coupon-list"><article class="coupon-card"><div class="coupon-details"><b>新客立减 ¥20</b><small>满 ¥100.00 可用 · 有效期 30 天</small></div><div class="coupon-discount">−20.00<button data-claim>${state.claimed ? "已领取" : "领取"}</button></div></article></div>
    <div class="pickup-banner"><div class="pickup-copy"><b>优惠券使用规则</b><small>每笔订单限用一张；订单满额后可抵扣。</small></div></div>`;
}

function ordersView() {
  return `<div class="page-heading"><small>YOUR ORDERS</small><h2>我的订单</h2></div><div class="orders-empty"><div>▤</div><b>订单将在这里呈现</b><p>此浏览器预览不接入微信登录或支付。<br>使用微信开发者工具并配置账号后可体验真实订单。</p></div>`;
}

function render() {
  document.querySelector("#screen-title").textContent = titles[state.screen];
  document.querySelector("#back").classList.toggle("hidden", state.screen === "home" || state.screen === "cart" || state.screen === "orders");
  document.querySelector("#header-action").classList.toggle("hidden", state.screen === "coupons");
  document.querySelectorAll(".tab").forEach(tab => tab.classList.toggle("active", tab.dataset.tab === state.screen));
  const count = state.cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#cart-count").classList.toggle("hidden", count === 0);
  if (state.screen === "home") content.innerHTML = homeView();
  else if (state.screen === "detail" && state.product) content.innerHTML = detailView();
  else if (state.screen === "cart") content.innerHTML = cartView();
  else if (state.screen === "coupons") content.innerHTML = couponsView();
  else content.innerHTML = ordersView();
}

function addToCart(product, sku, quantity = 1) {
  if (!product || !sku) return;
  const existing = state.cart.find(item => item.skuId === sku.id);
  if (existing) existing.quantity = Math.min(existing.quantity + quantity, sku.stock);
  else state.cart.push({ skuId: sku.id, name: product.name, image: product.image, variant: sku.label, priceCents: sku.priceCents, quantity, stock: sku.stock });
  localStorage.setItem("preview_cart", JSON.stringify(state.cart));
  render();
  toast("已加入购物袋");
}

function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove("visible"), 1900);
}

document.addEventListener("click", event => {
  const tab = event.target.closest("[data-tab]");
  if (tab) return setScreen(tab.dataset.tab);
  const screen = event.target.closest("[data-screen]");
  if (screen) return setScreen(screen.dataset.screen);
  if (event.target.closest("#header-action")) return setScreen("coupons");
  if (event.target.closest("#back")) return setScreen("home");
  const category = event.target.closest("[data-category]");
  if (category) { state.category = category.dataset.category; return loadProducts(); }
  const add = event.target.closest("[data-add]");
  if (add) {
    event.stopPropagation();
    const product = state.products.find(item => item.id === add.dataset.add);
    return addToCart(product, product?.variants[0]);
  }
  const card = event.target.closest("[data-product]");
  if (card) {
    state.product = state.products.find(item => item.id === card.dataset.product);
    state.skuId = state.product?.variants[0]?.id || "";
    state.quantity = 1;
    return setScreen("detail");
  }
  const skuButton = event.target.closest("[data-sku]");
  if (skuButton) { state.skuId = skuButton.dataset.sku; return render(); }
  const quantity = event.target.closest("[data-quantity]");
  if (quantity) {
    const change = Number(quantity.dataset.quantity);
    if (quantity.dataset.cartIndex !== undefined) {
      const item = state.cart[Number(quantity.dataset.cartIndex)];
      if (item) item.quantity = Math.max(1, Math.min(item.stock, item.quantity + change));
      localStorage.setItem("preview_cart", JSON.stringify(state.cart));
    } else {
      const sku = state.product.variants.find(item => item.id === state.skuId);
      state.quantity = Math.max(1, Math.min(sku.stock, state.quantity + change));
    }
    return render();
  }
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    state.cart.splice(Number(remove.dataset.remove), 1);
    localStorage.setItem("preview_cart", JSON.stringify(state.cart));
    return render();
  }
  if (event.target.closest("[data-detail-add]")) {
    const sku = state.product.variants.find(item => item.id === state.skuId);
    return addToCart(state.product, sku, state.quantity);
  }
  if (event.target.closest("[data-claim]")) {
    state.claimed = true;
    localStorage.setItem("preview_coupon", "true");
    toast("演示优惠券已领取");
    return render();
  }
  if (event.target.closest("[data-checkout]")) toast("预览模式不发起真实订单或微信支付");
});

document.querySelector("#back").addEventListener("click", () => setScreen("home"));
document.querySelector("#header-action").addEventListener("click", () => setScreen("coupons"));
document.addEventListener("input", event => {
  if (event.target.id !== "search") return;
  state.query = event.target.value;
  clearTimeout(loadProducts.timer);
  loadProducts.timer = setTimeout(loadProducts, 180);
});

loadProducts();
