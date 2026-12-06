{
// ===== Settings: edit these to update the shop =====
const CONFIG = {
  phone: '+17372021106',      // number that receives text orders
  whatsapp: '17372021106',    // WhatsApp number: country code + number, digits only
  sheetUrl: '',               // Google Sheets web app URL (see README). Empty = orders are not saved
  step: 100,                  // brigadeiros are sold in boxes of this size
  perFlavor: 50,              // each flavor comes in blocks of this size
  maxQty: 2000,               // largest order allowed online
  deliveryFee: 20,            // North Austin delivery, fixed
};
const MENU = [
  // price = per 100 brigadeiros (16g). Each 50 costs half.
  { cat: 'Traditional Flavors', price: 95, items: ['Original', 'Coconut', 'Strawberry', 'Half & Half', 'Nido', 'Dark'] },
  { cat: 'Special Flavors', price: 105, items: ['Nido with Nutella', 'Nido with Dulce de Leche', 'Churros', 'Palha Italiana', 'Prestígio'] },
  { cat: 'Premium Flavors', price: 115, items: ['Nido with Oreo', 'Sweet Sensation', 'Coconut with Dulce de Leche', 'Grape Surprise', 'Ferrero Rocher'] },
];// Petal wrapper (forminha de pétalas) colors — any cardstock color works, grouped for the customer
const WRAP_GROUPS = [
  { group: 'Classic', colors: [
    { name: 'White', hex: '#FFFFFF' }, { name: 'Ivory', hex: '#F6F0DE' }, { name: 'Black', hex: '#1E1A1A' },
    { name: 'Gray', hex: '#9A9A9A' }, { name: 'Red', hex: '#C8102E' }, { name: 'Burgundy', hex: '#7A1E3A' },
    { name: 'Hot Pink', hex: '#E3256B' }, { name: 'Orange', hex: '#F07C1E' }, { name: 'Yellow', hex: '#F6CF1E' },
    { name: 'Green', hex: '#2E8B3E' }, { name: 'Royal Blue', hex: '#2A52BE' }, { name: 'Navy', hex: '#1F2D5C' },
    { name: 'Purple', hex: '#6B3FA0' }, { name: 'Brown', hex: '#6B4428' } ] },
  { group: 'Pastel', colors: [
    { name: 'Light Pink', hex: '#F6C1D6' }, { name: 'Peach', hex: '#FAD3B8' }, { name: 'Butter Yellow', hex: '#FBEFA8' },
    { name: 'Mint', hex: '#BDEBD8' }, { name: 'Sage', hex: '#C5D3B4' }, { name: 'Baby Blue', hex: '#BFDDF5' },
    { name: 'Lilac', hex: '#C9B6E4' }, { name: 'Lavender', hex: '#DCCFF0' } ] },
  { group: 'Neon', colors: [
    { name: 'Neon Pink', hex: '#FF2DA1' }, { name: 'Neon Orange', hex: '#FF7A1A' }, { name: 'Neon Yellow', hex: '#E8FF1A' },
    { name: 'Neon Green', hex: '#39FF14' }, { name: 'Neon Blue', hex: '#1F9BFF' }, { name: 'Neon Purple', hex: '#B026FF' } ] },
];
const WRAPPERS = WRAP_GROUPS.flatMap((g) => g.colors);
// Brigadeiro cup (forminha de papel) colors
const CUPS = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Light Pink', hex: '#F7B5CB' },
  { name: 'Dark Pink', hex: '#C2185B' },
  { name: 'Bright Pink', hex: '#E91E8C' },
  { name: 'Lilac', hex: '#B9A2D8' },
  { name: 'Red', hex: '#D62828' },
  { name: 'Yellow', hex: '#F5D90A' },
  { name: 'Green', hex: '#1E9E4A' },
  { name: 'Aqua Blue', hex: '#2BB3A6' },
  { name: 'Blue', hex: '#2440A8' },
  { name: 'Shiny Blue', hex: '#1E6FE8', shine: true },
  { name: 'Brown', hex: '#5A3A28' },
  { name: 'Brown with Gold Top', hex: '#5A3A28', top: '#D4AF37' },
  { name: 'Black', hex: '#1E1A1A' },
];
// Petal wrappers: one color per 50 brigadeiros
const maxWraps = () => state.qty / 50;
// Cups come in packs of 100: one cup color per 100 brigadeiros
const maxCups = () => state.qty / 100;
// ===================================================

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ALL = MENU.flatMap((g) => g.items);
const PRICE = Object.fromEntries(MENU.flatMap((g) => g.items.map((f) => [f, g.price])));
const money = (n) => '$' + n.toFixed(2).replace(/\.00$/, '');
// Brigadeiros are priced per box of 100. A box that mixes tiers costs the higher price.
// Blocks are paired from most to least expensive, so the customer always gets the lowest total.
function boxes() {
  const list = ALL.flatMap((f) => Array(state.picks[f] || 0).fill(f)).sort((x, y) => PRICE[y] - PRICE[x]);
  const per = CONFIG.step / CONFIG.perFlavor, out = [];
  for (let i = 0; i < list.length; i += per) {
    const fl = list.slice(i, i + per);
    out.push({ flavors: fl, price: Math.max(...fl.map((f) => PRICE[f])) });
  }
  return out;
}
const boxLabel = (b) => [...new Set(b.flavors)].map((f) => b.flavors.length > 1 && b.flavors.every((x) => x === f) ? `${f} (all ${CONFIG.step})` : f).join(' + ');
const subtotal = () => boxes().reduce((t, b) => t + b.price, 0);
const total = () => subtotal() + (delivery() === 'delivery' ? CONFIG.deliveryFee : 0);

