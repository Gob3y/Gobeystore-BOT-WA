'use strict';

const API_BASE = 'https://chat.gobeystore.biz.id';
const STORAGE_ORDER_KEY = 'gobeystore_active_am_order';
const PLAN_CODE = 'ammanual';

let activeOrder = null;
let activeAccessToken = '';
let pollTimer = null;
let countdownTimer = null;
let toastTimer = null;

function formatRp(num) {
  return 'Rp ' + Math.floor(Number(num || 0)).toLocaleString('id-ID');
}

function formatWib(ms) {
  try {
    return new Date(Number(ms || Date.now())).toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) + ' WIB';
  } catch (e) {
    return '-';
  }
}


function formatDateWib(ms) {
  try {
    return new Date(Number(ms || Date.now())).toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch (e) {
    return '-';
  }
}

function getOrderTimestamps(order) {
  const actMs = Number((order && (order.activatedAtMs || order.activatedAt || order.paidAtMs)) || Date.now());
  const expMs = Number((order && (order.expiredLicenseAtMs || order.expiredLicenseAt)) || (actMs + 365 * 24 * 60 * 60 * 1000));
  return { actMs, expMs };
}

let activationLinkSent = false;

function updateActivateProgress(markSent) {
  if (markSent === true) activationLinkSent = true;
  if (markSent === false) activationLinkSent = false;
  const linkEl = document.getElementById('actLinkInput');
  const hasUrl = Boolean(linkEl && /^https:\/\//i.test(linkEl.value.trim()));
  const s1 = document.getElementById('actStep1');
  const s2 = document.getElementById('actStep2');
  const s3 = document.getElementById('actStep3');
  const s4 = document.getElementById('actStep4');
  const steps = [s1, s2, s3, s4];
  steps.forEach((el) => { if (el) el.className = 'act-step'; });

  if (hasUrl) {
    if (s1) s1.classList.add('done');
    if (s2) s2.classList.add('done');
    if (s3) s3.classList.add('done');
    if (s4) s4.classList.add('active');
  } else if (activationLinkSent) {
    if (s1) s1.classList.add('done');
    if (s2) s2.classList.add('active');
    if (s3) s3.classList.add('active');
  } else {
    if (s1) s1.classList.add('active');
  }
}

function formatRelTime(ms) {
  const diff = Math.max(0, Math.floor((Date.now() - Number(ms || 0)) / 1000));
  if (diff < 60) return 'Baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
}

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function copyText(text) {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast('Disalin'))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Disalin');
  } catch (e) {
    showToast('Gagal menyalin teks');
  }
}

function applyThemeColor(theme) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#faf7f1' : '#0b0a0e');
}

let themeSwitchRaf = null;

function toggleTheme() {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  root.classList.add('theme-switching');
  root.setAttribute('data-theme', next);
  applyThemeColor(next);
  try { localStorage.setItem('gobeystore_theme', next); } catch (e) {}
  if (themeSwitchRaf) cancelAnimationFrame(themeSwitchRaf);
  themeSwitchRaf = requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
      themeSwitchRaf = null;
    });
  });
}

function toggleNavDropdown() {
  const dd = document.getElementById('navDropdown');
  const btn = document.getElementById('menuToggleBtn');
  if (!dd || !btn) return;
  const willOpen = dd.classList.contains('hidden');
  dd.classList.toggle('hidden', !willOpen);
  btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
}

