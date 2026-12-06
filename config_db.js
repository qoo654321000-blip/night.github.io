// =========================================================================
// config_db.js - 「動感的美」雲端資料庫、安全驗證與統一選項設定核心層 (v2.3 資安強化版)
// =========================================================================
const SUPABASE_URL = 'https://qjmjfplojnxwxanweohg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_iwHlzBu2EGyAU67HpGye9g_3wlUGVzk';

const DELIVERY_ROUTES = [
  '大寮區', '林園區', '東港鎮', '枋寮鄉',
  '三地門鄉', '恆春鎮', '高雄市其他區', '屏東縣其他區'
];

const ELEVATOR_OPTIONS = [
  '一樓平地放置',
  '有電梯可直達',
  '無電梯需人工搬運 (2-3樓)',
  '無電梯需人工搬運 (4樓以上)'
];

const TIMESLOT_OPTIONS = [
  '不指定 (平日白天皆可)',
  '上午時段 09:00-12:00',
  '下午時段 13:30-17:30',
  '晚間配送 18:00-20:30'
];

const PAYMENT_OPTIONS = [
  '貨到付款 (現金)',
  '銀行轉帳 / ATM',
  '企業月結 (需開統編)'
];

const DEFAULT_PROMO_RULES = {
  freeShippingMinBoxes: 5,
  shippingFee: 100,
  discountEnabled: true,
  discountMinBoxes: 10,
  discountPercent: 90,
  customBannerText: ''
};

const DEFAULT_SHOP_SETTINGS = {
  shopName: '動感的美',
  shopPhone: '(08) 878-1688',
  shopHours: '週一至週六 08:30 - 20:30',
  bankInfo: '匯款專戶：動感的美商行 • 歡迎洽詢轉帳帳號',
  paused: false,
  pausedText: '今日專車配送暫停接單，歡迎預定明日配送時段！'
};

const DEFAULT_WHEEL_CONFIG = {
  enabled: true,
  slots: [
    { label: '5.5 折', discountFold: 5.5, color: '#F43F5E' },
    { label: '9.5 折', discountFold: 9.5, color: '#0284C7' },
    { label: '8.8 折', discountFold: 8.8, color: '#0D9488' },
    { label: '8 折',   discountFold: 8.0, color: '#D97706' },
    { label: '9 折',   discountFold: 9.0, color: '#7C3AED' },
    { label: '7.5 折', discountFold: 7.5, color: '#E11D48' }
  ]
};

const DEFAULT_DINO_CONFIG = {
  bodyColor: '#34D399',
  bellyColor: '#FEF08A',
  spineColor: '#0284C7',
  pinnedEnabled: false,
  pinnedMessage: '',
  lines: [
    '吼嗚～口渴了嗎？恐龍店長提醒你趕快喝口水補充元氣喔！🦖💧',
    '搬水這種重活交給動感的美專車就好，小恐龍幫你顧好每一箱水！🚚',
    '多箱合購更划算！滿箱直接享免運與批發優惠喔～✨',
    '今天也要像小恐龍一樣活力滿滿，記得隨時補充水分！🌿'
  ]
};

const DEFAULT_FORTUNE_CONFIG = {
  pinnedEnabled: false,
  pinnedMessage: '',
  lines: [
    '渴了嗎？要不要趕緊補水呢？來一瓶清甜順口的竹炭礦泉水剛剛好喔～💧',
    '忙了一整天別忘了喝水！只要達到免運箱數，動感的美專車直接幫您送到家！🚚',
    '家裡或辦公室的飲用水快見底了嗎？多箱合購還能享超划算批發折扣喔～✨',
    '泡茶、煮咖啡最推薦我們的「動感竹炭家庭號礦泉水」，水質甘甜讓茶香更迷人！🍵'
  ]
};

const FORTUNE_RANDOM_WORDS = {
  openers: ['清泉', '甘露', '晨曦', '活力', '竹炭', '山嵐', '元氣', '水潤'],
  actions: ['深呼吸再喝兩口水', '起身伸展並補水 200cc', '把水瓶放在手邊最顯眼處', '泡杯好茶或咖啡好好喘口氣'],
  blessings: ['好運自然湧現！', '精神飽滿一整天！', '事事順心超給力！', '財源與健康同步到位！']
};

