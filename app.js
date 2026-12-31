// =========================================================
// DATA AWAL SESUAI VARIABEL FIGMA (POS - Synchronized)
// =========================================================
const STORAGE_KEY = 'toko_berkah_pos_v2';

const DEFAULT_STATE = {
  cashier: {
    id: 'davina',
    name: 'Davina',
    role: 'Kasir 1',
    shift: 'Shift Pagi (07.00 - 15.00)',
    avatar: 'D'
  },
  products: [
    { id: 0, sku: 'PK-01', name: 'Kacang asin', price: 35000, stock: 42, image: 'images/kacang-asin.jpeg' },
    { id: 1, sku: 'PK-02', name: 'Ubi ungu', price: 40000, stock: 5, image: 'images/ubi-ungu.jpeg' },
    { id: 2, sku: 'PC-03', name: 'Kacang telor', price: 38000, stock: 18, image: 'images/kacang-telor.jpeg' },
    { id: 3, sku: 'PG-04', name: 'Kripik talas', price: 45000, stock: 0, image: 'images/kripik-talas.jpeg' },
    { id: 4, sku: 'PM-05', name: 'Pisang coklat', price: 35000, stock: 24, image: 'images/pisang-coklat.jpeg' }
  ],
  stats: {
    soldCount: 86,
    revenue: 3250000,
    receiptCount: 41
  },
  lastActivity: {
    title: 'Belum ada perubahan stok',
    desc: 'Simpan stok masuk untuk memperbarui aktivitas.'
  }
};

// State Aplikasi
let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || JSON.parse(JSON.stringify(DEFAULT_STATE));
let selectedLoginCashier = 'davina';
let currentScreen = 'login';
let stockFilter = 'all';

// State Form Stok Masuk
let stockInProductId = 1; // Default: Ubi ungu (sesuai Figma layar 05)
let stockInQty = 5;

// State Keranjang & Pembayaran
let cart = { 1: 2, 0: 1 }; // Default simulasi awal (2x Ubi ungu, 1x Kacang asin = Rp 115.000 - Rp 2.000 = Rp 113.000)
const DISCOUNT_AMOUNT = 2000;
let paymentMethod = 'Tunai';
let cashReceived = 150000;
let keypadBuffer = '150000';

// =========================================================
// HELPER FORMAT & STORAGE
// =========================================================
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatRupiah(angka) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

function getStockStatus(stock) {
  if (stock <= 0) {
    return { label: 'Habis', badgeClass: 'bg-red-100 text-red-700', isLow: true };
  }
  if (stock <= 5) {
    return { label: 'Menipis', badgeClass: 'bg-amber-100 text-amber-800', isLow: true };
  }
  return { label: 'Tersedia', badgeClass: 'bg-emerald-100 text-emerald-700', isLow: false };
}

function renderProductImage(prod, extraClass = 'w-10 h-10 rounded-lg object-cover') {
  return `<img src="${prod.image}" alt="${prod.name}" class="${extraClass}" />`;
}

// =========================================================
// NAVIGASI LAYAR & BOTTOM BAR
// =========================================================
function navigateTo(screenName) {
  currentScreen = screenName;
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(`screen-${screenName}`);
  if (target) target.classList.add('active');

  // Atur visibilitas Bottom Navbar (sembunyikan di Login & Pembayaran)
  const bottomNav = document.getElementById('bottom-nav');
  if (screenName === 'login' || screenName === 'payment') {
    bottomNav.classList.add('hidden');
  } else {
    bottomNav.classList.remove('hidden');
  }

  // Highlight tab aktif
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const isTarget = btn.getAttribute('data-nav') === screenName;
    btn.classList.toggle('text-[#6D3B14]', isTarget);
    btn.classList.toggle('text-[#856D5B]', !isTarget);
  });

  // Render ulang konten sesuai layar
  if (screenName === 'home') renderHome();
  if (screenName === 'stock-list') renderStockList();
  if (screenName === 'stock-in') renderStockIn();
  if (screenName === 'pos') renderPOS();
  if (screenName === 'payment') renderPayment();
  if (screenName === 'settings') renderSettings();

  window.scrollTo({ top: 0, behavior: 'smooth' });
  lucide.createIcons();
}