function closeNavDropdown() {
  const dd = document.getElementById('navDropdown');
  const btn = document.getElementById('menuToggleBtn');
  if (dd) dd.classList.add('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function switchGuideTab(mode) {
  const panels = {
    aktivasi: document.getElementById('panelAktivasi'),
    login: document.getElementById('panelLogin'),
    catatan: document.getElementById('panelCatatan')
  };
  Object.keys(panels).forEach((key) => {
    if (panels[key]) panels[key].classList.toggle('hidden', key !== mode);
  });

  document.querySelectorAll('.guide-tab').forEach((tab) => {
    const active = tab.getAttribute('data-guide') === mode;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

function setBanner(id, text, show) {
  const el = document.getElementById(id);
  if (!el) return;
  if (show && text) {
    el.textContent = text;
    el.classList.remove('hidden');
  } else {
    el.textContent = '';
    el.classList.add('hidden');
  }
}

function switchCheckoutView(viewId, badgeText) {
  const views = ['viewSelect', 'viewQris', 'viewActivateManual', 'viewCompleted'];
  views.forEach((v) => {
    const el = document.getElementById(v);
    if (el) el.classList.toggle('hidden', v !== viewId);
  });
  const codeEl = document.getElementById('orderCodePreview');
  if (codeEl && badgeText) codeEl.textContent = badgeText;
}

function stopTimers() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
}

function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
}

function validateEmailInline() {
  const input = document.getElementById('buyerEmail');
  const errEl = document.getElementById('emailValidationErr');
  if (!input || !errEl) return true;
  const val = input.value.trim();
  if (!val) {
    input.classList.remove('invalid');
    errEl.classList.add('hidden');
    return false;
  }
  const ok = isValidEmail(val);
  input.classList.toggle('invalid', !ok);
  errEl.classList.toggle('hidden', ok);
  return ok;
}

function openConfirmModal() {
  const emailEl = document.getElementById('buyerEmail');
  const emailVal = emailEl ? emailEl.value.trim() : '';

  setBanner('selectError', '', false);
  if (!isValidEmail(emailVal)) {
    validateEmailInline();
    if (emailEl) {
      emailEl.classList.add('invalid');
      emailEl.focus();
    }
    const errEl = document.getElementById('emailValidationErr');
    if (errEl) errEl.classList.remove('hidden');
    return;
  }

  const emailText = document.getElementById('modalEmailText');
  if (emailText) emailText.textContent = emailVal;
  const modal = document.getElementById('confirmModal');
  if (modal) modal.classList.remove('hidden');
}

function closeConfirmModal() {
  const modal = document.getElementById('confirmModal');
  if (modal) modal.classList.add('hidden');
}

function onModalBackdropClick(ev) {
  if (ev && ev.target && ev.target.id === 'confirmModal') {
    closeConfirmModal();
  }
}

function confirmAndCreateOrder() {
  closeConfirmModal();
  createWebOrder();
}

function toggleLookupForm() {
  const box = document.getElementById('lookupBox');
  if (box) box.classList.toggle('hidden');
}

const STORAGE_TOKEN_MAP_KEY = 'gobeystore_am_token_map';

function saveTokenForOrder(orderId, token) {
  if (!orderId || !token) return;
  try {
    const raw = localStorage.getItem(STORAGE_TOKEN_MAP_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const cleanId = String(orderId).trim().toUpperCase();
    map[cleanId] = String(token);
    const keys = Object.keys(map);
    if (keys.length > 30) {
      keys.slice(0, keys.length - 30).forEach((k) => delete map[k]);
    }
    localStorage.setItem(STORAGE_TOKEN_MAP_KEY, JSON.stringify(map));
  } catch (e) {}
}

function getSavedTokenForOrder(orderId) {
  if (!orderId) return '';
  try {
    const cleanId = String(orderId).trim().toUpperCase();
    const raw = localStorage.getItem(STORAGE_TOKEN_MAP_KEY);
    if (raw) {
      const map = JSON.parse(raw);
      if (map && map[cleanId]) return String(map[cleanId]);
    }
    const cur = loadSavedOrderSession();
    if (cur && cur.orderId && cur.orderId.toUpperCase() === cleanId && cur.accessToken) {
      return cur.accessToken;
    }
  } catch (e) {}
  return '';
}

function saveActiveOrderSession(orderId, token) {
  try {
    const finalTok = token || activeAccessToken || '';
    if (orderId) {
      localStorage.setItem(STORAGE_ORDER_KEY, JSON.stringify({ orderId, accessToken: finalTok }));
      if (finalTok) saveTokenForOrder(orderId, finalTok);
    } else {
      localStorage.removeItem(STORAGE_ORDER_KEY);
    }
  } catch (e) {}
}

function loadSavedOrderSession() {
  try {
    const raw = localStorage.getItem(STORAGE_ORDER_KEY);
    if (!raw) return null;
    if (raw.startsWith('{')) {
      const parsed = JSON.parse(raw);
      return parsed && parsed.orderId ? { orderId: String(parsed.orderId), accessToken: String(parsed.accessToken || '') } : null;
    }
    return { orderId: raw, accessToken: '' };
  } catch (e) {
    return null;
  }
}

function setProgress(pct, show) {
  const wrap = document.getElementById('createProgressWrap');
  const pctEl = document.getElementById('createProgressPct');
  const fillEl = document.getElementById('createProgressFill');
  if (wrap) wrap.classList.toggle('hidden', !show);
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

function updateCountdown() {
  if (!activeOrder || !activeOrder.expiresAtMs) return;
  const el = document.getElementById('qrisCountdown');
  if (!el) return;
  const diffSec = Math.max(0, Math.floor((Number(activeOrder.expiresAtMs) - Date.now()) / 1000));
  const mm = String(Math.floor(diffSec / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');
  el.textContent = `${mm}:${ss}`;
  if (diffSec === 0) {
    setBanner('qrisPollNote', 'Waktu tagihan QRIS telah habis. Buat tagihan baru jika belum mentransfer.', true);
    stopTimers();
  }
}

function renderOrderState(order) {
  if (!order) return;
  if (order.accessToken) activeAccessToken = order.accessToken;
  activeOrder = order;
  saveActiveOrderSession(order.orderId, activeAccessToken);

  if (order.status === 'PENDING') {
    switchCheckoutView('viewQris', order.orderId);
    const img = document.getElementById('qrisImg');
    const dlBtn = document.getElementById('downloadQrBtn');
    const qrSrc = order.qrImageDataUrl || (order.qrisPayload ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(order.qrisPayload)}` : '');
    if (img && qrSrc) img.src = qrSrc;
    if (dlBtn && qrSrc) dlBtn.href = qrSrc;

    const merchEl = document.getElementById('qrisMerchant');
    const idEl = document.getElementById('qrisOrderId');
    const totEl = document.getElementById('qrisTotalAmount');
    if (merchEl) merchEl.textContent = order.merchantName || 'BACOT BROTHERHOOD (QRIS)';
    if (idEl) idEl.textContent = order.orderId;
    if (totEl) totEl.textContent = formatRp(order.totalBayar);

    stopTimers();
    updateCountdown();
    countdownTimer = setInterval(updateCountdown, 1000);
    pollTimer = setInterval(() => pollOrderNow(true), 3000);
    return;
  }

  if (order.status === 'EXPIRED') {
    stopTimers();
    switchCheckoutView('viewSelect', '1 Tahun');
    setBanner('selectError', `Tagihan ${order.orderId} sudah kadaluarsa. Silakan buat tagihan baru.`, true);
    activeAccessToken = '';
    saveActiveOrderSession('', '');
    activeOrder = null;
    return;
  }

  if (order.status === 'PAID_READY_ACTIVATE') {
    stopTimers();
    switchCheckoutView('viewActivateManual', order.orderId);
    const emailEl = document.getElementById('actEmailInput');
    if (emailEl && !emailEl.value && order.email) emailEl.value = order.email;
    setBanner('activateError', '', false);
    updateActivateProgress(false);
    loadRecentPurchases();
    return;
  }

  if (order.status === 'COMPLETED') {
    stopTimers();
    switchCheckoutView('viewCompleted', order.orderId);
    const idEl = document.getElementById('doneOrderId');
    const licEl = document.getElementById('doneLicense');
    const emailEl = document.getElementById('doneEmail');
    const durEl = document.getElementById('doneDuration');
    const timeEl = document.getElementById('doneTime');
    const expEl = document.getElementById('doneExpiry');
    const { actMs, expMs } = getOrderTimestamps(order);

    if (idEl) idEl.textContent = order.orderId;
    if (licEl) licEl.textContent = order.licenseCode || '-';
    if (emailEl) emailEl.textContent = order.email || '-';
    if (durEl) durEl.textContent = order.masaAktif || '1 Tahun (365 hari)';
    if (timeEl) timeEl.textContent = formatWib(actMs);
    if (expEl) expEl.textContent = formatDateWib(expMs);
    loadRecentPurchases();
  }
}

async function apiRequest(path, options = {}) {
  const headers = Object.assign({}, options.headers || {});
  if (!headers['X-Order-Token'] && activeAccessToken) {
    headers['X-Order-Token'] = activeAccessToken;
  }
  const res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
  const data = await res.json().catch(() => ({ ok: false, error: 'Respons server tidak valid.' }));
  return { ok: res.ok && data.ok !== false, status: res.status, data };
}

async function createWebOrder() {
  const btn = document.getElementById('buyNowBtn');
  const emailEl = document.getElementById('buyerEmail');
  const email = emailEl ? emailEl.value.trim() : '';

  setBanner('selectError', '', false);
  if (btn) btn.disabled = true;
  setProgress(25, true);

  let prog = 25;
  const progTick = setInterval(() => {
    prog = Math.min(85, prog + 15);
    setProgress(prog, true);
  }, 180);

  try {
    const res = await apiRequest('/api/am/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: PLAN_CODE, email })
    });
    clearInterval(progTick);
    if (!res.ok || !res.data.order) {
      setProgress(0, false);
      setBanner('selectError', res.data.error || 'Gagal membuat pembayaran QRIS. Coba beberapa saat lagi.', true);
      return;
    }
    setProgress(100, true);
    setTimeout(() => {
      setProgress(0, false);
      renderOrderState(res.data.order);
    }, 180);
  } catch (e) {
    clearInterval(progTick);
    setProgress(0, false);
    setBanner('selectError', 'Tidak dapat terhubung ke server pembayaran QRIS. Pastikan koneksi aktif lalu coba lagi.', true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function pollOrderNow(silent) {
  if (!activeOrder || !activeOrder.orderId) return;
  try {
    const res = await apiRequest(`/api/am/status?id=${encodeURIComponent(activeOrder.orderId)}`, { method: 'GET' });
    if (res.ok && res.data.order) {
      const prevStatus = activeOrder.status;
      renderOrderState(res.data.order);
      if (!silent && prevStatus === res.data.order.status && res.data.order.status === 'PENDING') {
        showToast('Pembayaran belum terdeteksi, cek lagi setelah transfer');
      }
    }
  } catch (e) {
    if (!silent) showToast('Gagal mengecek status pembayaran');
  }
}

async function lookupOrderById() {
  const input = document.getElementById('lookupOrderInput');
  const id = input ? input.value.trim().toUpperCase() : '';
  setBanner('selectError', '', false);
  if (!id) {
    setBanner('selectError', 'Masukkan Order ID terlebih dahulu.', true);
    return;
  }
  const savedTok = getSavedTokenForOrder(id);
  try {
    const reqHeaders = savedTok ? { 'X-Order-Token': savedTok } : {};
    const res = await apiRequest(`/api/am/status?id=${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: reqHeaders
    });
    if (!res.ok || !res.data.order) {
      setBanner('selectError', res.data.error || 'Order ID tidak ditemukan.', true);
      return;
    }
    const ord = res.data.order;
    if (savedTok && ord.authorized) {
      activeAccessToken = savedTok;
    }

    // Jika order sudah COMPLETED, langsung buka tampilan Hasil Order (#viewCompleted) meskipun dicek dari browser lain
    if (ord.status === 'COMPLETED') {
      const lookupBox = document.getElementById('lookupBox');
      if (lookupBox) lookupBox.classList.add('hidden');
      renderOrderState(ord);
      const box = document.getElementById('orderBox');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (!ord.authorized) {
      const stMap = {
        PENDING: 'Menunggu Pembayaran QRIS',
        PAID_READY_ACTIVATE: 'Lunas (Siap Aktivasi)',
        EXPIRED: 'Kadaluarsa'
      };
      const stLabel = stMap[ord.status] || ord.status;
      const tail = ord.status === 'EXPIRED'
        ? 'Silakan buat pesanan baru.'
        : 'Buka kembali dari browser yang sama saat membuat pesanan untuk melanjutkan.';
      setBanner('selectError', `Status ${ord.orderId}: ${stLabel} (${ord.email}). ${tail}`, true);
      return;
    }

    const lookupBox = document.getElementById('lookupBox');
    if (lookupBox) lookupBox.classList.add('hidden');
    renderOrderState(ord);
    const box = document.getElementById('orderBox');
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    setBanner('selectError', 'Gagal memeriksa Order ID ke server.', true);
  }
}

async function sendManualMagicLink() {
  if (!activeOrder || !activeOrder.orderId) return;
  const emailEl = document.getElementById('actEmailInput');
  const btn = document.getElementById('sendLinkBtn');
  const email = emailEl ? emailEl.value.trim() : '';

  setBanner('activateError', '', false);
  setBanner('sendLinkStatus', '', false);
  if (!isValidEmail(email)) {
    setBanner('activateError', 'Masukkan alamat email yang valid.', true);
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = 'Mengirim...'; }
  try {
    const res = await apiRequest('/api/am/send-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: activeOrder.orderId, email })
    });
    if (!res.ok) {
      setBanner('activateError', res.data.error || 'Gagal mengirim link verifikasi.', true);
      return;
    }
    const rawMsg = String(res.data.message || '').trim();
    const cleanMsg = rawMsg
      ? rawMsg
          .replace(/Sign\s*In\s*to\s*Alight\s*Motion/gi, 'Sign in to Alight Creative')
          .replace(/Salin\s*URL(?!\/)/gi, 'Salin Link/URL')
          .replace(/Magic\s*Link/gi, 'Link verifikasi')
      : 'Link verifikasi berhasil dikirim ke email kamu. Cek Kotak Masuk atau folder Spam, lalu tekan tahan tulisan Sign in to Alight Creative dan pilih Salin Link/URL.';
    setBanner('sendLinkStatus', cleanMsg, true);
    updateActivateProgress(true);
  } catch (e) {
    setBanner('activateError', 'Gagal menghubungi server untuk mengirim link verifikasi.', true);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Kirim Link'; }
  }
}

async function submitManualActivation() {
  if (!activeOrder || !activeOrder.orderId) return;
  const emailEl = document.getElementById('actEmailInput');
  const linkEl = document.getElementById('actLinkInput');
  const btn = document.getElementById('activateSubmitBtn');

  const email = emailEl ? emailEl.value.trim() : '';
  const magicLink = linkEl ? linkEl.value.trim() : '';

  setBanner('activateError', '', false);
  if (!isValidEmail(email)) {
    setBanner('activateError', 'Alamat email belum valid.', true);
    return;
  }
  let parsedLink = null;
  try {
    parsedLink = new URL(magicLink);
  } catch (e) {
    parsedLink = null;
  }
  if (!parsedLink || parsedLink.protocol !== 'https:' || !parsedLink.hostname) {
    setBanner('activateError', 'Tempel link verifikasi utuh (diawali https://) yang disalin dengan menekan tahan tulisan Sign in to Alight Creative.', true);
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = 'Mengaktifkan...'; }
  try {
    const res = await apiRequest('/api/am/activate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: activeOrder.orderId, email, magicLink })
    });
    if (!res.ok || !res.data.order) {
      setBanner('activateError', res.data.error || 'Gagal mengaktivasi. Pastikan tautan belum pernah diklik di browser.', true);
      return;
    }
    renderOrderState(res.data.order);
    showToast('Alight Motion Premium 1 Tahun aktif');
  } catch (e) {
    setBanner('activateError', 'Gagal menghubungi server aktivasi. Kuota ordermu tetap aman, coba lagi.', true);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Aktifkan Sekarang'; }
  }
}

async function checkServerHealth() {
  const dot = document.getElementById('serverStatusDot');
  const text = document.getElementById('serverStatusText');
  const apiVal = document.getElementById('sysApiVal');
  const latVal = document.getElementById('sysLatencyVal');
  const t0 = performance.now();

  try {
    const res = await apiRequest('/api/am/health', { method: 'GET' });
    const ms = Math.max(1, Math.round(performance.now() - t0));
    if (res.ok) {
      if (dot) dot.classList.remove('offline');
      if (text) text.textContent = 'Online';
      if (apiVal) { apiVal.textContent = 'Terhubung'; apiVal.className = 'sys-val ok'; }
      if (latVal) latVal.textContent = `${ms} ms`;
    } else {
      if (dot) dot.classList.add('offline');
      if (text) text.textContent = 'Offline';
      if (apiVal) { apiVal.textContent = 'Gangguan'; apiVal.className = 'sys-val err'; }
      if (latVal) latVal.textContent = '-';
    }
  } catch (e) {
    if (dot) dot.classList.add('offline');
    if (text) text.textContent = 'Menunggu';
    if (apiVal) { apiVal.textContent = 'Tidak terhubung'; apiVal.className = 'sys-val err'; }
    if (latVal) latVal.textContent = '-';
  }
}

async function loadRecentPurchases() {
  const list = document.getElementById('recentList');
  const countEl = document.getElementById('sysCountVal');
  if (!list) return;
  try {
    const res = await apiRequest('/api/am/recent', { method: 'GET' });
    if (!res.ok || !Array.isArray(res.data.items)) {
      list.innerHTML = '<div class="recent-empty">Belum dapat memuat live testimoni saat ini.</div>';
      return;
    }
    if (countEl) countEl.textContent = String(res.data.items.length);
    if (res.data.items.length === 0) {
      list.innerHTML = '<div class="recent-empty">Belum ada aktivasi tercatat hari ini.</div>';
      return;
    }
    list.innerHTML = '';
    res.data.items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'testi-card';

      const head = document.createElement('div');
      head.className = 'testi-head';
      const buyer = document.createElement('span');
      buyer.className = 'testi-buyer';
      buyer.textContent = item.buyer || 'Pelanggan';
      const badge = document.createElement('span');
      badge.className = 'testi-badge';
      badge.textContent = item.status || 'Aktif';
      head.appendChild(buyer);
      head.appendChild(badge);

      const foot = document.createElement('div');
      foot.className = 'testi-foot';
      const meta = document.createElement('span');
      meta.textContent = formatRelTime(item.timeMs);
      const price = document.createElement('span');
      price.className = 'testi-price';
      price.textContent = formatRp(item.nominal);
      foot.appendChild(meta);
      foot.appendChild(price);

      card.appendChild(head);
      card.appendChild(foot);
      list.appendChild(card);
    });
  } catch (e) {
    list.innerHTML = '<div class="recent-empty">Belum dapat memuat live testimoni saat ini.</div>';
  }
}

function refreshStatusAndRecent() {
  checkServerHealth();
  loadRecentPurchases();
}

function copyCurrentOrderId() {
  if (activeOrder && activeOrder.orderId) copyText(activeOrder.orderId);
}

function copyCurrentTotal() {
  if (activeOrder && activeOrder.totalBayar) copyText(String(activeOrder.totalBayar));
}

function copyDoneLicense() {
  if (activeOrder && activeOrder.licenseCode) copyText(activeOrder.licenseCode);
}

function copyDoneEmail() {
  if (activeOrder && activeOrder.email) copyText(activeOrder.email);
}

function copyAllOrderReceipt() {
  if (!activeOrder) return;
  const { actMs, expMs } = getOrderTimestamps(activeOrder);
  const lines = [
    'GOBEYSTORE — Alight Motion Premium 1 Tahun',
    `Order ID: ${activeOrder.orderId || '-'}`,
    `Kode Lisensi: ${activeOrder.licenseCode || '-'}`,
    `Email Penerima: ${activeOrder.email || '-'}`,
    `Masa Aktif: ${activeOrder.masaAktif || '1 Tahun (365 hari)'}`,
    `Berlaku Hingga: ${formatDateWib(expMs)}`,
    `Waktu Aktivasi: ${formatWib(actMs)}`
  ];
  copyText(lines.join('\n'));
}

function resetCheckout() {
  stopTimers();
  activeOrder = null;
  activeAccessToken = '';
  saveActiveOrderSession('', '');
  setBanner('selectError', '', false);
  setBanner('activateError', '', false);
  setBanner('sendLinkStatus', '', false);
  const linkInput = document.getElementById('actLinkInput');
  if (linkInput) linkInput.value = '';
  updateActivateProgress(false);
  switchCheckoutView('viewSelect', '1 Tahun');
}

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    closeConfirmModal();
    closeNavDropdown();
    closeCsChat();
  }
});