const STORAGE_KEYS = {
  PRODUCTS: 'donggan_water_products_v4',
  ORDERS: 'donggan_water_orders_v4',
  MEMBERS: 'donggan_water_members_v4',
  RMA: 'donggan_water_rma_v4',
  SUPPORT: 'donggan_water_support_v4',
  PROMO: 'donggan_water_promo_v4',
  SHOP: 'donggan_water_shop_v4',
  FORTUNE: 'donggan_water_fortune_v1',
  DINO_CFG: 'donggan_water_dino_cfg_v1',
  WHEEL_CFG: 'donggan_water_wheel_cfg_v1',
  WHEEL_WIN: 'donggan_water_wheel_win_v1',
  LANG: 'donggan_water_lang_v1',
  ADMIN_SESSION: 'donggan_water_admin_logged_in',
  ADMIN_TOKEN_TS: 'donggan_water_admin_login_ts',
  CURRENT_MEMBER: 'donggan_water_current_member_v4'
};

// 安全記憶體憑證暫存（不寫入 sessionStorage / localStorage，防止同源 XSS 竊取明文帳密）
let _runtimeAdminCredentials = null;

function setRuntimeAdminCredentials(u, p) {
  _runtimeAdminCredentials = (u && p) ? { u: String(u), p: String(p) } : null;
}

function clearRuntimeAdminCredentials() {
  _runtimeAdminCredentials = null;
}

const FALLBACK_DEFAULT_PRODUCTS = [
  {
    id: 'prod-dg-288',
    brand: '動感的美',
    name: '動感的美 288cc 會議杯水',
    category: 'pure',
    volumeCc: 288,
    bottlesPerBox: 48,
    spec: '288cc × 48 瓶 / 箱',
    waterSource: '台灣在地製造・多重 RO 純淨水源',
    waterInfo: 'SGS 檢驗合格',
    price: 240,
    stock: 60,
    desc: '輕巧 288cc 規格，會議接待、活動賽事、診所與補習班發放最方便，喝完不浪費。',
    tags: ['會議首選', '產地直送'],
    imageUrl: '',
    active: true,
    reviews: []
  },
  {
    id: 'prod-dg-600',
    brand: '動感的美',
    name: '動感的美 600cc 純淨飲用水',
    category: 'pure',
    volumeCc: 600,
    bottlesPerBox: 24,
    spec: '600cc × 24 瓶 / 箱',
    waterSource: '台灣在地製造・多重 RO 純淨水源',
    waterInfo: 'SGS 檢驗合格',
    price: 220,
    stock: 80,
    desc: '經典 600cc 標準箱裝水，公司行號、工地與家庭日常補水首選，整箱專車直送。',
    tags: ['熱銷標準箱', '高CP值'],
    imageUrl: '',
    active: true,
    reviews: []
  },
  {
    id: 'prod-jjl-600',
    brand: '加吉利',
    name: '加吉利 600cc 地下水體礦泉水',
    category: 'mineral',
    volumeCc: 600,
    bottlesPerBox: 24,
    spec: '600cc × 24 瓶 / 箱',
    waterSource: '台灣在地製造・天然地下水體水源',
    waterInfo: 'SGS 水質檢驗合格',
    price: 230,
    stock: 70,
    desc: '嚴選地下水體過濾淨化，保留天然礦物質風味，口感甘甜順口。',
    tags: ['地下水體', '甘甜順口'],
    imageUrl: '',
    active: true,
    reviews: []
  },
  {
    id: 'prod-jjl-1500',
    brand: '加吉利',
    name: '加吉利 1500cc 家庭號大瓶裝',
    category: 'mineral',
    volumeCc: 1500,
    bottlesPerBox: 12,
    spec: '1500cc × 12 瓶 / 箱',
    waterSource: '台灣在地製造・天然地下水體水源',
    waterInfo: 'SGS 水質檢驗合格',
    price: 250,
    stock: 50,
    desc: '1500cc 大容量家庭號，適合居家飲用、泡茶煮飯，專車搬運免提重物。',
    tags: ['家庭號大瓶裝', '泡茶首選'],
    imageUrl: '',
    active: true,
    reviews: []
  }
];

let db = null;
let dbConnected = false;

const AppState = {
  lang: 'zh-TW',
  products: [],
  orders: [],
  members: [],
  rmaRequests: [],
  supportTickets: [],
  promoRules: { ...DEFAULT_PROMO_RULES },
  shopSettings: { ...DEFAULT_SHOP_SETTINGS },
  fortuneConfig: {
    pinnedEnabled: DEFAULT_FORTUNE_CONFIG.pinnedEnabled,
    pinnedMessage: DEFAULT_FORTUNE_CONFIG.pinnedMessage,
    lines: [...DEFAULT_FORTUNE_CONFIG.lines]
  },
  currentFortune: null,
  dinoConfig: JSON.parse(JSON.stringify(DEFAULT_DINO_CONFIG)),
  wheelConfig: JSON.parse(JSON.stringify(DEFAULT_WHEEL_CONFIG)),
  activeWheelDiscount: null,
  isWheelSpinning: false,
  wheelRotationDeg: 0,
  currentMember: null,
  cart: {},
  selectedCategory: 'ALL',
  selectedBrand: 'ALL',
  latestOrderId: null,
  editingProductImg: '',
  activeReviewProductId: null,
  currentCaptcha: '',
  recoveredMemberUsername: null
};

