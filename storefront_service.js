// =========================================================================
// storefront_service.js - 前台目錄、分頁切換、箱數計算機、購物車、下單、退貨、多語系與喝水籤詩
// =========================================================================
const CATEGORY_META = [
  { id: 'ALL', label: '全部品項', icon: 'ph-squares-four' },
  { id: 'pure', label: '純水 / 會議杯水', icon: 'ph-drop' },
  { id: 'mineral', label: '地下水體 / 礦泉水', icon: 'ph-mountains' },
  { id: 'charcoal', label: '竹炭深層水', icon: 'ph-sparkle' }
];

const SITE_I18N = {
  'zh-TW': {
    navTabShop: '💧 線上訂水',
    navTabAbout: '🏭 關於我們',
    navTabB2B: '🏢 批發與算箱機',
    navTabFaq: '🚚 路線與FAQ',
    aboutTitle: '關於「動感的美」— 台灣在地製造・產銷合一',
    aboutSubtitle: '從水源過濾、吹瓶灌裝、封箱品管到自家專車配送，不經層層盤商，把最新鮮的好水直接送到您手中。',
    btnCalcEntry: '🧮 算算要訂幾箱',
    brandBadge: '台灣製造・箱裝水專賣',
    brandSub: '動感的美・加吉利品牌箱購 • 288cc / 600cc / 1500cc 專車直送 💧',
    navFortune: '今日喝水籤',
    btnWheel: '🎡 幸運折扣輪盤 (會員每日1次)',
    dinoHint: 'Q版小恐龍店長・阿水 (點擊切換台詞 / 下方調色)',
    navLoginBtn: '會員登入',
    navRegisterBtn: '免費註冊',
    navMemberCenter: '會員中心',
    navLogoutBtn: '登出',
    navOrders: '查詢訂單 / 退貨',
    heroBadge: '台灣在地製造產銷合一・家庭囤水・企業批發・活動賽事專車直送',
    heroTitle: '好水產地直送！<span class="text-sky-600">動感的美 &amp; 加吉利</span> 箱裝水線上輕鬆訂',
    heroDesc: '涵蓋大寮、林園、東港、枋寮、三地門、恆春等專車配送路線。支援 288cc 會議杯水、600cc 標準箱與 1500cc 家庭號，線上點選箱數、備註無電梯樓層搬運，專車直接幫您送到門口！',
    btnFortune: '抽取今日喝水籤',
    btnSupport: '線上客服 / 批發詢價',
    step1: '挑選規格箱數',
    step2: '填寫路線與搬運條件',
    step3: '完成電子訂購單',
    myOrdersTitle: '我的歷史訂單與配送進度',
    myOrdersSubtitle: '自動同步最新配送與退貨狀態，無需每次手動輸入單號查詢',
    btnRefreshOrders: '重新整理進度',
    btnLookupOther: '查其他單號',
    brandTip: '💧 產地製造・整箱批發價',
    cartTitle: '我的箱購購物車',
    cartSub: '調整箱數即時試算免運與批發優惠',
    btnClearCart: '清空',
    subtotalLabel: '商品小計',
    boxUnit: '箱',
    shippingLabel: '專車運費',
    totalLabel: '應付總金額',
    deliveryFormTitle: '收件與專車配送資料',
    fillDemo: '填入範例',
    fieldName: '訂購人 / 公司抬頭 *',
    fieldPhone: '聯絡手機 *',
    fieldArea: '配送路線區域 *',
    fieldAddress: '詳細送貨地址 *',
    fieldElevator: '搬運條件',
    fieldTimeslot: '希望配送時段',
    fieldPayment: '付款方式',
    fieldNote: '統編 / 配送備註',
    btnSubmitOrder: '確認送出訂購單',
    btnLoginBeforeOrder: '請先登入會員再進行訂購',
    receiptTitle: '動感的美 • 電子訂購單憑證',
    receiptSub: '訂單已同步寫入 Supabase 雲端資料庫',
    btnCloseReceipt: '✕ 關閉 / 刷新',
    orderIdLabel: '訂單編號',
    btnDownloadReceipt: '下載電子訂購單明細 (.txt)',
    footerSupport: '線上客服',
    adminEntry: '商行管理後台',
    goCheckout: '前往結帳',
    fortuneModalTitle: '動感的美 • 今日喝水籤詩',
    fortunePinnedBadge: '📌 商行強制置頂籤詩',
    fortuneRecLabel: '💧 今日幸運推薦水品',
    fortuneAddBtn: '+1 箱帶走',
    fortuneRedrawBtn: '🎲 再抽一張 / 隨機字詞',
    fortuneCopyBtn: '📋 複製籤詩分享',
    fortuneGreetingAM: '早安！晨間喚醒補水時刻 ☀️',
    fortuneGreetingPM: '午安！午後元氣補水加油站 🌤️',
    fortuneGreetingEve: '晚安！夜晚溫潤舒緩補水時光 🌙',
    fortuneLevels: ['【 水潤大吉 】', '【 清泉上吉 】', '【 甘露中吉 】', '【 活力吉兆 】'],
    fortuneHeadlines: [
      '「飲水思源好運到，精神飽滿一整天！」',
      '「如泉水般清澈順遂，難題迎刃而解！」',
      '「補滿身體水能量，財運與好心情同步湧現！」',
      '「甘甜竹炭淨化煩憂，今天做什麼都特別順手！」'
    ],
    fortuneAdvices: [
      '今天適合在手邊放一瓶好水，每次忙碌告一段落就喝兩口，靈感與專注力都會大幅提升喔！',
      '別等到口渴才喝水！每隔一段時間補充純淨好水，讓身體與思緒保持在最佳狀態。',
      '居家囤水或辦公室補水，整箱配送省力又安心，讓好水陪伴您的每一天！'
    ],
    catMap: { ALL: '全部品項', pure: '純水 / 會議杯水', mineral: '地下水體 / 礦泉水', charcoal: '竹炭深層水' },
    brandAll: '全部品牌',
    brandPrefix: '品牌：'
  },
  'en': {
    navTabShop: '💧 Order Water',
    navTabAbout: '🏭 About Us',
    navTabB2B: '🏢 B2B & Calculator',
    navTabFaq: '🚚 Routes & FAQ',
    aboutTitle: 'About Donggan Beauty — Made in Taiwan, Direct from Factory',
    aboutSubtitle: 'From water filtration, bottling, and quality control to our own fleet delivery—fresh water straight to your door.',
    btnCalcEntry: '🧮 Case Calculator',
    brandBadge: 'Made in TW • Case Water',
    brandSub: 'Donggan Beauty & Jiajili • 288cc / 600cc / 1500cc Direct Delivery 💧',
    navFortune: 'Water Fortune',
    btnWheel: '🎡 Discount Wheel (1/Day)',
    dinoHint: 'Chibi Dino Mascot (Tap to chat / Pick colors below)',
    navLoginBtn: 'Login',
    navRegisterBtn: 'Register',
    navMemberCenter: 'Member',
    navLogoutBtn: 'Logout',
    navOrders: 'Orders / RMA',
    heroBadge: 'Taiwan Local Manufacturing • Home, Office & Event Case Delivery',
    heroTitle: 'Fresh Source Delivery! <span class="text-sky-600">Donggan Beauty &amp; Jiajili</span> Case Water',
    heroDesc: 'Serving Daliao, Linyuan, Donggang, Fangliao, Sandimen, Hengchun and more. Choose 288cc cups, 600cc or 1500cc cases with stair/elevator notes.',
    btnFortune: 'Draw Water Fortune',
    btnSupport: 'Support / Wholesale',
    step1: 'Pick Cases',
    step2: 'Delivery & Floor',
    step3: 'Order Receipt',
    myOrdersTitle: 'My Orders & Delivery Status',
    myOrdersSubtitle: 'Live order and return status synced automatically',
    btnRefreshOrders: 'Refresh Status',
    btnLookupOther: 'Other Order',
    brandTip: '💧 Factory Direct • Case Pricing',
    cartTitle: 'My Case Cart',
    cartSub: 'Live calculation for free shipping & bulk tiers',
    btnClearCart: 'Clear',
    subtotalLabel: 'Subtotal',
    boxUnit: 'cases',
    shippingLabel: 'Delivery Fee',
    totalLabel: 'Grand Total',
    deliveryFormTitle: 'Recipient & Delivery Info',
    fillDemo: 'Fill Demo',
    fieldName: 'Customer / Company *',
    fieldPhone: 'Mobile Phone *',
    fieldArea: 'Delivery Route *',
    fieldAddress: 'Street Address *',
    fieldElevator: 'Carry Option',
    fieldTimeslot: 'Time Slot',
    fieldPayment: 'Payment',
    fieldNote: 'Tax ID / Note',
    btnSubmitOrder: 'Submit Order',
    btnLoginBeforeOrder: 'Login as Member to Order',
    receiptTitle: 'Donggan Beauty • Digital Order Receipt',
    receiptSub: 'Synced to Supabase cloud database',
    btnCloseReceipt: '✕ Close',
    orderIdLabel: 'Order ID',
    btnDownloadReceipt: 'Download Receipt (.txt)',
    footerSupport: 'Live Support',
    adminEntry: 'Admin Portal',
    goCheckout: 'Checkout',
    fortuneModalTitle: 'Donggan Beauty • Daily Water Fortune',
    fortunePinnedBadge: '📌 Pinned Merchant Fortune',
    fortuneRecLabel: '💧 Lucky Water Pick',
    fortuneAddBtn: '+1 Case',
    fortuneRedrawBtn: '🎲 New Fortune / Words',
    fortuneCopyBtn: '📋 Copy Fortune',
    fortuneGreetingAM: 'Good Morning! Time to hydrate ☀️',
    fortuneGreetingPM: 'Good Afternoon! Refresh your focus 🌤️',
    fortuneGreetingEve: 'Good Evening! Relax with pure water 🌙',
    fortuneLevels: ['【 Great Hydration Luck 】', '【 Clear Spring Blessing 】', '【 Sweet Dew Fortune 】', '【 Vital Flow Luck 】'],
    fortuneHeadlines: [
      '"Pure water brings clear focus and bright energy all day!"',
      '"Smooth like a mountain stream—obstacles flow away!"',
      '"Hydrate your body, welcome good mood and fortune!"',
      '"Crisp and refreshing sips keep every step light!"'
    ],
    fortuneAdvices: [
      'Keep a bottle within reach and take two sips after every task to stay sharp.',
      'Drink before you feel thirsty so your energy stays steady throughout the day.',
      'Stocking cases for home or office saves heavy lifting and keeps everyone hydrated.'
    ],
    catMap: { ALL: 'All Items', pure: 'Pure / Cup Water', mineral: 'Groundwater / Mineral', charcoal: 'Bamboo Charcoal' },
    brandAll: 'All Brands',
    brandPrefix: 'Brand: '
  },
  'es': {
    navTabShop: '💧 Pedir Agua',
    navTabAbout: '🏭 Nosotros',
    navTabB2B: '🏢 Mayorista y Calc.',
    navTabFaq: '🚚 Rutas y FAQ',
    aboutTitle: 'Sobre Donggan Beauty — Fabricación Local en Taiwán',
    aboutSubtitle: 'Desde filtración y embotellado hasta entrega con flota propia, llevando agua fresca directo a tu puerta.',
    btnCalcEntry: '🧮 Calcular Cajas',
    brandBadge: 'Hecho en TW • Agua en Caja',
    brandSub: 'Donggan Beauty y Jiajili • 288cc / 600cc / 1500cc Entrega Directa 💧',
    navFortune: 'Fortuna del Agua',
    btnWheel: '🎡 Ruleta Descuento',
    dinoHint: 'Mascota Dino Chibi (Toca para hablar / Cambia color)',
    navLoginBtn: 'Entrar',
    navRegisterBtn: 'Registro',
    navMemberCenter: 'Mi Cuenta',
    navLogoutBtn: 'Salir',
    navOrders: 'Pedidos / RMA',
    heroBadge: 'Fabricación Local • Entrega a Hogar, Oficina y Eventos',
    heroTitle: '¡Agua Directa del Origen! <span class="text-sky-600">Donggan Beauty y Jiajili</span> en Caja',
    heroDesc: 'Rutas en Daliao, Linyuan, Donggang, Fangliao, Sandimen, Hengchun y más. Elige cajas de 288cc, 600cc o 1500cc con notas de piso o ascensor.',
    btnFortune: 'Sacar Fortuna de Agua',
    btnSupport: 'Soporte / Mayorista',
    step1: 'Elegir Cajas',
    step2: 'Ruta y Piso',
    step3: 'Comprobante',
    myOrdersTitle: 'Mis Pedidos y Estado de Entrega',
    myOrdersSubtitle: 'Estado de envío y devolución sincronizado al instante',
    btnRefreshOrders: 'Actualizar',
    btnLookupOther: 'Otro Pedido',
    brandTip: '💧 Directo de Fábrica • Precio por Caja',
    cartTitle: 'Carrito de Cajas',
    cartSub: 'Cálculo en vivo de envío gratis y descuentos',
    btnClearCart: 'Vaciar',
    subtotalLabel: 'Subtotal',
    boxUnit: 'cajas',
    shippingLabel: 'Envío',
    totalLabel: 'Total a Pagar',
    deliveryFormTitle: 'Datos de Entrega',
    fillDemo: 'Ejemplo',
    fieldName: 'Cliente / Empresa *',
    fieldPhone: 'Teléfono Móvil *',
    fieldArea: 'Ruta de Entrega *',
    fieldAddress: 'Dirección Completa *',
    fieldElevator: 'Acceso / Piso',
    fieldTimeslot: 'Horario',
    fieldPayment: 'Pago',
    fieldNote: 'NIT / Nota',
    btnSubmitOrder: 'Enviar Pedido',
    btnLoginBeforeOrder: 'Inicia Sesión para Pedir',
    receiptTitle: 'Donggan Beauty • Comprobante Digital',
    receiptSub: 'Guardado en la base de datos Supabase',
    btnCloseReceipt: '✕ Cerrar',
    orderIdLabel: 'N.º de Pedido',
    btnDownloadReceipt: 'Descargar Recibo (.txt)',
    footerSupport: 'Soporte en Línea',
    adminEntry: 'Panel Admin',
    goCheckout: 'Pagar',
    fortuneModalTitle: 'Donggan Beauty • Fortuna del Agua',
    fortunePinnedBadge: '📌 Anuncio Fijado de la Tienda',
    fortuneRecLabel: '💧 Agua Recomendada del Día',
    fortuneAddBtn: '+1 Caja',
    fortuneRedrawBtn: '🎲 Nueva Fortuna / Palabras',
    fortuneCopyBtn: '📋 Copiar Fortuna',
    fortuneGreetingAM: '¡Buenos días! Hora de hidratarte ☀️',
    fortuneGreetingPM: '¡Buenas tardes! Recarga tu energía 🌤️',
    fortuneGreetingEve: '¡Buenas noches! Hidratación suave 🌙',
    fortuneLevels: ['【 Gran Suerte Hidratante 】', '【 Manantial Claro 】', '【 Rocío Dulce 】', '【 Energía Vital 】'],
    fortuneHeadlines: [
      '"¡Agua pura para una mente clara todo el día!"',
      '"¡Fluye como agua fresca y supera cualquier reto!"',
      '"¡Hidrata tu cuerpo y atrae buen ánimo y suerte!"',
      '"¡Cada sorbo refrescante impulsa tu jornada!"'
    ],
    fortuneAdvices: [
      'Ten agua cerca de tu escritorio y toma dos sorbos al terminar cada tarea.',
      'Bebe agua antes de sentir sed para mantener tu energía estable.',
      'Pedir por cajas para casa u oficina ahorra esfuerzo y mantiene a todos hidratados.'
    ],
    catMap: { ALL: 'Todo', pure: 'Pura / Vaso', mineral: 'Subterránea / Mineral', charcoal: 'Carbón de Bambú' },
    brandAll: 'Todas las Marcas',
    brandPrefix: 'Marca: '
  },
  'ja': {
    navTabShop: '💧 オンライン注文',
    navTabAbout: '🏭 当社について',
    navTabB2B: '🏢 法人・ケース計算機',
    navTabFaq: '🚚 配送ルート・FAQ',
    aboutTitle: '「動感的美」について — 台湾国内製造・産直モデル',
    aboutSubtitle: 'ろ過・ボトリング・品質管理から自社便配送まで一貫対応。新鮮なお水を中間マージンなしでお届けします。',
    btnCalcEntry: '🧮 ケース数計算機',
    brandBadge: '台湾製造・ケース水専門店',
    brandSub: '動感的美・加吉利 • 288cc / 600cc / 1500cc ケース直送 💧',
    navFortune: 'お水おみくじ',
    btnWheel: '🎡 割引ルーレット',
    dinoHint: 'ちび恐竜店長 (タップでおしゃべり / 下で色変更)',
    navLoginBtn: 'ログイン',
    navRegisterBtn: '新規登録',
    navMemberCenter: '会員ページ',
    navLogoutBtn: 'ログアウト',
    navOrders: '注文・返品照会',
    heroBadge: '国内一貫製造・ご家庭・オフィス・イベント向けケース直送',
    heroTitle: '産地直送の純粋な一杯！<span class="text-sky-600">動感的美 &amp; 加吉利</span> ケース水注文',
    heroDesc: '大寮・林園・東港・枋寮・三地門・恆春などのルート配送に対応。288ccカップ・600cc・1500ccのケース数と搬入条件を指定して玄関先へお届け！',
    btnFortune: '今日のお水おみくじ',
    btnSupport: 'サポート / 大口相談',
    step1: 'ケース選択',
    step2: '配送先・搬入',
    step3: '注文控え発行',
    myOrdersTitle: '注文履歴と配送ステータス',
    myOrdersSubtitle: '最新の配送・返品状況を自動同期します',
    btnRefreshOrders: '状態を更新',
    btnLookupOther: '他の注文を検索',
    brandTip: '💧 工場直送・ケース特価',
    cartTitle: 'ケース水カート',
    cartSub: '送料無料ラインとまとめ買い割引を自動計算',
    btnClearCart: '空にする',
    subtotalLabel: '商品小計',
    boxUnit: 'ケース',
    shippingLabel: '配送料',
    totalLabel: 'お支払い合計',
    deliveryFormTitle: 'お届け先・配送情報',
    fillDemo: 'サンプル入力',
    fieldName: 'お名前 / 会社名 *',
    fieldPhone: '携帯番号 *',
    fieldArea: '配送ルート *',
    fieldAddress: 'お届け先住所 *',
    fieldElevator: '搬入条件',
    fieldTimeslot: '希望時間帯',
    fieldPayment: 'お支払い方法',
    fieldNote: '備考・請求情報',
    btnSubmitOrder: '注文を確定する',
    btnLoginBeforeOrder: 'ログインして注文する',
    receiptTitle: '動感的美 • 電子注文控え',
    receiptSub: 'Supabase クラウドDBへ保存済み',
    btnCloseReceipt: '✕ 閉じる',
    orderIdLabel: '注文番号',
    btnDownloadReceipt: '注文控えをダウンロード (.txt)',
    footerSupport: 'チャットサポート',
    adminEntry: '管理画面',
    goCheckout: 'レジへ進む',
    fortuneModalTitle: '動感的美 • 今日のお水おみくじ',
    fortunePinnedBadge: '📌 店舗固定お知らせおみくじ',
    fortuneRecLabel: '💧 本日のおすすめお水',
    fortuneAddBtn: '+1 ケース追加',
    fortuneRedrawBtn: '🎲 引き直す / ランダム語句',
    fortuneCopyBtn: '📋 おみくじをコピー',
    fortuneGreetingAM: 'おはようございます！朝の水分補給タイム ☀️',
    fortuneGreetingPM: 'こんにちは！午後のリフレッシュ給水 🌤️',
    fortuneGreetingEve: 'こんばんは！おやすみ前のやさしい水分補給 🌙',
    fortuneLevels: ['【 水潤大吉 】', '【 清泉上吉 】', '【 甘露中吉 】', '【 活力吉兆 】'],
    fortuneHeadlines: [
      '「きれいな水で一日中すっきり集中！」',
      '「清流のようにスムーズに物事が進みます！」',
      '「うるおいチャージで笑顔と幸運を呼び込もう！」',
      '「すっきりとした喉ごしで軽やかな一日に！」'
    ],
    fortuneAdvices: [
      '手元にお水を置き、作業の区切りごとにひと口ずつ飲むと集中力が続きます。',
      '喉が渇く前にこまめに水分補給をして、コンディションを整えましょう。',
      'ご家庭や職場のストックはケース配送が便利で重たい持ち運びも不要です。'
    ],
    catMap: { ALL: 'すべて', pure: '純水・カップ水', mineral: '地下水・ミネラル', charcoal: '竹炭深層水' },
    brandAll: '全ブランド',
    brandPrefix: 'ブランド：'
  }
};

