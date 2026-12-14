// =========================================================================
// admin_service.js - 「動感的美」商行管理後台全功能模組 (v2.8 安全修復版)
// =========================================================================
const ADMIN_SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const ADMIN_MAX_LOGIN_ATTEMPTS = 5;
const ADMIN_LOCKOUT_MS = 60 * 1000;
let _adminFailedAttempts = 0;
let _adminLockoutUntil = 0;

function isAdminSessionValid() {
  if (sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) !== 'true') return false;
  const loginTs = parseInt(sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN_TS) || '0', 10);
  if (!loginTs || (Date.now() - loginTs > ADMIN_SESSION_TTL_MS) || !getAdminAuthPair()) {
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN_TS);
    clearRuntimeAdminCredentials();
    return false;
  }
  return true;
}

function openAdminLoginModal() {
  if (isAdminSessionValid()) {
    enterAdminDashboard(true);
    return;
  }
  document.getElementById('admin-login-modal').classList.remove('hidden');
  document.getElementById('admin-username-input').value = '';
  document.getElementById('admin-password-input').value = '';
  document.getElementById('admin-captcha-input').value = '';
  document.getElementById('login-error-banner').classList.add('hidden');
  generateCaptcha();
}
function closeAdminLoginModal() { document.getElementById('admin-login-modal').classList.add('hidden'); }
function toggleLoginPasswordVisibility() {
  const i = document.getElementById('admin-password-input');
  i.type = i.type === 'password' ? 'text' : 'password';
}

function generateSecureRandomIndex(max) {
  if (window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function generateCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars.charAt(generateSecureRandomIndex(chars.length));
  AppState.currentCaptcha = code;
  const canvas = document.getElementById('captcha-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F0F9FF';
  ctx.fillRect(0, 0, 120, 44);
  for (let l = 0; l < 3; l++) {
    ctx.beginPath();
    ctx.moveTo(generateSecureRandomIndex(120), generateSecureRandomIndex(44));
    ctx.lineTo(generateSecureRandomIndex(120), generateSecureRandomIndex(44));
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.font = '900 22px monospace';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(18 + i * 25, 22);
    ctx.rotate((generateSecureRandomIndex(20) - 10) * Math.PI / 180);
    ctx.fillStyle = ['#0369A1', '#BE123C', '#0F766E', '#1E293B'][i];
    ctx.fillText(code[i], -6, 0);
    ctx.restore();
  }
}

async function handleAdminLoginSubmit(e) {
  e.preventDefault();
  const errBanner = document.getElementById('login-error-banner');
  const errText = document.getElementById('login-error-text');

  if (Date.now() < _adminLockoutUntil) {
    const sec = Math.ceil((_adminLockoutUntil - Date.now()) / 1000);
    errText.textContent = `嘗試次數過多，請於 ${sec} 秒後再試`;
    errBanner.classList.remove('hidden');
    return;
  }

  const u = clampText(document.getElementById('admin-username-input').value, 40);
  const p = document.getElementById('admin-password-input').value;
  const c = document.getElementById('admin-captcha-input').value.trim().toUpperCase();

  if (!AppState.currentCaptcha || c !== AppState.currentCaptcha) {
    errText.textContent = '驗證碼錯誤';
    errBanner.classList.remove('hidden');
    generateCaptcha();
    return;
  }
  AppState.currentCaptcha = '';

  if (!db) {
    errText.textContent = '無法連線至雲端驗證服務，請檢查網路';
    errBanner.classList.remove('hidden');
    return;
  }

  const { data: verified, error } = await db.rpc('verify_admin_login', {
    p_username: u,
    p_password: p
  });

  if (error) {
    if ((error.message || '').includes('TOO_MANY_ATTEMPTS')) {
      _adminLockoutUntil = Date.now() + 5 * 60 * 1000;
      errText.textContent = '伺服器端偵測到連續登入失敗，已鎖定此帳號 5 分鐘，請稍後再試';
    } else {
      errText.textContent = '驗證服務異常（請確認已執行 02_admin_auth_rpc.sql）：' + error.message;
    }
    errBanner.classList.remove('hidden');
    generateCaptcha();
    return;
  }

  if (!verified) {
    _adminFailedAttempts += 1;
    if (_adminFailedAttempts >= ADMIN_MAX_LOGIN_ATTEMPTS) {
      _adminLockoutUntil = Date.now() + ADMIN_LOCKOUT_MS;
      _adminFailedAttempts = 0;
    }
    errText.textContent = '管理員帳號或密碼錯誤';
    errBanner.classList.remove('hidden');
    document.getElementById('admin-password-input').value = '';
    generateCaptcha();
    return;
  }

  _adminFailedAttempts = 0;
  setRuntimeAdminCredentials(u, p);
  sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'true');
  sessionStorage.setItem(STORAGE_KEYS.ADMIN_TOKEN_TS, String(Date.now()));
  document.getElementById('admin-password-input').value = '';
  await syncAllFromSupabase();
  closeAdminLoginModal();
  enterAdminDashboard(true);
}

function enterAdminDashboard(notify = true) {
  document.getElementById('storefront-view').classList.add('hidden');
  document.getElementById('mobile-cart-bar').classList.add('hidden');
  document.getElementById('admin-view').classList.remove('hidden');
  updateRmaBadgeCount();
  switchAdminTab('orders');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (notify) showToast('已進入商行管理後台', 'success');
}

function adminLogout() {
  sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
  sessionStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN_TS);
  clearRuntimeAdminCredentials();
  document.getElementById('admin-view').classList.add('hidden');
  document.getElementById('storefront-view').classList.remove('hidden');
  document.getElementById('mobile-cart-bar').classList.remove('hidden');
  applySiteLanguage(AppState.lang);
}

function switchToStorefront(e) {
  if (e && isAdminSessionValid()) {
    document.getElementById('admin-view').classList.add('hidden');
    document.getElementById('storefront-view').classList.remove('hidden');
    applySiteLanguage(AppState.lang);
  }
  if (typeof switchStorefrontPage === 'function') {
    switchStorefrontPage('shop');
  }
}

