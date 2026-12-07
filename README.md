# Roseta Website 🌸 — Natural Scented Candles

A static site (HTML/CSS/JS) with zero dependencies and no monthly fees. It runs free on Cloudflare Pages or GitHub Pages with a custom domain.

## ⚠️ Before launch: 3 things you must edit

Open `js/config.js` and change:

1. **whatsappNumber** — WhatsApp number in international format without + (e.g. `201012345678`)
2. **instapayHandle** — the InstaPay account that receives the deposit
3. **walletNumber** — the mobile wallet number (Vodafone Cash / ...)

Until then, the WhatsApp button and payment details show placeholder numbers.

## Editing content

| What do you want to change? | File |
|---|---|
| Products (name/price/image/colors/sizes) | `js/products.js` |
| Shipping fees per governorate | `js/shipping.js` |
| WhatsApp number, InstaPay, wallet, deposit %, social links | `js/config.js` |
| Colors and design | `css/style.css` (colors at the top of the file) |

- **Changing a product price:** in `products.js` edit the `price` value (that is the price of the "Medium" size). Other sizes are calculated automatically from `delta`.
- **Product out of stock?** Set `inStock: false`... (or remove the product from the array).
- **New photo?** Drop it in the `images/` folder and put its file name in the product's `image` field.

## Current prices

All are **placeholder 300 EGP** as agreed. Update them in `products.js` when final prices are ready.

## How ordering works

1. The customer fills in: name, mobile, governorate, address (+ optional notes).
2. Shipping is calculated automatically by governorate.
3. **Deposit:** 50% of the products total (excluding shipping) is required at order time, via InstaPay or mobile wallet. The rest plus shipping is cash on delivery.
4. After confirmation, a page shows the order number + a WhatsApp button with a ready-made message containing all order details, so the order reaches you on WhatsApp.
5. Optional: an email with every order if you put a free Web3Forms key in `config.js`.

## Deployment

**Easiest (free):**
1. Upload this folder to a GitHub repo.
2. On **Cloudflare Pages** (not GitHub Pages — its terms do not allow selling): Create project → connect the repo → Deploy. Done.
3. Connect your domain from Cloudflare Pages settings (Custom domain). The detailed steps are in the plan PDF.

The same files also run on GitHub Pages if you want a quick test: Settings → Pages → main branch.

## File structure

```
roseta-site/
├── index.html      ← Home (hero, products, our story, reviews, socials, FAQ)
├── product.html    ← Product page (color/size/quantity + WhatsApp button)
├── cart.html       ← Cart
├── checkout.html   ← Checkout (details + shipping + deposit)
├── success.html    ← Order confirmation + WhatsApp button
├── css/style.css
├── js/config.js    ← ⚠️ start here
├── js/products.js  ← Products
├── js/shipping.js  ← Shipping
├── js/store.js     ← Cart logic (do not touch)
└── images/
```