document.addEventListener('click', (ev) => {
  const wrap = document.getElementById('menuWrap');
  if (wrap && !wrap.contains(ev.target)) {
    closeNavDropdown();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  applyThemeColor(currentTheme);
  refreshStatusAndRecent();

  try {
    const saved = loadSavedOrderSession();
    if (saved && saved.orderId) {
      activeAccessToken = saved.accessToken || '';
      apiRequest(`/api/am/status?id=${encodeURIComponent(saved.orderId)}`, { method: 'GET' })
        .then((res) => {
          if (res.ok && res.data.order && res.data.order.authorized && res.data.order.status !== 'EXPIRED') {
            renderOrderState(res.data.order);
          } else {
            activeAccessToken = '';
            saveActiveOrderSession('', '');
          }
        })
        .catch(() => {});
    }
  } catch (e) {}
});

// === CS AI CUSTOMER SERVICE (GOBEY AI — TERHUBUNG KE /api/am/chat + FALLBACK LOKAL) ===
const CS_WA_URL = 'https://wa.me/6285195559642';
const CS_GREETING = 'Halo, saya Gobey AI. Jika kamu mengalami kendala saat order QRIS atau proses aktivasi Alight Motion Premium — terutama setelah mengirim link ke email — silakan tanyakan di sini untuk panduan langkah demi langkah.';
let csInitialized = false;
let csBusy = false;
let csHistory = [];

const CS_KB = [
  {
    keys: ['magic link', 'apa itu link', 'link itu apa', 'tautan verifikasi', 'link verifikasi', 'sign in to alight', 'link'],
    answer: 'Magic Link (atau Link Verifikasi) adalah tautan login sekali pakai yang dikirim oleh Alight Creative (noreply@alight-creative.firebaseapp.com) ke email penerima kamu.\n\nLink ini dipakai sistem GOBEYSTORE untuk memverifikasi dan mengaktifkan Alight Motion Premium 1 Tahun langsung di email pribadimu tanpa perlu password.\n\nPenting: Saat tahap aktivasi di website, JANGAN klik tombol biru di email secara langsung—tekan tahan tulisan "Sign in to Alight Creative", pilih "Salin Link/URL", lalu tempel di Tahap 4 dan klik "Aktifkan Sekarang".'
  },
  {
    keys: ['linknya dimana', 'link dimana', 'dimana link', 'ga ada link', 'nggak ada', 'tidak masuk', 'ga masuk', 'gak masuk', 'belum masuk', 'emailnya nggak ketemu', 'email ga ketemu', 'nggak ketemu', 'email belum', 'folder spam', 'spam', 'inbox', 'kotak masuk', 'promosi', 'gmail'],
    answer: 'Tenang, biasanya emailnya bukan hilang—sering banget masuk ke folder Spam. Coba ikuti urutan ini ya:\n\n1. Buka aplikasi Gmail di HP kamu.\n2. Pastikan kamu login di akun email yang SAMA PERSIS dengan Email Penerima di Tahap 1.\n3. Ketuk ikon tiga garis di pojok kiri atas Gmail.\n4. Pilih folder "Spam".\n5. Cari pesan dari "noreply@alight-creative.firebaseapp.com" (kalau ada peringatan spam, abaikan saja dan langsung buka).\n6. Di dalam email ada tulisan biru "Sign in to Alight Creative".\n7. Jangan diklik langsung ya—tekan tahan tulisan itu sampai muncul menu, lalu pilih "Salin Link/URL".\n8. Balik ke website, tempel di kolom Tahap 4, lalu klik "Aktifkan Sekarang".\n\nLink berlaku 5 menit. Kalau belum muncul juga, cek tab Promosi/Update atau tunggu 10–30 detik lalu klik "Kirim Link" ulang.'
  },
  {
    keys: ['firebase', 'quota', 'quota_exceeded', 'firebase_busy', 'penuh', 'padat', 'batas kuota'],
    answer: 'Wajar kok kalau sempat muncul pesan server Firebase penuh atau kode QUOTA_EXCEEDED / FIREBASE_BUSY—itu karena antrean server lagi padat. Tenang, pesanan lunasmu tetap aman dan tidak hangus.\n\nKamu punya 2 cara untuk lanjut:\n1. Tunggu beberapa saat lalu klik "Kirim Link" ulang.\n2. Cara lebih cepat: buka aplikasi Alight Motion -> Profil -> Masuk dengan Email -> masukkan email yang sama dengan pesananmu. Setelah email masuk di Gmail (cek Spam), tekan tahan "Sign in to Alight Creative" -> pilih "Salin Link/URL" -> tempel di kolom Tahap 4 website lalu klik "Aktifkan Sekarang".'
  },
  {
    keys: ['invalid_oob_code', 'expired_oob_code', 'kedaluwarsa', 'expired', 'kadaluarsa', '5 menit', 'terpakai', 'udah expired'],
    answer: 'Kalau muncul INVALID_OOB_CODE, EXPIRED_OOB_CODE, atau link sudah expired, artinya link tersebut sudah lewat 5 menit atau sempat terklik langsung di browser.\n\nPesanan lunasmu tetap aman—cukup klik "Kirim Link" ulang untuk dapat link baru, lalu pastikan kali ini tekan tahan tulisannya dan pilih "Salin Link/URL" tanpa mengkliknya ya.'
  },
  {
    keys: ['404', 'page not found', 'chrome', 'browser', 'buka di aplikasi'],
    answer: 'Error 404 muncul karena link Alight Motion terbuka di browser (Chrome).\n\n• Saat tahap aktivasi di website: jangan klik tombol biru di email, cukup tekan tahan tulisan "Sign in to Alight Creative" lalu pilih "Salin Link/URL".\n• Saat login ke aplikasi setelah aktif: kalau Chrome membuka halaman 404, ketuk ikon titik tiga di pojok kanan atas Chrome lalu pilih "Buka di Aplikasi".'
  },
  {
    keys: ['502', '503', '504', '429', 'timeout', 'gagal memuat', 'server sibuk', 'jaringan', 'offline'],
    answer: 'Error 502/503/504, 429, atau timeout biasanya cuma gangguan koneksi/server sementara. Cek sinyal internetmu, tunggu 15–30 detik lalu klik "Aktifkan Sekarang" lagi. Kalau halaman sempat tertutup, buka lagi lewat menu "Cek Order ID"—status lunasmu tetap aman.'
  },
  {
    keys: ['abis kirim link', 'habis kirim link', 'terus ngapain', 'cara aktivasi', 'aktivasi', 'langkah aktivasi', 'tahap', 'salin link', 'salin url', 'tempel', 'verifikasi', 'cara pakai', 'panduan'],
    answer: 'Proses aktivasi di website ada 4 tahap singkat:\n\n1. Tahap 1 (Kirim Link) — Pastikan Email Penerima benar lalu tekan "Kirim Link".\n2. Tahap 2 (Cek Email) — Buka Gmail, cek Kotak Masuk atau folder Spam untuk email dari Alight Creative.\n3. Tahap 3 (Salin Link) — Jangan diklik langsung; tekan tahan "Sign in to Alight Creative" lalu pilih "Salin Link/URL".\n4. Tahap 4 (Verifikasi) — Tempel link di kolom aktivasi lalu klik "Aktifkan Sekarang".\n\nLink hanya berlaku 5 menit dan sekali pakai.'
  },
  {
    keys: ['harga', 'biaya', 'berapa harga', 'harganya berapa', 'bayar berapa', 'cara order', 'cara beli', 'beli', 'order', 'pesan', 'bayar', 'qris', 'kode unik', 'dana', 'ovo', 'gopay', 'shopeepay', 'bca', 'bri', 'mandiri', 'bni', 'seabank', 'transfer', 'ewallet', 'bank'],
    answer: 'Paket Alight Motion Premium 1 Tahun (Email Pribadi) di GOBEYSTORE harganya Rp 1.000 ditambah kode unik QRIS otomatis.\n\nPembayaran mendukung semua e-wallet dan mobile banking yang bisa scan QRIS (DANA, OVO, GoPay, ShopeePay, BCA, BRI, Mandiri, BNI, Seabank, dll.).\n\nCara ordernya:\n1. Isi Email Penerima di form order.\n2. Klik "Lanjut ke QRIS" lalu transfer persis sampai 3 digit kode uniknya.\n3. Pembayaran terdeteksi otomatis dalam beberapa detik dan langsung lanjut ke tahap aktivasi.'
  },
  {
    keys: ['watermark', 'efek', 'transisi', 'font', '4k', '60fps', 'xml', 'preset', 'ekspor', 'export', 'cloud', 'fitur premium', 'dapat apa', 'kelebihan', 'benefit'],
    answer: 'Dengan Alight Motion Premium 1 Tahun di GOBEYSTORE, kamu dapat semua fitur Pro penuh:\n\n• Ekspor video tanpa watermark\n• Semua efek, transisi, dan elemen Pro terbuka\n• Import preset & file XML tanpa batas\n• Font kustom & penyimpanan cloud\n• Ekspor resolusi tinggi hingga 4K / 60fps\n• Aktif di email pribadimu sendiri (Android, iOS, iPad) selama 1 Tahun (365 hari).'
  },
  {
    keys: ['belum berubah', 'belum premium', 'masih gratis', 'membership', 'force stop', 'login aplikasi', 'cara login', 'login'],
    answer: 'Untuk login di aplikasi Alight Motion setelah aktivasi berhasil:\n\n1. Buka aplikasi Alight Motion -> ketuk Profil -> pilih Masuk dengan Email.\n2. Masukkan email yang SAMA PERSIS dengan Email Penerima saat aktivasi, lalu buka link login terbaru dari Gmail.\n3. Cek status di Profil -> Membership. Kalau belum berubah menjadi Premium, tutup paksa (force stop) aplikasi Alight Motion lalu buka ulang ya.'
  },
  {
    keys: ['sudah bayar', 'sudah transfer', 'belum lunas', 'belum berubah status', 'cek status bayar', 'qris belum'],
    answer: 'Pastikan nominal transfer QRIS sudah sama persis sampai kode uniknya ya, lalu tunggu 10–30 detik dan tekan "Cek Status Bayar". Kalau masih belum berubah juga, kirim Order ID dan bukti transfer ke CS WhatsApp di bawah biar langsung dibantu dicek.',
    showWa: true
  },
  {
    keys: ['cek order', 'order id', 'webam', 'kode lisensi', 'struk', 'hasil order', 'halaman tertutup', 'ketutup', 'refresh'],
    answer: 'Order terakhirmu tersimpan otomatis di browser. Kamu juga bisa tekan tombol "Cek Order ID" di bawah form order lalu masukkan kode pesananmu (contoh WEBAM-XXXXXXXX) untuk langsung membuka kembali tagihan QRIS, tahap aktivasi, atau struk Hasil Order (lengkap dengan Order ID, Kode Lisensi, Berlaku Hingga, dan Waktu Aktivasi).'
  },
  {
    keys: ['testimoni', 'live testimoni', 'latensi', 'server api', 'online', 'status sistem', 'riwayat'],
    answer: 'Bagian Live Testimoni di website menampilkan log aktivasi terbaru secara real-time dengan email yang disamarkan demi privasi, beserta indikator status Server API, latensi, dan jumlah aktivasi tercatat. Kamu bisa klik "Segarkan" untuk memuat data terbaru.'
  },
  {
    keys: ['dark mode', 'light mode', 'mode gelap', 'mode terang', 'tema', 'tampilan', 'menu'],
    answer: 'Kamu bisa mengganti tampilan antara Light Mode dan Dark Mode kapan saja lewat ikon matahari/bulan di pojok kanan atas, dan membuka navigasi cepat bagian halaman lewat tombol garis tiga di sebelahnya.'
  },
  {
    keys: ['persiapan', 'sebelum mulai', 'syarat'],
    answer: 'Sebelum mulai order, cukup siapkan 4 hal ini:\n1. Email pribadi yang aktif di HP kamu.\n2. Akses aplikasi Gmail untuk cek Kotak Masuk & folder Spam.\n3. Aplikasi Alight Motion versi terbaru.\n4. Koneksi internet yang stabil.'
  },
  {
    keys: ['email berbeda', 'salah email', 'salah ketik', 'ganti email'],
    answer: 'Demi keamanan, satu order dikunci hanya untuk email yang didaftarkan saat checkout. Kalau sempat salah ketik email, langsung hubungi CS WhatsApp di bawah dengan menyertakan Order ID kamu ya.',
    showWa: true
  },
  {
    keys: ['password', 'kata sandi', 'sandi', 'aman', 'pribadi', 'sharing', 'patungan', 'terpercaya', 'legit', 'penipuan'],
    answer: 'Aman kok—akun memakai email pribadimu sendiri (bukan akun sharing/patungan) dan GOBEYSTORE tidak pernah meminta kata sandi email. Aktivasi cukup pakai link verifikasi sekali pakai dari Alight Creative, dan pembayaran QRIS terverifikasi otomatis.'
  },
  {
    keys: ['masa aktif', '1 tahun', '365', 'android', 'ios', 'iphone', 'ipad', 'ganti hp', 'logout', 'berlaku', 'berapa lama'],
    answer: 'Masa aktifnya 1 Tahun (365 hari) sejak verifikasi berhasil dan bisa dipakai di Android, iPhone (iOS), maupun iPad. Kalau nanti ganti HP atau logout, kamu bebas login ulang kapan saja pakai email pribadimu.'
  },
  {
    keys: ['account mismatch', 'mismatch', 'beda akun', 'salah akun', 'akun play store', 'app store'],
    answer: 'Error Account Mismatch terjadi saat akun yang login di aplikasi Alight Motion berbeda dengan email yang kamu pakai saat aktivasi (akun Alight Motion terpisah dari akun Google Play / App Store).\n\nSolusinya: buka Alight Motion -> Profil -> keluar (Sign Out), lalu login ulang memakai email yang SAMA PERSIS dengan Email Penerima di pesananmu.'
  },
  {
    keys: ['loading terus', 'mutar terus', 'stuck login', 'tidak bisa login', 'gagal login', 'gabisa login', 'vpn', 'firewall', 'dns'],
    answer: 'Jika aplikasi Alight Motion loading terus atau gagal saat login, coba langkah resmi ini satu per satu:\n\n1. Matikan VPN, DNS pribadi, atau firewall sementara.\n2. Coba pindah koneksi internet (Wi-Fi ke data seluler atau sebaliknya).\n3. Pastikan aplikasi Alight Motion sudah di-update ke versi terbaru dari Google Play Store / App Store.\n4. Tutup paksa aplikasi atau restart HP, lalu coba login ulang.'
  },
  {
    keys: ['spek', 'spesifikasi', 'ram', 'windows', 'laptop', 'pc', 'komputer', 'mac', 'versi android', 'minimal', 'online editor'],
    answer: 'Alight Motion resmi mendukung Android 6.0+ (minimal RAM 1.5GB) dan iOS 14.4+ (iPhone, iPad, serta Mac Apple Silicon).\n\nAlight Motion tidak memiliki versi editor browser/web maupun Windows native resmi — jika ingin memakai di laptop Windows, harus menggunakan emulator Android.'
  },
  {
    keys: ['proyek', 'project', 'hilang'],
    answer: 'Proyek lama di Alight Motion tetap aman dan tidak hilang selama aplikasi Alight Motion tidak kamu hapus dari HP.'
  },
  {
    keys: ['tidak ngerti', 'tidak paham', 'belum ngerti', 'belum paham', 'kurang paham', 'kurang ngerti', 'caranya', 'gimana sih', 'gimana ya', 'gimana kak', 'gimana min', 'bagaimana cara', 'ajarin', 'tutorial', 'mulai dari mana', 'stepnya', 'langkahnya', 'cara pakainya', 'terus gimana', 'habis ini'],
    answer: '__STAGE_AWARE_HOWTO__'
  },
  {
    keys: ['gagal terus', 'kok gagal', 'kok error', 'error terus', 'error', 'gagal', 'bingung', 'waduh', 'susah', 'kendala', 'tolong', 'bantu', 'stuck', 'macet'],
    answer: '__STAGE_AWARE_COMPLAINT__'
  },
  {
    keys: ['am', 'alight motion', 'premium', 'fitur', 'website', 'gobeystore'],
    answer: 'Di GOBEYSTORE kamu bisa aktivasi Alight Motion Premium 1 Tahun langsung di email pribadimu sendiri (Rp 1.000 + kode unik QRIS, tanpa password, support Android & iOS).\n\nKamu lagi butuh bantuan apa nih—cara order QRIS, panduan 4 tahap aktivasi, arti Magic Link, cek Order ID, atau ada error tertentu?'
  },
  {
    keys: ['hangus', 'refund', 'garansi', 'cs', 'admin', 'whatsapp', 'wa', 'hubungi', 'kontak', 'saluran', 'channel'],
    answer: 'Pesanan yang sudah lunas tidak hangus meskipun aktivasi sempat terkendala. Untuk bantuan langsung dari admin (misalnya salah ketik email atau kendala transfer QRIS), klik tombol CS WhatsApp di bawah dengan menyertakan Order ID kamu ya. Info terbaru juga tersedia di Saluran WhatsApp Gobeystore di bagian bawah halaman.',
    showWa: true
  }
];

function getCurrentCheckoutStage() {
  const isVis = (id) => {
    const el = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  };
  if (isVis('viewCompleted')) return 'selesai';
  if (isVis('viewActivateManual')) return 'aktivasi';
  if (isVis('viewQris')) return 'qris_pending';
  return 'form_order';
}

function appendCsTypingIndicator() {
  const box = document.getElementById('csMessages');
  if (!box) return null;
  const bubble = document.createElement('div');
  bubble.className = 'cs-msg bot typing';
  const label = document.createElement('span');
  label.textContent = 'Gobey AI sedang berpikir';
  const dots = document.createElement('span');
  dots.className = 'cs-dots';
  dots.innerHTML = '<span></span><span></span><span></span>';
  bubble.appendChild(label);
  bubble.appendChild(dots);
  box.appendChild(bubble);
  box.scrollTop = box.scrollHeight;
  return bubble;
}

function appendCsMessage(role, text, showWa, isTyping) {
  const box = document.getElementById('csMessages');
  if (!box) return null;
  const bubble = document.createElement('div');
  bubble.className = 'cs-msg ' + (role === 'user' ? 'user' : 'bot') + (isTyping ? ' typing' : '');
  bubble.textContent = text;
  if (showWa) {
    const br = document.createElement('br');
    const a = document.createElement('a');
    a.className = 'cs-wa-link';
    a.href = CS_WA_URL;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Hubungi CS WhatsApp +6285195559642';
    bubble.appendChild(br);
    bubble.appendChild(a);
  }
  box.appendChild(bubble);
  box.scrollTop = box.scrollHeight;
  return bubble;
}

const CS_TYPO_MAP = {
  gmn: 'gimana', gmna: 'gimana', bgmn: 'bagaimana', cr: 'cara', byr: 'bayar',
  kris: 'qris', qrs: 'qris', qriz: 'qris', gamil: 'gmail', gmai: 'gmail', imel: 'email', emil: 'email',
  aktipasi: 'aktivasi', aktip: 'aktif', aktf: 'aktif', aktvasi: 'aktivasi',
  magik: 'magic', majik: 'magic', lnk: 'link', lik: 'link',
  firebas: 'firebase', firbase: 'firebase', faierbes: 'firebase',
  eror: 'error', erorr: 'error', err: 'error',
  premim: 'premium', premiun: 'premium', prem: 'premium',
  wtermark: 'watermark', watemark: 'watermark', wm: 'watermark',
  kdalursa: 'kadaluarsa', kadaluarsa: 'expired', exp: 'expired',
  trs: 'terus', blm: 'belum', udh: 'sudah', sdh: 'sudah', gk: 'tidak', ga: 'tidak', gak: 'tidak', nggak: 'tidak',
  gabisa: 'tidak bisa', gbs: 'tidak bisa', hrga: 'harga', brp: 'berapa', logn: 'login',
  penh: 'penuh', vpm: 'vpn', mismatc: 'mismatch', lptop: 'laptop', windos: 'windows'
};

function normalizeCsQuery(raw) {
  const cleaned = String(raw || '').toLowerCase().replace(/[^a-z0-9_@.+\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  return cleaned.split(' ').map((tok) => CS_TYPO_MAP[tok] || tok).join(' ');
}

function levenshteinDist(a, b) {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > 2) return 3;
  const prev = new Array(bl + 1);
  const curr = new Array(bl + 1);
  for (let j = 0; j <= bl; j++) prev[j] = j;
  for (let i = 1; i <= al; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > 2) return 3;
    for (let j = 0; j <= bl; j++) prev[j] = curr[j];
  }
  return prev[bl];
}

function fuzzyHasWord(words, kw) {
  const maxDist = kw.length >= 7 ? 2 : 1;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w.length < 4) continue;
    if (levenshteinDist(w, kw) <= maxDist) return true;
  }
  return false;
}