function switchAdminTab(tab) {
  ['orders', 'rma', 'products', 'promo', 'fortune', 'support', 'members', 'settings'].forEach(n => {
    document.getElementById(`tab-admin-${n}`).className = n === tab
      ? 'px-4 py-2.5 rounded-2xl bg-sky-700 text-white font-black text-xs sm:text-sm shadow-sm'
      : 'px-4 py-2.5 rounded-2xl bg-white text-slate-800 border-2 border-sky-200 hover:bg-sky-50 font-black text-xs sm:text-sm';
    document.getElementById(`admin-panel-${n}`).classList.toggle('hidden', n !== tab);
  });
  if (tab === 'orders') { renderAdminOrders(); renderDispatchSummary(); }
  if (tab === 'rma') renderAdminRmaPanel();
  if (tab === 'products') renderAdminProducts();
  if (tab === 'promo') renderAdminPromoForm();
  if (tab === 'fortune') renderAdminFortunePanel();
  if (tab === 'support') renderAdminSupportPanel();
  if (tab === 'members') renderAdminMembersPanel();
  if (tab === 'settings') renderAdminSettingsForm();
}

function updateRmaBadgeCount() {
  const badge = document.getElementById('admin-rma-badge');
  if (!badge) return;
  const pending = AppState.rmaRequests.filter(r => r.logisticsStatus !== '已取消' && (r.logisticsStatus !== '已收回驗收' || r.refundStatus === '待退款')).length;
  badge.textContent = pending;
  badge.classList.toggle('hidden', pending === 0);
}

// --- 喝水籤詩管理 ---
function renderAdminDinoSettings() {
  const dc = AppState.dinoConfig || DEFAULT_DINO_CONFIG;
  const bEl = document.getElementById('admin-dino-body-color');
  const bellyEl = document.getElementById('admin-dino-belly-color');
  const spineEl = document.getElementById('admin-dino-spine-color');
  const pinToggle = document.getElementById('admin-dino-pinned-toggle');
  const pinInput = document.getElementById('admin-dino-pinned-input');
  const linesEl = document.getElementById('admin-dino-lines-list');
  if (!bEl) return;

  bEl.value = sanitizeHexColor(dc.bodyColor, DEFAULT_DINO_CONFIG.bodyColor);
  bellyEl.value = sanitizeHexColor(dc.bellyColor, DEFAULT_DINO_CONFIG.bellyColor);
  spineEl.value = sanitizeHexColor(dc.spineColor, DEFAULT_DINO_CONFIG.spineColor);
  pinToggle.checked = !!dc.pinnedEnabled;
  pinInput.value = dc.pinnedMessage || '';

  const lines = Array.isArray(dc.lines) && dc.lines.length > 0 ? dc.lines : DEFAULT_DINO_CONFIG.lines;
  linesEl.innerHTML = lines.map((line, idx) => `
    <div class="flex items-center gap-2 bg-emerald-50/60 p-2.5 rounded-2xl border border-emerald-200">
      <span class="px-2 py-1 rounded-lg bg-emerald-200 text-emerald-950 font-black text-xs">#${idx + 1}</span>
      <input type="text" value="${escapeHTML(line)}" onchange="updateAdminDinoLine(${idx}, this.value)" class="flex-1 px-3 py-1.5 rounded-xl border bg-white text-xs font-bold" />
      <button type="button" onclick="deleteAdminDinoLine(${idx})" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs">刪除</button>
    </div>
  `).join('');
}

async function saveAdminDinoAppearanceAndPin(e) {
  e.preventDefault();
  AppState.dinoConfig.bodyColor = sanitizeHexColor(document.getElementById('admin-dino-body-color').value, DEFAULT_DINO_CONFIG.bodyColor);
  AppState.dinoConfig.bellyColor = sanitizeHexColor(document.getElementById('admin-dino-belly-color').value, DEFAULT_DINO_CONFIG.bellyColor);
  AppState.dinoConfig.spineColor = sanitizeHexColor(document.getElementById('admin-dino-spine-color').value, DEFAULT_DINO_CONFIG.spineColor);
  AppState.dinoConfig.pinnedEnabled = document.getElementById('admin-dino-pinned-toggle').checked;
  AppState.dinoConfig.pinnedMessage = clampText(document.getElementById('admin-dino-pinned-input').value, 150);
  await dbSaveConfig('dino_config', AppState.dinoConfig);
  renderChibiDinoMascot();
  showToast('Q版小恐龍顏色與置頂台詞已儲存並同步雲端！', 'success');
}

async function addAdminDinoLine(e) {
  e.preventDefault();
  const inp = document.getElementById('new-dino-line-input');
  const val = clampText(inp && inp.value, 150);
  if (!val) return;
  AppState.dinoConfig.lines.unshift(val);
  inp.value = '';
  await dbSaveConfig('dino_config', AppState.dinoConfig);
  renderAdminDinoSettings();
  renderChibiDinoMascot();
  showToast('已新增小恐龍台詞！', 'success');
}

async function updateAdminDinoLine(idx, val) {
  const t = clampText(val, 150);
  if (!t || !AppState.dinoConfig.lines[idx]) return;
  AppState.dinoConfig.lines[idx] = t;
  await dbSaveConfig('dino_config', AppState.dinoConfig);
  renderChibiDinoMascot();
}

async function deleteAdminDinoLine(idx) {
  AppState.dinoConfig.lines.splice(idx, 1);
  if (AppState.dinoConfig.lines.length === 0) AppState.dinoConfig.lines = [...DEFAULT_DINO_CONFIG.lines];
  await dbSaveConfig('dino_config', AppState.dinoConfig);
  renderAdminDinoSettings();
  renderChibiDinoMascot();
}

function renderAdminFortunePanel() {
  renderAdminDinoSettings();
  const fc = AppState.fortuneConfig || DEFAULT_FORTUNE_CONFIG;
  const toggle = document.getElementById('fortune-pinned-toggle');
  const input = document.getElementById('fortune-pinned-input');
  const listEl = document.getElementById('admin-fortune-lines-list');
  if (!toggle || !input || !listEl) return;

  toggle.checked = !!fc.pinnedEnabled;
  input.value = fc.pinnedMessage || '';

  const lines = Array.isArray(fc.lines) && fc.lines.length > 0 ? fc.lines : DEFAULT_FORTUNE_CONFIG.lines;
  listEl.innerHTML = lines.map((line, idx) => `
    <div class="flex items-center gap-2 bg-amber-50/50 p-2.5 rounded-2xl border border-amber-200">
      <span class="px-2 py-1 rounded-lg bg-amber-200 text-amber-950 font-black text-xs">#${idx + 1}</span>
      <input type="text" value="${escapeHTML(line)}" onchange="updateFortuneLine(${idx}, this.value)" class="flex-1 px-3 py-1.5 rounded-xl border bg-white text-xs font-bold" />
      <button type="button" onclick="deleteFortuneLine(${idx})" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs">刪除</button>
    </div>
  `).join('');
}