function getLangPack(lang = AppState.lang) {
  return SITE_I18N[lang] || SITE_I18N['zh-TW'];
}

// --- 前台分頁切換與「箱數智慧計算機」 / FAQ 初始化 ---
function switchStorefrontPage(pageName) {
  const validPages = ['shop', 'about', 'b2b', 'faq'];
  const target = validPages.includes(pageName) ? pageName : 'shop';
  validPages.forEach(p => {
    const pageEl = document.getElementById(`sf-page-${p}`);
    const tabEl = document.getElementById(`sf-tab-${p}`);
    if (pageEl) pageEl.classList.toggle('hidden', p !== target);
    if (tabEl) {
      tabEl.className = p === target
        ? 'px-2.5 sm:px-3 py-1 rounded-xl bg-sky-600 text-white font-black text-xs transition shadow-2xs'
        : 'px-2.5 sm:px-3 py-1 rounded-xl text-slate-700 hover:bg-white font-black text-xs transition';
    }
  });
  if (target === 'b2b') {
    populateEstimatorProducts();
    recalcWaterBoxEstimator();
  }
  if (target === 'faq') {
    renderFaqRoutesAndRules();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initStorefrontSubPages() {
  populateEstimatorProducts();
  recalcWaterBoxEstimator();
  renderFaqRoutesAndRules();
}

function populateEstimatorProducts() {
  const sel = document.getElementById('calc-target-product');
  if (!sel) return;
  const prev = sel.value;
  const activeProds = (AppState.products || []).filter(p => p.active);
  sel.innerHTML = activeProds.map(p => {
    const totalCc = (p.volumeCc || 600) * (p.bottlesPerBox || 24);
    const totalL = (totalCc / 1000).toFixed(1).replace(/\.0$/, '');
    return `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}（${escapeHTML(p.spec)}・每箱約 ${totalL} 公升・NT$${p.price}）</option>`;
  }).join('');
  if (prev && [...sel.options].some(o => o.value === prev)) {
    sel.value = prev;
  }
}

function recalcWaterBoxEstimator() {
  const peopleEl = document.getElementById('calc-people');
  const daysEl = document.getElementById('calc-days');
  const dailyEl = document.getElementById('calc-daily-cc');
  const prodSel = document.getElementById('calc-target-product');
  if (!peopleEl || !daysEl || !dailyEl || !prodSel) return;

  const people = Math.max(1, parseInt(peopleEl.value, 10) || 1);
  const days = Math.max(1, parseInt(daysEl.value, 10) || 1);
  const dailyCc = Math.max(200, parseInt(dailyEl.value, 10) || 1200);
  const totalCc = people * days * dailyCc;
  const totalLiters = (totalCc / 1000).toFixed(1).replace(/\.0$/, '');

  const prod = (AppState.products || []).find(p => p.id === prodSel.value) || (AppState.products || [])[0];
  const boxCc = prod ? ((prod.volumeCc || 600) * (prod.bottlesPerBox || 24)) : 14400;
  const recBoxes = Math.max(1, Math.ceil(totalCc / boxCc));

  document.getElementById('est-total-liters').textContent = `${totalLiters} 公升`;
  document.getElementById('est-recommended-boxes').textContent = recBoxes;

  const r = AppState.promoRules || DEFAULT_PROMO_RULES;
  const hintEl = document.getElementById('est-promo-hint');
  if (hintEl) {
    if (r.discountEnabled && recBoxes >= r.discountMinBoxes) {
      hintEl.textContent = `🎉 滿 ${r.discountMinBoxes} 箱！同時享有專車免運費＋批發折扣優惠`;
    } else if (recBoxes >= r.freeShippingMinBoxes) {
      hintEl.textContent = `✓ 已達專車免運門檻（滿 ${r.freeShippingMinBoxes} 箱免運）！`;
    } else {
      hintEl.textContent = `再多備 ${r.freeShippingMinBoxes - recBoxes} 箱即可享專車免運費（現省 NT$${r.shippingFee}）`;
    }
  }
}

function applyEstimatedBoxesToCart() {
  const prodSel = document.getElementById('calc-target-product');
  const boxesEl = document.getElementById('est-recommended-boxes');
  if (!prodSel || !boxesEl) return;
  const prodId = prodSel.value;
  const qty = Math.max(1, parseInt(boxesEl.textContent, 10) || 1);
  const prod = AppState.products.find(p => p.id === prodId && p.active);
  if (!prod) {
    showToast('請先選擇有效的飲用水商品', 'warning');
    return;
  }
  const maxStock = typeof prod.stock === 'number' ? prod.stock : 999;
  const finalQty = Math.min(maxStock, qty);
  if (finalQty <= 0) {
    showToast('此商品目前暫時售完補貨中', 'warning');
    return;
  }
  AppState.cart[prodId] = finalQty;
  renderProducts();
  renderCart();
  switchStorefrontPage('shop');
  setTimeout(() => {
    const col = document.getElementById('cart-checkout-column');
    if (col) col.scrollIntoView({ behavior: 'smooth' });
  }, 80);
  showToast(`已依計算結果將「${prod.name}」× ${finalQty} 箱加入購物車！`, 'success');
}

function renderFaqRoutesAndRules() {
  const routesEl = document.getElementById('faq-routes-badges');
  if (routesEl && Array.isArray(DELIVERY_ROUTES)) {
    routesEl.innerHTML = DELIVERY_ROUTES.map(route =>
      `<span class="px-3 py-1.5 rounded-xl bg-white text-teal-900 border border-teal-300 shadow-2xs">🚚 ${escapeHTML(route)}</span>`
    ).join('');
  }
  const r = AppState.promoRules || DEFAULT_PROMO_RULES;
  const fsEl = document.getElementById('faq-free-ship-num');
  const sfEl = document.getElementById('faq-ship-fee-num');
  if (fsEl) fsEl.textContent = r.freeShippingMinBoxes;
  if (sfEl) sfEl.textContent = r.shippingFee;
}

function applySiteLanguage(lang) {
  const validLang = ['zh-TW', 'en', 'es', 'ja'].includes(lang) ? lang : 'zh-TW';
  AppState.lang = validLang;
  localStorage.setItem(STORAGE_KEYS.LANG, validLang);

  const switcher = document.getElementById('lang-switcher');
  if (switcher && switcher.value !== validLang) {
    switcher.value = validLang;
  }

  const pack = getLangPack(validLang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key && Object.prototype.hasOwnProperty.call(pack, key)) {
      el.innerHTML = pack[key];
    }
  });

  if (typeof updateMemberHeaderUI === 'function') updateMemberHeaderUI();
  applyShopAndPromoUI();
  renderFilterTabs();
  renderProducts();
  renderCart();
  renderMyOrdersDashboard();
  if (AppState.currentFortune) {
    renderCurrentFortuneModal();
  }
  renderChibiDinoMascot();
}

