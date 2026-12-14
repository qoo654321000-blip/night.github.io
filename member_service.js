// =========================================================================
// member_service.js - 「動感的美」會員中心與企業 B2B 配送資料自動帶入 (v2.8 分離登入登出＋權限控管版)
// =========================================================================
function openMemberLoginModal() {
  document.getElementById('member-auth-modal').classList.remove('hidden');
  if (AppState.currentMember) {
    openMemberAuthModal();
    return;
  }
  document.getElementById('member-profile-panel').classList.add('hidden');
  document.getElementById('member-guest-panel').classList.remove('hidden');
  switchMemberAuthTab('login');
}

function openMemberRegisterModal() {
  document.getElementById('member-auth-modal').classList.remove('hidden');
  if (AppState.currentMember) {
    openMemberAuthModal();
    return;
  }
  document.getElementById('member-profile-panel').classList.add('hidden');
  document.getElementById('member-guest-panel').classList.remove('hidden');
  switchMemberAuthTab('register');
}

async function openMemberAuthModal() {
  document.getElementById('member-auth-modal').classList.remove('hidden');
  if (AppState.currentMember) {
    document.getElementById('member-guest-panel').classList.add('hidden');
    document.getElementById('member-profile-panel').classList.remove('hidden');
    const m = AppState.currentMember;
    document.getElementById('member-vip-badge').textContent = (m.totalBoxesOrdered || 0) >= 20 ? '👑 水潤 VIP 批發會員' : '💧 一般會員';
    document.getElementById('member-profile-greeting').textContent = `歡迎回來，${m.name}！`;
    document.getElementById('member-profile-stats').textContent = `帳號：${m.username} ｜ 累積訂購：${m.totalBoxesOrdered || 0} 箱`;
    document.getElementById('prof-name').value = m.name || '';
    document.getElementById('prof-company').value = m.companyName || '';
    document.getElementById('prof-taxid').value = m.taxId || '';
    document.getElementById('prof-phone').value = m.phone || '';
    document.getElementById('prof-area').value = m.deliveryArea || '大寮區';
    document.getElementById('prof-address').value = m.address || '';
    document.getElementById('prof-elevator').value = m.elevator || '一樓平地放置';
    document.getElementById('prof-fav-cat').value = m.favCategory || 'pure';

    if (db) {
      await syncAllFromSupabase();
    }

    const modalOrdersEl = document.getElementById('member-modal-orders-list');
    if (modalOrdersEl) {
      const cleanPhone = (m.phone || '').replace(/[-\s]/g, '');
      const list = AppState.orders.filter(o =>
        (o.memberUsername && o.memberUsername === m.username) ||
        (cleanPhone && (o.customerPhone || '').replace(/[-\s]/g, '') === cleanPhone)
      );
      modalOrdersEl.innerHTML = list.length === 0
        ? `<p class="text-slate-400 text-center py-2">尚無訂購紀錄</p>`
        : list.slice(0, 5).map(o => `
            <div class="bg-slate-50 rounded-xl p-2.5 border border-slate-200 flex items-center justify-between">
              <div>
                <span class="font-mono font-black text-sky-700">${escapeHTML(o.orderId)}</span>
                <p class="text-[11px] text-slate-600">${o.totalBoxes} 箱 • NT$ ${o.grandTotal.toLocaleString()}</p>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 font-black text-[11px]">${escapeHTML(o.status)}</span>
            </div>
          `).join('');
    }
  } else {
    document.getElementById('member-profile-panel').classList.add('hidden');
    document.getElementById('member-guest-panel').classList.remove('hidden');
    switchMemberAuthTab('login');
  }
}

function closeMemberAuthModal() {
  document.getElementById('member-auth-modal').classList.add('hidden');
}

function switchMemberAuthTab(tab) {
  ['login', 'register', 'recover'].forEach(t => {
    document.getElementById(`mem-tab-${t}`).className =
      t === tab ? 'py-2 rounded-xl bg-white text-sky-700 shadow-xs' : 'py-2 rounded-xl text-slate-600';
    document.getElementById(`mem-form-${t}`).classList.toggle('hidden', t !== tab);
  });
}