function getLocalCsFallbackReply(rawQuestion, stage) {
  const q = normalizeCsQuery(rawQuestion);
  const qWords = q ? q.split(' ') : [];

  if (/\d+\s*[+\-*/x÷]\s*\d+|\b(python|javascript|php|coding|koding|matematika|fisika|kimia|biologi|sejarah|politik|presiden|cuaca|resep|masak|lirik|puisi|curhat|pacar|jodoh|saham|crypto|bitcoin|slot|judi)\b/i.test(q) && !/\b(am|alight|qris|order|aktivasi|gobeystore|link|email)\b/i.test(q)) {
    return {
      text: 'Maaf, Gobey AI khusus membantu pertanyaan seputar website GOBEYSTORE, order QRIS, cek Order ID, dan panduan aktivasi Alight Motion Premium. Ada yang bisa dibantu soal order atau aktivasi?'
    };
  }
  if (!q) return { text: 'Silakan tulis pertanyaanmu seputar order QRIS, aktivasi link email, atau kendala Alight Motion Premium.' };

  if (/^(ok|oke|okei|okay|siap|sip|sipp|baik|paham|mengerti|oh+|ooo+|iya|ya|yup|mantap|keren|berhasil|udah aktif|sudah aktif|work|makasih|terima kasih|terimakasih|thanks|thank you|thx|tq|ty)(\s+(kak|min|bang|bro|gan|bos|ya|banyak|banget|gobey))?[!.,?]*$/.test(q)) {
    if (/berhasil|udah aktif|sudah aktif|work|mantap|keren/.test(q)) {
      return { text: 'Mantap, selamat menikmati Alight Motion Premium 1 Tahun! Kalau nanti butuh bantuan login atau ganti HP, tinggal balik ke sini lagi ya.' };
    }
    if (/makasih|terima kasih|terimakasih|thanks|thank you|thx|tq|ty/.test(q)) {
      return { text: 'Sama-sama! Kalau masih ada kendala saat order atau aktivasi, tinggal tanya aja di sini ya.' };
    }
    return { text: 'Siap! Kalau nanti ada langkah yang bikin bingung atau muncul error, langsung chat di sini lagi ya.' };
  }

  if (/^(halo|hai|hi|hello|p|permisi|assalamualaikum|selamat\s+(pagi|siang|sore|malam)|pagi|siang|sore|malam)\b/.test(q) && q.length < 36) {
    let sapaan = 'Halo!';
    if (/assalamualaikum/.test(q)) sapaan = 'Waalaikumsalam!';
    else if (/pagi/.test(q)) sapaan = 'Selamat pagi!';
    else if (/siang/.test(q)) sapaan = 'Selamat siang!';
    else if (/sore/.test(q)) sapaan = 'Selamat sore!';
    else if (/malam/.test(q)) sapaan = 'Selamat malam!';
    return {
      text: `${sapaan} Ada yang bisa dibantu soal order atau aktivasi Alight Motion Premium-nya?\n\nKalau lagi stuck di suatu langkah, tinggal bilang aja — nanti saya pandu langkah demi langkah.`
    };
  }

  let best = null;
  let bestScore = 0;
  CS_KB.forEach((item) => {
    let score = 0;
    item.keys.forEach((kw) => {
      if (kw.length <= 3) {
        const reWord = new RegExp('(^|\\W)' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\W|$)', 'i');
        if (reWord.test(q)) score += /^\d{3}$/.test(kw) ? 5 : 2;
      } else if (q.includes(kw)) {
        score += kw.length >= 8 ? 4 : (kw.length >= 5 ? 3 : 2);
      } else if (kw.indexOf(' ') === -1 && kw.length >= 5 && fuzzyHasWord(qWords, kw)) {
        score += 2;
      }
    });
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  });

  if (best && bestScore > 0) {
    if (best.answer === '__STAGE_AWARE_HOWTO__') {
      if (stage === 'qris_pending') {
        return {
          text: 'Gampang kok, sekarang kamu lagi di tahap pembayaran QRIS:\n\n1. Scan atau simpan gambar QRIS di layar pakai DANA, OVO, GoPay, ShopeePay, atau m-banking.\n2. Transfer nominal PERSIS sampai 3 digit kode uniknya.\n3. Tunggu 10–30 detik (atau klik "Cek Status Bayar"), nanti otomatis masuk ke tahap aktivasi.'
        };
      }
      if (stage === 'aktivasi') {
        return {
          text: 'Santai aja, ikuti 4 langkah ini pelan-pelan ya:\n\n1. Klik "Kirim Link" ke email kamu.\n2. Buka Gmail dengan akun yang sama, cek Kotak Masuk atau folder Spam untuk email dari Alight Creative.\n3. Jangan diklik langsung — tekan tahan tulisan "Sign in to Alight Creative" lalu pilih "Salin Link/URL".\n4. Balik ke website ini, tempel di kolom Tahap 4, lalu klik "Aktifkan Sekarang".\n\nKalau mentok di salah satu nomor, tinggal sebut nomornya ya.'
        };
      }
      if (stage === 'selesai') {
        return {
          text: 'Pesananmu sudah aktif kok! Sekarang tinggal login di aplikasi Alight Motion:\n\n1. Buka aplikasi Alight Motion -> ketuk Profil -> Masuk dengan Email.\n2. Masukkan Email Penerima yang sama, lalu buka link login terbaru dari Gmail.\n3. Cek Profil -> Membership (kalau belum berubah, tutup paksa aplikasi lalu buka ulang).'
        };
      }
      return {
        text: 'Santai aja, gampang kok! Ini urutan singkat dari awal sampai aktif:\n\n1. Masukkan Email Penerima di form order, lalu klik "Lanjut ke QRIS".\n2. Transfer QRIS persis sampai 3 digit kode uniknya (terdeteksi otomatis).\n3. Setelah lunas, klik "Kirim Link" lalu buka Gmail (cek Kotak Masuk atau folder Spam).\n4. Tekan tahan tulisan "Sign in to Alight Creative" -> pilih "Salin Link/URL" (jangan diklik langsung), lalu tempel di Tahap 4 dan klik "Aktifkan Sekarang".\n\nKamu lagi bingung di bagian mana sekarang?'
      };
    }
    if (best.answer === '__STAGE_AWARE_COMPLAINT__') {
      if (stage === 'qris_pending') {
        return {
          text: 'Tenang dulu ya, kalau kamu sudah transfer QRIS pastikan nominalnya sama persis sampai 3 digit kode uniknya, lalu tunggu 10–30 detik dan tekan "Cek Status Bayar".\n\nKalau masih belum berubah juga, kirim Order ID dan bukti transfer ke CS WhatsApp di bawah ya.',
          showWa: true
        };
      }
      if (stage === 'aktivasi') {
        return {
          text: 'Tenang, pesanan lunasmu tetap aman kok. Karena kamu lagi di tahap aktivasi, coba cek 3 hal paling sering bikin gagal:\n\n1. Pastikan link disalin dengan tekan tahan tulisan "Sign in to Alight Creative" -> "Salin Link/URL" (jangan diklik langsung).\n2. Cek apakah sudah lewat 5 menit—kalau iya, klik "Kirim Link" ulang.\n3. Kalau muncul kode error tertentu (misalnya QUOTA_EXCEEDED, INVALID_OOB_CODE, atau 404), ketik kodenya di sini biar saya kasih langkah pastinya.'
        };
      }
      if (stage === 'selesai') {
        return {
          text: 'Pesananmu sebenarnya sudah aktif kok. Kalau di aplikasi Alight Motion statusnya belum berubah Premium, pastikan kamu login memakai email yang SAMA PERSIS dengan Email Penerima, lalu tutup paksa (force stop) aplikasi dan buka ulang ya.'
        };
      }
      return {
        text: 'Tenang dulu ya, pesanan lunasmu tetap aman. Boleh beri tahu kamu lagi mentok di langkah mana atau kode error apa yang muncul? Misalnya link belum masuk di Gmail, error 404, INVALID_OOB_CODE, atau server Firebase penuh (QUOTA_EXCEEDED)—nanti saya pandu langkah demi langkah.'
      };
    }
    return { text: best.answer, showWa: Boolean(best.showWa) };
  }

  const isClearlyOffTopic = /\d+\s*[+\-*/x÷]\s*\d+|\b(python|javascript|html|css|php|coding|koding|matematika|fisika|kimia|biologi|sejarah|politik|presiden|cuaca|hujan|resep|masak|lirik|puisi|curhat|pacar|jodoh|saham|crypto|bitcoin|slot|judi)\b/i.test(q);
  if (!isClearlyOffTopic && /\b(gimana|bagaimana|cara|caranya|ngerti|paham|bingung|kenapa|kok|bantu|tolong|ajarin|step|langkah|tutorial|maksud|maksudnya|jelasin|mulai|terus|habis|gini|begini)\b/i.test(q)) {
    if (stage === 'qris_pending') {
      return {
        text: 'Gampang kok, sekarang kamu lagi di tahap pembayaran QRIS:\n\n1. Scan atau simpan gambar QRIS pakai DANA, OVO, GoPay, ShopeePay, atau m-banking.\n2. Transfer nominal PERSIS sampai 3 digit kode uniknya.\n3. Tunggu 10–30 detik (atau klik "Cek Status Bayar"), nanti otomatis lanjut ke tahap aktivasi.'
      };
    }
    if (stage === 'aktivasi') {
      return {
        text: 'Santai aja, ikuti 4 langkah ini pelan-pelan ya:\n\n1. Klik "Kirim Link" ke email kamu.\n2. Buka Gmail dengan akun yang sama, cek Kotak Masuk atau folder Spam untuk pesan dari Alight Creative.\n3. Jangan diklik langsung — tekan tahan tulisan "Sign in to Alight Creative" lalu pilih "Salin Link/URL".\n4. Balik ke website ini, tempel di kolom Tahap 4, lalu klik "Aktifkan Sekarang".\n\nKalau mentok di salah satu nomor, tinggal sebut nomornya ya.'
      };
    }
    if (stage === 'selesai') {
      return {
        text: 'Pesananmu sudah aktif! Sekarang tinggal login di aplikasi Alight Motion:\n\n1. Buka Alight Motion -> ketuk Profil -> Masuk dengan Email.\n2. Masukkan Email Penerima yang sama, lalu buka link login terbaru dari Gmail.\n3. Cek Profil -> Membership (kalau belum berubah, tutup paksa aplikasi lalu buka ulang).'
      };
    }
    return {
      text: 'Santai aja, gampang kok! Ini urutan singkat dari awal sampai aktif:\n\n1. Masukkan Email Penerima di form order, lalu klik "Lanjut ke QRIS".\n2. Transfer QRIS persis sampai 3 digit kode uniknya (terdeteksi otomatis).\n3. Setelah lunas, klik "Kirim Link" lalu buka Gmail (cek Kotak Masuk atau folder Spam).\n4. Tekan tahan tulisan "Sign in to Alight Creative" -> pilih "Salin Link/URL" (jangan diklik langsung), lalu tempel di Tahap 4 dan klik "Aktifkan Sekarang".\n\nKamu lagi bingung di bagian mana sekarang?'
    };
  }

  return {
    text: 'Maaf, Gobey AI khusus membantu pertanyaan seputar website GOBEYSTORE, order QRIS, cek Order ID, dan panduan aktivasi Alight Motion Premium. Jika ada kendala pesanan tertentu, langsung hubungi CS WhatsApp di bawah ya.',
    showWa: true
  };
}

