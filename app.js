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
      .then(() => showToast('Disalin: ' + text))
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
    showToast('Disalin: ' + text);
  } catch (e) {
    showToast('Gagal menyalin teks');
  }
}

function applyThemeColor(theme) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#faf7f1' : '#0b0a0e');
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  applyThemeColor(next);
  try { localStorage.setItem('gobeystore_theme', next); } catch (e) {}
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

function saveActiveOrderSession(orderId, token) {
  try {
    if (orderId) {
      localStorage.setItem(STORAGE_ORDER_KEY, JSON.stringify({ orderId, accessToken: token || activeAccessToken || '' }));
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

    if (idEl) idEl.textContent = order.orderId;
    if (licEl) licEl.textContent = order.licenseCode || '-';
    if (emailEl) emailEl.textContent = order.email || '-';
    if (durEl) durEl.textContent = order.masaAktif || '1 Tahun (365 hari)';
    loadRecentPurchases();
  }
}

async function apiRequest(path, options = {}) {
  const headers = Object.assign({}, options.headers || {});
  if (activeAccessToken) {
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
  try {
    const res = await apiRequest(`/api/am/status?id=${encodeURIComponent(id)}`, { method: 'GET' });
    if (!res.ok || !res.data.order) {
      setBanner('selectError', res.data.error || 'Order ID tidak ditemukan.', true);
      return;
    }
    if (!res.data.order.authorized) {
      const stMap = { PENDING: 'Menunggu Pembayaran QRIS', PAID_READY_ACTIVATE: 'Lunas (Siap Aktivasi)', COMPLETED: 'Aktif (Selesai)', EXPIRED: 'Kadaluarsa' };
      const stLabel = stMap[res.data.order.status] || res.data.order.status;
      setBanner('selectError', `Status ${res.data.order.orderId}: ${stLabel} (${res.data.order.email}). Untuk melanjutkan aktivasi, buka kembali dari browser yang sama saat membuat pesanan.`, true);
      return;
    }
    renderOrderState(res.data.order);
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
    setBanner('activateError', 'Masukkan alamat Gmail pribadi yang valid.', true);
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
      setBanner('activateError', res.data.error || 'Gagal mengirim Magic Link.', true);
      return;
    }
    setBanner('sendLinkStatus', res.data.message || 'Magic Link terkirim ke Gmail kamu.', true);
  } catch (e) {
    setBanner('activateError', 'Gagal menghubungi server untuk mengirim Magic Link.', true);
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
    setBanner('activateError', 'Alamat Gmail pribadi belum valid.', true);
    return;
  }
  if (!/^https?:\/\//i.test(magicLink)) {
    setBanner('activateError', 'Tempel tautan Magic Link utuh (diawali https://) yang disalin dari tombol Sign In di Gmail.', true);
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
  if (!list) return;
  try {
    const res = await apiRequest('/api/am/recent', { method: 'GET' });
    if (!res.ok || !Array.isArray(res.data.items)) {
      list.innerHTML = '<div class="recent-empty">Belum dapat memuat riwayat pembelian saat ini.</div>';
      return;
    }
    if (res.data.items.length === 0) {
      list.innerHTML = '<div class="recent-empty">Belum ada pembelian tercatat hari ini.</div>';
      return;
    }
    list.innerHTML = '';
    res.data.items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'recent-row';

      const left = document.createElement('div');
      left.className = 'recent-left';
      const buyer = document.createElement('span');
      buyer.className = 'recent-buyer';
      buyer.textContent = item.buyer || 'Pelanggan';
      const meta = document.createElement('span');
      meta.className = 'recent-meta';
      meta.textContent = `Email Pribadi · ${formatRelTime(item.timeMs)}`;
      left.appendChild(buyer);
      left.appendChild(meta);

      const right = document.createElement('div');
      right.className = 'recent-right';
      const price = document.createElement('span');
      price.className = 'recent-price';
      price.textContent = formatRp(item.nominal);
      const status = document.createElement('span');
      status.className = 'recent-status';
      status.textContent = item.status || 'Aktif';
      right.appendChild(price);
      right.appendChild(status);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    });
  } catch (e) {
    list.innerHTML = '<div class="recent-empty">Belum dapat memuat riwayat pembelian saat ini.</div>';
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

function copyDoneEmail() {
  if (activeOrder && activeOrder.email) copyText(activeOrder.email);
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
  switchCheckoutView('viewSelect', '1 Tahun');
}

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    closeConfirmModal();
    closeNavDropdown();
  }
});

document.addEventListener('click', (ev) => {
  const wrap = document.getElementById('menuWrap');
  if (wrap && !wrap.contains(ev.target)) {
    closeNavDropdown();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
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