async function persistFortuneConfig() {
  await dbSaveConfig('fortune_config', AppState.fortuneConfig);
}

async function toggleFortunePinnedState() {
  const toggle = document.getElementById('fortune-pinned-toggle');
  AppState.fortuneConfig.pinnedEnabled = !!(toggle && toggle.checked);
  await persistFortuneConfig();
  showToast(AppState.fortuneConfig.pinnedEnabled ? '已啟用喝水籤詩強制置頂' : '已解除喝水籤詩強制置頂', 'info');
}

async function saveFortunePinnedMessage() {
  const input = document.getElementById('fortune-pinned-input');
  const msg = clampText(input && input.value, 150);
  AppState.fortuneConfig.pinnedMessage = msg;
  if (msg) {
    AppState.fortuneConfig.pinnedEnabled = true;
    const toggle = document.getElementById('fortune-pinned-toggle');
    if (toggle) toggle.checked = true;
  }
  await persistFortuneConfig();
  showToast('喝水籤詩置頂設定已儲存並同步雲端！', 'success');
}

function generateRandomFortuneWordsIntoInput() {
  const opener = FORTUNE_RANDOM_WORDS.openers[Math.floor(Math.random() * FORTUNE_RANDOM_WORDS.openers.length)];
  const action = FORTUNE_RANDOM_WORDS.actions[Math.floor(Math.random() * FORTUNE_RANDOM_WORDS.actions.length)];
  const blessing = FORTUNE_RANDOM_WORDS.blessings[Math.floor(Math.random() * FORTUNE_RANDOM_WORDS.blessings.length)];
  const input = document.getElementById('new-fortune-line-input');
  if (input) {
    input.value = `${opener}好運到！現在就${action}，${blessing}`;
  }
}

async function addNewFortuneLine(e) {
  e.preventDefault();
  const input = document.getElementById('new-fortune-line-input');
  const val = clampText(input && input.value, 150);
  if (!val) return;
  if (!Array.isArray(AppState.fortuneConfig.lines)) AppState.fortuneConfig.lines = [];
  AppState.fortuneConfig.lines.unshift(val);
  input.value = '';
  await persistFortuneConfig();
  renderAdminFortunePanel();
  showToast('已新增喝水籤詩並同步雲端！', 'success');
}

async function updateFortuneLine(idx, val) {
  const trimmed = clampText(val, 150);
  if (!trimmed || !AppState.fortuneConfig.lines[idx]) return;
  AppState.fortuneConfig.lines[idx] = trimmed;
  await persistFortuneConfig();
  showToast('籤詩內容已更新', 'success');
}

async function deleteFortuneLine(idx) {
  if (!Array.isArray(AppState.fortuneConfig.lines)) return;
  AppState.fortuneConfig.lines.splice(idx, 1);
  if (AppState.fortuneConfig.lines.length === 0) {
    AppState.fortuneConfig.lines = [...DEFAULT_FORTUNE_CONFIG.lines];
  }
  await persistFortuneConfig();
  renderAdminFortunePanel();
  showToast('已刪除該則籤詩', 'info');
}

async function resetDefaultFortuneLines() {
  AppState.fortuneConfig = {
    pinnedEnabled: false,
    pinnedMessage: '',
    lines: [...DEFAULT_FORTUNE_CONFIG.lines]
  };
  await persistFortuneConfig();
  renderAdminFortunePanel();
  showToast('已恢復預設喝水籤詩庫', 'info');
}

// --- 訂單與司機簽收單 ---
function renderDispatchSummary() {
  const routeFilter = document.getElementById('dispatch-route-filter').value;
  const activeOrders = AppState.orders.filter(o =>
    !['已完成', '已取消'].includes(o.status) &&
    (routeFilter === 'ALL' || o.deliveryArea === routeFilter || (o.address || '').includes(routeFilter))
  );
  const boxMap = {};
  activeOrders.forEach(o => o.items.forEach(i => { boxMap[i.name] = (boxMap[i.name] || 0) + i.qty; }));

  const entries = Object.entries(boxMap);
  document.getElementById('dispatch-box-summary').innerHTML = entries.length === 0
    ? `<span class="text-slate-400">此路線目前無待出貨箱數</span>`
    : entries.map(([name, cnt]) => `<span class="px-3 py-1.5 rounded-xl bg-teal-100 text-teal-900 border border-teal-300">${escapeHTML(name)}：<strong>${cnt} 箱</strong></span>`).join('');

  document.getElementById('print-shop-title').textContent = `${AppState.shopSettings.shopName} • 專車出貨與客戶簽收單`;
  document.getElementById('print-date-info').textContent = `列印時間：${new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })} ｜ 路線篩選：${routeFilter}`;
  document.getElementById('print-orders-tbody').innerHTML = activeOrders.length === 0
    ? `<p class="text-slate-500 py-4">目前無待配送訂單</p>`
    : activeOrders.map(o => `
      <div class="border border-slate-300 rounded-xl p-3 flex flex-col sm:flex-row justify-between gap-2">
        <div>
          <p class="font-black">${escapeHTML(o.orderId)} ｜ ${escapeHTML(o.customerName)} (${escapeHTML(o.customerPhone)})</p>
          <p>地址：${escapeHTML(o.address)} ｜ 搬運：${escapeHTML(o.elevator)} ｜ 時段：${escapeHTML(o.timeSlot)}</p>
          <p>品項：${o.items.map(i => `${escapeHTML(i.name)}×${i.qty}箱`).join('、')}</p>
        </div>
        <div class="text-right font-black shrink-0">
          <p>共 ${o.totalBoxes} 箱</p>
          <p>應收 NT$${o.grandTotal.toLocaleString()} (${escapeHTML(o.payment)})</p>
        </div>
      </div>
    `).join('');
}

function printDispatchSheet() {
  renderDispatchSummary();
  window.print();
}

function getFilteredAdminOrders() {
  const f = document.getElementById('admin-order-filter').value;
  const routeEl = document.getElementById('admin-order-route-filter');
  const routeVal = routeEl ? routeEl.value : 'ALL';
  const kw = document.getElementById('admin-order-search').value.trim().toLowerCase();

  return AppState.orders.filter(o => {
    const mf = f === 'ALL' || (f === 'UNFINISHED' && !['已完成', '已取消'].includes(o.status)) || (f === 'WHOLESALE' && o.totalBoxes >= 10) || o.status === f;
    const mr = routeVal === 'ALL' || o.deliveryArea === routeVal || (o.address || '').includes(routeVal);
    const mk = !kw || o.orderId.toLowerCase().includes(kw) || o.customerName.toLowerCase().includes(kw) || o.customerPhone.includes(kw) || o.address.toLowerCase().includes(kw);
    return mf && mr && mk;
  });
}