function applyShopAndPromoUI() {
  const sh = AppState.shopSettings;
  const pack = getLangPack();
  document.getElementById('ui-shop-name').textContent = sh.shopName || '動感的美';
  document.getElementById('footer-shop-info').innerHTML = `<i class="ph-fill ph-drop text-sky-600"></i> ${escapeHTML(sh.shopName || '動感的美')} • ${escapeHTML(pack.brandBadge)}`;
  document.getElementById('footer-hours-phone').textContent = `${sh.shopHours || ''} • ${sh.shopPhone || ''}`;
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
  renderFaqRoutesAndRules();
}

function calculateOrderTotals(itemsArray) {
  const r = AppState.promoRules;
  let totalBoxes = 0, subtotal = 0;
  itemsArray.forEach(item => {
    totalBoxes += item.qty;
    subtotal += item.price * item.qty;
  });

  const bulkDiscount = (r.discountEnabled && totalBoxes >= r.discountMinBoxes)
    ? Math.round(subtotal * ((100 - r.discountPercent) / 100))
    : 0;

  let wheelDiscount = 0;
  const win = AppState.currentMember ? AppState.activeWheelDiscount : null;
  if (win && totalBoxes > 0) {
    const fold = parseFloat(win.discountFold);
    if (!isNaN(fold) && fold > 0 && fold < 10) {
      wheelDiscount = Math.round(subtotal * ((10 - fold) / 10));
    }
  }

  let discount = bulkDiscount;
  let appliedDiscountSource = bulkDiscount > 0 ? 'bulk' : 'none';
  if (wheelDiscount > 0 && wheelDiscount >= bulkDiscount) {
    discount = wheelDiscount;
    appliedDiscountSource = 'wheel';
  }

  const shipping = totalBoxes === 0 ? 0 : (totalBoxes >= r.freeShippingMinBoxes ? 0 : r.shippingFee);
  const grandTotal = Math.max(0, subtotal - discount + shipping);
  return { totalBoxes, subtotal, discount, shipping, grandTotal, appliedDiscountSource, bulkDiscount, wheelDiscount };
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
  const safeImg = sanitizeImageUrl(prod.imageUrl);
  if (safeImg) {
    return `<img src="${escapeHTML(safeImg)}" alt="${escapeHTML(prod.name)}" loading="lazy" referrerpolicy="no-referrer" class="w-full h-full object-cover" />`;
  }
  return getDefaultWaterSVG(prod.category, prod.volumeCc || 600, size);
}

