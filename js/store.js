// ============================================================
// Shared store logic: cart + calculations + helpers
// ============================================================
const CART_KEY = "roseta_cart_v1";
const ORDER_KEY = "roseta_last_order";

/* ---------- Cart (saved in the customer's browser) ---------- */
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch (e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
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
