// =========================================================================
// storefront_service.js - 前台箱購目錄、購物車試算、下單與退貨申請 (v2)
// =========================================================================
const CATEGORY_META = [
  { id: 'ALL', label: '全部品項', icon: 'ph-squares-four' },
  { id: 'pure', label: '純水 / 會議杯水', icon: 'ph-drop' },
  { id: 'mineral', label: '地下水體 / 礦泉水', icon: 'ph-mountains' },
  { id: 'charcoal', label: '竹炭深層水', icon: 'ph-sparkle' }
];

function applyShopAndPromoUI() {
  const sh = AppState.shopSettings;
  document.getElementById('ui-shop-name').textContent = sh.shopName || '動感的美';
  document.getElementById('footer-shop-info').innerHTML = `<i class="ph-fill ph-drop text-sky-600"></i> ${escapeHTML(sh.shopName || '動感的美')}箱裝水製造專賣商行`;
  document.getElementById('footer-hours-phone').textContent = `專車配送時間：${sh.shopHours || ''} • 訂水專線：${sh.shopPhone || ''}`;
  document.getElementById('footer-bank-info').textContent = sh.bankInfo || '';

  const pausedBanner = document.getElementById('shop-paused-banner');
  if (sh.paused) {
    pausedBanner.classList.remove('hidden');
    document.getElementById('shop-paused-text').textContent = sh.pausedText || '目前暫停接單中';
  } else {
    pausedBanner.classList.add('hidden');
  }

  const r = AppState.promoRules;
  const foldText = (r.discountPercent % 10 === 0) ? `${r.discountPercent / 10} 折` : `${r.discountPercent} 折`;
  const shipText = r.freeShippingMinBoxes === 0 ? '全館不限箱數免運費' : `滿 ${r.freeShippingMinBoxes} 箱專車免運（未滿酌收 $${r.shippingFee}）`;
  const discText = r.discountEnabled ? `滿 ${r.discountMinBoxes} 箱整單享 ${foldText}批發價` : '產地直送整箱優惠價';

  document.getElementById('header-promo-banner').textContent =
    r.customBannerText && r.customBannerText.trim() !== '' ? r.customBannerText : `${shipText}・${discText}！`;

  document.getElementById('hero-promo-badges').innerHTML = `
    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-teal-100 text-teal-900 border border-teal-200 text-xs font-bold">
      <i class="ph-fill ph-truck text-teal-600 text-base"></i> ${escapeHTML(shipText)}
    </span>
    ${r.discountEnabled ? `<span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"><i class="ph-fill ph-sparkle text-rose-500 text-base"></i> ${escapeHTML(discText)}</span>` : ''}
  `;

  document.getElementById('calc-discount-label').textContent = r.discountEnabled ? `滿 ${r.discountMinBoxes} 箱批發 ${foldText}` : '批發折扣 (未啟用)';
  document.getElementById('calc-shipping-rule-label').textContent = r.freeShippingMinBoxes === 0 ? '(全館免運)' : `(滿${r.freeShippingMinBoxes}箱免運)`;
}

function calculateOrderTotals(itemsArray) {
  const r = AppState.promoRules;
  let totalBoxes = 0, subtotal = 0;
  itemsArray.forEach(item => {
    totalBoxes += item.qty;
    subtotal += item.price * item.qty;
  });
  const discount = (r.discountEnabled && totalBoxes >= r.discountMinBoxes)
    ? Math.round(subtotal * ((100 - r.discountPercent) / 100))
    : 0;
  const shipping = totalBoxes === 0 ? 0 : (totalBoxes >= r.freeShippingMinBoxes ? 0 : r.shippingFee);
  const grandTotal = subtotal - discount + shipping;
  return { totalBoxes, subtotal, discount, shipping, grandTotal };
}

function getDefaultWaterSVG(category = 'pure', volumeCc = 600, size = 84) {
  const palettes = {
    charcoal: { box: '#334155', boxLight: '#475569', bottle: '#94A3B8', cap: '#0F172A' },
    pure: { box: '#E0F2FE', boxLight: '#BAE6FD', bottle: '#38BDF8', cap: '#0284C7' },
    mineral: { box: '#CCFBEF', boxLight: '#99F6E0', bottle: '#2DD4BF', cap: '#0D9488' }
  };
  const p = palettes[category] || palettes.pure;
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
    <circle cx="60" cy="60" r="52" fill="#F0F9FF"/>
    <rect x="20" y="58" width="80" height="44" rx="8" fill="${p.box}" stroke="#1E293B" stroke-width="3"/>
    <path d="M20 72 H100" stroke="${p.boxLight}" stroke-width="3"/>
    <rect x="30" y="28" width="22" height="36" rx="6" fill="${p.bottle}" stroke="#1E293B" stroke-width="2.5"/>
    <rect x="68" y="28" width="22" height="36" rx="6" fill="${p.bottle}" stroke="#1E293B" stroke-width="2.5"/>
    <rect x="48" y="22" width="24" height="42" rx="7" fill="${p.bottle}" stroke="#1E293B" stroke-width="2.8"/>
    <rect x="54" y="15" width="12" height="7" rx="2" fill="#FF75A8" stroke="#1E293B" stroke-width="2"/>
    <text x="60" y="92" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="900" font-family="sans-serif">${volumeCc}cc</text>
  </svg>`;
}

function renderProductMedia(prod, size = 84) {
  if (prod.imageUrl && prod.imageUrl.trim() !== '') {
    return `<img src="${escapeHTML(prod.imageUrl)}" alt="${escapeHTML(prod.name)}" loading="lazy" class="w-full h-full object-cover" />`;
  }
  return getDefaultWaterSVG(prod.category, prod.volumeCc || 600, size);
}