function syncCsFabState(isOpen) {
  const fab = document.getElementById('csFabBtn');
  const txt = document.getElementById('csFabText');
  const bd = document.getElementById('csBackdrop');
  if (fab) {
    fab.classList.toggle('is-open', isOpen);
    fab.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    const openIcon = fab.querySelector('.cs-fab-icon-open');
    const closeIcon = fab.querySelector('.cs-fab-icon-close');
    if (openIcon) openIcon.classList.toggle('hidden', isOpen);
    if (closeIcon) closeIcon.classList.toggle('hidden', !isOpen);
  }
  if (txt) txt.textContent = isOpen ? 'Tutup Bantuan' : 'Tanya Gobey AI';
  if (bd) bd.classList.toggle('hidden', !isOpen);
}


const CS_POPULAR_STORAGE_KEY = 'gobeystore_cs_popular_v1';
const CS_DEFAULT_PROMPTS = [
  'Abis kirim link, terus ngapain?',
  'Emailnya nggak ketemu, gimana?',
  'Link-nya udah expired',
  'Server Firebase penuh / error',
  'Cara order dan bayar QRIS'
];

function saveLocalPopularPrompt(rawMsg) {
  const clean = String(rawMsg || '').replace(/\s+/g, ' ').trim();
  if (clean.length < 8 || clean.length > 65) return;
  if (/@|https?:\/\/|webam[-_]?|\d{6,}/i.test(clean)) return;
  if (/^(halo|hai|hi|hello|p|permisi|selamat\s+(pagi|siang|sore|malam)|assalamualaikum)/i.test(clean)) return;
  try {
    const raw = localStorage.getItem(CS_POPULAR_STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const key = clean.toLowerCase();
    const cur = map[key] || { label: clean, count: 0, ts: 0 };
    cur.count = Number(cur.count || 0) + 1;
    cur.ts = Date.now();
    map[key] = cur;
    localStorage.setItem(CS_POPULAR_STORAGE_KEY, JSON.stringify(map));
  } catch (e) {}
}

function getLocalPopularPrompts() {
  try {
    const raw = localStorage.getItem(CS_POPULAR_STORAGE_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw);
    return Object.values(map)
      .filter((x) => x && x.label && Number(x.count || 0) >= 2)
      .sort((a, b) => (b.count - a.count) || (b.ts - a.ts))
      .map((x) => String(x.label));
  } catch (e) {
    return [];
  }
}

function renderCsQuickPrompts(prompts) {
  const wrap = document.getElementById('csQuickPrompts');
  if (!wrap) return;
  const merged = [];
  const seen = new Set();
  [...(Array.isArray(prompts) ? prompts : []), ...getLocalPopularPrompts(), ...CS_DEFAULT_PROMPTS].forEach((q) => {
    const clean = String(q || '').trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key) && merged.length < 5) {
      seen.add(key);
      merged.push(clean);
    }
  });
  wrap.innerHTML = '';
  merged.forEach((label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cs-chip';
    btn.textContent = label;
    btn.onclick = () => askCsQuick(label);
    wrap.appendChild(btn);
  });
}

