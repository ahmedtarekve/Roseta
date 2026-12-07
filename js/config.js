// ============================================================
// Roseta store settings — everything you need to change lives here
// ============================================================
const STORE_CONFIG = {
  brandName: "Roseta",
  currency: "EGP",

  // ⚠️ Must change before launch: WhatsApp number in international format
  // with no + and no spaces, e.g. 201012345678
  whatsappNumber: "201125890190",

  // ⚠️ Must change: the InstaPay account that receives the deposit
  instapayHandle: "01125890190",

  // ⚠️ Must change: mobile wallet number (Vodafone Cash / Orange Cash / e& Cash)
  walletNumber: "01125890190",

  // Required deposit percent at order time (of the products total, excluding shipping)
  depositPercent: 50,

  // Approximate delivery time shown to the customer
  deliveryTime: "2 to 5 business days",

  social: {
    instagram: "https://www.instagram.com/roseta_eg",
    tiktok: "https://www.tiktok.com/@roseta881",
    facebook: "https://www.facebook.com/share/g/1AMXTy5W2g/",
  },

  // Optional: if you want an email with every order, create a free account at
  // web3forms.com and put the key here. Leave it empty if you don't want it.
  web3formsKey: "",
};