function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}

function sanitizeImageUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch (e) {
    return '';
  }
  return '';
}

function sanitizeHexColor(hex, fallback = '#0284C7') {
  const val = String(hex || '').trim();
  return /^#[0-9A-Fa-f]{6}$/.test(val) ? val : fallback;
}

function clampText(str, maxLen = 300) {
  return String(str ?? '').trim().slice(0, maxLen);
}

function populateSelectOptions(selectId, optionsList, includeAllLabel = null) {
  const el = document.getElementById(selectId);
  if (!el) return;
  const prev = el.value;
  el.innerHTML = '';
  if (includeAllLabel) {
    const allOpt = document.createElement('option');
    allOpt.value = 'ALL';
    allOpt.textContent = includeAllLabel;
    el.appendChild(allOpt);
  }
  optionsList.forEach(item => {
    const opt = document.createElement('option');
    opt.value = item;
    opt.textContent = item;
    el.appendChild(opt);
  });
  if (prev && [...el.options].some(o => o.value === prev)) {
    el.value = prev;
  }
}

function initAllDropdownMenus() {
  populateSelectOptions('cust-area', DELIVERY_ROUTES);
  populateSelectOptions('prof-area', DELIVERY_ROUTES);
  populateSelectOptions('mem-reg-area', DELIVERY_ROUTES);
  populateSelectOptions('dispatch-route-filter', DELIVERY_ROUTES, '全部未完成路線');
  populateSelectOptions('admin-order-route-filter', DELIVERY_ROUTES, '全部配送路線');

  populateSelectOptions('cust-elevator', ELEVATOR_OPTIONS);
  populateSelectOptions('prof-elevator', ELEVATOR_OPTIONS);
  populateSelectOptions('cust-timeslot', TIMESLOT_OPTIONS);
  populateSelectOptions('cust-payment', PAYMENT_OPTIONS);
}