function evaluatePasswordStrength(pwd) {
  const bar = document.getElementById('pwd-strength-bar');
  const text = document.getElementById('pwd-strength-text');
  if (!pwd) { bar.style.width = '0%'; text.textContent = '尚未輸入'; return; }
  let score = (pwd.length >= 6 ? 1 : 0) + (pwd.length >= 8 ? 1 : 0) + (/[A-Za-z]/.test(pwd) && /[0-9]/.test(pwd) ? 1 : 0) + (/[^A-Za-z0-9]/.test(pwd) ? 1 : 0);
  if (score <= 1) { bar.style.width = '33%'; bar.className = 'h-full bg-rose-500 transition-all'; text.textContent = '強度：弱'; }
  else if (score <= 3) { bar.style.width = '68%'; bar.className = 'h-full bg-amber-500 transition-all'; text.textContent = '強度：中'; }
  else { bar.style.width = '100%'; bar.className = 'h-full bg-emerald-500 transition-all'; text.textContent = '強度：強 ✓'; }
}

async function handleMemberRegister(e) {
  e.preventDefault();
  const username = clampText(document.getElementById('mem-reg-user').value, 32);
  const name = clampText(document.getElementById('mem-reg-name').value, 50);
  const companyName = clampText(document.getElementById('mem-reg-company').value, 80);
  const taxId = clampText(document.getElementById('mem-reg-taxid').value, 12);
  const phone = clampText(document.getElementById('mem-reg-phone').value, 20);
  const email = clampText(document.getElementById('mem-reg-email').value, 100);
  const password = document.getElementById('mem-reg-pwd').value;
  const deliveryArea = document.getElementById('mem-reg-area').value;
  const address = clampText(document.getElementById('mem-reg-address').value, 180);

  if (!/^[A-Za-z0-9_.-]{4,32}$/.test(username)) {
    showToast('會員帳號僅限 4-32 碼英數字或底線', 'warning');
    return;
  }
  if (taxId && !/^\d{8}$/.test(taxId)) {
    showToast('統一編號格式須為 8 碼數字', 'warning');
    return;
  }
  if (!password || password.length < 6) {
    showToast('設定密碼至少需 6 碼', 'warning');
    return;
  }
  if (AppState.members.some(m => m.username.toLowerCase() === username.toLowerCase())) {
    showToast('此會員帳號已存在，請更換其他帳號！', 'warning');
    return;
  }

  const member = {
    username, password, name, companyName, taxId, phone, email,
    deliveryArea, address, elevator: '一樓平地放置', favCategory: 'pure', totalBoxesOrdered: 0, disabled: false
  };

  const safeMember = { ...member };
  delete safeMember.password;
  AppState.members.push(safeMember);

  const ok = await dbUpsertMember(member);
  if (ok) {
    document.getElementById('mem-reg-pwd').value = '';
    await setLoggedInMember(safeMember);
    closeMemberAuthModal();
    showToast(`註冊成功！歡迎 ${name}`, 'success');
  } else {
    AppState.members = AppState.members.filter(m => m.username !== username);
  }
}

async function handleMemberLogin(e) {
  e.preventDefault();
  const u = clampText(document.getElementById('mem-login-user').value, 40);
  const p = document.getElementById('mem-login-pwd').value;
  if (!u || !p) {
    showToast('請輸入會員帳號與密碼', 'warning');
    return;
  }

  if (db) {
    const { data, error } = await db.rpc('verify_member_login', { p_identifier: u, p_password: p });
    document.getElementById('mem-login-pwd').value = '';
    if (!error && data) {
      if (!data.ok) {
        const msgMap = {
          NOT_FOUND: '查無此會員帳號或手機',
          DISABLED: '此會員帳號已被停用，請聯繫商行客服！',
          WRONG_PASSWORD: '密碼錯誤'
        };
        showToast(msgMap[data.reason] || '登入失敗', 'warning');
        return;
      }
      const mapped = mapMemberFromDB(data.member);
      await setLoggedInMember(mapped);
      closeMemberAuthModal();
      showToast('會員登入成功！已解鎖訂購與輪盤抽獎功能', 'success');
      return;
    }
    showToast('雲端驗證服務暫時異常：' + (error ? error.message : '請稍後再試'), 'warning');
    return;
  }

  showToast('目前為離線模式，無法驗證會員密碼', 'warning');
}