async function loadCsPopularPrompts() {
  renderCsQuickPrompts([]);
  try {
    const res = await apiRequest('/api/am/chat/popular', { method: 'GET' });
    if (res.ok && res.data && Array.isArray(res.data.prompts)) {
      renderCsQuickPrompts(res.data.prompts);
    }
  } catch (e) {}
}

function toggleCsChat() {
  const panel = document.getElementById('csPanel');
  if (!panel) return;
  const willOpen = panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !willOpen);
  syncCsFabState(willOpen);
  if (willOpen) {
    if (!csInitialized) {
      csInitialized = true;
      appendCsMessage('bot', CS_GREETING);
      loadCsPopularPrompts();
    }
    const inp = document.getElementById('csInput');
    if (inp) setTimeout(() => inp.focus(), 40);
  }
}

function closeCsChat() {
  const panel = document.getElementById('csPanel');
  if (panel) panel.classList.add('hidden');
  syncCsFabState(false);
}

function resetCsChat() {
  const box = document.getElementById('csMessages');
  if (box) box.innerHTML = '';
  csHistory = [];
  csInitialized = true;
  appendCsMessage('bot', CS_GREETING);
  const qWrap = document.getElementById('csQuickPrompts');
  if (qWrap) qWrap.classList.remove('hidden');
  loadCsPopularPrompts();
}