function showToast(message, type = 'success') {
  const box = document.getElementById('toast-box');
  if (!box) return;
  const toast = document.createElement('div');
  const colors = {
    success: 'bg-teal-700 text-white border-teal-400',
    warning: 'bg-rose-600 text-white border-rose-300',
    info: 'bg-slate-800 text-white border-sky-400'
  };
  toast.className = `pointer-events-auto px-4 py-3 rounded-2xl border-2 shadow-lg text-xs sm:text-sm font-bold flex items-center gap-2 animate-pop ${colors[type] || colors.info}`;
  toast.innerHTML = `<i class="ph-fill ph-drop text-lg text-sky-200 shrink-0"></i><span>${escapeHTML(message)}</span>`;
  box.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function updateDBStatusBadge(status, text) {
  const el = document.getElementById('db-status-badge');
  if (!el) return;
  if (status === 'connected') {
    el.className = 'px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300';
  } else if (status === 'error') {
    el.className = 'px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-rose-100 text-rose-700 border border-rose-300';
  } else {
    el.className = 'px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-300';
  }
  el.textContent = text;
}

function initSupabaseClient() {
  // 清除舊版可能殘留的明文帳密儲存鍵
  try { sessionStorage.removeItem('donggan_water_admin_auth_pair'); } catch (e) {}
  if (window.supabase && SUPABASE_URL.startsWith('https://') && SUPABASE_ANON_KEY) {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  } else {
    updateDBStatusBadge('local', '本地暫存模式');
  }
}

function mapProductFromDB(p) {
  return {
    id: String(p.id || ''),
    brand: clampText(p.brand || '動感的美', 40),
    name: clampText(p.name, 100),
    category: ['pure', 'mineral', 'charcoal'].includes(p.category) ? p.category : 'pure',
    volumeCc: Math.max(1, parseInt(p.volume_cc, 10) || 600),
    bottlesPerBox: Math.max(1, parseInt(p.bottles_per_box, 10) || 24),
    spec: clampText(p.spec, 80),
    waterSource: clampText(p.water_source || '', 120),
    waterInfo: clampText(p.water_info || '', 120),
    price: Math.max(0, parseInt(p.price, 10) || 0),
    stock: Math.max(0, parseInt(p.stock ?? 0, 10) || 0),
    desc: clampText(p.description || '', 500),
    tags: Array.isArray(p.tags) ? p.tags.map(t => clampText(t, 30)) : [],
    imageUrl: sanitizeImageUrl(p.image_url || ''),
    active: p.active !== false,
    reviews: Array.isArray(p.reviews) ? p.reviews.slice(0, 50) : []
  };
}

function mapProductToDB(p) {
  return {
    id: String(p.id),
    brand: clampText(p.brand || '動感的美', 40),
    name: clampText(p.name, 100),
    category: ['pure', 'mineral', 'charcoal'].includes(p.category) ? p.category : 'pure',
    volume_cc: Math.max(1, parseInt(p.volumeCc, 10) || 600),
    bottles_per_box: Math.max(1, parseInt(p.bottlesPerBox, 10) || 24),
    spec: clampText(p.spec, 80),
    water_source: clampText(p.waterSource || '', 120),
    water_info: clampText(p.waterInfo || '', 120),
    price: Math.max(1, parseInt(p.price, 10) || 0),
    stock: Math.max(0, parseInt(p.stock ?? 0, 10) || 0),
    description: clampText(p.desc || '', 500),
    tags: Array.isArray(p.tags) ? p.tags.map(t => clampText(t, 30)).slice(0, 10) : [],
    image_url: sanitizeImageUrl(p.imageUrl || ''),
    active: p.active !== false,
    reviews: Array.isArray(p.reviews) ? p.reviews.slice(0, 50) : []
  };
}

function mapMemberFromDB(m) {
  return {
    id: m.id,
    username: clampText(m.username, 40),
    name: clampText(m.name, 60),
    companyName: clampText(m.company_name || '', 80),
    taxId: clampText(m.tax_id || '', 20),
    phone: clampText(m.phone, 25),
    email: clampText(m.email, 100),
    deliveryArea: DELIVERY_ROUTES.includes(m.delivery_area) ? m.delivery_area : '大寮區',
    address: clampText(m.address || '', 200),
    elevator: ELEVATOR_OPTIONS.includes(m.elevator) ? m.elevator : '一樓平地放置',
    favCategory: ['pure', 'mineral', 'charcoal'].includes(m.fav_category) ? m.fav_category : 'pure',
    totalBoxesOrdered: Math.max(0, parseInt(m.total_boxes_ordered, 10) || 0),
    disabled: !!m.disabled
  };
}

function mapMemberToDB(m) {
  const payload = {
    username: clampText(m.username, 40),
    name: clampText(m.name, 60),
    company_name: clampText(m.companyName || '', 80),
    tax_id: clampText(m.taxId || '', 20),
    phone: clampText(m.phone, 25),
    email: clampText(m.email, 100),
    delivery_area: DELIVERY_ROUTES.includes(m.deliveryArea) ? m.deliveryArea : '大寮區',
    address: clampText(m.address || '', 200),
    elevator: ELEVATOR_OPTIONS.includes(m.elevator) ? m.elevator : '一樓平地放置',
    fav_category: ['pure', 'mineral', 'charcoal'].includes(m.favCategory) ? m.favCategory : 'pure',
    total_boxes_ordered: Math.max(0, parseInt(m.totalBoxesOrdered, 10) || 0),
    disabled: !!m.disabled
  };
  if (typeof m.password === 'string' && m.password.trim().length >= 6) {
    payload.password = m.password;
  }
  return payload;
}

function mapOrderFromDB(o) {
  return {
    orderId: clampText(o.order_id, 40),
    createdAt: clampText(o.created_at, 40),
    status: clampText(o.status, 20),
    memberUsername: clampText(o.member_username || '', 40),
    customerName: clampText(o.customer_name, 80),
    customerPhone: clampText(o.customer_phone, 25),
    deliveryArea: clampText(o.delivery_area || '', 30),
    address: clampText(o.address, 220),
    elevator: clampText(o.elevator || '', 40),
    timeSlot: clampText(o.time_slot || '', 40),
    payment: clampText(o.payment || '', 40),
    paymentStatus: clampText(o.payment_status || '未付款', 20),
    tradeNo: clampText(o.trade_no || '', 40),
    note: clampText(o.note || '無', 200),
    items: Array.isArray(o.items) ? o.items : [],
    totalBoxes: Math.max(0, parseInt(o.total_boxes, 10) || 0),
    subtotal: Math.max(0, parseInt(o.subtotal, 10) || 0),
    discount: Math.max(0, parseInt(o.discount, 10) || 0),
    shipping: Math.max(0, parseInt(o.shipping, 10) || 0),
    grandTotal: Math.max(0, parseInt(o.grand_total, 10) || 0),
    refundedAmount: Math.max(0, parseInt(o.refunded_amount, 10) || 0),
    rmaStatus: clampText(o.rma_status || '無退貨', 20)
  };
}

function mapOrderToDB(o) {
  return {
    order_id: o.orderId,
    created_at: o.createdAt,
    status: o.status,
    member_username: o.memberUsername || '',
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    delivery_area: o.deliveryArea || '',
    address: o.address,
    elevator: o.elevator,
    time_slot: o.timeSlot,
    payment: o.payment,
    payment_status: o.paymentStatus || '未付款',
    trade_no: o.tradeNo || '',
    note: o.note || '無',
    items: o.items,
    total_boxes: o.totalBoxes,
    subtotal: o.subtotal,
    discount: o.discount,
    shipping: o.shipping,
    grand_total: o.grandTotal,
    refunded_amount: o.refundedAmount || 0,
    rma_status: o.rmaStatus || '無退貨'
  };
}

function mapRmaFromDB(r) {
  return {
    id: r.id,
    rmaNo: clampText(r.rma_no, 40),
    orderId: clampText(r.order_id, 40),
    customerName: clampText(r.customer_name, 80),
    customerPhone: clampText(r.customer_phone, 25),
    address: clampText(r.address || '', 220),
    reason: clampText(r.reason, 80),
    items: Array.isArray(r.items) ? r.items : [],
    returnBoxes: Math.max(0, parseInt(r.return_boxes, 10) || 0),
    refundAmount: Math.max(0, parseInt(r.refund_amount, 10) || 0),
    logisticsStatus: clampText(r.logistics_status || '待派車回收', 20),
    refundStatus: clampText(r.refund_status || '待退款', 20),
    refundMethod: clampText(r.refund_method || '原付款方式退回', 30),
    refundAccount: clampText(r.refund_account || '', 80),
    refundTradeNo: clampText(r.refund_trade_no || '', 40),
    pickupDriver: clampText(r.pickup_driver || '', 40),
    restocked: !!r.restocked,
    note: clampText(r.note || '', 200),
    createdAt: clampText(r.created_at, 40)
  };
}

function mapRmaToDB(r) {
  return {
    rma_no: r.rmaNo,
    order_id: r.orderId,
    customer_name: r.customerName,
    customer_phone: r.customerPhone,
    address: r.address || '',
    reason: r.reason,
    items: r.items || [],
    return_boxes: r.returnBoxes || 0,
    refund_amount: r.refundAmount || 0,
    logistics_status: r.logisticsStatus || '待派車回收',
    refund_status: r.refundStatus || '待退款',
    refund_method: r.refundMethod || '原付款方式退回',
    refund_account: r.refundAccount || '',
    refund_trade_no: r.refundTradeNo || '',
    pickup_driver: r.pickupDriver || '',
    restocked: !!r.restocked,
    note: r.note || '',
    created_at: r.createdAt || new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })
  };
}