function renderFilterTabs() {
  const pack = getLangPack();
  const catContainer = document.getElementById('category-tabs');
  catContainer.innerHTML = CATEGORY_META.map(cat => {
    const active = AppState.selectedCategory === cat.id;
    const label = (pack.catMap && pack.catMap[cat.id]) || cat.label;
    return `<button type="button" onclick="selectCategory('${cat.id}')" class="px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1 ${active ? 'bg-sky-600 text-white shadow-xs' : 'bg-sky-50 text-slate-700 hover:bg-sky-100'}">
      <i class="ph-fill ${cat.icon} text-sm"></i> ${escapeHTML(label)}
    </button>`;
  }).join('');

  const brandContainer = document.getElementById('brand-tabs');
  if (brandContainer) {
    const brands = ['ALL', '動感的美', '加吉利'];
    brandContainer.innerHTML = brands.map(b => {
      const active = AppState.selectedBrand === b;
      const label = b === 'ALL' ? pack.brandAll : `${pack.brandPrefix}${b}`;
      return `<button type="button" onclick="selectBrand('${b}')" class="px-2.5 py-1 rounded-lg text-[11px] font-black transition ${active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${escapeHTML(label)}</button>`;
    }).join('');
  }
}

function selectCategory(catId) {
  AppState.selectedCategory = catId;
  switchStorefrontPage('shop');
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
  const pack = getLangPack();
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
                <button type="button" onclick="openReviewModal('${escapeHTML(prod.id)}')" class="text-[11px] font-black text-amber-700 hover:underline">⭐ ${avgRating} (${reviews.length})</button>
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
            <span class="text-[11px] text-slate-500 block font-bold">NT$</span>
            <span class="text-xl font-black text-sky-600">${prod.price}</span>
            <small class="text-xs font-bold text-slate-600">/ ${escapeHTML(pack.boxUnit)}</small>
          </div>

          ${soldOut ? `<span class="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-600 font-black text-xs">暫時售完</span>` : `
            <div class="flex items-center gap-1.5 bg-sky-50 p-1 rounded-2xl border border-sky-200">
              <button type="button" onclick="updateCartQty('${escapeHTML(prod.id)}', -1)" class="w-8 h-8 rounded-xl bg-white hover:bg-rose-100 text-slate-800 font-black text-base flex items-center justify-center">-</button>
              <input type="number" min="0" max="${stock}" step="1" value="${qty}" onchange="setCartQty('${escapeHTML(prod.id)}', this.value, this)" class="w-11 text-center bg-transparent font-black text-sm text-slate-800" />
              <button type="button" onclick="updateCartQty('${escapeHTML(prod.id)}', 1)" class="w-8 h-8 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base flex items-center justify-center">+</button>
            </div>
          `}
        </div>
      </article>
    `;
  }).join('');
}

function updateCartQty(prodId, delta) {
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
  }
  renderProducts();
  renderCart();
}

function setCartQty(prodId, rawVal, inputEl = null) {
  const prod = AppState.products.find(p => p.id === prodId);
  const maxStock = prod && typeof prod.stock === 'number' ? prod.stock : 999;
  const parsed = Math.min(maxStock, Math.max(0, Math.floor(Number(rawVal)) || 0));
  if (inputEl) inputEl.value = parsed;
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

function syncCheckoutAuthLockUI() {
  const isLoggedIn = !!AppState.currentMember;
  const lockBanner = document.getElementById('checkout-login-lock-banner');
  const fieldset = document.getElementById('checkout-form-fieldset');
  const submitBtn = document.getElementById('btn-submit-order');
  const pack = getLangPack();

  if (lockBanner) lockBanner.classList.toggle('hidden', isLoggedIn);
  if (fieldset) {
    fieldset.disabled = !isLoggedIn;
    fieldset.classList.toggle('opacity-55', !isLoggedIn);
  }
  if (submitBtn) {
    submitBtn.innerHTML = isLoggedIn
      ? `<i class="ph-fill ph-paper-plane-tilt text-xl"></i> <span>${escapeHTML(pack.btnSubmitOrder)}</span>`
      : `<i class="ph-fill ph-lock-key text-xl"></i> <span>${escapeHTML(pack.btnLoginBeforeOrder)}</span>`;
    submitBtn.className = isLoggedIn
      ? 'w-full py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base shadow-sm transition flex items-center justify-center gap-2'
      : 'w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-sm transition flex items-center justify-center gap-2';
  }
}

function renderCart() {
  const listEl = document.getElementById('cart-items-list');
  const pack = getLangPack();
  const items = [];
  Object.entries(AppState.cart).forEach(([prodId, qty]) => {
    const prod = AppState.products.find(p => p.id === prodId && p.active);
    if (prod && qty > 0) items.push({ productId: prod.id, name: prod.name, spec: prod.spec, price: prod.price, qty });
  });

  const totals = calculateOrderTotals(items);
  const r = AppState.promoRules;
  const foldText = (r.discountPercent % 10 === 0) ? `${r.discountPercent / 10} 折` : `${r.discountPercent} 折`;

  document.getElementById('cart-total-boxes-badge').textContent = `${totals.totalBoxes} ${pack.boxUnit}`;
  const clearBtn = document.getElementById('btn-clear-cart');
  if (clearBtn) clearBtn.classList.toggle('hidden', totals.totalBoxes === 0);

  document.getElementById('calc-box-count').textContent = totals.totalBoxes;
  document.getElementById('calc-subtotal').textContent = totals.subtotal.toLocaleString();
  const discLabelEl = document.getElementById('calc-discount-label');
  if (discLabelEl) {
    if (totals.appliedDiscountSource === 'wheel' && AppState.activeWheelDiscount) {
      discLabelEl.textContent = `🎡 輪盤幸運折扣 (${AppState.activeWheelDiscount.label})`;
    } else {
      discLabelEl.textContent = r.discountEnabled ? `滿 ${r.discountMinBoxes} 箱批發 ${foldText}` : '批發折扣 (未啟用)';
    }
  }
  const wheelBanner = document.getElementById('cart-wheel-badge-bar');
  if (wheelBanner) {
    if (AppState.currentMember && AppState.activeWheelDiscount) {
      wheelBanner.classList.remove('hidden');
      document.getElementById('cart-wheel-badge-text').textContent =
        `🎉 已套用輪盤中獎優惠：【${AppState.activeWheelDiscount.label}】（結帳自動折抵）`;
    } else {
      wheelBanner.classList.add('hidden');
    }
  }
  document.getElementById('calc-discount').textContent = totals.discount.toLocaleString();
  document.getElementById('calc-shipping').textContent = totals.shipping === 0 && totals.totalBoxes > 0 ? `免運費 (省 $${r.shippingFee})` : `NT$ ${totals.shipping}`;
  document.getElementById('calc-grand-total').textContent = totals.grandTotal.toLocaleString();
  document.getElementById('mobile-bar-summary').textContent = `${totals.totalBoxes} ${pack.boxUnit} • NT$ ${totals.grandTotal.toLocaleString()}`;

  syncCheckoutAuthLockUI();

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
          <p class="text-[11px] text-slate-600">NT$ ${item.price} × ${item.qty} ${escapeHTML(pack.boxUnit)} = <strong class="text-sky-700">NT$ ${(item.price * item.qty).toLocaleString()}</strong></p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="updateCartQty('${escapeHTML(item.productId)}', -1)" class="w-6 h-6 rounded-lg bg-white border border-slate-300 font-black">-</button>
          <span class="w-6 text-center font-black">${item.qty}</span>
          <button type="button" onclick="updateCartQty('${escapeHTML(item.productId)}', 1)" class="w-6 h-6 rounded-lg bg-sky-600 text-white font-black">+</button>
        </div>
      </div>
    `).join('');
  }
  updateUXProgressStep(false);
}