function renderFilterTabs() {
  const catContainer = document.getElementById('category-tabs');
  catContainer.innerHTML = CATEGORY_META.map(cat => {
    const active = AppState.selectedCategory === cat.id;
    return `<button type="button" onclick="selectCategory('${cat.id}')" class="px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1 ${active ? 'bg-sky-600 text-white shadow-xs' : 'bg-sky-50 text-slate-700 hover:bg-sky-100'}">
      <i class="ph-fill ${cat.icon} text-sm"></i> ${escapeHTML(cat.label)}
    </button>`;
  }).join('');

  const brandContainer = document.getElementById('brand-tabs');
  if (brandContainer) {
    const brands = ['ALL', '動感的美', '加吉利'];
    brandContainer.innerHTML = brands.map(b => {
      const active = AppState.selectedBrand === b;
      const label = b === 'ALL' ? '全部品牌' : `品牌：${b}`;
      return `<button type="button" onclick="selectBrand('${b}')" class="px-2.5 py-1 rounded-lg text-[11px] font-black transition ${active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${escapeHTML(label)}</button>`;
    }).join('');
  }
}

function selectCategory(catId) {
  AppState.selectedCategory = catId;
  renderFilterTabs();
  renderProducts();
}

function selectBrand(brand) {
  AppState.selectedBrand = brand;
  renderFilterTabs();
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const visible = AppState.products.filter(p => {
    const okActive = p.active;
    const okCat = AppState.selectedCategory === 'ALL' || p.category === AppState.selectedCategory;
    const okBrand = AppState.selectedBrand === 'ALL' || (p.brand || '動感的美') === AppState.selectedBrand;
    return okActive && okCat && okBrand;
  });

  if (visible.length === 0) {
    grid.innerHTML = `<div class="col-span-full bg-white rounded-3xl border-2 border-dashed border-sky-200 p-10 text-center text-sm font-bold text-slate-500">目前此篩選條件下尚無上架商品</div>`;
    return;
  }

  grid.innerHTML = visible.map(prod => {
    const qty = AppState.cart[prod.id] || 0;
    const stock = typeof prod.stock === 'number' ? prod.stock : 20;
    const soldOut = stock <= 0;
    const reviews = prod.reviews || [];
    const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '5.0';

    return `
      <article class="bg-white rounded-3xl border-2 ${soldOut ? 'border-slate-200 opacity-80' : qty > 0 ? 'border-sky-500 shadow-lg' : 'border-sky-100 shadow-xs'} p-5 flex flex-col justify-between gap-3.5 transition">
        <div class="space-y-2.5">
          <div class="flex items-start gap-3">
            <div class="w-22 h-22 sm:w-24 sm:h-24 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center overflow-hidden shrink-0">
              ${renderProductMedia(prod, 84)}
            </div>
            <div class="flex-1 min-w-0 space-y-1">
              <div class="flex items-center justify-between gap-1">
                <span class="px-2 py-0.5 rounded-full text-[11px] font-black ${prod.brand === '加吉利' ? 'bg-teal-100 text-teal-800' : 'bg-sky-100 text-sky-700'}">${escapeHTML(prod.brand || '動感的美')}</span>
                <button type="button" onclick="openReviewModal('${prod.id}')" class="text-[11px] font-black text-amber-700 hover:underline">⭐ ${avgRating} (${reviews.length})</button>
              </div>
              <h4 class="font-black text-base text-slate-800 leading-snug">${escapeHTML(prod.name)}</h4>
              <p class="text-xs font-bold text-teal-800">${escapeHTML(prod.spec)}</p>
              <p class="text-[11px] font-bold ${soldOut ? 'text-rose-600' : stock <= 5 ? 'text-amber-700' : 'text-slate-500'}">
                ${soldOut ? '❌ 已售完補貨中' : stock <= 5 ? `🔥 限量剩餘 ${stock} 箱` : `現貨庫存：${stock} 箱`}
              </p>
            </div>
          </div>

          ${prod.waterSource || prod.waterInfo ? `
            <div class="text-[11px] font-bold text-sky-800 bg-sky-50/90 px-2.5 py-1.5 rounded-xl border border-sky-100 space-y-0.5">
              ${prod.waterSource ? `<p>水源：${escapeHTML(prod.waterSource)}</p>` : ''}
              ${prod.waterInfo ? `<p class="text-slate-600">檢驗：${escapeHTML(prod.waterInfo)}</p>` : ''}
            </div>` : ''}

          <p class="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-2xl border border-slate-100">${escapeHTML(prod.desc)}</p>

          <div class="flex flex-wrap gap-1">
            ${(prod.tags || []).map(tag => `<span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">#${escapeHTML(tag)}</span>`).join('')}
          </div>
        </div>

        <div class="pt-3 border-t border-dashed border-sky-100 flex items-center justify-between gap-2">
          <div>
            <span class="text-[11px] text-slate-500 block font-bold">批發直購價</span>
            <span class="text-xl font-black text-sky-600">NT$ ${prod.price}</span>
            <small class="text-xs font-bold text-slate-600">/ 箱</small>
          </div>

          ${soldOut ? `<span class="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-600 font-black text-xs">暫時售完</span>` : `
            <div class="flex items-center gap-1.5 bg-sky-50 p-1 rounded-2xl border border-sky-200">
              <button type="button" onclick="updateCartQty('${prod.id}', -1)" class="w-8 h-8 rounded-xl bg-white hover:bg-rose-100 text-slate-800 font-black text-base flex items-center justify-center">-</button>
              <input type="number" min="0" max="${stock}" value="${qty}" onchange="setCartQty('${prod.id}', this.value)" class="w-11 text-center bg-transparent font-black text-sm text-slate-800" />
              <button type="button" onclick="updateCartQty('${prod.id}', 1)" class="w-8 h-8 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base flex items-center justify-center">+</button>
            </div>
          `}
        </div>
      </article>
    `;
  }).join('');
}

async function updateCartQty(prodId, delta) {
  const prod = AppState.products.find(p => p.id === prodId);
  const maxStock = prod && typeof prod.stock === 'number' ? prod.stock : 999;
  const current = AppState.cart[prodId] || 0;
  const next = Math.min(maxStock, Math.max(0, current + delta));
  if (delta > 0 && current >= maxStock) {
    showToast(`此款水品目前庫存僅剩 ${maxStock} 箱喔！`, 'warning');
    return;
  }
  if (next === 0) {
    delete AppState.cart[prodId];
  } else {
    AppState.cart[prodId] = next;
    if (delta > 0 && prod) {
      prod.addCount = (prod.addCount || 0) + delta;
    }
  }
  renderProducts();
  renderCart();
}

function setCartQty(prodId, rawVal) {
  const prod = AppState.products.find(p => p.id === prodId);
  const maxStock = prod && typeof prod.stock === 'number' ? prod.stock : 999;
  const parsed = Math.min(maxStock, Math.max(0, parseInt(rawVal, 10) || 0));
  if (parsed === 0) delete AppState.cart[prodId];
  else AppState.cart[prodId] = parsed;
  renderProducts();
  renderCart();
}

function clearCartItems() {
  if (Object.keys(AppState.cart).length === 0) return;
  AppState.cart = {};
  renderProducts();
  renderCart();
  showToast('已清空購物車商品', 'info');
}

function updateUXProgressStep(completed = false) {
  const boxes = Object.values(AppState.cart).reduce((a, b) => a + b, 0);
  const hasInfo = document.getElementById('cust-name').value.trim() !== '' && document.getElementById('cust-address').value.trim() !== '';
  const s2 = document.getElementById('ux-step-2'), s3 = document.getElementById('ux-step-3');
  const b1 = document.getElementById('ux-bar-1'), b2 = document.getElementById('ux-bar-2');
  b1.className = `h-0.5 flex-1 mx-2 ${boxes > 0 ? 'bg-sky-500' : 'bg-sky-200'}`;
  s2.className = `flex items-center gap-1.5 ${boxes > 0 ? 'text-sky-700' : 'text-slate-400'}`;
  const done3 = completed || (boxes > 0 && hasInfo);
  b2.className = `h-0.5 flex-1 mx-2 ${done3 ? 'bg-teal-500' : 'bg-slate-200'}`;
  s3.className = `flex items-center gap-1.5 ${done3 ? 'text-teal-700' : 'text-slate-400'}`;
}

function renderCart() {
  const listEl = document.getElementById('cart-items-list');
  const items = [];
  Object.entries(AppState.cart).forEach(([prodId, qty]) => {
    const prod = AppState.products.find(p => p.id === prodId && p.active);
    if (prod && qty > 0) items.push({ productId: prod.id, name: prod.name, spec: prod.spec, price: prod.price, qty });
  });

  const totals = calculateOrderTotals(items);
  const r = AppState.promoRules;
  const foldText = (r.discountPercent % 10 === 0) ? `${r.discountPercent / 10} 折` : `${r.discountPercent} 折`;

  document.getElementById('cart-total-boxes-badge').textContent = `共 ${totals.totalBoxes} 箱`;
  const clearBtn = document.getElementById('btn-clear-cart');
  if (clearBtn) clearBtn.classList.toggle('hidden', totals.totalBoxes === 0);

  document.getElementById('calc-box-count').textContent = totals.totalBoxes;
  document.getElementById('calc-subtotal').textContent = totals.subtotal.toLocaleString();
  document.getElementById('calc-discount').textContent = totals.discount.toLocaleString();
  document.getElementById('calc-shipping').textContent = totals.shipping === 0 && totals.totalBoxes > 0 ? `免運費 (省 $${r.shippingFee})` : `NT$ ${totals.shipping}`;
  document.getElementById('calc-grand-total').textContent = totals.grandTotal.toLocaleString();
  document.getElementById('mobile-bar-summary').textContent = `已選 ${totals.totalBoxes} 箱 • NT$ ${totals.grandTotal.toLocaleString()}`;

  const submitBtn = document.getElementById('btn-submit-order');
  if (submitBtn) {
    submitBtn.innerHTML = AppState.currentMember
      ? `<i class="ph-fill ph-paper-plane-tilt text-xl"></i> <span>確認送出訂購單</span>`
      : `<i class="ph-fill ph-lock-key text-xl"></i> <span>請先登入會員再送出訂購單</span>`;
  }

  const nudgeEl = document.getElementById('cart-nudge-text');
  if (totals.totalBoxes === 0) {
    nudgeEl.textContent = r.freeShippingMinBoxes > 0
      ? `選購滿 ${r.freeShippingMinBoxes} 箱享專車免運${r.discountEnabled ? `，滿 ${r.discountMinBoxes} 箱享 ${foldText}批發價！` : '！'}`
      : '全館免運費優惠中！';
  } else if (r.freeShippingMinBoxes > 0 && totals.totalBoxes < r.freeShippingMinBoxes) {
    nudgeEl.textContent = `再加 ${r.freeShippingMinBoxes - totals.totalBoxes} 箱即享專車免運費（現省 NT$${r.shippingFee}）！`;
  } else if (r.discountEnabled && totals.totalBoxes < r.discountMinBoxes) {
    nudgeEl.textContent = `已享免運！再加 ${r.discountMinBoxes - totals.totalBoxes} 箱整單直接打 ${foldText}！`;
  } else {
    nudgeEl.textContent = `🎉 您已同時享有專車免運費與多箱批發優惠！`;
  }

  if (items.length === 0) {
    listEl.innerHTML = `<div class="text-center py-5 bg-sky-50/40 rounded-2xl border border-dashed border-sky-200 text-xs font-bold text-slate-500">購物車目前是空的喔～請從左側點選「+」加入箱裝水！</div>`;
  } else {
    listEl.innerHTML = items.map(item => `
      <div class="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-2xl border border-sky-100 text-xs">
        <div class="min-w-0 flex-1">
          <p class="font-black text-slate-800 truncate">${escapeHTML(item.name)}</p>
          <p class="text-[11px] text-slate-600">NT$ ${item.price} × ${item.qty} 箱 = <strong class="text-sky-700">NT$ ${(item.price * item.qty).toLocaleString()}</strong></p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="updateCartQty('${item.productId}', -1)" class="w-6 h-6 rounded-lg bg-white border border-slate-300 font-black">-</button>
          <span class="w-6 text-center font-black">${item.qty}</span>
          <button type="button" onclick="updateCartQty('${item.productId}', 1)" class="w-6 h-6 rounded-lg bg-sky-600 text-white font-black">+</button>
        </div>
      </div>
    `).join('');
  }
  updateUXProgressStep(false);
}

function openLoginRequiredModal() {
  const modal = document.getElementById('login-required-modal');
  if (modal) modal.classList.remove('hidden');
  else if (typeof openMemberAuthModal === 'function') openMemberAuthModal();
}

function closeLoginRequiredModal() {
  const modal = document.getElementById('login-required-modal');
  if (modal) modal.classList.add('hidden');
}

function proceedToMemberLoginFromPrompt() {
  closeLoginRequiredModal();
  if (typeof openMemberAuthModal === 'function') openMemberAuthModal();
}

function generateUniqueOrderId() {
  const now = new Date();
  const tw = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Taipei' }));
  const y = tw.getFullYear();
  const m = String(tw.getMonth() + 1).padStart(2, '0');
  const d = String(tw.getDate()).padStart(2, '0');
  const hh = String(tw.getHours()).padStart(2, '0');
  const mm = String(tw.getMinutes()).padStart(2, '0');
  const ss = String(tw.getSeconds()).padStart(2, '0');
  const rand = String(Math.floor(100 + Math.random() * 900));
  return `DG-${y}${m}${d}-${hh}${mm}${ss}-${rand}`;
}

async function handleOrderSubmit(e) {
  e.preventDefault();
  if (!AppState.currentMember) {
    openLoginRequiredModal();
    return;
  }
  if (AppState.shopSettings.paused) {
    showToast(AppState.shopSettings.pausedText || '目前暫停接單中！', 'warning');
    return;
  }

  const items = [];
  Object.entries(AppState.cart).forEach(([prodId, qty]) => {
    const prod = AppState.products.find(p => p.id === prodId && p.active);
    if (prod && qty > 0) items.push({ productId: prod.id, name: prod.name, spec: prod.spec, price: prod.price, qty });
  });
  if (items.length === 0) {
    showToast('請先選購至少 1 箱飲用水！', 'warning');
    return;
  }

  const customerName = document.getElementById('cust-name').value.trim();
  const customerPhone = document.getElementById('cust-phone').value.trim();
  const deliveryArea = document.getElementById('cust-area').value;
  const address = document.getElementById('cust-address').value.trim();

  if (!customerName || !customerPhone || !address) {
    showToast('請完整填寫訂購人、聯絡手機與詳細送貨地址！', 'warning');
    return;
  }

  const btn = document.getElementById('btn-submit-order');
  if (btn) { btn.disabled = true; btn.classList.add('opacity-60'); }

  const elevator = document.getElementById('cust-elevator').value;
  const timeSlot = document.getElementById('cust-timeslot').value;
  const payment = document.getElementById('cust-payment').value;
  const note = document.getElementById('cust-note').value.trim();

  const totals = calculateOrderTotals(items);
  const now = new Date();
  const orderId = generateUniqueOrderId();

  const newOrder = {
    orderId,
    createdAt: now.toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }),
    status: '待確認',
    memberUsername: AppState.currentMember ? AppState.currentMember.username : '',
    customerName,
    customerPhone,
    deliveryArea,
    address: `[${deliveryArea}] ${address}`,
    elevator,
    timeSlot,
    payment,
    paymentStatus: payment.includes('貨到付款') ? '貨到待收' : '未付款',
    tradeNo: '',
    note: note || '無',
    items,
    ...totals,
    refundedAmount: 0,
    rmaStatus: '無退貨'
  };

  const res = await dbPlaceOrderAtomic(newOrder);
  if (!res.ok) {
    if (btn) { btn.disabled = false; btn.classList.remove('opacity-60'); }
    showToast('送單失敗：' + (res.error || '請確認庫存或網路連線'), 'warning');
    return;
  }

  // 同步本地最新庫存與訂單
  if (db) {
    await syncAllFromSupabase();
  } else {
    AppState.orders.unshift(newOrder);
  }
  AppState.latestOrderId = orderId;

  if (AppState.currentMember) {
    AppState.currentMember.totalBoxesOrdered = (AppState.currentMember.totalBoxesOrdered || 0) + totals.totalBoxes;
    await dbUpsertMember(AppState.currentMember);
    renderPersonalizationBar();
  }

  if (btn) { btn.disabled = false; btn.classList.remove('opacity-60'); }

  AppState.cart = {};
  renderProducts();
  renderCart();
  recordGuestRecentOrderId(orderId);
  renderMyOrdersDashboard();
  displayReceipt(newOrder);
  updateUXProgressStep(true);
  showToast(`訂購成功！訂單編號：${orderId}`, 'success');
  document.getElementById('receipt-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function displayReceipt(order) {
  const card = document.getElementById('receipt-card');
  card.classList.remove('hidden');
  document.getElementById('receipt-status').textContent = order.status;
  document.getElementById('receipt-id').textContent = order.orderId;
  document.getElementById('receipt-total').textContent = `NT$ ${order.grandTotal.toLocaleString()}`;
  const itemsSummary = order.items.map(i => `• ${escapeHTML(i.name)} × ${i.qty} 箱 (NT$ ${(i.price * i.qty).toLocaleString()})`).join('<br/>');
  document.getElementById('receipt-details').innerHTML = `
    <p><strong>訂購人：</strong>${escapeHTML(order.customerName)} (${escapeHTML(order.customerPhone)})</p>
    <p><strong>配送路線與地址：</strong>${escapeHTML(order.address)}</p>
    <p><strong>搬運與時段：</strong>${escapeHTML(order.elevator)} • ${escapeHTML(order.timeSlot)}</p>
    <p><strong>付款方式：</strong>${escapeHTML(order.payment)} ${order.note !== '無' ? `(${escapeHTML(order.note)})` : ''}</p>
    <div class="bg-slate-50 p-2.5 rounded-xl border border-sky-100 mt-1 space-y-0.5">
      <p class="font-bold text-slate-800">訂購明細 (共 ${order.totalBoxes} 箱)：</p>
      <p class="text-[11px] leading-relaxed">${itemsSummary}</p>
      <p class="text-[11px] text-rose-600 font-bold">批發折扣：-NT$ ${order.discount} ｜ 運費：NT$ ${order.shipping}</p>
      <p class="text-[11px] text-teal-800 font-bold">金流狀態：${escapeHTML(order.paymentStatus)} ${order.tradeNo ? `• 序號：${escapeHTML(order.tradeNo)}` : ''}</p>
    </div>
  `;
  const payBox = document.getElementById('receipt-pay-action-box');
  if (payBox) {
    payBox.innerHTML = order.paymentStatus === '未付款'
      ? `<button type="button" onclick="simulatePayOrder('${escapeHTML(order.orderId)}')" class="w-full mb-2 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-xs">💳 立即模擬完成線上付款 / 轉帳核銷</button>`
      : '';
  }
}

function downloadReceiptText() {
  const order = AppState.orders.find(o => o.orderId === AppState.latestOrderId);
  if (!order) return;
  const lines = [
    `=== ${AppState.shopSettings.shopName} 電子訂購單憑證 ===`,
    `單號：${order.orderId} ｜ 時間：${order.createdAt}`,
    `客戶：${order.customerName} (${order.customerPhone})`,
    `地址：${order.address} (${order.elevator} / ${order.timeSlot})`,
    ...order.items.map(i => ` - ${i.name} x ${i.qty} 箱 = NT$${i.price * i.qty}`),
    `總計 ${order.totalBoxes} 箱 ｜ 折扣 -NT$${order.discount} ｜ 運費 NT$${order.shipping} ｜ 應付 NT$${order.grandTotal}`
  ].join('\n');
  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `訂購單_${order.orderId}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function fillCustomerDemoData() {
  document.getElementById('cust-name').value = '陳志明 / 宏達工程行';
  document.getElementById('cust-phone').value = '0912-345-678';
  document.getElementById('cust-area').value = '大寮區';
  document.getElementById('cust-address').value = '鳳林三路 368 號 1 樓倉庫';
  document.getElementById('cust-elevator').value = '一樓平地放置';
  document.getElementById('cust-note').value = '統編 88991234';
  updateUXProgressStep(false);
}

// --- 顧客查詢訂單與申請退貨 (RMA) ---
function openCustomerLookupModal() {
  document.getElementById('customer-lookup-modal').classList.remove('hidden');
  if (AppState.currentMember) {
    document.getElementById('customer-lookup-input').value = AppState.currentMember.phone;
    searchCustomerOrders();
  }
}

function closeCustomerLookupModal() {
  document.getElementById('customer-lookup-modal').classList.add('hidden');
}

async function searchCustomerOrders() {
  const raw = document.getElementById('customer-lookup-input').value.trim();
  const container = document.getElementById('customer-lookup-results');
  if (!raw) {
    container.innerHTML = `<p class="text-center py-4 text-xs text-rose-600 font-bold">請輸入完整手機號碼或訂單編號</p>`;
    return;
  }
  container.innerHTML = `<p class="text-center py-4 text-xs text-sky-700 font-bold">正在比對最新訂單資料...</p>`;

  if (db) {
    const { data: resData, error: resErr } = await db.rpc('lookup_customer_orders', { p_query: raw });
    if (!resErr && resData) {
      const fetchedOrders = (resData.orders || []).map(mapOrderFromDB);
      const fetchedRmas = (resData.rmas || []).map(mapRmaFromDB);
      fetchedOrders.forEach(fo => {
        const idx = AppState.orders.findIndex(x => x.orderId === fo.orderId);
        if (idx !== -1) AppState.orders[idx] = fo;
        else AppState.orders.push(fo);
      });
      fetchedRmas.forEach(fr => {
        const idx = AppState.rmaRequests.findIndex(x => x.rmaNo === fr.rmaNo);
        if (idx !== -1) AppState.rmaRequests[idx] = fr;
        else AppState.rmaRequests.push(fr);
      });
    }
  }

  const q = raw.replace(/[-\s]/g, '').toLowerCase();
  const matched = AppState.orders.filter(o => {
    const cleanPhone = (o.customerPhone || '').replace(/[-\s]/g, '').toLowerCase();
    const cleanOrderId = (o.orderId || '').replace(/[-\s]/g, '').toLowerCase();
    return cleanPhone === q || cleanOrderId === q;
  });

  if (matched.length === 0) {
    container.innerHTML = `<p class="text-center py-4 text-xs text-slate-500 font-bold">查無符合「${escapeHTML(raw)}」的訂購紀錄，請確認手機號碼或完整單號是否正確。</p>`;
    return;
  }

  container.innerHTML = matched.map(o => {
    const orderRmas = AppState.rmaRequests.filter(r => r.orderId === o.orderId);
    const canApplyRma = ['配送中', '已完成'].includes(o.status) && !orderRmas.some(r => r.logisticsStatus !== '已取消');
    return `
      <div class="p-3.5 rounded-2xl border-2 border-sky-100 bg-sky-50/40 space-y-1.5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-1 font-black">
          <span class="font-mono text-sky-700">${escapeHTML(o.orderId)}</span>
          <div class="flex items-center gap-1">
            <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${escapeHTML(o.paymentStatus)}</span>
            <span class="px-2 py-0.5 rounded-full bg-teal-100 text-teal-900">${escapeHTML(o.status)}</span>
          </div>
        </div>
        <p class="font-bold">${escapeHTML(o.customerName)} • 共 ${o.totalBoxes} 箱 • NT$ ${o.grandTotal.toLocaleString()}</p>
        <p class="text-slate-600">${o.items.map(i => `${escapeHTML(i.name)}×${i.qty}`).join('、')}</p>
        ${orderRmas.map(r => `
          <div class="mt-1.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] space-y-0.5">
            <div class="flex justify-between font-black text-rose-700">
              <span>退貨單：${escapeHTML(r.rmaNo)}</span>
              <span>${escapeHTML(r.logisticsStatus)} / ${escapeHTML(r.refundStatus)}</span>
            </div>
            <p class="text-slate-600">退回 ${r.returnBoxes} 箱 • 應退 NT$ ${r.refundAmount.toLocaleString()}</p>
          </div>
        `).join('')}
        <div class="flex flex-wrap gap-2 pt-1">
          ${o.status === '待確認' ? `<button type="button" onclick="cancelPendingOrderByCustomer('${escapeHTML(o.orderId)}')" class="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-black text-[11px]">取消此筆待確認訂單</button>` : ''}
          ${canApplyRma ? `<button type="button" onclick="openCustomerRmaModal('${escapeHTML(o.orderId)}')" class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 font-black text-[11px]">🔄 申請退貨 / 逆物流</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

async function cancelPendingOrderByCustomer(orderId) {
  const order = AppState.orders.find(o => o.orderId === orderId);
  if (!order || order.status !== '待確認') return;
  if (!confirm(`確定要取消訂單 ${orderId} 嗎？取消後將自動回補庫存。`)) return;
  order.status = '已取消';
  order.items.forEach(item => {
    const prod = AppState.products.find(p => p.id === item.productId);
    if (prod && typeof prod.stock === 'number') prod.stock += item.qty;
  });
  if (db) {
    await db.rpc('customer_update_order_action', { p_order_id: orderId, p_action: 'CANCEL' });
  } else {
    await dbSyncAllProducts();
    if (db) {
    await db.rpc('customer_update_order_action', { p_order_id: orderId, p_action: 'PAY', p_trade_no: order.tradeNo });
  }
  }
  renderProducts();
  renderMyOrdersDashboard();
  searchCustomerOrders();
  showToast(`訂單 ${orderId} 已取消並回補庫存`, 'info');
}

function openCustomerRmaModal(orderId) {
  const order = AppState.orders.find(o => o.orderId === orderId);
  if (!order) return;
  document.getElementById('rma-target-order-id').value = order.orderId;
  document.getElementById('rma-order-id-label').textContent = order.orderId;
  document.getElementById('rma-items-selector').innerHTML = order.items.map(item => `
    <div class="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-sky-100 text-xs">
      <div class="min-w-0 flex-1">
        <p class="font-black text-slate-800 truncate">${escapeHTML(item.name)}</p>
        <p class="text-[11px] text-slate-500">原訂 ${item.qty} 箱 • 單價 NT$${item.price}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="text-[11px] font-bold">退</span>
        <input type="number" min="0" max="${item.qty}" value="${item.qty}"
          data-prod-id="${escapeHTML(item.productId)}"
          data-prod-name="${escapeHTML(item.name)}"
          data-prod-spec="${escapeHTML(item.spec)}"
          data-prod-price="${item.price}"
          oninput="recalculateRmaPreview()"
          class="rma-item-qty-input w-14 px-2 py-1 rounded-lg border-2 border-rose-200 text-center font-black text-xs" />
        <span class="text-[11px] font-bold">箱</span>
      </div>
    </div>
  `).join('');
  recalculateRmaPreview();
  document.getElementById('customer-rma-modal').classList.remove('hidden');
}

function closeCustomerRmaModal() {
  document.getElementById('customer-rma-modal').classList.add('hidden');
}

function toggleRmaBankAccountField() {
  const method = document.getElementById('rma-refund-method').value;
  document.getElementById('rma-bank-account-box').classList.toggle('hidden', method !== '銀行轉帳匯退');
}

function recalculateRmaPreview() {
  const orderId = document.getElementById('rma-target-order-id').value;
  const order = AppState.orders.find(o => o.orderId === orderId);
  let boxes = 0, rawSum = 0;
  const items = [];
  document.querySelectorAll('.rma-item-qty-input').forEach(inp => {
    const maxQ = parseInt(inp.max, 10) || 0;
    const qty = Math.min(maxQ, Math.max(0, parseInt(inp.value, 10) || 0));
    if (qty > 0) {
      const price = parseInt(inp.dataset.prodPrice, 10) || 0;
      boxes += qty;
      rawSum += price * qty;
      items.push({ productId: inp.dataset.prodId, name: inp.dataset.prodName, spec: inp.dataset.prodSpec, price, qty });
    }
  });
  let refundAmount = rawSum;
  if (order && order.subtotal > 0 && order.discount > 0) {
    refundAmount = Math.round(rawSum * ((order.subtotal - order.discount) / order.subtotal));
  }
  document.getElementById('rma-calc-boxes').textContent = `預計退回：${boxes} 箱`;
  document.getElementById('rma-calc-refund').textContent = refundAmount.toLocaleString();
  return { boxes, refundAmount, items };
}

async function submitCustomerRmaRequest(e) {
  e.preventDefault();
  const orderId = document.getElementById('rma-target-order-id').value;
  const order = AppState.orders.find(o => o.orderId === orderId);
  if (!order) return;

  const { boxes, refundAmount, items } = recalculateRmaPreview();
  if (boxes <= 0) { showToast('請選擇至少 1 箱欲退貨的商品', 'warning'); return; }

  const refundMethod = document.getElementById('rma-refund-method').value;
  const refundAccount = document.getElementById('rma-refund-account').value.trim();
  if (refundMethod === '銀行轉帳匯退' && !refundAccount) {
    showToast('請填寫退款銀行代碼與帳號', 'warning');
    return;
  }

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0].replace(/-/g, '');
  const rmaNo = `RMA-${dateStr}-${String(Math.floor(1000 + Math.random() * 9000))}`;

  const newRma = {
    rmaNo,
    orderId: order.orderId,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    address: order.address,
    reason: document.getElementById('rma-reason').value,
    items,
    returnBoxes: boxes,
    refundAmount,
    logisticsStatus: '待派車回收',
    refundStatus: ['未付款', '貨到待收'].includes(order.paymentStatus) ? '免退款' : '待退款',
    refundMethod,
    refundAccount,
    refundTradeNo: '',
    pickupDriver: '',
    restocked: false,
    note: document.getElementById('rma-note').value.trim(),
    createdAt: now.toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })
  };

  AppState.rmaRequests.unshift(newRma);
  order.rmaStatus = '退貨處理中';

  await dbUpsertRma(newRma);
  if (db) {
    await db.rpc('customer_update_order_action', { p_order_id: orderId, p_action: 'PAY', p_trade_no: order.tradeNo });
  }

  closeCustomerRmaModal();
  renderMyOrdersDashboard();
  searchCustomerOrders();
  updateRmaBadgeCount();
  showToast(`退貨申請已送出！單號：${rmaNo}`, 'success');
}

// --- 商品評價與線上客服 ---
function openReviewModal(prodId) {
  AppState.activeReviewProductId = prodId;
  const prod = AppState.products.find(p => p.id === prodId);
  if (!prod) return;
  document.getElementById('review-prod-name').textContent = prod.name;
  if (AppState.currentMember) document.getElementById('rev-author').value = AppState.currentMember.name;
  renderReviewList(prod);
  document.getElementById('review-modal').classList.remove('hidden');
}
function closeReviewModal() { document.getElementById('review-modal').classList.add('hidden'); }
function renderReviewList(prod) {
  const list = prod.reviews || [];
  document.getElementById('review-list-container').innerHTML = list.length === 0
    ? `<p class="text-center py-6 text-slate-400 font-bold">尚無評論，歡迎搶先留言！</p>`
    : list.map(r => `<div class="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-1"><div class="flex justify-between font-black"><span>${escapeHTML(r.author)}</span><span class="text-amber-600">${'⭐'.repeat(r.rating)}</span></div><p class="text-slate-700">${escapeHTML(r.comment)}</p></div>`).join('');
}
async function submitProductReview(e) {
  e.preventDefault();
  const prod = AppState.products.find(p => p.id === AppState.activeReviewProductId);
  if (!prod) return;
  if (!prod.reviews) prod.reviews = [];
  prod.reviews.unshift({
    author: document.getElementById('rev-author').value.trim(),
    rating: parseInt(document.getElementById('rev-rating').value, 10) || 5,
    comment: document.getElementById('rev-comment').value.trim(),
    date: new Date().toISOString().split('T')[0]
  });
  await dbUpsertProduct(prod);
  document.getElementById('rev-comment').value = '';
  renderReviewList(prod);
  renderProducts();
  showToast('飲用評價已發表！', 'success');
}

function openSupportModal() {
  document.getElementById('support-modal').classList.remove('hidden');
  if (AppState.currentMember) {
    document.getElementById('sup-cust-name').value = AppState.currentMember.name;
    document.getElementById('sup-cust-phone').value = AppState.currentMember.phone;
  }
  renderSupportChatHistory();
}
function closeSupportModal() { document.getElementById('support-modal').classList.add('hidden'); }
async function renderSupportChatHistory() {
  const c = document.getElementById('support-chat-history');
  const rawPhone = document.getElementById('sup-cust-phone').value.trim();
  const pf = rawPhone.replace(/[-\s]/g, '');
  if (db && pf.length >= 8) {
    const { data: supData, error: supErr } = await db.rpc('get_customer_support_tickets', { p_phone: rawPhone });
    if (!supErr && Array.isArray(supData)) {
      AppState.supportTickets = supData.map(t => ({
        id: t.id,
        clientKey: t.client_key || '',
        customerName: t.customer_name,
        phone: t.phone,
        message: t.message,
        time: t.time,
        adminReply: t.admin_reply || '',
        replyTime: t.reply_time || ''
      }));
    }
  }
  const list = pf ? AppState.supportTickets.filter(t => (t.phone || '').replace(/[-\s]/g, '') === pf) : [];
  let html = `<div class="bg-white p-3 rounded-2xl border border-teal-200 text-slate-700"><strong>💧 客服小美：</strong>您好！請輸入您的聯絡手機即可查看專屬對話紀錄，或直接留言詢問配送與批發報價。</div>`;
  list.forEach(t => {
    html += `<div class="bg-sky-100/80 p-2.5 rounded-2xl ml-6"><strong>${escapeHTML(t.customerName)}：</strong>${escapeHTML(t.message)}</div>`;
    if (t.adminReply) html += `<div class="bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200 text-teal-900 mr-6"><strong>🏪 商行回覆：</strong>${escapeHTML(t.adminReply)}</div>`;
  });
  c.innerHTML = html;
  c.scrollTop = c.scrollHeight;
}
async function sendCustomerSupportMessage(e) {
  e.preventDefault();
  const name = document.getElementById('sup-cust-name').value.trim();
  const phone = document.getElementById('sup-cust-phone').value.trim();
  const msg = document.getElementById('sup-msg-input').value.trim();
  if (!msg) return;
  const ticket = { id: 'SUP-' + Date.now(), clientKey: '', customerName: name, phone, message: msg, time: new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }), adminReply: '', replyTime: '' };
  AppState.supportTickets.push(ticket);
  await dbUpsertSupportTicket(ticket);
  document.getElementById('sup-msg-input').value = '';
  renderSupportChatHistory();
  showToast('客服留言已送出並同步雲端！', 'success');
}

// --- 客戶免查詢「我的訂單即時看板」 ---
function getRecentGuestOrderIds() {
  try {
    return JSON.parse(localStorage.getItem('donggan_guest_recent_orders_v1') || '[]');
  } catch (e) {
    return [];
  }
}

function recordGuestRecentOrderId(orderId) {
  const list = getRecentGuestOrderIds();
  if (!list.includes(orderId)) {
    list.unshift(orderId);
    localStorage.setItem('donggan_guest_recent_orders_v1', JSON.stringify(list.slice(0, 10)));
  }
}

async function refreshMyOrdersFromCloud() {
  if (db) {
    const ok = await syncAllFromSupabase();
    if (ok) showToast('已同步最新訂單配送進度！', 'success');
  }
  renderMyOrdersDashboard();
}

function renderMyOrdersDashboard() {
  const section = document.getElementById('my-orders-dashboard');
  const titleEl = document.getElementById('my-orders-title');
  const subEl = document.getElementById('my-orders-subtitle');
  const grid = document.getElementById('my-orders-cards-grid');
  if (!section || !titleEl || !subEl || !grid) return;

  let myOrders = [];
  if (AppState.currentMember) {
    const m = AppState.currentMember;
    const cleanMemberPhone = (m.phone || '').replace(/[-\s]/g, '');
    myOrders = AppState.orders.filter(o =>
      (o.memberUsername && o.memberUsername === m.username) ||
      (cleanMemberPhone && (o.customerPhone || '').replace(/[-\s]/g, '') === cleanMemberPhone)
    );
    titleEl.textContent = `${m.name} 的專屬訂單看板（共 ${myOrders.length} 筆）`;
    subEl.textContent = '已自動綁定您的會員帳號與手機號碼，下單與退貨進度即時顯示於此';
  } else {
    const guestIds = getRecentGuestOrderIds();
    myOrders = AppState.orders.filter(o => guestIds.includes(o.orderId));
    titleEl.textContent = `本機近期訂購紀錄（共 ${myOrders.length} 筆）`;
    subEl.textContent = '登入會員可跨裝置永久同步所有歷史訂單；訪客下單亦會自動保留於此看板';
  }

  if (myOrders.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  grid.innerHTML = myOrders.map(o => {
    const orderRmas = AppState.rmaRequests.filter(r => r.orderId === o.orderId);
    const canApplyRma = ['配送中', '已完成'].includes(o.status) && !orderRmas.some(r => r.logisticsStatus !== '已取消');
    const statusColors = {
      '待確認': 'bg-amber-100 text-amber-900',
      '備貨中': 'bg-sky-100 text-sky-800',
      '配送中': 'bg-indigo-100 text-indigo-800',
      '已完成': 'bg-emerald-100 text-emerald-800',
      '已取消': 'bg-slate-200 text-slate-600'
    };
    const badgeCls = statusColors[o.status] || 'bg-sky-100 text-sky-800';

    return `
      <div class="rounded-2xl border-2 border-sky-100 bg-sky-50/30 p-3.5 flex flex-col justify-between gap-2.5 text-xs">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-1">
            <span class="font-mono font-black text-sky-700">${escapeHTML(o.orderId)}</span>
            <span class="px-2.5 py-0.5 rounded-full font-black ${badgeCls}">${escapeHTML(o.status)}</span>
          </div>
          <p class="text-[11px] text-slate-500">${escapeHTML(o.createdAt)} • ${escapeHTML(o.paymentStatus)}</p>
          <p class="font-bold text-slate-800">${o.items.map(i => `${escapeHTML(i.name)} × ${i.qty}箱`).join('、')}</p>
          <p class="text-[11px] text-slate-600 truncate">📍 ${escapeHTML(o.address)}</p>
          ${orderRmas.map(r => `
            <div class="p-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-bold">
              🔄 退貨單 ${escapeHTML(r.rmaNo)}：${escapeHTML(r.logisticsStatus)} / ${escapeHTML(r.refundStatus)} (NT$${r.refundAmount.toLocaleString()})
            </div>
          `).join('')}
        </div>

        <div class="pt-2 border-t border-dashed border-sky-200 flex items-center justify-between gap-2">
          <span class="font-black text-sm text-sky-700">NT$ ${o.grandTotal.toLocaleString()} <small class="text-[11px] text-slate-500">(${o.totalBoxes}箱)</small></span>
          <div class="flex items-center gap-1.5">
            ${o.status === '待確認' ? `<button type="button" onclick="cancelPendingOrderByCustomer('${escapeHTML(o.orderId)}')" class="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 font-black text-[11px]">取消訂單</button>` : ''}
            ${canApplyRma ? `<button type="button" onclick="openCustomerRmaModal('${escapeHTML(o.orderId)}')" class="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-black text-[11px]">🔄 申請退貨</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function simulatePayOrder(orderId) {
  const order = AppState.orders.find(o => o.orderId === orderId);
  if (!order) return;
  order.paymentStatus = '已付款';
  order.tradeNo = order.tradeNo || ('PAY-' + Date.now().toString().slice(-8));
  if (db) {
    await db.rpc('customer_update_order_action', { p_order_id: orderId, p_action: 'PAY', p_trade_no: order.tradeNo });
  }
  if (AppState.latestOrderId === orderId) displayReceipt(order);
  renderMyOrdersDashboard();
  searchCustomerOrders();
  showToast(`訂單 ${orderId} 已完成付款核銷（序號：${order.tradeNo}）！`, 'success');
}

function clearReceiptCard() {
  AppState.latestOrderId = null;
  const card = document.getElementById('receipt-card');
  if (card) card.classList.add('hidden');
  const details = document.getElementById('receipt-details');
  if (details) details.innerHTML = '';
  const payBox = document.getElementById('receipt-pay-action-box');
  if (payBox) payBox.innerHTML = '';
  showToast('已清除訂購單憑證顯示', 'info');
}