function getAdminAuthPair() {
  return _runtimeAdminCredentials;
}

async function adminCallRpc(action, payload) {
  const auth = getAdminAuthPair();
  if (!db) return false;
  if (!auth) {
    showToast('管理連線階段已過期或重新整理，請重新驗證管理員密碼以執行變更', 'warning');
    if (typeof adminLogout === 'function') adminLogout();
    if (typeof openAdminLoginModal === 'function') openAdminLoginModal();
    return false;
  }
  const { data, error } = await db.rpc('admin_exec_action', {
    p_username: auth.u,
    p_password: auth.p,
    p_action: action,
    p_payload: payload
  });
  if (error) {
    showToast('管理操作失敗：' + error.message, 'warning');
    return false;
  }
  return !!data;
}

async function syncAllFromSupabase() {
  if (!db) return false;
  try {
    const [prodRes, cfgRes] = await Promise.all([
      db.from('products').select('*').order('volume_cc', { ascending: true }),
      db.from('shop_configs').select('*')
    ]);

    if (prodRes.error) throw prodRes.error;
    if (prodRes.data && prodRes.data.length > 0) {
      AppState.products = prodRes.data.map(mapProductFromDB);
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(AppState.products));
    } else if (!AppState.products.length) {
      AppState.products = JSON.parse(JSON.stringify(FALLBACK_DEFAULT_PRODUCTS));
    }

    if (!cfgRes.error && cfgRes.data) {
      cfgRes.data.forEach(row => {
        if (row.config_key === 'shop_settings') {
          AppState.shopSettings = { ...DEFAULT_SHOP_SETTINGS, ...row.config_value };
          localStorage.setItem(STORAGE_KEYS.SHOP, JSON.stringify(AppState.shopSettings));
        }
        if (row.config_key === 'promo_rules') {
          AppState.promoRules = { ...DEFAULT_PROMO_RULES, ...row.config_value };
          localStorage.setItem(STORAGE_KEYS.PROMO, JSON.stringify(AppState.promoRules));
        }
        if (row.config_key === 'wheel_config' && row.config_value) {
          AppState.wheelConfig = {
            enabled: row.config_value.enabled !== false,
            slots: Array.isArray(row.config_value.slots) && row.config_value.slots.length === 6
              ? row.config_value.slots.map((s, idx) => ({
                  label: clampText(s.label || `${s.discountFold} 折`, 20),
                  discountFold: Math.min(9.9, Math.max(0.5, parseFloat(s.discountFold) || 9.0)),
                  color: sanitizeHexColor(s.color, DEFAULT_WHEEL_CONFIG.slots[idx].color)
                }))
              : JSON.parse(JSON.stringify(DEFAULT_WHEEL_CONFIG.slots))
          };
          localStorage.setItem(STORAGE_KEYS.WHEEL_CFG, JSON.stringify(AppState.wheelConfig));
        }
        if (row.config_key === 'dino_config' && row.config_value) {
          AppState.dinoConfig = {
            bodyColor: sanitizeHexColor(row.config_value.bodyColor, DEFAULT_DINO_CONFIG.bodyColor),
            bellyColor: sanitizeHexColor(row.config_value.bellyColor, DEFAULT_DINO_CONFIG.bellyColor),
            spineColor: sanitizeHexColor(row.config_value.spineColor, DEFAULT_DINO_CONFIG.spineColor),
            pinnedEnabled: !!row.config_value.pinnedEnabled,
            pinnedMessage: clampText(row.config_value.pinnedMessage || '', 150),
            lines: Array.isArray(row.config_value.lines) && row.config_value.lines.length > 0
              ? row.config_value.lines.map(l => clampText(l, 150))
              : [...DEFAULT_DINO_CONFIG.lines]
          };
          localStorage.setItem(STORAGE_KEYS.DINO_CFG, JSON.stringify(AppState.dinoConfig));
        }
        if (row.config_key === 'fortune_config' && row.config_value) {
          AppState.fortuneConfig = {
            pinnedEnabled: !!row.config_value.pinnedEnabled,
            pinnedMessage: clampText(row.config_value.pinnedMessage || '', 150),
            lines: Array.isArray(row.config_value.lines) && row.config_value.lines.length > 0
              ? row.config_value.lines.map(l => clampText(l, 150))
              : [...DEFAULT_FORTUNE_CONFIG.lines]
          };
          localStorage.setItem(STORAGE_KEYS.FORTUNE, JSON.stringify(AppState.fortuneConfig));
        }
      });
    }

    const auth = getAdminAuthPair();
    if (auth && sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) === 'true') {
      const { data: adminData, error: adminErr } = await db.rpc('admin_fetch_all_data', {
        p_username: auth.u,
        p_password: auth.p
      });
      if (!adminErr && adminData) {
        AppState.orders = (adminData.orders || []).map(mapOrderFromDB);
        AppState.members = (adminData.members || []).map(mapMemberFromDB);
        AppState.rmaRequests = (adminData.rmas || []).map(mapRmaFromDB);
        AppState.supportTickets = (adminData.tickets || []).map(t => ({
          id: clampText(t.id, 40),
          clientKey: clampText(t.client_key || '', 40),
          customerName: clampText(t.customer_name, 60),
          phone: clampText(t.phone, 25),
          message: clampText(t.message, 500),
          time: clampText(t.time, 40),
          adminReply: clampText(t.admin_reply || '', 500),
          replyTime: clampText(t.reply_time || '', 40)
        }));
      }
    } else if (AppState.currentMember) {
      const { data: memData, error: memErr } = await db.rpc('get_member_orders', {
        p_username: AppState.currentMember.username,
        p_phone: AppState.currentMember.phone || ''
      });
      if (!memErr && memData) {
        AppState.orders = (memData.orders || []).map(mapOrderFromDB);
        AppState.rmaRequests = (memData.rmas || []).map(mapRmaFromDB);
      }
    }

    dbConnected = true;
    updateDBStatusBadge('connected', '🟢 Supabase 安全連線已同步');
    return true;
  } catch (err) {
    console.error('Supabase 同步失敗:', err);
    dbConnected = false;
    updateDBStatusBadge('error', '🔴 資料庫連線異常');
    return false;
  }
}