// =========================================================
// 01 - LOGIN KASIR
// =========================================================
function selectCashier(id) {
  selectedLoginCashier = id;
  const davinaCard = document.getElementById('card-cashier-davina');
  const kevinCard = document.getElementById('card-cashier-kevin');

  if (id === 'davina') {
    davinaCard.className = 'cashier-option w-full text-left p-4 rounded-2xl border-2 border-[#6D3B14] bg-white flex items-center justify-between transition';
    kevinCard.className = 'cashier-option w-full text-left p-4 rounded-2xl border border-[#EAD9C9] bg-white flex items-center justify-between transition';
  } else {
    kevinCard.className = 'cashier-option w-full text-left p-4 rounded-2xl border-2 border-[#6D3B14] bg-white flex items-center justify-between transition';
    davinaCard.className = 'cashier-option w-full text-left p-4 rounded-2xl border border-[#EAD9C9] bg-white flex items-center justify-between transition';
  }
}

function loginAsSelected() {
  if (selectedLoginCashier === 'davina') {
    state.cashier = {
      id: 'davina',
      name: 'Davina',
      role: 'Kasir 1',
      shift: 'Shift Pagi (07.00 - 15.00)',
      avatar: 'D'
    };
  } else {
    state.cashier = {
      id: 'kevin',
      name: 'Kevin',
      role: 'Kasir 2',
      shift: 'Shift Sore (15.00 - 22.00)',
      avatar: 'K'
    };
  }
  saveState();
  navigateTo('home');
}

function loginQuickGuest() {
  state.cashier = {
    id: 'guest',
    name: 'Kasir Cepat',
    role: 'Mode Tanpa Akun',
    shift: 'Shift Fleksibel',
    avatar: '⚡'
  };
  saveState();
  navigateTo('pos');
}