async function setLoggedInMember(m) {
  const safeCopy = { ...m };
  delete safeCopy.password;
  AppState.currentMember = safeCopy;
  sessionStorage.setItem(STORAGE_KEYS.CURRENT_MEMBER, safeCopy.username);
  if (db) await syncAllFromSupabase();
  if (typeof syncMemberWheelState === 'function') syncMemberWheelState();
  updateMemberHeaderUI();
  applyMemberAutoFill();
  renderPersonalizationBar();
  if (typeof renderCart === 'function') renderCart();
  if (typeof renderMyOrdersDashboard === 'function') renderMyOrdersDashboard();
}

function memberLogout() {
  AppState.currentMember = null;
  AppState.activeWheelDiscount = null;
  sessionStorage.removeItem(STORAGE_KEYS.CURRENT_MEMBER);
  updateMemberHeaderUI();
  renderPersonalizationBar();
  if (typeof renderCart === 'function') renderCart();
  if (typeof renderMyOrdersDashboard === 'function') renderMyOrdersDashboard();
  closeMemberAuthModal();
  showToast('已安全登出會員帳號', 'info');
}

function updateMemberHeaderUI() {
  const guestGroup = document.getElementById('header-guest-auth-group');
  const memberGroup = document.getElementById('header-member-auth-group');
  const memberLabel = document.getElementById('header-member-label');
  const pack = getLangPack();

  if (AppState.currentMember) {
    if (guestGroup) guestGroup.classList.add('hidden');
    if (memberGroup) memberGroup.classList.remove('hidden');
    if (memberLabel) memberLabel.textContent = `${AppState.currentMember.name} (${pack.navMemberCenter || '會員中心'})`;
  } else {
    if (guestGroup) guestGroup.classList.remove('hidden');
    if (memberGroup) memberGroup.classList.add('hidden');
  }
}

function applyMemberAutoFill() {
  if (!AppState.currentMember) return;
  const m = AppState.currentMember;
  const displayName = m.companyName ? `${m.name} / ${m.companyName}` : m.name;
  if (displayName) document.getElementById('cust-name').value = displayName;
  if (m.phone) document.getElementById('cust-phone').value = m.phone;
  if (m.deliveryArea) document.getElementById('cust-area').value = m.deliveryArea;
  if (m.address) document.getElementById('cust-address').value = m.address;
  if (m.elevator) document.getElementById('cust-elevator').value = m.elevator;
  if (m.taxId) document.getElementById('cust-note').value = `統編 ${m.taxId}`;
  updateUXProgressStep(false);
}

async function saveMemberProfileSettings(e) {
  e.preventDefault();
  if (!AppState.currentMember) return;
  const taxId = clampText(document.getElementById('prof-taxid').value, 12);
  if (taxId && !/^\d{8}$/.test(taxId)) {
    showToast('統一編號格式須為 8 碼數字', 'warning');
    return;
  }
  Object.assign(AppState.currentMember, {
    name: clampText(document.getElementById('prof-name').value, 50),
    companyName: clampText(document.getElementById('prof-company').value, 80),
    taxId,
    phone: clampText(document.getElementById('prof-phone').value, 20),
    deliveryArea: document.getElementById('prof-area').value,
    address: clampText(document.getElementById('prof-address').value, 180),
    elevator: document.getElementById('prof-elevator').value,
    favCategory: document.getElementById('prof-fav-cat').value
  });
  await dbUpsertMember(AppState.currentMember);
  updateMemberHeaderUI();
  applyMemberAutoFill();
  renderPersonalizationBar();
  closeMemberAuthModal();
  showToast('常用配送與企業統編資料已儲存！', 'success');
}