function loadLocalFallback() {
  const savedLang = localStorage.getItem(STORAGE_KEYS.LANG);
  if (savedLang && ['zh-TW', 'en', 'es', 'ja'].includes(savedLang)) {
    AppState.lang = savedLang;
  }
  try {
    const rawP = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
    AppState.products = Array.isArray(rawP) && rawP.length > 0
      ? rawP.map(p => ({ ...p, imageUrl: sanitizeImageUrl(p.imageUrl || '') }))
      : JSON.parse(JSON.stringify(FALLBACK_DEFAULT_PRODUCTS));
  } catch (e) {
    AppState.products = JSON.parse(JSON.stringify(FALLBACK_DEFAULT_PRODUCTS));
  }
  try { AppState.orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]'); } catch (e) {}
  try {
    const rawM = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');
    AppState.members = Array.isArray(rawM) ? rawM.map(m => { const c = { ...m }; delete c.password; return c; }) : [];
  } catch (e) {}
  try { AppState.rmaRequests = JSON.parse(localStorage.getItem(STORAGE_KEYS.RMA) || '[]'); } catch (e) {}
  try { AppState.supportTickets = JSON.parse(localStorage.getItem(STORAGE_KEYS.SUPPORT) || '[]'); } catch (e) {}
  try {
    const p = localStorage.getItem(STORAGE_KEYS.PROMO);
    if (p) AppState.promoRules = { ...DEFAULT_PROMO_RULES, ...JSON.parse(p) };
  } catch (e) {}
  try {
    const s = localStorage.getItem(STORAGE_KEYS.SHOP);
    if (s) AppState.shopSettings = { ...DEFAULT_SHOP_SETTINGS, ...JSON.parse(s) };
  } catch (e) {}
  try {
    const fc = localStorage.getItem(STORAGE_KEYS.FORTUNE);
    if (fc) {
      const parsed = JSON.parse(fc);
      AppState.fortuneConfig = {
        pinnedEnabled: !!parsed.pinnedEnabled,
        pinnedMessage: clampText(parsed.pinnedMessage || '', 150),
        lines: Array.isArray(parsed.lines) && parsed.lines.length > 0 ? parsed.lines.map(l => clampText(l, 150)) : [...DEFAULT_FORTUNE_CONFIG.lines]
      };
    }
  } catch (e) {}
  try {
    const wc = localStorage.getItem(STORAGE_KEYS.WHEEL_CFG);
    if (wc) {
      const parsedWc = JSON.parse(wc);
      if (Array.isArray(parsedWc.slots) && parsedWc.slots.length === 6) {
        AppState.wheelConfig = { enabled: parsedWc.enabled !== false, slots: parsedWc.slots };
      }
    }
    const ww = sessionStorage.getItem(STORAGE_KEYS.WHEEL_WIN);
    if (ww) AppState.activeWheelDiscount = JSON.parse(ww);
  } catch (e) {}
  try {
    const dc = localStorage.getItem(STORAGE_KEYS.DINO_CFG);
    if (dc) {
      const parsedDc = JSON.parse(dc);
      AppState.dinoConfig = {
        bodyColor: sanitizeHexColor(parsedDc.bodyColor, DEFAULT_DINO_CONFIG.bodyColor),
        bellyColor: sanitizeHexColor(parsedDc.bellyColor, DEFAULT_DINO_CONFIG.bellyColor),
        spineColor: sanitizeHexColor(parsedDc.spineColor, DEFAULT_DINO_CONFIG.spineColor),
        pinnedEnabled: !!parsedDc.pinnedEnabled,
        pinnedMessage: clampText(parsedDc.pinnedMessage || '', 150),
        lines: Array.isArray(parsedDc.lines) && parsedDc.lines.length > 0
          ? parsedDc.lines.map(l => clampText(l, 150))
          : [...DEFAULT_DINO_CONFIG.lines]
      };
    }
  } catch (e) {}
  const curUser = sessionStorage.getItem(STORAGE_KEYS.CURRENT_MEMBER);
  if (curUser) {
    AppState.currentMember = AppState.members.find(m => m.username === curUser) || null;
  }
}