async function askCsQuick(text) {
  const q = String(text || '').trim();
  if (!q || csBusy) return;
  csBusy = true;
  const sendBtn = document.getElementById('csSendBtn');
  if (sendBtn) sendBtn.disabled = true;

  const qWrap = document.getElementById('csQuickPrompts');
  if (qWrap) qWrap.classList.add('hidden');
  appendCsMessage('user', q);
  const stage = getCurrentCheckoutStage();
  const typingEl = appendCsTypingIndicator();

  let finalReply = null;
  try {
    const res = await apiRequest('/api/am/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: q, stage, history: csHistory.slice(-6) })
    });
    if (res.ok && res.data && typeof res.data.reply === 'string' && res.data.reply.trim()) {
      finalReply = { text: res.data.reply.trim(), showWa: Boolean(res.data.showWa) };
    }
  } catch (e) {
    finalReply = null;
  }

  if (!finalReply) {
    finalReply = getLocalCsFallbackReply(q, stage);
  }

  if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
  appendCsMessage('bot', finalReply.text, finalReply.showWa);

  if (!/khusus membantu|di luar topik/i.test(finalReply.text)) saveLocalPopularPrompt(q);
  csHistory.push({ role: 'user', content: q });
  csHistory.push({ role: 'assistant', content: finalReply.text });
  if (csHistory.length > 12) csHistory = csHistory.slice(-12);

  csBusy = false;
  if (sendBtn) sendBtn.disabled = false;
}

function submitCsChat(ev) {
  if (ev) ev.preventDefault();
  const inp = document.getElementById('csInput');
  if (!inp || csBusy) return;
  const q = inp.value.trim();
  if (!q) return;
  inp.value = '';
  askCsQuick(q);
}