const state = { step: 0, qty: CONFIG.step, picks: {}, wraps: [], cups: [] }; // picks: flavor -> number of blocks
const sections = [...document.querySelectorAll('.step')];
const stepDots = [...document.querySelectorAll('#steps li')];

// ---- helpers
const blocks = () => state.qty / CONFIG.perFlavor;
const used = () => Object.values(state.picks).reduce((a, b) => a + b, 0);
const delivery = () => document.querySelector('input[name=delivery]:checked').value;
const payment = () => document.querySelector('input[name=payment]:checked').value === 'Cash' ? 'Cash on the day of delivery / pick up' : 'Zelle';
function localISO(d) { const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }
function niceDate(v) { if (!v) return ''; const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
function niceTime(v) { if (!v) return ''; const [h, m] = v.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }

$('date').min = localISO(new Date());

// ---- step 1: delivery address toggle
document.querySelectorAll('input[name=delivery]').forEach((r) => r.addEventListener('change', () => {
  $('addrWrap').hidden = delivery() !== 'delivery';
}));

// ---- step 2: quantity
function renderQty() {
  $('qOut').value = state.qty;
  $('qMinus').disabled = state.qty <= CONFIG.step;
  $('qPlus').disabled = state.qty >= CONFIG.maxQty;
  const n = blocks();
  $('qRule').textContent = n === 2
    ? `100 brigadeiros = up to 2 flavors (50/50)`
    : `${state.qty} brigadeiros = up to ${n} flavors (${CONFIG.perFlavor} of each)`;
}
function setQty(q) {
  state.qty = Math.min(CONFIG.maxQty, Math.max(CONFIG.step, q));
  // trim flavor picks if the order got smaller
  let over = used() - blocks();
  for (const f of Object.keys(state.picks).reverse()) {
    while (over > 0 && state.picks[f] > 0) { state.picks[f]--; over--; }
    if (!state.picks[f]) delete state.picks[f];
  }
  state.cups = state.cups.slice(0, maxCups());
  state.wraps = state.wraps.slice(0, maxWraps());
  renderQty();
}
$('qMinus').addEventListener('click', () => setQty(state.qty - CONFIG.step));
$('qPlus').addEventListener('click', () => setQty(state.qty + CONFIG.step));

// ---- step 3: flavors
function renderFlavors() {
  const left = blocks() - used();
  $('flavors').innerHTML = MENU.map((g) => `<p class="cat">${esc(g.cat)} <span class="price">${money(g.price)} / 100</span></p>` + g.items.map((f) => {
    const i = ALL.indexOf(f), n = state.picks[f] || 0;
    return `<div class="fl${n ? ' picked' : ''}"><span class="fn">${esc(f)}</span>
      <div class="ctr"><button type="button" data-f="${i}" data-d="-1" aria-label="Less ${esc(f)}" ${n ? '' : 'disabled'}>−</button>
      <output>${n * CONFIG.perFlavor}</output>
      <button type="button" data-f="${i}" data-d="1" aria-label="More ${esc(f)}" ${left ? '' : 'disabled'}>+</button></div></div>`;
  }).join('')).join('');
  const done = used() * CONFIG.perFlavor;
  $('fHelp').textContent = left
    ? `${done} of ${state.qty} chosen · add ${left * CONFIG.perFlavor} more (tap + to add ${CONFIG.perFlavor})`
    : `All ${state.qty} brigadeiros chosen · ${money(subtotal())}`;
  $('fBar').style.width = (used() / blocks() * 100) + '%';
}
$('flavors').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-f]'); if (!b) return;
  const f = ALL[+b.dataset.f], d = +b.dataset.d;
  if (d > 0 && used() >= blocks()) return;
  state.picks[f] = (state.picks[f] || 0) + d;
  if (state.picks[f] <= 0) delete state.picks[f];
  renderFlavors();
});

