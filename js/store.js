// ============================================================
// Shared store logic: cart + calculations + helpers
// ============================================================
const CART_KEY = "roseta_cart_v1";
const ORDER_KEY = "roseta_last_order";

/* ---------- Safe storage ----------
   Some browsers block localStorage completely (private mode, "block all
   cookies", some in-app browsers) and writing to it throws. Reading and
   writing therefore go through these helpers: localStorage first, then
   sessionStorage, then memory for this page only. Nothing in the store
   should ever break because storage is unavailable. */
const memoryStore = {};
function storageGet(key) {
  try { const v = localStorage.getItem(key); if (v !== null) return v; } catch (e) {}
  try { const v = sessionStorage.getItem(key); if (v !== null) return v; } catch (e) {}
  return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
}
function storageSet(key, value) {
  memoryStore[key] = value;
  try { localStorage.setItem(key, value); return true; } catch (e) {}
  try { sessionStorage.setItem(key, value); return true; } catch (e) {}
  return false;   // storage is blocked: the caller carries the value another way
}

/* ---------- Cart (saved in the customer's browser) ---------- */
function getCart() {
  try { return JSON.parse(storageGet(CART_KEY)) || []; }
  catch (e) { return []; }
}
function saveCart(cart) {
  storageSet(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}
function addToCart(item) {
  const cart = getCart();
  const found = cart.find(i => i.id === item.id && i.color === item.color && i.size === item.size);
  if (found) found.qty += item.qty;
  else cart.push(item);
  saveCart(cart);
}
function setQty(index, qty) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty = Math.max(1, qty);
  saveCart(cart);
}
function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
}
function clearCart() { saveCart([]); }

/* ---------- Last order (written by checkout, read by the success page) ---------- */
function getOrder() {
  try {
    const raw = storageGet(ORDER_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}

/* ---------- Calculations ---------- */
function findProduct(id) { return PRODUCTS.find(p => p.id === id); }
function cartCount() { return getCart().reduce((s, i) => s + i.qty, 0); }
function cartSubtotal() { return getCart().reduce((s, i) => s + i.price * i.qty, 0); }
function depositOf(subtotal) {
  return Math.ceil(subtotal * (STORE_CONFIG.depositPercent / 100));
}
function shippingFor(gov) {
  const g = SHIPPING.find(s => s.gov === gov);
  return g ? g.fee : null;
}
function money(n) { return n.toLocaleString("en-EG") + " " + STORE_CONFIG.currency; }
function waLink(text) {
  return "https://wa.me/" + STORE_CONFIG.whatsappNumber + "?text=" + encodeURIComponent(text);
}

/* ---------- Cart count badge in the header ---------- */
function updateCartBadge() {
  const n = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach(el => {
    el.textContent = n;
    el.style.display = n > 0 ? "inline-flex" : "none";
  });
}

/* ---------- Mobile menu ---------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  const t = document.getElementById("navToggle");
  const nav = document.getElementById("nav");
  if (t && nav) t.addEventListener("click", () => nav.classList.toggle("open"));
});

/* ---------- Preview mode: ?demo=1 seeds demo items into an empty cart ---------- */
if (new URLSearchParams(location.search).get("demo") === "1" && getCart().length === 0) {
  saveCart([
    { id: "rose-garden", name: "Rose Garden Candle", color: "Pink", size: "Medium", qty: 1, price: 300, image: "images/rose-field.jpg" },
    { id: "heart-bubbles", name: "Pink Hearts Candle", color: "Pink", size: "Small", qty: 2, price: 250, image: "images/heart.jpg" },
  ]);
}