// =========================================================
// 02 & 03 - BERANDA
// =========================================================
function renderHome() {
  document.getElementById('home-shift-label').textContent = state.cashier.shift;
  document.getElementById('home-greeting').textContent = `Halo, ${state.cashier.name}`;
  document.getElementById('home-kasir-role').textContent = state.cashier.role;

  document.getElementById('home-sold-count').textContent = `${state.stats.soldCount} kotak`;
  document.getElementById('home-revenue').textContent = `Rp ${(state.stats.revenue / 1000000).toFixed(2).replace('.', ',')}M`;
  document.getElementById('home-receipt-count').textContent = `${state.stats.receiptCount} nota kasir`;

  // Filter produk menipis / habis
  const lowProducts = state.products.filter(p => p.stock <= 5);
  document.getElementById('home-low-badge').textContent = `${lowProducts.length} Varian`;

  const lowListEl = document.getElementById('home-low-stock-list');
  if (lowProducts.length === 0) {
    lowListEl.innerHTML = `<p class="text-xs text-emerald-700 font-semibold py-2">Semua stok varian dalam kondisi aman!</p>`;
  } else {
    lowListEl.innerHTML = lowProducts.map(p => {
      const st = getStockStatus(p.stock);
      return `
        <div class="flex items-center justify-between p-2.5 rounded-xl bg-[#FDF8F3] border border-[#EAD9C9]">
          <div class="flex items-center gap-2.5">
            ${renderProductImage(p, 'w-9 h-9 rounded-lg object-cover shrink-0')}
            <div>
              <p class="text-xs font-bold text-[#2C1A0E]">${p.name}</p>
              <p class="text-[11px] text-[#856D5B]">${p.sku} • ${p.stock} kotak</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${st.badgeClass}">${st.label}</span>
            <button onclick="openStockInForProduct(${p.id})"
              class="px-2.5 py-1 rounded-lg bg-[#6D3B14] text-white text-[11px] font-bold">
              + Isi
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  document.getElementById('home-last-activity-title').textContent = state.lastActivity.title;
  document.getElementById('home-last-activity-desc').textContent = state.lastActivity.desc;
}

// =========================================================
// 04 - DAFTAR STOK
// =========================================================
function setStockFilter(filter) {
  stockFilter = filter;
  document.querySelectorAll('.stock-filter-btn').forEach(btn => {
    btn.className = 'stock-filter-btn px-3.5 py-1.5 rounded-full text-xs font-bold bg-white border border-[#EAD9C9] text-[#856D5B]';
  });
  document.getElementById(`filter-${filter}`).className = 'stock-filter-btn px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#6D3B14] text-white';
  renderStockList();
}

function renderStockList() {
  const query = document.getElementById('stock-search-input').value.toLowerCase();
  const container = document.getElementById('stock-list-container');

  const filtered = state.products.filter(p => {
    const matchText = p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query);
    const st = getStockStatus(p.stock);
    if (stockFilter === 'low') return matchText && st.isLow;
    if (stockFilter === 'safe') return matchText && !st.isLow;
    return matchText;
  });

  container.innerHTML = filtered.map(p => {
    const st = getStockStatus(p.stock);
    const btnLabel = p.stock === 0 ? 'Restok' : '+ Stok';
    const btnStyle = p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-[#F3E2D2] text-[#6D3B14]';

    return `
      <div class="card-surface p-3.5 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl bg-[#F3E2D2] overflow-hidden shrink-0">
            ${renderProductImage(p, 'w-full h-full object-cover')}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm text-[#2C1A0E]">${p.name}</h3>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${st.badgeClass}">${st.label}</span>
            </div>
            <p class="text-[11px] text-[#856D5B] mt-0.5">${p.sku} • ${formatRupiah(p.price)}</p>
            <p class="text-xs font-semibold text-[#2C1A0E] mt-1">Tersedia: <span class="font-extrabold">${p.stock} kotak</span></p>
          </div>
        </div>
        <button onclick="openStockInForProduct(${p.id})"
          class="px-3 py-2 rounded-xl text-xs font-bold ${btnStyle}">
          ${btnLabel}
        </button>
      </div>
    `;
  }).join('');
}

function openStockInForProduct(productId) {
  stockInProductId = productId;
  stockInQty = 5;
  navigateTo('stock-in');
}

// =========================================================
// 05 - STOK MASUK & MODAL PILIH PRODUK
// =========================================================
function renderStockIn() {
  const prod = state.products.find(p => p.id === stockInProductId) || state.products[1];
  document.getElementById('stockin-prod-emoji').innerHTML = renderProductImage(prod, 'w-10 h-10 rounded-lg object-cover');
  document.getElementById('stockin-prod-name').textContent = prod.name;
  document.getElementById('stockin-prod-sku').textContent = `Kode SKU: ${prod.sku}`;
  document.getElementById('stockin-current-stock').textContent = `${prod.stock} kotak`;

  document.getElementById('stockin-qty-display').textContent = stockInQty;
  document.getElementById('calc-before').textContent = prod.stock;
  document.getElementById('calc-add').textContent = `+${stockInQty}`;
  document.getElementById('calc-after').textContent = `${prod.stock + stockInQty} kotak`;

  // Populate modal pilih produk
  const modalList = document.getElementById('modal-stock-product-list');
  modalList.innerHTML = state.products.map(p => `
    <button onclick="selectStockInProduct(${p.id})"
      class="w-full p-3 rounded-xl bg-[#F3E2D2] hover:bg-[#E7D0BA] text-left flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        ${renderProductImage(p, 'w-8 h-8 rounded-lg object-cover')}
        <span class="font-bold text-xs text-[#2C1A0E]">${p.name}</span>
      </div>
      <span class="text-[11px] text-[#856D5B]">Sisa: ${p.stock} kotak</span>
    </button>
  `).join('');
}

function selectStockInProduct(id) {
  stockInProductId = id;
  closeModal('modal-select-stock-product');
  renderStockIn();
}

function adjustStockInQty(delta) {
  stockInQty = Math.max(1, stockInQty + delta);
  renderStockIn();
}

function saveStockIn() {
  const prod = state.products.find(p => p.id === stockInProductId);
  const note = document.getElementById('stockin-batch-note').value || 'Batch Dapur';
  prod.stock += stockInQty;

  state.lastActivity = {
    title: `+${stockInQty} kotak ${prod.name} ditambahkan`,
    desc: `${note} • Oleh ${state.cashier.name} (Total: ${prod.stock} kotak)`
  };
  saveState();

  alert(`Berhasil! Stok ${prod.name} bertambah +${stockInQty} kotak menjadi ${prod.stock} kotak.`);
  navigateTo('home');
}

// =========================================================
// 06 - KASIR CEPAT (POS)
// =========================================================
function renderPOS() {
  const grid = document.getElementById('pos-product-grid');

  grid.innerHTML = state.products.map(p => {
    const qtyInCart = cart[p.id] || 0;
    const isOut = p.stock <= 0;
    const st = getStockStatus(p.stock);
    const cardOpacity = isOut ? 'opacity-55' : 'opacity-100';

    return `
      <div class="card-surface p-3 flex flex-col justify-between ${cardOpacity}">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F3E2D2] text-[#6D3B14]">${p.sku}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${st.badgeClass}">${st.label}</span>
          </div>
          <div class="h-24 rounded-xl bg-[#FDF8F3] overflow-hidden mb-2">
            ${renderProductImage(p, 'w-full h-full object-cover')}
          </div>
          <h3 class="font-bold text-xs text-[#2C1A0E]">${p.name}</h3>
          <p class="font-extrabold text-sm text-[#6D3B14] mt-0.5">${formatRupiah(p.price)}</p>
          <p class="text-[11px] text-[#856D5B] mt-0.5">Sisa: ${p.stock} box</p>
        </div>

        <div class="mt-3 pt-2 border-t border-[#EAD9C9]">
          ${isOut ? `
            <button disabled class="w-full py-1.5 rounded-lg bg-gray-200 text-gray-500 text-[11px] font-bold">
              Stok Habis
            </button>
          ` : `
            <div class="flex items-center justify-between">
              <button onclick="updateCart(${p.id}, -1)"
                class="w-7 h-7 rounded-lg bg-[#F3E2D2] text-[#6D3B14] font-extrabold text-sm flex items-center justify-center">
                −
              </button>
              <span class="font-extrabold text-xs text-[#2C1A0E]">${qtyInCart}</span>
              <button onclick="updateCart(${p.id}, 1)"
                class="w-7 h-7 rounded-lg btn-primary font-extrabold text-sm flex items-center justify-center">
                +
              </button>
            </div>
          `}
        </div>
      </div>
    `;
  }).join('');

  // Populate modal quick add
  const quickList = document.getElementById('modal-pos-product-list');
  quickList.innerHTML = state.products.map(p => `
    <button onclick="quickAddFromModal(${p.id})" ${p.stock <= 0 ? 'disabled' : ''}
      class="w-full p-3 rounded-xl bg-[#F3E2D2] disabled:opacity-40 text-left flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        ${renderProductImage(p, 'w-8 h-8 rounded-lg object-cover')}
        <span class="font-bold text-xs text-[#2C1A0E]">${p.name}</span>
      </div>
      <span class="text-[11px] font-bold text-[#6D3B14]">${p.stock > 0 ? formatRupiah(p.price) : 'Habis'}</span>
    </button>
  `).join('');

  updateCartSummaryBar();
}

function updateCart(productId, delta) {
  const prod = state.products.find(p => p.id === productId);
  const currentQty = cart[productId] || 0;
  const nextQty = currentQty + delta;

  if (nextQty <= 0) {
    delete cart[productId];
  } else if (nextQty <= prod.stock) {
    cart[productId] = nextQty;
  } else {
    alert(`Stok ${prod.name} hanya tersisa ${prod.stock} kotak.`);
  }
  renderPOS();
}

function quickAddFromModal(productId) {
  updateCart(productId, 1);
  closeModal('modal-pos-quick-add');
}

function getCartTotals() {
  let totalItems = 0;
  let subtotal = 0;

  Object.entries(cart).forEach(([id, qty]) => {
    const prod = state.products.find(p => p.id === Number(id));
    if (prod && qty > 0) {
      totalItems += qty;
      subtotal += prod.price * qty;
    }
  });

  const discount = totalItems > 0 ? DISCOUNT_AMOUNT : 0;
  const grandTotal = Math.max(0, subtotal - discount);
  return { totalItems, subtotal, discount, grandTotal };
}

function updateCartSummaryBar() {
  const { totalItems, grandTotal } = getCartTotals();
  document.getElementById('pos-cart-count').textContent = `● ${totalItems} item dipilih`;
  document.getElementById('pos-cart-total').textContent = formatRupiah(grandTotal);
  document.getElementById('btn-go-payment').disabled = totalItems === 0;
}

function goToPayment() {
  const { totalItems } = getCartTotals();
  if (totalItems === 0) return;
  navigateTo('payment');
}

// =========================================================
// 07 - PEMBAYARAN & KEYPAD MODAL
// =========================================================
function renderPayment() {
  const { totalItems, grandTotal } = getCartTotals();
  document.getElementById('pay-item-badge').textContent = `${totalItems} item dipilih`;
  document.getElementById('pay-grand-total').textContent = formatRupiah(grandTotal);

  const itemsListEl = document.getElementById('pay-items-list');
  itemsListEl.innerHTML = Object.entries(cart).map(([id, qty]) => {
    const prod = state.products.find(p => p.id === Number(id));
    return `
      <div class="flex items-center justify-between">
        <span class="text-[#2C1A0E] font-medium">${qty}x ${prod.name}</span>
        <span class="font-bold text-[#2C1A0E]">${formatRupiah(prod.price * qty)}</span>
      </div>
    `;
  }).join('');

  updatePaymentCalculation();
}

function selectPaymentMethod(method) {
  paymentMethod = method;
  document.querySelectorAll('.pay-method-btn').forEach(btn => {
    btn.className = 'pay-method-btn p-3 rounded-xl bg-white text-[#2C1A0E] text-left border border-[#EAD9C9]';
  });
  document.getElementById(`pay-method-${method}`).className =
    'pay-method-btn p-3 rounded-xl bg-[#6D3B14] text-white text-left border border-[#6D3B14]';

  if (method !== 'Tunai') {
    setExactCash();
  }
}

function setExactCash() {
  const { grandTotal } = getCartTotals();
  cashReceived = grandTotal;
  keypadBuffer = String(grandTotal);
  updatePaymentCalculation();
}

function setCashAmount(amount) {
  cashReceived = amount;
  keypadBuffer = String(amount);
  updatePaymentCalculation();
}

function updatePaymentCalculation() {
  const { grandTotal } = getCartTotals();
  document.getElementById('pay-cash-received').textContent = cashReceived.toLocaleString('id-ID');

  const change = cashReceived - grandTotal;
  const isEnough = change >= 0;

  document.getElementById('pay-change-display').textContent = isEnough ? formatRupiah(change) : 'Kurang Bayar';
  document.getElementById('pay-status-pill').textContent = isEnough ? 'Uang Cukup' : 'Uang Kurang';
  document.getElementById('btn-process-checkout').disabled = !isEnough;
}

// Keypad Logic
function keypadPress(digit) {
  if (keypadBuffer === '0') keypadBuffer = '';
  if (keypadBuffer.length >= 9) return;
  keypadBuffer += digit;
  document.getElementById('keypad-display').textContent = Number(keypadBuffer).toLocaleString('id-ID');
}

function keypadClear() {
  keypadBuffer = '0';
  document.getElementById('keypad-display').textContent = '0';
}

function confirmKeypad() {
  cashReceived = Number(keypadBuffer) || 0;
  closeModal('modal-keypad');
  updatePaymentCalculation();
}

function processCheckout() {
  const { totalItems, grandTotal } = getCartTotals();
  const change = cashReceived - grandTotal;
  if (change < 0) return;

  // Kurangi stok produk sesuai keranjang
  Object.entries(cart).forEach(([id, qty]) => {
    const prod = state.products.find(p => p.id === Number(id));
    if (prod) {
      prod.stock = Math.max(0, prod.stock - qty);
    }
  });

  // Update statistik beranda
  state.stats.soldCount += totalItems;
  state.stats.revenue += grandTotal;
  state.stats.receiptCount += 1;
  state.lastActivity = {
    title: `Transaksi kasir berhasil (${totalItems} kotak)`,
    desc: `Total ${formatRupiah(grandTotal)} (${paymentMethod}) • Kasir: ${state.cashier.name}`
  };
  saveState();

  // Tampilkan modal sukses
  document.getElementById('success-total').textContent = formatRupiah(grandTotal);
  document.getElementById('success-method').textContent = paymentMethod;
  document.getElementById('success-change').textContent = formatRupiah(change);
  openModal('modal-payment-success');
}

function finishTransaction(nextScreen) {
  cart = {};
  closeModal('modal-payment-success');
  navigateTo(nextScreen);
}

// =========================================================
// 08 - PENGATURAN & MODAL UTILS
// =========================================================
function renderSettings() {
  document.getElementById('settings-avatar').textContent = state.cashier.avatar;
  document.getElementById('settings-name').textContent = state.cashier.name;
  document.getElementById('settings-shift').textContent = `${state.cashier.role} • ${state.cashier.shift}`;
}

function openModal(id) {
  if (id === 'modal-keypad') {
    keypadBuffer = String(cashReceived);
    document.getElementById('keypad-display').textContent = cashReceived.toLocaleString('id-ID');
  }
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function closeModalOnBackdrop(event, id) {
  if (event.target.id === id) closeModal(id);
}

function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  cart = { 1: 2, 0: 1 };
  alert('Data berhasil di-reset ke kondisi awal variabel Figma!');
  navigateTo('login');
}

// Inisialisasi ikon saat pertama dibuka
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
});