async function dbUpsertProduct(prod) {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(AppState.products));
  if (!db) return;
  if (getAdminAuthPair()) {
    await adminCallRpc('UPSERT_PRODUCT', mapProductToDB(prod));
  } else {
    const { error } = await db.from('products').upsert(mapProductToDB(prod));
    if (error) showToast('商品同步失敗：' + error.message, 'warning');
  }
}

async function dbUpsertMember(member) {
  const safeCopy = { ...member };
  delete safeCopy.password;
  const idx = AppState.members.findIndex(m => m.username === member.username);
  if (idx !== -1) AppState.members[idx] = safeCopy;
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(AppState.members));
  if (!db) return true;

  if (typeof member.password === 'string' && member.password.trim().length > 0) {
    const { data: existing } = await db
      .from('members')
      .select('username')
      .eq('username', member.username)
      .maybeSingle();

    if (existing) {
      const { error } = await db
        .from('members')
        .update(mapMemberToDB(member))
        .eq('username', member.username);
      if (error) {
        showToast('會員密碼更新失敗：' + error.message, 'warning');
        return false;
      }
      return true;
    } else {
      const { error } = await db
        .from('members')
        .insert(mapMemberToDB(member));
      if (error) {
        showToast('會員註冊失敗：' + error.message, 'warning');
        return false;
      }
      return true;
    }
  }

  const updatePayload = mapMemberToDB(member);
  delete updatePayload.password;

  const { error } = await db
    .from('members')
    .update(updatePayload)
    .eq('username', member.username);

  if (error) {
    showToast('會員資料更新失敗：' + error.message, 'warning');
    return false;
  }
  return true;
}