// --- 今日喝水籤詩 ---
function openWaterFortuneModal() {
  const modal = document.getElementById('fortune-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  drawDailyWaterFortune();
}

function closeWaterFortuneModal() {
  const modal = document.getElementById('fortune-modal');
  if (modal) modal.classList.add('hidden');
}

function drawDailyWaterFortune() {
  const cardBox = document.getElementById('fortune-card-box');
  if (cardBox) {
    cardBox.classList.remove('animate-shake-fortune');
    void cardBox.offsetWidth;
    cardBox.classList.add('animate-shake-fortune');
  }

  const pack = getLangPack();
  const h = new Date().getHours();
  const greeting = h >= 5 && h < 11
    ? pack.fortuneGreetingAM
    : h < 18
      ? pack.fortuneGreetingPM
      : pack.fortuneGreetingEve;

  const levels = pack.fortuneLevels || SITE_I18N['zh-TW'].fortuneLevels;
  const headlines = pack.fortuneHeadlines || SITE_I18N['zh-TW'].fortuneHeadlines;
  const advices = pack.fortuneAdvices || SITE_I18N['zh-TW'].fortuneAdvices;

  const luckLevel = levels[Math.floor(Math.random() * levels.length)];
  const opener = FORTUNE_RANDOM_WORDS.openers[Math.floor(Math.random() * FORTUNE_RANDOM_WORDS.openers.length)];
  const action = FORTUNE_RANDOM_WORDS.actions[Math.floor(Math.random() * FORTUNE_RANDOM_WORDS.actions.length)];
  const blessing = FORTUNE_RANDOM_WORDS.blessings[Math.floor(Math.random() * FORTUNE_RANDOM_WORDS.blessings.length)];

  const customLines = Array.isArray(AppState.fortuneConfig.lines) && AppState.fortuneConfig.lines.length > 0
    ? AppState.fortuneConfig.lines
    : DEFAULT_FORTUNE_CONFIG.lines;
  const customLine = customLines[Math.floor(Math.random() * customLines.length)];

  const baseHeadline = headlines[Math.floor(Math.random() * headlines.length)];
  const baseAdvice = advices[Math.floor(Math.random() * advices.length)];

  const isPinned = !!(AppState.fortuneConfig.pinnedEnabled && (AppState.fortuneConfig.pinnedMessage || '').trim() !== '');
  const headline = isPinned
    ? `「${AppState.fortuneConfig.pinnedMessage.trim()}」`
    : `${baseHeadline} [${opener}籤語]`;
  const advice = `${baseAdvice} 建議：${action}，${blessing}（${customLine}）`;

  const activeProducts = AppState.products.filter(p => p.active);
  const fallbackProd = AppState.products[0] || { id: '', name: '動感的美箱裝水', price: 220 };
  const rec = activeProducts.length > 0
    ? activeProducts[Math.floor(Math.random() * activeProducts.length)]
    : fallbackProd;

  AppState.currentFortune = {
    greeting,
    luckLevel,
    headline,
    advice,
    isPinned,
    productId: rec.id,
    productName: `${rec.name} (NT$${rec.price}/箱)`
  };

  renderCurrentFortuneModal();
}

function renderCurrentFortuneModal() {
  const f = AppState.currentFortune;
  if (!f) return;
  document.getElementById('fortune-time-greeting').textContent = f.greeting;
  document.getElementById('fortune-luck-level').textContent = f.luckLevel;
  const badgeEl = document.getElementById('fortune-pinned-badge');
  if (badgeEl) badgeEl.classList.toggle('hidden', !f.isPinned);
  document.getElementById('fortune-headline').textContent = f.headline;
  document.getElementById('fortune-advice').textContent = f.advice;
  document.getElementById('fortune-recommended-water').textContent = f.productName;
}

function quickAddFortuneWaterToCart() {
  const f = AppState.currentFortune;
  if (!f || !f.productId) {
    showToast('目前尚無可加入的推薦水品', 'info');
    return;
  }
  updateCartQty(f.productId, 1);
  closeWaterFortuneModal();
  switchStorefrontPage('shop');
  showToast(`已將 1 箱「${f.productName}」加入購物車！`, 'success');
}

function copyWaterFortuneCard() {
  const f = AppState.currentFortune;
  if (!f) return;
  const text = [
    `💧 ${AppState.shopSettings.shopName} • 今日喝水籤詩 💧`,
    f.greeting,
    `${f.luckLevel} ${f.headline}`,
    f.advice,
    `推薦水品：${f.productName}`
  ].join('\n');
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast('已複製今日喝水籤詩！', 'success'));
  }
}