// 申請一次性驗證碼 (OTP)
async function lookupAndResetMemberAccount() {
  const phone = document.getElementById('rec-phone').value.trim();
  const email = document.getElementById('rec-email').value.trim();
  if (!phone || !email) {
    showToast('請完整輸入註冊手機與電子信箱', 'warning');
    return;
  }
  if (!db) {
    showToast('目前無法連線至雲端資料庫', 'warning');
    return;
  }

  const { data, error } = await db.rpc('request_password_reset_otp', {
    p_phone: phone,
    p_email: email
  });

  if (error || !data || !data.ok) {
    const reason = data && data.reason;
    if (reason === 'RATE_LIMITED') {
      showToast('驗證碼請求過於頻繁，請於 60 秒後再試', 'warning');
    } else {
      showToast('身分核對失敗，請確認註冊手機與電子信箱是否相符', 'warning');
    }
    return;
  }

  const box = document.getElementById('recover-result-box');
  document.getElementById('recover-found-info').textContent =
    `✅ 身分核對通過！一次性驗證碼：【 ${data.otp} 】（${data.expiresInMinutes} 分鐘內有效，請輸入驗證碼與新密碼）`;
  box.classList.remove('hidden');
  showToast('已核發一次性密碼重設驗證碼！', 'success');
}

// 核對 OTP 並重設密碼
async function confirmMemberPasswordReset() {
  const phone = document.getElementById('rec-phone').value.trim();
  const email = document.getElementById('rec-email').value.trim();
  const otpEl = document.getElementById('rec-otp-code');
  const otp = otpEl ? otpEl.value.trim() : '';
  const np = document.getElementById('rec-new-pwd').value;

  if (!phone || !email) {
    showToast('請先填寫註冊手機與電子信箱', 'warning');
    return;
  }
  if (!/^\d{6}$/.test(otp)) {
    showToast('請輸入 6 碼數字一次性驗證碼', 'warning');
    return;
  }
  if (!np || np.length < 6) {
    showToast('新密碼至少需 6 碼', 'warning');
    return;
  }
  if (!db) {
    showToast('目前無法連線至雲端資料庫', 'warning');
    return;
  }

  const { data, error } = await db.rpc('verify_and_reset_member_password', {
    p_phone: phone,
    p_email: email,
    p_otp: otp,
    p_new_password: np
  });

  if (error || !data || !data.ok) {
    const reason = data && data.reason;
    showToast(reason === 'OTP_MISMATCH_OR_EXPIRED' ? '驗證碼錯誤或已逾期，請重新申請' : '密碼重設失敗，請確認輸入資料', 'warning');
    return;
  }

  document.getElementById('recover-found-info').textContent = `🎉 帳號【 ${data.username} 】密碼已成功重設！請使用新密碼登入`;
  if (otpEl) otpEl.value = '';
  document.getElementById('rec-new-pwd').value = '';
  showToast('會員密碼已更新並同步雲端', 'success');
}

function renderPersonalizationBar() {
  const bar = document.getElementById('personalization-bar');
  if (!bar) return;
  if (!AppState.currentMember) { bar.classList.add('hidden'); return; }
  const m = AppState.currentMember;
  const lastOrd = AppState.orders.find(o => (o.customerPhone || '').replace(/[-\s]/g, '') === (m.phone || '').replace(/[-\s]/g, ''));
  bar.classList.remove('hidden');
  document.getElementById('personalization-text').innerHTML =
    `<i class="ph-fill ph-sparkle text-sky-600"></i> <span>專屬會員禮遇（${escapeHTML(m.name)} • 預設路線：${escapeHTML(m.deliveryArea)}）</span>`;
  document.getElementById('personalization-actions').innerHTML = `
    <button type="button" onclick="selectCategory('${escapeHTML(m.favCategory || 'pure')}')" class="px-3 py-1 rounded-xl bg-sky-600 text-white font-bold text-xs">看偏好水品</button>
    ${lastOrd ? `<button type="button" onclick="reorderLastOrder('${escapeHTML(lastOrd.orderId)}')" class="px-3 py-1 rounded-xl bg-teal-600 text-white font-bold text-xs">🔄 一鍵再訂上次 (${lastOrd.totalBoxes}箱)</button>` : ''}
  `;
}

function reorderLastOrder(orderId) {
  const ord = AppState.orders.find(o => o.orderId === orderId);
  if (!ord) return;
  ord.items.forEach(item => {
    const prod = AppState.products.find(p => p.id === item.productId && p.active && (p.stock || 0) >= item.qty);
    if (prod) AppState.cart[prod.id] = (AppState.cart[prod.id] || 0) + item.qty;
  });
  renderProducts();
  renderCart();
  showToast('已將上次訂購箱數加入購物車！', 'success');
}