// ---- step 4: wrappers
const swatchBg = (c) => c.top ? `linear-gradient(${c.top} 0 30%, ${c.hex} 30%)`
  : c.shine ? `radial-gradient(circle at 35% 30%, #fff8 0 18%, transparent 40%), ${c.hex}` : c.hex;
// Brigadeiro: milk-chocolate ball with chocolate sprinkles (granulado), same in every preview
const SPRINKLES = (() => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cols = ['#3A1F14', '#4A2A1C', '#2E170F', '#5C3523'];
  let out = '';
  for (let i = 0; i < 80; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 16;
    const x = 50 + r * Math.cos(a), y = 50 + r * Math.sin(a);
    out += `<rect x="${(x - 1.8).toFixed(1)}" y="${(y - .6).toFixed(1)}" width="3.6" height="1.2" rx=".6" fill="${cols[i % 4]}" transform="rotate(${Math.round(rnd() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return out;
})();
const BRIG_DEFS = `<defs><radialGradient id="bg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#A8704C"/><stop offset=".55" stop-color="#8A5638"/><stop offset="1" stop-color="#6B3F27"/></radialGradient></defs>`;
function unitSVG(w, c) {
  // top view: 4 petals around a square, cup with pleated edge in the middle
  const rim = Array.from({ length: 48 }, (_, i) => {
    const a = i / 48 * Math.PI * 2, r = i % 2 ? 26 : 28;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  const pet = [[50, 21], [79, 50], [50, 79], [21, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20"/>`).join('');
  return `<svg viewBox="0 0 100 100">${BRIG_DEFS}<g fill="${w.hex}" stroke="#3E232033" stroke-width="1">${pet}<rect x="24" y="24" width="52" height="52" rx="3"/></g>
    <polygon points="${rim}" fill="${c.top || c.hex}" stroke="#3E232033"/><circle cx="50" cy="50" r="22" fill="${c.hex}" stroke="#3E232022"/>
    <circle cx="51" cy="53" r="18.5" fill="#3E2320" opacity=".2"/>
    <circle cx="50" cy="50" r="18.5" fill="url(#bg)"/>${SPRINKLES}
    <ellipse cx="43" cy="42" rx="7" ry="4.5" fill="#fff" opacity=".14" transform="rotate(-35 43 42)"/></svg>`;
}
function renderWraps() {
  const sw = (list, key) => list.map((c, i) => `<button type="button" data-k="${key}" data-i="${i}" aria-pressed="${state[key].includes(c.name)}"><i style="background:${swatchBg(c)}"></i>${esc(c.name)}</button>`).join('');
  let k = 0;
  $('wrapSw').innerHTML = WRAP_GROUPS.map((g) => `<p class="sw-g">${esc(g.group)}</p>` +
    g.colors.map((c) => { const i = k++; return `<button type="button" data-k="wraps" data-i="${i}" aria-pressed="${state.wraps.includes(c.name)}"><i style="background:${swatchBg(c)}"></i>${esc(c.name)}</button>`; }).join('')).join('');
  $('cupSw').innerHTML = sw(CUPS, 'cups');
  $('wSel').textContent = `· ${state.wraps.length}/${maxWraps()} (1 color per 50)`;
  $('cSel').textContent = `· ${state.cups.length}/${maxCups()} (1 color per 100)`;
  const W = state.wraps.length ? state.wraps : ['White'], C = state.cups.length ? state.cups : ['White'];
  const n = Math.max(W.length, C.length);
  $('pv').innerHTML = Array.from({ length: n }, (_, i) =>
    unitSVG(WRAPPERS.find((x) => x.name === W[i % W.length]), CUPS.find((x) => x.name === C[i % C.length]))).join('');
}
document.querySelector('[data-step="3"]').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  const key = b.dataset.k, name = (key === 'wraps' ? WRAPPERS : CUPS)[+b.dataset.i].name, arr = state[key];
  if (arr.includes(name)) arr.splice(arr.indexOf(name), 1);
  else { if (arr.length >= (key === 'cups' ? maxCups() : maxWraps())) arr.shift(); arr.push(name); }
  $('err').textContent = '';
  renderWraps();
});