function openLoginRequiredModal(contextType = 'order') {
  const modal = document.getElementById('login-required-modal');
  const titleEl = document.getElementById('login-req-title');
  const descEl = document.getElementById('login-req-desc');
  if (titleEl && descEl) {
    if (contextType === 'wheel') {
      titleEl.textContent = '請先登入會員再抽取折扣輪盤';
      descEl.textContent = '幸運折扣輪盤為會員專屬禮遇（每位會員每日限抽 1 次），請先登入或免費註冊後再參加抽獎！';
    } else {
      titleEl.textContent = '尚未登入會員，無法進行訂購';
      descEl.textContent = '為保障配送與訂單安全，需先登入或免費註冊「動感的美」會員帳號後才能送出訂購單喔！';
    }
  }
  if (modal) modal.classList.remove('hidden');
  else if (typeof openMemberLoginModal === 'function') openMemberLoginModal();
}

function closeLoginRequiredModal() {
  const modal = document.getElementById('login-required-modal');
  if (modal) modal.classList.add('hidden');
}

function proceedToMemberLoginFromPrompt() {
  closeLoginRequiredModal();
  if (typeof openMemberLoginModal === 'function') openMemberLoginModal();
}

function proceedToMemberRegisterFromPrompt() {
  closeLoginRequiredModal();
  if (typeof openMemberRegisterModal === 'function') openMemberRegisterModal();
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
    openLoginRequiredModal('order');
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

  const customerName = clampText(document.getElementById('cust-name').value, 80);
  const customerPhone = clampText(document.getElementById('cust-phone').value, 25);
  const deliveryArea = document.getElementById('cust-area').value;
  const address = clampText(document.getElementById('cust-address').value, 180);

  if (!customerName || !customerPhone || !address) {
    showToast('請完整填寫訂購人、聯絡手機與詳細送貨地址！', 'warning');
    return;
  }

  const btn = document.getElementById('btn-submit-order');
  if (btn) { btn.disabled = true; btn.classList.add('opacity-60'); }

  const elevator = document.getElementById('cust-elevator').value;
  const timeSlot = document.getElementById('cust-timeslot').value;
  const payment = document.getElementById('cust-payment').value;
  const note = clampText(document.getElementById('cust-note').value, 160);

  const totals = calculateOrderTotals(items);
  const now = new Date();
  const orderId = generateUniqueOrderId();

  const newOrder = {
    orderId,
    createdAt: now.toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }),
    status: '待確認',
    memberUsername: AppState.currentMember.username,
    customerName,
    customerPhone,
    deliveryArea,
    address: `[${deliveryArea}] ${address}`,
    elevator,
    timeSlot,
    payment,
    paymentStatus: payment.includes('貨到付款') ? '貨到待收' : '未付款',
    tradeNo: '',
    note: [note, AppState.activeWheelDiscount ? `輪盤折扣:${AppState.activeWheelDiscount.label}` : ''].filter(Boolean).join(' ｜ ') || '無',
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

  await syncAllFromSupabase();
  AppState.latestOrderId = orderId;

  if (AppState.currentMember) {
    AppState.currentMember.totalBoxesOrdered = (AppState.currentMember.totalBoxesOrdered || 0) + totals.totalBoxes;
    await dbUpsertMember(AppState.currentMember);
    renderPersonalizationBar();
  }

  if (btn) { btn.disabled = false; btn.classList.remove('opacity-60'); }

  AppState.cart = {};
  if (AppState.activeWheelDiscount) {
    consumeMemberWheelDiscount();
  }
  renderProducts();
  renderCart();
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
  if (!AppState.currentMember) {
    openLoginRequiredModal('order');
    return;
  }
  document.getElementById('cust-name').value = '陳志明 / 宏達工程行';
  document.getElementById('cust-phone').value = '0912-345-678';
  document.getElementById('cust-area').value = '大寮區';
  document.getElementById('cust-address').value = '鳳林三路 368 號 1 樓倉庫';
  document.getElementById('cust-elevator').value = '一樓平地放置';
  document.getElementById('cust-note').value = '統編 88991234';
  updateUXProgressStep(false);
}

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
  const raw = clampText(document.getElementById('customer-lookup-input').value, 40);
  const verifyPhoneEl = document.getElementById('customer-lookup-verify-phone');
  const rawVerify = verifyPhoneEl
    ? clampText(verifyPhoneEl.value, 25)
    : (AppState.currentMember ? AppState.currentMember.phone : '');
  const container = document.getElementById('customer-lookup-results');
  if (!raw || raw.replace(/[-\s]/g, '').length < 8) {
    container.innerHTML = `<p class="text-center py-4 text-xs text-rose-600 font-bold">請輸入完整手機號碼（至少 8 碼）或完整訂單編號</p>`;
    return;
  }
  if (/^dg/i.test(raw.replace(/[-\s]/g, '')) && rawVerify.replace(/[-\s]/g, '').length < 4) {
    container.innerHTML = `<p class="text-center py-4 text-xs text-rose-600 font-bold">以訂單編號查詢時，請同時輸入訂購手機（至少後 4 碼）以驗證身分</p>`;
    return;
  }
  container.innerHTML = `<p class="text-center py-4 text-xs text-sky-700 font-bold">正在比對最新訂單資料...</p>`;

  if (db) {
    const { data: resData, error: resErr } = await db.rpc('lookup_customer_orders', {
      p_query: raw,
      p_phone_verify: rawVerify
    });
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

  if (db) {
    const { error } = await db.rpc('customer_update_order_action', {
      p_order_id: orderId,
      p_action: 'CANCEL',
      p_verify_phone: order.customerPhone || ''
    });
    if (error) {
      showToast('取消訂單失敗：' + error.message, 'warning');
      return;
    }
    await syncAllFromSupabase();
  } else {
    order.status = '已取消';
    order.items.forEach(item => {
      const prod = AppState.products.find(p => p.id === item.productId);
      if (prod && typeof prod.stock === 'number') prod.stock += item.qty;
    });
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
  const refundAccount = clampText(document.getElementById('rma-refund-account').value, 80);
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
    note: clampText(document.getElementById('rma-note').value, 200),
    createdAt: now.toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })
  };

  const ok = await dbUpsertRma(newRma);
  if (!ok) return;

  AppState.rmaRequests.unshift(newRma);
  order.rmaStatus = '退貨處理中';

  if (db) {
    await db.rpc('customer_update_order_action', {
      p_order_id: orderId,
      p_action: 'REQUEST_RMA',
      p_verify_phone: order.customerPhone || ''
    });
  }

  closeCustomerRmaModal();
  renderMyOrdersDashboard();
  searchCustomerOrders();
  updateRmaBadgeCount();
  showToast(`退貨申請已送出！單號：${rmaNo}`, 'success');
}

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
    : list.map(r => {
        const stars = Math.min(5, Math.max(1, parseInt(r.rating, 10) || 5));
        return `<div class="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-1"><div class="flex justify-between font-black"><span>${escapeHTML(r.author)}</span><span class="text-amber-600">${'⭐'.repeat(stars)}</span></div><p class="text-slate-700">${escapeHTML(r.comment)}</p></div>`;
      }).join('');
}
async function submitProductReview(e) {
  e.preventDefault();
  const prod = AppState.products.find(p => p.id === AppState.activeReviewProductId);
  if (!prod) return;
  const author = clampText(document.getElementById('rev-author').value, 40);
  const comment = clampText(document.getElementById('rev-comment').value, 250);
  const rating = Math.min(5, Math.max(1, parseInt(document.getElementById('rev-rating').value, 10) || 5));
  if (!author || !comment) return;
  if (!prod.reviews) prod.reviews = [];
  prod.reviews.unshift({
    author,
    rating,
    comment,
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
  const rawPhone = clampText(document.getElementById('sup-cust-phone').value, 25);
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
  const name = clampText(document.getElementById('sup-cust-name').value, 50);
  const phone = clampText(document.getElementById('sup-cust-phone').value, 25);
  const msg = clampText(document.getElementById('sup-msg-input').value, 500);
  if (!name || !phone || !msg) return;
  const ticket = { id: 'SUP-' + Date.now(), clientKey: '', customerName: name, phone, message: msg, time: new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }), adminReply: '', replyTime: '' };
  AppState.supportTickets.push(ticket);
  await dbUpsertSupportTicket(ticket);
  document.getElementById('sup-msg-input').value = '';
  renderSupportChatHistory();
  showToast('客服留言已送出並同步雲端！', 'success');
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

  if (!AppState.currentMember) {
    section.classList.add('hidden');
    return;
  }

  const m = AppState.currentMember;
  const cleanMemberPhone = (m.phone || '').replace(/[-\s]/g, '');
  const myOrders = AppState.orders.filter(o =>
    (o.memberUsername && o.memberUsername === m.username) ||
    (cleanMemberPhone && (o.customerPhone || '').replace(/[-\s]/g, '') === cleanMemberPhone)
  );
  titleEl.textContent = `${m.name} (${myOrders.length})`;
  subEl.textContent = getLangPack().myOrdersSubtitle;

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
  const tradeNo = order.tradeNo || ('PAY-' + Date.now().toString().slice(-8));
  if (db) {
    const { error } = await db.rpc('customer_update_order_action', {
      p_order_id: orderId,
      p_action: 'PAY',
      p_trade_no: tradeNo,
      p_verify_phone: order.customerPhone || ''
    });
    if (error) {
      showToast('付款狀態更新失敗：' + error.message, 'warning');
      return;
    }
  }
  order.paymentStatus = '已付款';
  order.tradeNo = tradeNo;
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

// --- 6 格幸運折扣輪盤（限登入會員・每日限抽 1 次防洗次數） ---
function getTaipeiTodayKey() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Taipei' });
}

function getMemberWheelLogMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.WHEEL_SPIN_LOG) || '{}');
  } catch (e) {
    return {};
  }
}

function saveMemberWheelLogMap(map) {
  try {
    localStorage.setItem(STORAGE_KEYS.WHEEL_SPIN_LOG, JSON.stringify(map));
  } catch (e) {}
}

function hasMemberSpunWheelToday(username) {
  if (!username) return false;
  const map = getMemberWheelLogMap();
  const entry = map[username];
  return !!(entry && entry.date === getTaipeiTodayKey());
}

function syncMemberWheelState() {
  if (!AppState.currentMember) {
    AppState.activeWheelDiscount = null;
    return;
  }
  const username = AppState.currentMember.username;
  const map = getMemberWheelLogMap();
  const entry = map[username];
  if (entry && entry.date === getTaipeiTodayKey() && !entry.used && entry.prize) {
    AppState.activeWheelDiscount = entry.prize;
  } else {
    AppState.activeWheelDiscount = null;
  }
}

function consumeMemberWheelDiscount() {
  if (!AppState.currentMember) return;
  const username = AppState.currentMember.username;
  const map = getMemberWheelLogMap();
  if (map[username]) {
    map[username].used = true;
    saveMemberWheelLogMap(map);
  }
  AppState.activeWheelDiscount = null;
}