async function dbDeleteMember(username) {
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(AppState.members));
  if (!db) return;
  await adminCallRpc('DELETE_MEMBER', { username });
}

async function dbPlaceOrderAtomic(order) {
  if (!db) {
    return { ok: false, error: '目前無法連線至雲端資料庫，為避免庫存異常已暫停送單，請檢查網路後重試。' };
  }

  const { data, error } = await db.rpc('place_water_order_atomic', { p_order: order });
  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data || !data.ok) {
    return { ok: false, error: (data && data.error) || '庫存不足或下單驗證失敗' };
  }
  return { ok: true, error: null };
}

async function dbUpsertOrder(order) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(AppState.orders));
  if (!db) return true;
  const { error } = await db.from('orders').upsert(mapOrderToDB(order));
  if (error) {
    showToast('訂單寫入失敗：' + error.message, 'warning');
    return false;
  }
  return true;
}

async function dbDeleteOrder(orderId) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(AppState.orders));
  if (!db) return;
  await adminCallRpc('DELETE_ORDER', { order_id: orderId });
}

async function dbUpsertRma(rma) {
  localStorage.setItem(STORAGE_KEYS.RMA, JSON.stringify(AppState.rmaRequests));
  if (!db) return true;
  const { error } = await db.from('rma_requests').upsert(mapRmaToDB(rma), { onConflict: 'rma_no' });
  if (error) {
    showToast('退貨單寫入失敗：' + error.message, 'warning');
    return false;
  }
  return true;
}

async function dbUpsertSupportTicket(ticket) {
  localStorage.setItem(STORAGE_KEYS.SUPPORT, JSON.stringify(AppState.supportTickets));
  if (!db) return;
  await db.from('support_tickets').upsert({
    id: clampText(ticket.id, 40),
    client_key: clampText(ticket.clientKey || '', 40),
    customer_name: clampText(ticket.customerName, 60),
    phone: clampText(ticket.phone, 25),
    message: clampText(ticket.message, 500),
    time: clampText(ticket.time, 40),
    admin_reply: clampText(ticket.adminReply || '', 500),
    reply_time: clampText(ticket.replyTime || '', 40)
  });
}

async function dbSaveConfig(key, valueObj) {
  if (key === 'shop_settings') localStorage.setItem(STORAGE_KEYS.SHOP, JSON.stringify(valueObj));
  if (key === 'promo_rules') localStorage.setItem(STORAGE_KEYS.PROMO, JSON.stringify(valueObj));
  if (key === 'fortune_config') localStorage.setItem(STORAGE_KEYS.FORTUNE, JSON.stringify(valueObj));
  if (key === 'wheel_config') localStorage.setItem(STORAGE_KEYS.WHEEL_CFG, JSON.stringify(valueObj));
  if (key === 'dino_config') localStorage.setItem(STORAGE_KEYS.DINO_CFG, JSON.stringify(valueObj));
  if (!db) return;
  await adminCallRpc('SAVE_CONFIG', { config_key: key, config_value: valueObj });
}