function sanitizeCsvCell(val) {
  let str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function getTaipeiDateStr() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Taipei' });
}

function exportFilteredOrdersCSV() {
  const list = getFilteredAdminOrders();
  if (!list.length) {
    showToast('目前篩選結果沒有可匯出的訂單', 'warning');
    return;
  }
  const headers = ['訂單編號', '建立時間', '訂單狀態', '金流狀態', '客戶名稱', '聯絡電話', '配送區域', '詳細地址', '搬運條件', '配送時段', '品項明細', '總箱數', '小計', '折扣', '運費', '應付總額', '付款方式', '備註'];
  const rows = list.map(o => [
    o.orderId,
    o.createdAt,
    o.status,
    o.paymentStatus,
    o.customerName,
    o.customerPhone,
    o.deliveryArea,
    o.address,
    o.elevator,
    o.timeSlot,
    o.items.map(i => `${i.name}x${i.qty}`).join(' / '),
    o.totalBoxes,
    o.subtotal,
    o.discount,
    o.shipping,
    o.grandTotal,
    o.payment,
    o.note
  ]);
  const csvContent = '\uFEFF' + [headers, ...rows]
    .map(r => r.map(sanitizeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = getTaipeiDateStr();
  a.href = url;
  a.download = `動感的美_訂單對帳報表_${today}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`已匯出 ${list.length} 筆訂單對帳 CSV！`, 'success');
}

function renderAdminOrders() {
  const valid = AppState.orders.filter(o => o.status !== '已取消');
  document.getElementById('stat-total-orders').textContent = AppState.orders.length;
  document.getElementById('stat-pending-orders').textContent = AppState.orders.filter(o => ['待確認', '備貨中'].includes(o.status)).length;
  document.getElementById('stat-total-boxes').innerHTML = `${valid.reduce((s, o) => s + o.totalBoxes, 0)} <small class="text-sm">箱</small>`;
  document.getElementById('stat-total-revenue').textContent = `NT$ ${valid.reduce((s, o) => s + o.grandTotal, 0).toLocaleString()}`;

  const list = getFilteredAdminOrders();
  const el = document.getElementById('admin-orders-list');
  if (list.length === 0) {
    el.innerHTML = `<div class="text-center py-10 text-sm font-bold text-slate-400">無符合條件的訂單</div>`;
    return;
  }

  el.innerHTML = list.map(o => {
    const safeOrderId = escapeHTML(o.orderId);
    return `
    <div class="rounded-2xl border-2 border-slate-200 bg-white p-4 sm:p-5 space-y-3 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-mono font-black text-sm text-sky-700">${safeOrderId}</span>
          <span class="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700 font-black">${escapeHTML(o.status)}</span>
          <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold">${escapeHTML(o.paymentStatus)}</span>
          ${o.rmaStatus && o.rmaStatus !== '無退貨' ? `<span class="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-black">${escapeHTML(o.rmaStatus)}</span>` : ''}
          <span class="text-slate-400">${escapeHTML(o.createdAt)}</span>
        </div>
        <div class="flex items-center gap-2">
          <select data-order-id="${safeOrderId}" onchange="quickUpdateOrderStatus(this.dataset.orderId, this.value)" class="px-2.5 py-1 rounded-xl border border-slate-300 font-bold bg-slate-50">
            ${['待確認', '備貨中', '配送中', '已完成', '已取消'].map(st => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
          <select data-order-id="${safeOrderId}" onchange="quickUpdatePaymentStatus(this.dataset.orderId, this.value)" class="px-2.5 py-1 rounded-xl border border-emerald-300 font-bold bg-emerald-50 text-emerald-900">
            ${['未付款', '貨到待收', '已付款', '退款處理中', '部分退款', '已全額退款'].map(ps => `<option value="${ps}" ${o.paymentStatus === ps ? 'selected' : ''}>金流:${ps}</option>`).join('')}
          </select>
          <button type="button" data-order-id="${safeOrderId}" onclick="deleteOrder(this.dataset.orderId)" title="刪除訂單" class="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold"><i class="ph-bold ph-trash"></i></button>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div class="md:col-span-5 space-y-1">
          <p><strong>客戶：</strong>${escapeHTML(o.customerName)} (${escapeHTML(o.customerPhone)})</p>
          <p><strong>地址：</strong>${escapeHTML(o.address)}</p>
          <p><strong>搬運/時段：</strong>${escapeHTML(o.elevator)} ｜ ${escapeHTML(o.timeSlot)}</p>
          <p><strong>備註：</strong>${escapeHTML(o.note)}</p>
        </div>
        <div class="md:col-span-7 bg-slate-50 rounded-xl p-3 flex flex-col justify-between gap-2">
          <div class="flex flex-wrap gap-1.5">${o.items.map(i => `<span class="px-2 py-1 rounded-lg bg-white border font-bold">${escapeHTML(i.name)} × ${i.qty}箱</span>`).join('')}</div>
          <div class="flex justify-between pt-2 border-t font-black">
            <span>共 ${o.totalBoxes} 箱 (折 -NT$${o.discount} / 運 NT$${o.shipping})</span>
            <span class="text-sm text-sky-700">NT$ ${o.grandTotal.toLocaleString()} ${o.refundedAmount > 0 ? `(已退 $${o.refundedAmount})` : ''}</span>
          </div>
        </div>
      </div>
    </div>
  `;
  }).join('');
}

async function quickUpdateOrderStatus(id, st) {
  const o = AppState.orders.find(x => x.orderId === id);
  if (!o) return;
  const prevStatus = o.status;
  const prevPay = o.paymentStatus;
  o.status = st;
  if (st === '已完成' && o.paymentStatus === '貨到待收') {
    o.paymentStatus = '已付款';
  }
  const ok = await adminCallRpc('UPDATE_ORDER', { order_id: o.orderId, status: o.status, payment_status: o.paymentStatus, rma_status: o.rmaStatus, refunded_amount: o.refundedAmount });
  if (!ok) {
    o.status = prevStatus;
    o.paymentStatus = prevPay;
    renderAdminOrders();
    return;
  }
  renderAdminOrders();
  renderDispatchSummary();
  showToast(`訂單 ${id} 已更新為「${st}」`, 'success');
}

async function quickUpdatePaymentStatus(id, ps) {
  const o = AppState.orders.find(x => x.orderId === id);
  if (!o) return;
  const prevPay = o.paymentStatus;
  o.paymentStatus = ps;
  const ok = await adminCallRpc('UPDATE_ORDER', { order_id: o.orderId, status: o.status, payment_status: o.paymentStatus, rma_status: o.rmaStatus, refunded_amount: o.refundedAmount });
  if (!ok) {
    o.paymentStatus = prevPay;
    renderAdminOrders();
    return;
  }
  renderAdminOrders();
  renderDispatchSummary();
  showToast(`訂單 ${id} 金流狀態已更新為「${ps}」`, 'success');
}

async function deleteOrder(id) {
  if (!confirm(`⚠️ 確定要永久刪除訂單「${id}」嗎？刪除後將無法復原！`)) return;
  const ok = await dbDeleteOrder(id);
  if (ok) {
    renderAdminOrders();
    renderDispatchSummary();
    showToast(`已刪除訂單 ${id}`, 'info');
  }
}

function renderAdminRmaPanel() {
  updateRmaBadgeCount();
  const listAll = AppState.rmaRequests || [];
  document.getElementById('stat-rma-total').textContent = listAll.length;
  document.getElementById('stat-rma-pending-pickup').textContent = listAll.filter(r => ['待派車回收', '回收中'].includes(r.logisticsStatus)).length;
  document.getElementById('stat-rma-pending-refund').textContent = listAll.filter(r => r.logisticsStatus === '已收回驗收' && r.refundStatus === '待退款').length;
  const refundedSum = listAll.filter(r => r.refundStatus === '已退款').reduce((s, r) => s + (r.refundAmount || 0), 0);
  document.getElementById('stat-rma-refunded-sum').textContent = `NT$ ${refundedSum.toLocaleString()}`;

  const container = document.getElementById('admin-rma-list');
  if (listAll.length === 0) {
    container.innerHTML = `<div class="text-center py-10 text-sm font-bold text-slate-400">目前尚無退貨逆物流申請單</div>`;
    return;
  }

  container.innerHTML = listAll.map(r => {
    const isPickedUp = r.logisticsStatus === '已收回驗收';
    const isRefunded = r.refundStatus === '已退款';
    const isCanceled = r.logisticsStatus === '已取消';
    const safeRmaNo = escapeHTML(r.rmaNo);
    return `
      <div class="rounded-2xl border-2 ${isCanceled ? 'border-slate-200 opacity-70' : 'border-rose-200 bg-white'} p-4 sm:p-5 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono font-black text-sm text-rose-600">${safeRmaNo}</span>
            <span class="text-slate-500 font-bold">原單：<strong class="font-mono text-sky-700">${escapeHTML(r.orderId)}</strong></span>
            <span class="px-2.5 py-0.5 rounded-full font-black ${isPickedUp ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">逆物流：${escapeHTML(r.logisticsStatus)}</span>
            <span class="px-2.5 py-0.5 rounded-full font-black ${isRefunded ? 'bg-teal-100 text-teal-900' : r.refundStatus === '待退款' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}">逆金流：${escapeHTML(r.refundStatus)}</span>
            ${r.restocked ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-bold">✓ 庫存已自動回補</span>` : ''}
          </div>
          <span class="text-slate-400">${escapeHTML(r.createdAt)}</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div class="md:col-span-5 space-y-1">
            <p><strong>申請客戶：</strong>${escapeHTML(r.customerName)} (${escapeHTML(r.customerPhone)})</p>
            <p><strong>回收地址：</strong>${escapeHTML(r.address)}</p>
            <p><strong>退貨原因：</strong><span class="text-rose-600 font-bold">${escapeHTML(r.reason)}</span> ${r.note ? `(${escapeHTML(r.note)})` : ''}</p>
            <p><strong>退款方式：</strong>${escapeHTML(r.refundMethod)} ${r.refundAccount ? `[${escapeHTML(r.refundAccount)}]` : ''}</p>
          </div>
          <div class="md:col-span-7 bg-slate-50 rounded-xl p-3 flex flex-col justify-between gap-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1.5">${r.items.map(i => `<span class="px-2 py-1 rounded-lg bg-white border font-bold">${escapeHTML(i.name)} × ${i.qty}箱</span>`).join('')}</div>
              <span class="font-black text-sm text-rose-600">退 ${r.returnBoxes} 箱 ｜ 應退 NT$ ${r.refundAmount.toLocaleString()}</span>
            </div>

            ${!isCanceled ? `
            <div class="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                ${r.logisticsStatus === '待派車回收' ? `<button type="button" data-rma-no="${safeRmaNo}" onclick="updateAdminRmaLogistics(this.dataset.rmaNo, '回收中')" class="px-3 py-1.5 rounded-xl bg-amber-500 text-white font-black">🚚 一鍵派車回收</button>` : ''}
                ${['待派車回收', '回收中'].includes(r.logisticsStatus) ? `<button type="button" data-rma-no="${safeRmaNo}" onclick="updateAdminRmaLogistics(this.dataset.rmaNo, '已收回驗收')" class="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-black">📦 確認收回驗收 (+補庫存)</button>` : ''}
                ${r.logisticsStatus !== '已收回驗收' ? `<button type="button" data-rma-no="${safeRmaNo}" onclick="updateAdminRmaLogistics(this.dataset.rmaNo, '已取消')" class="px-2.5 py-1.5 rounded-xl bg-slate-200 text-slate-700 font-bold">駁回/取消</button>` : ''}
              </div>
              <div class="flex items-center gap-1.5">
                ${r.refundStatus === '待退款' ? `
                  <input type="text" id="rma-trade-no-${safeRmaNo}" placeholder="退刷序號/匯款後5碼" class="w-36 px-2.5 py-1.5 rounded-xl border border-rose-300 bg-white font-mono text-[11px]" />
                  <button type="button" data-rma-no="${safeRmaNo}" onclick="confirmAdminRmaRefund(this.dataset.rmaNo)" class="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-black">💸 確認完成退款</button>
                ` : isRefunded ? `<span class="text-teal-800 font-black">✅ 已退款 (${escapeHTML(r.refundTradeNo)})</span>` : ''}
              </div>
            </div>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function updateAdminRmaLogistics(rmaNo, newStatus) {
  const rma = AppState.rmaRequests.find(r => r.rmaNo === rmaNo);
  if (!rma) return;
  rma.logisticsStatus = newStatus;
  if (newStatus === '已取消') {
    const ord = AppState.orders.find(o => o.orderId === rma.orderId);
    if (ord) {
      ord.rmaStatus = '無退貨';
      await adminCallRpc('UPDATE_ORDER', {
        order_id: ord.orderId,
        status: ord.status,
        payment_status: ord.paymentStatus,
        rma_status: '無退貨',
        refunded_amount: ord.refundedAmount
      });
    }
  }
  await adminCallRpc('UPDATE_RMA', { rma_no: rma.rmaNo, logistics_status: rma.logisticsStatus, refund_status: rma.refundStatus, refund_trade_no: rma.refundTradeNo });
  if (db) await syncAllFromSupabase();
  renderAdminRmaPanel();
  renderAdminProducts();
  showToast(newStatus === '已收回驗收' ? `退貨單 ${rmaNo} 已驗收並自動回補庫存！` : `物流狀態已更新為「${newStatus}」`, 'success');
}

async function confirmAdminRmaRefund(rmaNo) {
  const rma = AppState.rmaRequests.find(r => r.rmaNo === rmaNo);
  if (!rma) return;
  const input = document.getElementById(`rma-trade-no-${rmaNo}`);
  rma.refundStatus = '已退款';
  rma.refundTradeNo = clampText(input && input.value, 40) || ('REF-' + Date.now().toString().slice(-6));
  await adminCallRpc('UPDATE_RMA', { rma_no: rma.rmaNo, logistics_status: rma.logisticsStatus, refund_status: rma.refundStatus, refund_trade_no: rma.refundTradeNo });
  if (db) await syncAllFromSupabase();
  renderAdminRmaPanel();
  renderAdminOrders();
  showToast(`逆金流退款 NT$ ${rma.refundAmount.toLocaleString()} 已完成！`, 'success');
}

function renderAdminProducts() {
  document.getElementById('admin-products-grid').innerHTML = AppState.products.map(prod => `
    <div class="rounded-2xl border-2 ${prod.active ? 'border-sky-200 bg-white' : 'border-slate-200 bg-slate-50 opacity-75'} p-4 flex flex-col justify-between gap-3">
      <div class="flex items-start gap-3">
        <div class="w-20 h-20 rounded-xl bg-sky-50 border flex items-center justify-center overflow-hidden shrink-0">${renderProductMedia(prod, 72)}</div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-100 text-sky-800">${escapeHTML(prod.brand || '動感的美')}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${prod.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200'}">${prod.active ? '上架中' : '已下架'}</span>
          </div>
          <h5 class="font-black text-sm text-slate-800 truncate mt-1">${escapeHTML(prod.name)}</h5>
          <p class="text-xs text-slate-500 font-bold">NT$ ${prod.price} / 箱 ｜ 庫存：<strong>${prod.stock ?? 0}</strong> 箱</p>
          <p class="text-[11px] text-sky-700 truncate">${escapeHTML(prod.waterSource || '')}</p>
        </div>
      </div>
      <div class="flex gap-2">
        <button type="button" data-prod-id="${escapeHTML(prod.id)}" onclick="openProductEditorModal(this.dataset.prodId)" class="flex-1 py-2 rounded-xl bg-sky-600 text-white font-bold text-xs">編輯商品/庫存</button>
        <button type="button" data-prod-id="${escapeHTML(prod.id)}" onclick="toggleProductActive(this.dataset.prodId)" class="px-3 py-2 rounded-xl border font-bold text-xs">${prod.active ? '下架' : '上架'}</button>
      </div>
    </div>
  `).join('');
}

async function toggleProductActive(id) {
  const p = AppState.products.find(x => x.id === id);
  if (!p) return;
  p.active = !p.active;
  await dbUpsertProduct(p);
  renderAdminProducts();
}

function openProductEditorModal(prodId) {
  const m = document.getElementById('product-editor-modal');
  if (prodId) {
    const p = AppState.products.find(x => x.id === prodId);
    document.getElementById('edit-prod-id').value = p.id;
    document.getElementById('edit-prod-brand').value = p.brand || '動感的美';
    document.getElementById('edit-prod-name').value = p.name;
    document.getElementById('edit-prod-category').value = p.category;
    document.getElementById('edit-prod-cc').value = p.volumeCc || 600;
    document.getElementById('edit-prod-bottles').value = p.bottlesPerBox || 24;
    document.getElementById('edit-prod-spec').value = p.spec;
    document.getElementById('edit-prod-price').value = p.price;
    document.getElementById('edit-prod-stock').value = p.stock ?? 20;
    document.getElementById('edit-prod-source').value = p.waterSource || '';
    document.getElementById('edit-prod-waterinfo').value = p.waterInfo || '';
    document.getElementById('edit-prod-desc').value = p.desc;
    document.getElementById('edit-prod-tags').value = (p.tags || []).join(', ');
    document.getElementById('edit-prod-active').checked = p.active;
    AppState.editingProductImg = p.imageUrl || '';
    document.getElementById('edit-prod-img-url').value = p.imageUrl || '';
  } else {
    document.getElementById('edit-prod-id').value = '';
    document.getElementById('edit-prod-brand').value = '動感的美';
    document.getElementById('edit-prod-name').value = '';
    document.getElementById('edit-prod-category').value = 'pure';
    document.getElementById('edit-prod-cc').value = 600;
    document.getElementById('edit-prod-bottles').value = 24;
    document.getElementById('edit-prod-spec').value = '600cc × 24 瓶 / 箱';
    document.getElementById('edit-prod-price').value = 220;
    document.getElementById('edit-prod-stock').value = 50;
    document.getElementById('edit-prod-source').value = '台灣在地製造・純淨水源';
    document.getElementById('edit-prod-waterinfo').value = 'SGS 檢驗合格';
    document.getElementById('edit-prod-desc').value = '';
    document.getElementById('edit-prod-tags').value = '產地直送';
    document.getElementById('edit-prod-active').checked = true;
    AppState.editingProductImg = '';
    document.getElementById('edit-prod-img-url').value = '';
  }
  m.classList.remove('hidden');
}
function closeProductEditorModal() { document.getElementById('product-editor-modal').classList.add('hidden'); }
function updateProductImgPreviewFromUrl(u) { AppState.editingProductImg = sanitizeImageUrl(u); }
async function saveProductForm(e) {
  e.preventDefault();
  const id = document.getElementById('edit-prod-id').value;
  const rawImg = document.getElementById('edit-prod-img-url').value.trim();
  const safeImg = sanitizeImageUrl(rawImg);
  if (rawImg && !safeImg) {
    showToast('圖片網址僅支援 http:// 或 https:// 安全協定', 'warning');
    return;
  }
  const data = {
    brand: document.getElementById('edit-prod-brand').value,
    name: clampText(document.getElementById('edit-prod-name').value, 100),
    category: document.getElementById('edit-prod-category').value,
    volumeCc: Math.max(1, parseInt(document.getElementById('edit-prod-cc').value, 10) || 600),
    bottlesPerBox: Math.max(1, parseInt(document.getElementById('edit-prod-bottles').value, 10) || 24),
    spec: clampText(document.getElementById('edit-prod-spec').value, 80),
    price: Math.max(1, parseInt(document.getElementById('edit-prod-price').value, 10) || 220),
    stock: Math.max(0, parseInt(document.getElementById('edit-prod-stock').value, 10) || 0),
    waterSource: clampText(document.getElementById('edit-prod-source').value, 120),
    waterInfo: clampText(document.getElementById('edit-prod-waterinfo').value, 120),
    desc: clampText(document.getElementById('edit-prod-desc').value, 500),
    tags: document.getElementById('edit-prod-tags').value.split(/[,，]/).map(t => clampText(t, 30)).filter(Boolean).slice(0, 10),
    active: document.getElementById('edit-prod-active').checked,
    imageUrl: safeImg
  };
  let target;
  if (id) {
    target = AppState.products.find(x => x.id === id);
    if (target) Object.assign(target, data);
  } else {
    target = { id: 'prod-' + Date.now(), reviews: [], ...data };
    AppState.products.push(target);
  }
  if (target) await dbUpsertProduct(target);
  closeProductEditorModal();
  renderAdminProducts();
  showToast('商品資料已儲存並同步至 Supabase！', 'success');
}

function renderAdminPromoForm() {
  const r = AppState.promoRules;
  document.getElementById('promo-free-ship-boxes').value = r.freeShippingMinBoxes;
  document.getElementById('promo-shipping-fee').value = r.shippingFee;
  document.getElementById('promo-discount-enabled').checked = !!r.discountEnabled;
  document.getElementById('promo-discount-boxes').value = r.discountMinBoxes;
  document.getElementById('promo-discount-percent').value = r.discountPercent;
  document.getElementById('promo-custom-banner').value = r.customBannerText || '';
  renderAdminWheelForm();
}

function renderAdminWheelForm() {
  const wc = AppState.wheelConfig || DEFAULT_WHEEL_CONFIG;
  const enEl = document.getElementById('wheel-enabled-toggle');
  const gridEl = document.getElementById('admin-wheel-slots-grid');
  if (!enEl || !gridEl) return;
  enEl.checked = wc.enabled !== false;
  const slots = Array.isArray(wc.slots) && wc.slots.length === 6 ? wc.slots : DEFAULT_WHEEL_CONFIG.slots;
  gridEl.innerHTML = slots.map((s, idx) => `
    <div class="p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 space-y-2">
      <div class="flex items-center justify-between">
        <span class="font-black text-sky-800">第 ${idx + 1} 格</span>
        <input type="color" id="wheel-slot-color-${idx}" value="${sanitizeHexColor(s.color, '#0284C7')}" class="w-7 h-6 rounded cursor-pointer border-0" />
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 mb-0.5">轉盤顯示文字</label>
        <input type="text" id="wheel-slot-label-${idx}" value="${escapeHTML(s.label || '')}" placeholder="例：5.5 折" required class="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-bold" />
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 mb-0.5">實際折數 (例: 5.5 = 55折 / 9 = 9折)</label>
        <input type="number" step="0.1" min="0.5" max="9.9" id="wheel-slot-fold-${idx}" value="${s.discountFold}" required class="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-black text-rose-600" />
      </div>
    </div>
  `).join('');
}

async function saveAdminWheelForm(e) {
  e.preventDefault();
  const slots = [];
  for (let i = 0; i < 6; i++) {
    const fold = Math.min(9.9, Math.max(0.5, parseFloat(document.getElementById(`wheel-slot-fold-${i}`).value) || 9.0));
    const label = clampText(document.getElementById(`wheel-slot-label-${i}`).value, 20) || `${fold} 折`;
    const color = sanitizeHexColor(document.getElementById(`wheel-slot-color-${i}`).value, '#0284C7');
    slots.push({ label, discountFold: fold, color });
  }
  AppState.wheelConfig = {
    enabled: document.getElementById('wheel-enabled-toggle').checked,
    slots
  };
  await dbSaveConfig('wheel_config', AppState.wheelConfig);
  const btn = document.getElementById('hero-wheel-btn');
  if (btn) btn.classList.toggle('hidden', !AppState.wheelConfig.enabled);
  showToast('6 格輪盤折扣設定已儲存並同步雲端！', 'success');
}
async function savePromoRulesForm(e) {
  e.preventDefault();
  AppState.promoRules = {
    freeShippingMinBoxes: Math.max(0, parseInt(document.getElementById('promo-free-ship-boxes').value, 10) || 0),
    shippingFee: Math.max(0, parseInt(document.getElementById('promo-shipping-fee').value, 10) || 0),
    discountEnabled: document.getElementById('promo-discount-enabled').checked,
    discountMinBoxes: Math.max(1, parseInt(document.getElementById('promo-discount-boxes').value, 10) || 10),
    discountPercent: Math.min(99, Math.max(10, parseInt(document.getElementById('promo-discount-percent').value, 10) || 90)),
    customBannerText: clampText(document.getElementById('promo-custom-banner').value, 150)
  };
  await dbSaveConfig('promo_rules', AppState.promoRules);
  applyShopAndPromoUI();
  showToast('優惠與免運規則已同步雲端！', 'success');
}

function renderAdminSupportPanel() {
  const c = document.getElementById('admin-support-tickets-list');
  if (AppState.supportTickets.length === 0) {
    c.innerHTML = `<p class="text-center py-8 text-xs font-bold text-slate-400">尚無顧客客服留言</p>`;
    return;
  }
  const sorted = [...AppState.supportTickets].sort((a, b) => (a.adminReply ? 1 : -1) - (b.adminReply ? 1 : -1));
  c.innerHTML = sorted.map(t => {
    const safeId = escapeHTML(t.id);
    return `
    <div class="rounded-2xl border-2 ${t.adminReply ? 'border-slate-200' : 'border-amber-300 bg-amber-50/20'} p-4 space-y-2.5 text-xs">
      <div class="flex justify-between items-center">
        <span class="font-black text-slate-800">${escapeHTML(t.customerName)} (${escapeHTML(t.phone)}) • ${escapeHTML(t.time)}</span>
        <span class="px-2 py-0.5 rounded-full font-black ${t.adminReply ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-200 text-amber-900'}">${t.adminReply ? '已回覆' : '待回覆'}</span>
      </div>
      <p class="font-bold bg-slate-50 p-2.5 rounded-xl">${escapeHTML(t.message)}</p>
      <div class="flex gap-2">
        <input type="text" id="reply-input-${safeId}" value="${escapeHTML(t.adminReply || '')}" placeholder="輸入商行回覆..." class="flex-1 px-3 py-1.5 rounded-xl border-2 border-teal-200 font-bold" />
        <button type="button" data-ticket-id="${safeId}" onclick="submitAdminSupportReply(this.dataset.ticketId)" class="px-4 py-1.5 rounded-xl bg-teal-600 text-white font-black">回覆</button>
      </div>
    </div>
  `;
  }).join('');
}
async function submitAdminSupportReply(id) {
  const t = AppState.supportTickets.find(x => x.id === id);
  const v = clampText(document.getElementById(`reply-input-${id}`).value, 500);
  if (!t || !v) return;
  t.adminReply = v;
  t.replyTime = new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' });
  await adminCallRpc('REPLY_SUPPORT', { id: t.id, admin_reply: t.adminReply, reply_time: t.replyTime });
  renderAdminSupportPanel();
  showToast('客服回覆已同步雲端！', 'success');
}

function renderAdminMembersPanel() {
  const tEl = document.getElementById('admin-members-table');
  tEl.innerHTML = AppState.members.length === 0 ? `<p class="text-center py-6 text-xs text-slate-400 font-bold">尚無註冊會員</p>` : `
    <table class="w-full text-left border-collapse text-xs">
      <thead>
        <tr class="bg-slate-100 font-black">
          <th class="p-2.5">狀態</th>
          <th class="p-2.5">帳號</th>
          <th class="p-2.5">姓名 / 公司統編</th>
          <th class="p-2.5">手機 / 預設路線地址</th>
          <th class="p-2.5">累積箱數</th>
          <th class="p-2.5 text-right">管理操作</th>
        </tr>
      </thead>
      <tbody class="divide-y">
        ${AppState.members.map(m => {
          const safeUser = escapeHTML(m.username);
          return `
          <tr class="${m.disabled ? 'bg-rose-50/60 opacity-75' : ''}">
            <td class="p-2.5"><span class="px-2 py-0.5 rounded-full text-[10px] font-black ${m.disabled ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}">${m.disabled ? '停用' : '正常'}</span></td>
            <td class="p-2.5 font-mono font-black text-sky-700">${safeUser}</td>
            <td class="p-2.5 font-bold">${escapeHTML(m.name)} ${m.companyName ? `<span class="text-slate-500">(${escapeHTML(m.companyName)} ${escapeHTML(m.taxId)})</span>` : ''}</td>
            <td class="p-2.5"><div>${escapeHTML(m.phone)}</div><div class="text-[11px] text-slate-500">[${escapeHTML(m.deliveryArea)}] ${escapeHTML(m.address)}</div></td>
            <td class="p-2.5 font-bold text-teal-700">${m.totalBoxesOrdered || 0} 箱</td>
            <td class="p-2.5 text-right space-x-1 whitespace-nowrap">
              <button type="button" data-username="${safeUser}" onclick="toggleAdminMemberStatus(this.dataset.username)" class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold">${m.disabled ? '啟用' : '停用'}</button>
              <button type="button" data-username="${safeUser}" onclick="deleteAdminMember(this.dataset.username)" title="刪除會員" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold"><i class="ph-bold ph-trash"></i></button>
            </td>
          </tr>
        `;
        }).join('')}
      </tbody>
    </table>
  `;
}

async function toggleAdminMemberStatus(username) {
  const m = AppState.members.find(x => x.username === username);
  if (!m) return;
  const prev = m.disabled;
  m.disabled = !m.disabled;
  const ok = await adminCallRpc('TOGGLE_MEMBER', { username: m.username, disabled: m.disabled });
  if (!ok) {
    m.disabled = prev;
    renderAdminMembersPanel();
    return;
  }
  renderAdminMembersPanel();
  showToast(`會員 ${username} 狀態已更新`, 'info');
}

async function deleteAdminMember(username) {
  if (!confirm(`⚠️ 確定要永久刪除會員「${username}」嗎？此動作無法復原！`)) return;
  const ok = await dbDeleteMember(username);
  if (ok) {
    renderAdminMembersPanel();
    showToast(`已刪除會員 ${username}`, 'info');
  }
}

function renderAdminSettingsForm() {
  const sh = AppState.shopSettings;
  document.getElementById('set-shop-name').value = sh.shopName || '';
  document.getElementById('set-shop-phone').value = sh.shopPhone || '';
  document.getElementById('set-shop-hours').value = sh.shopHours || '';
  document.getElementById('set-shop-bank').value = sh.bankInfo || '';
  document.getElementById('set-paused-toggle').checked = !!sh.paused;
  document.getElementById('set-paused-text').value = sh.pausedText || '';
}

async function saveShopSettingsForm(e) {
  e.preventDefault();
  AppState.shopSettings = {
    shopName: clampText(document.getElementById('set-shop-name').value, 50) || '動感的美',
    shopPhone: clampText(document.getElementById('set-shop-phone').value, 30),
    shopHours: clampText(document.getElementById('set-shop-hours').value, 60),
    bankInfo: clampText(document.getElementById('set-shop-bank').value, 120),
    paused: document.getElementById('set-paused-toggle').checked,
    pausedText: clampText(document.getElementById('set-paused-text').value, 150)
  };
  await dbSaveConfig('shop_settings', AppState.shopSettings);
  applyShopAndPromoUI();
  showToast('商行基本設定已同步雲端！', 'success');
}

async function reloadDatabaseManually() {
  const ok = await syncAllFromSupabase();
  if (ok) {
    applySiteLanguage(AppState.lang);
    renderAdminOrders();
    renderAdminRmaPanel();
    renderDispatchSummary();
    renderAdminProducts();
    renderAdminFortunePanel();
    showToast('已從 Supabase 重新同步所有最新資料！', 'success');
  }
}
