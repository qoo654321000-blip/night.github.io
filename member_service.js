// =========================================================================
// member_service.js - 「動感的美」會員中心與企業 B2B 配送資料自動帶入 (v2.2)
// =========================================================================
function openMemberAuthModal() {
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
  const username = document.getElementById('mem-reg-user').value.trim();
  const name = document.getElementById('mem-reg-name').value.trim();
  const companyName = document.getElementById('mem-reg-company').value.trim();
  const taxId = document.getElementById('mem-reg-taxid').value.trim();
  const phone = document.getElementById('mem-reg-phone').value.trim();
  const email = document.getElementById('mem-reg-email').value.trim();
  const password = document.getElementById('mem-reg-pwd').value;
  const deliveryArea = document.getElementById('mem-reg-area').value;
  const address = document.getElementById('mem-reg-address').value.trim();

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
    setLoggedInMember(safeMember);
    closeMemberAuthModal();
    showToast(`註冊成功！歡迎 ${name}`, 'success');
  }
}

async function handleMemberLogin(e) {
  e.preventDefault();
  const u = document.getElementById('mem-login-user').value.trim();
  const p = document.getElementById('mem-login-pwd').value;

  if (db) {
    const { data, error } = await db.rpc('verify_member_login', { p_identifier: u, p_password: p });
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
      setLoggedInMember(mapped);
      closeMemberAuthModal();
      showToast('會員登入成功！已自動帶入常用配送資訊', 'success');
      return;
    }
  }

  const found = AppState.members.find(
    m => m.username.toLowerCase() === u.toLowerCase() || (m.phone || '').replace(/[-\s]/g, '') === u.replace(/[-\s]/g, '')
  );
  if (!found) { showToast('查無此會員帳號或手機', 'warning'); return; }
  if (found.disabled) { showToast('此會員帳號已被停用，請聯繫商行客服！', 'warning'); return; }
  setLoggedInMember(found);
  closeMemberAuthModal();
  showToast('會員登入成功！', 'success');
}

async function setLoggedInMember(m) {
  AppState.currentMember = m;
  sessionStorage.setItem(STORAGE_KEYS.CURRENT_MEMBER, m.username);
  if (db) await syncAllFromSupabase();
  updateMemberHeaderUI();
  applyMemberAutoFill();
  renderPersonalizationBar();
  if (typeof renderMyOrdersDashboard === 'function') renderMyOrdersDashboard();
}

function memberLogout() {
  AppState.currentMember = null;
  sessionStorage.removeItem(STORAGE_KEYS.CURRENT_MEMBER);
  updateMemberHeaderUI();
  renderPersonalizationBar();
  if (typeof renderMyOrdersDashboard === 'function') renderMyOrdersDashboard();
  closeMemberAuthModal();
  showToast('已安全登出會員', 'info');
}

function updateMemberHeaderUI() {
  const el = document.getElementById('header-member-label');
  if (el) {
    el.textContent = AppState.currentMember ? `${AppState.currentMember.name} (${getLangPack().navMember})` : getLangPack().navMember;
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
  Object.assign(AppState.currentMember, {
    name: document.getElementById('prof-name').value.trim(),
    companyName: document.getElementById('prof-company').value.trim(),
    taxId: document.getElementById('prof-taxid').value.trim(),
    phone: document.getElementById('prof-phone').value.trim(),
    deliveryArea: document.getElementById('prof-area').value,
    address: document.getElementById('prof-address').value.trim(),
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

function lookupAndResetMemberAccount() {
  const phone = document.getElementById('rec-phone').value.trim().replace(/[-\s]/g, '');
  const email = document.getElementById('rec-email').value.trim().toLowerCase();
  const found = AppState.members.find(m => (m.phone || '').replace(/[-\s]/g, '') === phone && (m.email || '').toLowerCase() === email);
  const box = document.getElementById('recover-result-box');
  if (!found) {
    box.classList.add('hidden');
    showToast('查無符合的手機與信箱資料', 'warning');
    return;
  }
  AppState.recoveredMemberUsername = found.username;
  document.getElementById('recover-found-info').textContent = `✅ 已驗證身分，帳號：【 ${found.username} 】，請於下方直接設定新密碼`;
  box.classList.remove('hidden');
}

async function confirmMemberPasswordReset() {
  const np = document.getElementById('rec-new-pwd').value;
  if (!np || np.length < 6) { showToast('新密碼至少需 6 碼', 'warning'); return; }
  const m = AppState.members.find(x => x.username === AppState.recoveredMemberUsername);
  if (m) {
    await dbUpsertMember({ ...m, password: np });
    document.getElementById('recover-found-info').textContent = `🎉 密碼已成功重設！請使用新密碼登入`;
    document.getElementById('rec-new-pwd').value = '';
    showToast('會員密碼已更新並加密同步雲端', 'success');
  }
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