function openLuckyWheelModal() {
  if (AppState.wheelConfig && AppState.wheelConfig.enabled === false) {
    showToast('目前輪盤抽獎活動尚未開放喔！', 'info');
    return;
  }
  if (!AppState.currentMember) {
    openLoginRequiredModal('wheel');
    return;
  }
  syncMemberWheelState();
  const modal = document.getElementById('lucky-wheel-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  drawLuckyWheelCanvas();
  updateWheelQuotaUI();
  updateWheelResultBox();
}

function closeLuckyWheelModal() {
  if (AppState.isWheelSpinning) return;
  const modal = document.getElementById('lucky-wheel-modal');
  if (modal) modal.classList.add('hidden');
}

function updateWheelQuotaUI() {
  const bar = document.getElementById('wheel-quota-status-bar');
  const spinBtn = document.getElementById('btn-spin-wheel');
  const alreadySpun = AppState.currentMember && hasMemberSpunWheelToday(AppState.currentMember.username);

  if (bar) {
    bar.textContent = alreadySpun
      ? '今日剩餘抽獎次數：0 / 1 次（今日已使用完畢，明日再來喔！）'
      : '今日剩餘抽獎次數：1 / 1 次（會員專屬）';
    bar.className = alreadySpun
      ? 'rounded-xl bg-slate-100 border border-slate-300 px-3 py-1.5 text-xs font-black text-slate-600'
      : 'rounded-xl bg-amber-100/80 border border-amber-300 px-3 py-1.5 text-xs font-black text-amber-900';
  }
  if (spinBtn && !AppState.isWheelSpinning) {
    spinBtn.disabled = !!alreadySpun;
    if (alreadySpun) {
      spinBtn.classList.add('opacity-50', 'cursor-not-allowed');
      spinBtn.innerHTML = '今日<br/>已抽過';
    } else {
      spinBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      spinBtn.innerHTML = '開始<br/>抽獎';
    }
  }
}

function drawLuckyWheelCanvas() {
  const canvas = document.getElementById('lucky-wheel-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const slots = (AppState.wheelConfig && Array.isArray(AppState.wheelConfig.slots) && AppState.wheelConfig.slots.length === 6)
    ? AppState.wheelConfig.slots
    : DEFAULT_WHEEL_CONFIG.slots;

  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const radius = cx - 8;
  const sliceAngle = (2 * Math.PI) / 6;

  ctx.clearRect(0, 0, size, size);

  slots.forEach((slot, i) => {
    const startAngle = -Math.PI / 2 - sliceAngle / 2 + i * sliceAngle;
    const endAngle = startAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = sanitizeHexColor(slot.color, ['#F43F5E', '#0284C7', '#0D9488', '#D97706', '#7C3AED', '#E11D48'][i % 6]);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(startAngle + sliceAngle / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 18px "Noto Sans TC", sans-serif';
    ctx.fillText(slot.label || `${slot.discountFold} 折`, radius - 22, 6);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#FDE047';
  ctx.stroke();
}

function spinLuckyWheel() {
  if (!AppState.currentMember) {
    closeLuckyWheelModal();
    openLoginRequiredModal('wheel');
    return;
  }
  const username = AppState.currentMember.username;
  if (hasMemberSpunWheelToday(username)) {
    updateWheelQuotaUI();
    showToast('每位會員每日限抽 1 次折扣輪盤，今日額度已用完囉！', 'warning');
    return;
  }
  if (AppState.isWheelSpinning) return;

  const slots = (AppState.wheelConfig && AppState.wheelConfig.slots) || DEFAULT_WHEEL_CONFIG.slots;
  const winIdx = Math.floor(Math.random() * 6);
  const wonSlot = slots[winIdx];

  const prizeObj = {
    label: wonSlot.label || `${wonSlot.discountFold} 折`,
    discountFold: parseFloat(wonSlot.discountFold) || 9.0,
    wonAt: new Date().toLocaleTimeString('zh-TW', { timeZone: 'Asia/Taipei' })
  };

  // 啟動轉盤當下即寫入今日已抽紀錄，防止重整頁面洗次數
  const logMap = getMemberWheelLogMap();
  logMap[username] = {
    date: getTaipeiTodayKey(),
    used: false,
    prize: prizeObj
  };
  saveMemberWheelLogMap(logMap);

  AppState.isWheelSpinning = true;
  const spinBtn = document.getElementById('btn-spin-wheel');
  if (spinBtn) {
    spinBtn.disabled = true;
    spinBtn.classList.add('opacity-60');
  }

  const targetMod = (360 - winIdx * 60) % 360;
  const currentMod = AppState.wheelRotationDeg % 360;
  const delta = (targetMod - currentMod + 360) % 360;
  AppState.wheelRotationDeg += 2160 + delta;

  const canvas = document.getElementById('lucky-wheel-canvas');
  if (canvas) {
    canvas.style.transition = 'transform 3.8s cubic-bezier(0.15, 0.85, 0.2, 1)';
    canvas.style.transform = `rotate(${AppState.wheelRotationDeg}deg)`;
  }

  setTimeout(() => {
    AppState.isWheelSpinning = false;
    AppState.activeWheelDiscount = prizeObj;
    updateWheelQuotaUI();
    updateWheelResultBox();
    renderCart();
    showToast(`🎉 恭喜抽中【${AppState.activeWheelDiscount.label}】！購物車已自動套用折扣`, 'success');
  }, 3900);
}

function updateWheelResultBox() {
  const box = document.getElementById('wheel-result-banner');
  const txt = document.getElementById('wheel-result-text');
  if (!box || !txt) return;
  if (AppState.currentMember && AppState.activeWheelDiscount) {
    box.classList.remove('hidden');
    txt.textContent = `恭喜抽中【${AppState.activeWheelDiscount.label}】！已自動套用至右側購物車並即時試算折扣。`;
  } else {
    box.classList.add('hidden');
  }
}

function clearActiveWheelDiscount() {
  AppState.activeWheelDiscount = null;
  updateWheelResultBox();
  renderCart();
  showToast('已暫時取消套用輪盤折扣券', 'info');
}

// --- Q版小恐龍看板店長 ---
function getChibiDinoSVG(bodyColor = '#34D399', bellyColor = '#FEF08A', spineColor = '#0284C7') {
  const bCol = sanitizeHexColor(bodyColor, '#34D399');
  const belCol = sanitizeHexColor(bellyColor, '#FEF08A');
  const spCol = sanitizeHexColor(spineColor, '#0284C7');
  return `<svg width="166" height="166" viewBox="0 0 220 220" fill="none" role="img" aria-label="Q版小恐龍店長">
    <circle cx="110" cy="115" r="84" fill="#E0F2FE" />
    <circle cx="110" cy="115" r="70" fill="#F0F9FF" stroke="#7DD3FC" stroke-width="2" stroke-dasharray="6 6"/>
    <path d="M56 142 C28 136, 22 114, 34 106 C42 120, 52 125, 66 126 Z" fill="${bCol}" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="36,114 27,104 42,107" fill="${spCol}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="48,122 41,110 55,115" fill="${spCol}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="94,42 104,24 114,42" fill="${spCol}" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="76,54 78,36 92,46" fill="${spCol}" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="64,76 54,64 70,66" fill="${spCol}" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="60,100 46,94 62,88" fill="${spCol}" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="78" y="164" width="22" height="24" rx="10" fill="${bCol}" stroke="#1E293B" stroke-width="3"/>
    <rect x="122" y="164" width="22" height="24" rx="10" fill="${bCol}" stroke="#1E293B" stroke-width="3"/>
    <circle cx="83" cy="186" r="2.5" fill="#FFFFFF"/>
    <circle cx="91" cy="186" r="2.5" fill="#FFFFFF"/>
    <circle cx="127" cy="186" r="2.5" fill="#FFFFFF"/>
    <circle cx="135" cy="186" r="2.5" fill="#FFFFFF"/>
    <path d="M64 112 C64 86, 156 86, 156 112 C162 148, 148 174, 110 174 C72 174, 58 148, 64 112 Z" fill="${bCol}" stroke="#1E293B" stroke-width="3"/>
    <ellipse cx="114" cy="142" rx="30" ry="26" fill="${belCol}" stroke="#1E293B" stroke-width="2.5"/>
    <path d="M96 132 Q114 136 132 132" stroke="#1E293B" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
    <path d="M94 145 Q114 149 134 145" stroke="#1E293B" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
    <path d="M62 82 C62 44, 162 44, 162 82 C162 112, 142 122, 112 122 C82 122, 62 112, 62 82 Z" fill="${bCol}" stroke="#1E293B" stroke-width="3"/>
    <path d="M126 30 C126 30, 134 40, 134 45 A8 8 0 1 1 118 45 C118 40, 126 30, 126 30 Z" fill="#38BDF8" stroke="#1E293B" stroke-width="2.2"/>
    <ellipse cx="94" cy="82" rx="9" ry="10.5" fill="#0F172A"/>
    <circle cx="91" cy="78" r="3.5" fill="#FFFFFF"/>
    <circle cx="96" cy="85" r="1.5" fill="#FFFFFF"/>
    <ellipse cx="136" cy="82" rx="9" ry="10.5" fill="#0F172A"/>
    <circle cx="133" cy="78" r="3.5" fill="#FFFFFF"/>
    <circle cx="138" cy="85" r="1.5" fill="#FFFFFF"/>
    <ellipse cx="80" cy="94" rx="6.5" ry="3.8" fill="#FDA4AF" opacity="0.85"/>
    <ellipse cx="148" cy="94" rx="6.5" ry="3.8" fill="#FDA4AF" opacity="0.85"/>
    <path d="M107 96 Q115 104 123 96" stroke="#1E293B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    <polygon points="109,97 112,102 115,97" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse cx="74" cy="128" rx="11" ry="8" transform="rotate(-20 74 128)" fill="${bCol}" stroke="#1E293B" stroke-width="2.8"/>
    <rect x="142" y="114" width="15" height="26" rx="4" fill="#38BDF8" stroke="#1E293B" stroke-width="2.5"/>
    <rect x="146" y="109" width="7" height="5" rx="1.5" fill="#F43F5E" stroke="#1E293B" stroke-width="2"/>
    <ellipse cx="144" cy="130" rx="11" ry="8" transform="rotate(20 144 130)" fill="${bCol}" stroke="#1E293B" stroke-width="2.8"/>
  </svg>`;
}

function renderChibiDinoMascot() {
  const holder = document.getElementById('dino-svg-holder');
  if (!holder) return;
  const dc = AppState.dinoConfig || DEFAULT_DINO_CONFIG;
  holder.innerHTML = getChibiDinoSVG(dc.bodyColor, dc.bellyColor, dc.spineColor);

  const bPicker = document.getElementById('dino-picker-body');
  const bellyPicker = document.getElementById('dino-picker-belly');
  const spinePicker = document.getElementById('dino-picker-spine');
  if (bPicker) bPicker.value = sanitizeHexColor(dc.bodyColor, DEFAULT_DINO_CONFIG.bodyColor);
  if (bellyPicker) bellyPicker.value = sanitizeHexColor(dc.bellyColor, DEFAULT_DINO_CONFIG.bellyColor);
  if (spinePicker) spinePicker.value = sanitizeHexColor(dc.spineColor, DEFAULT_DINO_CONFIG.spineColor);

  updateDinoMascotSpeech();
}

function updateDinoMascotSpeech() {
  const textEl = document.getElementById('dino-speech-text');
  const tagEl = document.getElementById('dino-pinned-tag');
  if (!textEl) return;
  const dc = AppState.dinoConfig || DEFAULT_DINO_CONFIG;
  if (dc.pinnedEnabled && (dc.pinnedMessage || '').trim() !== '') {
    if (tagEl) tagEl.classList.remove('hidden');
    textEl.textContent = `「${dc.pinnedMessage.trim()}」`;
  } else {
    if (tagEl) tagEl.classList.add('hidden');
    const lines = Array.isArray(dc.lines) && dc.lines.length > 0 ? dc.lines : DEFAULT_DINO_CONFIG.lines;
    textEl.textContent = `「${lines[Math.floor(Math.random() * lines.length)]}」`;
  }
}

function cycleDinoMascotMessage() {
  const dc = AppState.dinoConfig || DEFAULT_DINO_CONFIG;
  if (dc.pinnedEnabled && (dc.pinnedMessage || '').trim() !== '') {
    showToast('目前顯示商行強制置頂公告中！', 'info');
    return;
  }
  updateDinoMascotSpeech();
}

function updateDinoColorLive(part, hexColor) {
  if (!AppState.dinoConfig) AppState.dinoConfig = JSON.parse(JSON.stringify(DEFAULT_DINO_CONFIG));
  if (part === 'body') AppState.dinoConfig.bodyColor = sanitizeHexColor(hexColor, DEFAULT_DINO_CONFIG.bodyColor);
  if (part === 'belly') AppState.dinoConfig.bellyColor = sanitizeHexColor(hexColor, DEFAULT_DINO_CONFIG.bellyColor);
  if (part === 'spine') AppState.dinoConfig.spineColor = sanitizeHexColor(hexColor, DEFAULT_DINO_CONFIG.spineColor);
  localStorage.setItem(STORAGE_KEYS.DINO_CFG, JSON.stringify(AppState.dinoConfig));
  const holder = document.getElementById('dino-svg-holder');
  if (holder) {
    holder.innerHTML = getChibiDinoSVG(
      AppState.dinoConfig.bodyColor,
      AppState.dinoConfig.bellyColor,
      AppState.dinoConfig.spineColor
    );
  }
}

function applyDinoPresetPalette(bodyColor, bellyColor, spineColor) {
  updateDinoColorLive('body', bodyColor);
  updateDinoColorLive('belly', bellyColor);
  updateDinoColorLive('spine', spineColor);
  renderChibiDinoMascot();
}