const wrapText = () => [state.wraps.join(' + '), $('wrapOther').value.trim() && `Other: ${$('wrapOther').value.trim()}`].filter(Boolean).join(' · ');

// ---- step 5: review + order text
// Order number: changes whenever the order details change, so each version is its own record
let lastKey = '', curId = '', savedId = '';
function orderId() {
  const key = JSON.stringify([state.qty, state.picks, state.wraps, state.cups, ...['name', 'phone', 'date', 'time', 'theme', 'address', 'wrapOther'].map((id) => $(id).value), delivery(), payment()]);
  if (key !== lastKey) { lastKey = key; curId = 'MK-' + Date.now().toString(36).toUpperCase().slice(-6); }
  return curId;
}
// Save one row per order to Google Sheets (once, when the customer sends it)
function saveOrder() {
  if (!CONFIG.sheetUrl || savedId === orderId()) return;
  savedId = orderId();
  const del = delivery() === 'delivery';
  const row = {
    orderId: savedId, eventDate: $('date').value, time: $('time').value,
    name: $('name').value.trim(), phone: $('phone').value.trim(),
    delivery: del ? 'Delivery' : 'Pick up', address: del ? $('address').value.trim() : '',
    quantity: state.qty, flavors: orderLines().join(', '),
    boxes: boxes().map((b, i) => `Box ${i + 1}: ${boxLabel(b)} (${money(b.price)})`).join(' | '),
    wrapper: wrapText(), cups: state.cups.join(' + '), theme: $('theme').value.trim(),
    payment: payment(),
    subtotal: subtotal(), deliveryFee: del ? CONFIG.deliveryFee : 0, total: total(),
  };
  try {
    fetch(CONFIG.sheetUrl, { method: 'POST', mode: 'no-cors', keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(row) }).catch(() => {});
  } catch { /* saving must never block the order */ }
}
['wa', 'sms'].forEach((id) => $(id).addEventListener('click', saveOrder));
document.querySelector('.send a[href*="ig.me"]').addEventListener('click', saveOrder);
function orderLines() {
  return ALL.filter((f) => state.picks[f]).map((f) => `${state.picks[f] * CONFIG.perFlavor} ${f}`);
}
function orderText() {
  const del = delivery() === 'delivery';
  return [
    `Hi Miss K Sweets! New order #${orderId()}:`,
    '',
    `Name: ${$('name').value.trim()}`,
    `Phone: ${$('phone').value.trim()}`,
    `Order: ${state.qty} brigadeiros — ${orderLines().join(', ')}`,
    ...boxes().map((b, i) => `Box ${i + 1}: ${boxLabel(b)} — ${money(b.price)}`),
    `Petal wrapper: ${wrapText()}`,
    `Brigadeiro cup: ${state.cups.join(' + ')}`,
    `Date: ${niceDate($('date').value)}`,
    del ? `Address: ${$('address').value.trim()}` : null,
    `Time: ${niceTime($('time').value)}`,
    `Theme party/color: ${$('theme').value.trim() || '—'}`,
    `Delivery Option: ${del ? `Delivery ${money(CONFIG.deliveryFee)} (North Austin)` : 'Pick up in Manor, TX'}`,
    `Total: ${money(total())}${del ? ` (brigadeiros ${money(subtotal())} + delivery ${money(CONFIG.deliveryFee)})` : ''}`,
    `Payment: ${payment()}`,
  ].filter((l) => l !== null).join('\n');
}
function renderReview() {
  const del = delivery() === 'delivery';
  const rows = [
    ['Order #', esc(orderId())],
    ['Name', esc($('name').value.trim())],
    ['Phone', esc($('phone').value.trim())],
    ['Order', `${state.qty} brigadeiros<ul>${orderLines().map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`],
    ['Boxes', `<ul>${boxes().map((b, i) => `<li>Box ${i + 1}: ${esc(boxLabel(b))} · ${money(b.price)}</li>`).join('')}</ul>`],
    ['Wrapper', esc(wrapText())],
    ['Cup', esc(state.cups.join(' + '))],
    ['Date', esc(niceDate($('date').value))],
    ['Time', esc(niceTime($('time').value))],
    ['Theme', esc($('theme').value.trim() || '—')],
    ['Delivery', del ? `Delivery · ${money(CONFIG.deliveryFee)}<br>${esc($('address').value.trim())}` : 'Pick up in Manor, TX'],
    ['Total', `<b>${money(total())}</b>${del ? `<br><small>Brigadeiros ${money(subtotal())} + delivery ${money(CONFIG.deliveryFee)}</small>` : ''}`],
    ['Payment', esc(payment())],
  ];
  $('sum').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  $('sms').href = `sms:${CONFIG.phone}?&body=${encodeURIComponent(orderText())}`;
  $('wa').href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(orderText())}`;
}
$('copy').addEventListener('click', async () => {
  saveOrder();
  try { await navigator.clipboard.writeText(orderText()); $('toast').textContent = 'Order copied! Paste it in a text or Instagram message.'; }
  catch { $('toast').textContent = 'Could not copy automatically — please select the summary and copy it.'; }
});

// ---- validation
function validate(step) {
  document.querySelectorAll('.bad').forEach((el) => el.classList.remove('bad'));
  if (step === 0) {
    const need = ['name', 'phone', 'date', 'time'];
    if (delivery() === 'delivery') need.push('address');
    const missing = need.filter((id) => !$(id).value.trim());
    missing.forEach((id) => $(id).classList.add('bad'));
    if (missing.length) { $(missing[0]).focus(); return 'Please fill in the highlighted fields.'; }
    if ($('phone').value.replace(/\D/g, '').length < 10) { $('phone').classList.add('bad'); return 'Please enter a valid phone number.'; }
    if ($('date').value < $('date').min) { $('date').classList.add('bad'); return 'Please choose a future date.'; }
  }
  if (step === 2 && used() < blocks()) return `Please choose flavors for all ${state.qty} brigadeiros.`;
  if (step === 3 && ((!state.wraps.length && !$('wrapOther').value.trim()) || !state.cups.length)) return 'Please pick a color for the petal wrapper and for the cup.';
  return '';
}

// ---- navigation
function go(n) {
  state.step = n;
  sections.forEach((s, i) => { s.hidden = i !== n; });
  stepDots.forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); });
  $('back').style.visibility = n === 0 ? 'hidden' : 'visible';
  $('next').hidden = n === sections.length - 1;
  $('err').textContent = ''; $('toast').textContent = '';
  if (n === 1) renderQty();
  if (n === 2) renderFlavors();
  if (n === 3) renderWraps();
  if (n === 4) renderReview();
  $('steps').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('next').addEventListener('click', () => {
  const msg = validate(state.step);
  $('err').textContent = msg;
  if (!msg) go(state.step + 1);
});
$('back').addEventListener('click', () => go(state.step - 1));
$('form').addEventListener('submit', (e) => e.preventDefault());

go(0);
}
