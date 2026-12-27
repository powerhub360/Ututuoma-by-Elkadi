/* ==========================================================================
   Ututuóma™ — Application Logic & Paystack Cart Template (script.js)
   Handles product rendering, cart state, Paystack checkout template,
   interactive recipe tabs, timer, navigation, newsletter, and scroll reveal.
   ========================================================================== */

// ---------- 1. Data Definitions ----------
const PRODUCTS = [
  {
    id: "pouch-500",
    name: "500g Family Pouch",
    tag: "Everyday Favorite",
    price: 2500,
    servings: "Approx. 8–10 bowls",
    desc: "Compact, resealable stand-up pouch ideal for singles, couples, and first-time tasters.",
    badgeColor: "bg-amber-gold/30 text-espresso",
  },
  {
    id: "pack-1kg",
    name: "1kg Heritage Pack",
    tag: "Most Popular",
    price: 4500,
    servings: "Approx. 18–20 bowls",
    desc: "Generous family-size pack sealed for lasting freshness and smooth, tangy mornings all week.",
    badgeColor: "bg-terracotta text-cream",
    featured: true,
  },
  {
    id: "tin-2kg",
    name: "2kg Pantry Tin",
    tag: "Best Value",
    price: 8500,
    servings: "Approx. 36–40 bowls",
    desc: "Airtight keepsake pantry tin designed for large households, gifting, and catering.",
    badgeColor: "bg-espresso text-amber-gold",
  },
];

const RECIPES = {
  classic: {
    title: "Classic Hot Pap",
    badge: "Serves 1–2",
    desc: "The timeless, comforting Nigerian breakfast—smooth, warm, and naturally tangy. Pair with akara, moimoi, or buttered bread.",
    ingredients: [
      "• 4 heaped tbsp Ututuóma™ pap",
      "• 1/2 cup cool drinking water (for mixing)",
      "• 1 1/2 cups rolling boiling water",
      "• Sugar or sweetener to taste (optional)",
    ],
    steps: [
      "Place 4 heaped tablespoons of Ututuóma™ pap into a clean, heat-safe ceramic bowl.",
      "Add 1/2 cup of cool water gradually and stir well until you get a completely smooth, milky paste.",
      "Pour rolling boiling water in a steady stream into the paste while stirring gently until it thickens.",
      "Let it rest for 2 minutes, sweeten if desired, and serve steaming hot with akara or moimoi.",
    ],
  },
  creamy: {
    title: "Creamy Milk & Honey",
    badge: "Family Favorite",
    desc: "Rich, velvety, and naturally sweetened—wonderful for kids and cozy weekend mornings.",
    ingredients: [
      "• 4 heaped tbsp Ututuóma™ pap",
      "• 1/2 cup cool water (for mixing)",
      "• 1 1/4 cups boiling water",
      "• 3 tbsp evaporated milk or powdered milk",
      "• 1–2 tbsp pure Nigerian honey",
    ],
    steps: [
      "Mix Ututuóma™ pap with cool water in your serving bowl until smooth with zero lumps.",
      "Pour in rolling boiling water slowly while stirring continuously until glossy and thick.",
      "Swirl in warm evaporated milk (or dissolved milk powder) for an extra silky body.",
      "Drizzle with pure honey right before serving and enjoy warm.",
    ],
  },
  spiced: {
    title: "Protein-Rich Spiced Pap",
    badge: "Energy Boost",
    desc: "Fortified with warm spices and roasted groundnuts or soya flour for a hearty, nourishing start.",
    ingredients: [
      "• 4 heaped tbsp Ututuóma™ pap",
      "• 1 tbsp toasted soya powder or groundnut paste",
      "• 1/4 tsp ground ginger or cinnamon",
      "• 1/2 cup cool water + 1 1/2 cups boiling water",
    ],
    steps: [
      "Blend the Ututuóma™ pap with soya powder (or groundnut paste) and warm spices in a bowl.",
      "Stir in cool water slowly to form a uniform, fragrant paste.",
      "Add boiling water in a steady stream, stirring steadily until fully gelatinized and creamy.",
      "Top with a light sprinkle of crushed roasted groundnuts and serve hot.",
    ],
  },
};

// Paystack configuration placeholder (replace with live/test public key from Paystack Dashboard)
const PAYSTACK_CONFIG = {
  publicKey: "pk_live_368cd1ad962881dfe0fa5823b7e729a33c5cce64",
  currency: "NGN",
};

const VAT_RATE = 0.075; // 7.5% VAT

// WhatsApp merchant configuration (digits only, include country code e.g. 2348012345678)
const WHATSAPP_CONFIG = {
  merchantNumber: "2349029387204",
};

function buildWhatsAppOrderUrl({ name, phone, email, items, total }) {
  const lines = [
    "Hello Elkadi Refreshers, I'd like to place an Ututuóma™ order:",
    "",
    ...items.map(
      (item) =>
        `• ${item.name} x${item.qty} (${formatNaira(item.price * item.qty)})`,
    ),
    "",
    `Estimated Subtotal: ${formatNaira(total)}`,
    `Name: ${name}`,
    `Phone/WhatsApp: ${phone}`,
  ];

  if (email) {
    lines.push(`Email: ${email}`);
  }

  const encodedText = encodeURIComponent(lines.join("\n"));
  const number = WHATSAPP_CONFIG.merchantNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodedText}`;
}

// Order Request Submission -> Opens WhatsApp with pre-filled order details
document.getElementById("orderForm").addEventListener("submit", function (e) {
  e.preventDefault();
  if (cart.length === 0) return;

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const email = document.getElementById("customerEmail")?.value.trim() || "";
  const itemsSnapshot = cart.map((item) => ({ ...item }));
  const total = getCartSubtotal();

  const waUrl = buildWhatsAppOrderUrl({
    name,
    phone,
    email,
    items: itemsSnapshot,
    total,
  });

  // Open WhatsApp in a new tab/app (popup blockers may block if triggered asynchronously)
  window.open(waUrl, "_blank", "noopener,noreferrer");

  cart = [];
  updateCartUI();
  this.reset();
  closeCart();

  showConfirmationModal(
    "WhatsApp Order Ready!",
    `We opened WhatsApp with your order for ${formatNaira(total)}. Please tap Send in WhatsApp so Elkadi Refreshers receives it.`,
  );
});

// ---------- 2. Utility Formatting ----------
const formatNaira = (amount) => "₦" + amount.toLocaleString("en-NG");

let toastTimeout;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("opacity-0", "pointer-events-none");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add("opacity-0", "pointer-events-none");
  }, 2400);
}

// ---------- 3. Render Products ----------
function renderProducts() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = PRODUCTS.map(
    (p) => `
    <div class="reveal relative bg-cream-card rounded-3xl p-7 border-2 ${p.featured ? "border-terracotta shadow-warm-lg" : "border-espresso/10 shadow-warm"} flex flex-col justify-between transition-transform hover:-translate-y-1">
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 rounded-full text-xs font-bold ${p.badgeColor}">${p.tag}</span>
          <span class="text-xs font-semibold text-espresso-mid">${p.servings}</span>
        </div>

        <!-- Stylized SVG Pack Illustration -->
        <div class="h-44 rounded-2xl bg-gradient-to-b from-cream to-cream-dark border border-espresso/10 flex items-center justify-center relative overflow-hidden">
          <svg viewBox="0 0 140 150" class="w-28 h-32 drop-shadow-md" xmlns="http://www.w3.org/2000/svg">
            <path d="M26 22C26 16 32 12 40 12H100C108 12 114 16 114 22L120 128C120 135 113 140 105 140H35C27 140 20 135 20 128L26 22Z" fill="${p.featured ? "#C44E1D" : "#FFFBF2"}" stroke="#3B2010" stroke-width="3"/>
            <rect x="26" y="24" width="88" height="8" rx="4" fill="#EBA834"/>
            <circle cx="70" cy="68" r="24" fill="#F4C453" opacity="0.9"/>
            <path d="M44 76H96C96 90 84 100 70 100C56 100 44 90 44 76Z" fill="#7A4A2B" stroke="#3B2010" stroke-width="2.5"/>
            <text x="70" y="122" text-anchor="middle" font-family="Fraunces, serif" font-weight="800" font-size="14" fill="${p.featured ? "#FFFBF2" : "#3B2010"}">Ututuóma</text>
          </svg>
        </div>

        <div>
          <h3 class="font-display font-bold text-2xl text-espresso">${p.name}</h3>
          <p class="text-sm text-espresso-mid mt-1.5 leading-relaxed">${p.desc}</p>
        </div>
      </div>

      <div class="pt-6 mt-6 border-t border-espresso/10 flex items-center justify-between gap-3">
        <div>
          <div class="text-[11px] uppercase tracking-wider font-semibold text-espresso-mid">Price</div>
          <div class="font-display font-bold text-2xl text-terracotta">${formatNaira(p.price)}</div>
        </div>
        <button type="button" onclick="addToCart('${p.id}')" class="px-5 py-3 rounded-full ${p.featured ? "bg-terracotta hover:bg-terracotta-dark text-cream" : "bg-espresso hover:bg-espresso-mid text-cream"} text-sm font-bold transition-all shadow hover:shadow-md">
          Add to Bag
        </button>
      </div>
    </div>
  `,
  ).join("");
}

// ---------- 4. Cart State & Drawer Logic ----------
let cart = [];

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
  showToast(`${product.name} added to your bag`);
}

function updateQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  }
  updateCartUI();
}

function removeItem(productId) {
  cart = cart.filter((i) => i.id !== productId);
  updateCartUI();
}

function getCartSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartVat(subtotal = getCartSubtotal()) {
  return Math.round(subtotal * VAT_RATE);
}

function getCartTotal(subtotal = getCartSubtotal()) {
  return subtotal + getCartVat(subtotal);
}

function updateCartUI() {
  const badge = document.getElementById("cartBadge");
  const itemsContainer = document.getElementById("cartItems");
  const subtotalEl = document.getElementById("cartSubtotal");
  const vatEl = document.getElementById("cartVat");
  const totalEl = document.getElementById("cartTotal");
  const submitBtn = document.getElementById("submitOrderBtn");
  const paystackBtn = document.getElementById("paystackCheckoutBtn");

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = getCartSubtotal();
  const vat = getCartVat(subtotal);
  const total = subtotal + vat;

  badge.textContent = totalCount;
  subtotalEl.textContent = formatNaira(subtotal);
  if (vatEl) vatEl.textContent = formatNaira(vat);
  if (totalEl) totalEl.textContent = formatNaira(total);
  submitBtn.disabled = cart.length === 0;
  if (paystackBtn) {
    paystackBtn.disabled = cart.length === 0;
  }

  if (cart.length === 0) {
    itemsContainer.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12 text-espresso-mid">
        <div class="w-16 h-16 rounded-full bg-cream-dark flex items-center justify-center text-2xl mb-3">🥣</div>
        <p class="font-display font-bold text-lg text-espresso">Your order bag is empty</p>
        <p class="text-sm mt-1">Select a pack from our lineup to start your morning order.</p>
      </div>
    `;
    return;
  }

  itemsContainer.innerHTML = cart
    .map(
      (item) => `
    <div class="bg-cream rounded-2xl p-4 border border-espresso/10 flex items-center justify-between gap-3">
      <div class="min-w-0">
        <div class="font-display font-bold text-espresso truncate">${item.name}</div>
        <div class="text-xs text-espresso-mid">${formatNaira(item.price)} each</div>
        <div class="flex items-center gap-2 mt-2.5">
          <button type="button" onclick="updateQty('${item.id}', -1)" class="w-7 h-7 rounded-full bg-cream-dark hover:bg-amber-gold/40 font-bold text-espresso flex items-center justify-center">−</button>
          <span class="text-sm font-bold w-5 text-center">${item.qty}</span>
          <button type="button" onclick="updateQty('${item.id}', 1)" class="w-7 h-7 rounded-full bg-cream-dark hover:bg-amber-gold/40 font-bold text-espresso flex items-center justify-center">+</button>
        </div>
      </div>
      <div class="text-right flex flex-col items-end justify-between self-stretch">
        <div class="font-bold text-terracotta text-sm">${formatNaira(item.price * item.qty)}</div>
        <button type="button" onclick="removeItem('${item.id}')" class="text-xs text-espresso-mid hover:text-terracotta underline">Remove</button>
      </div>
    </div>
  `,
    )
    .join("");
}

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

function openCart() {
  cartOverlay.classList.remove("hidden");
  cartDrawer.classList.remove("translate-x-full");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartOverlay.classList.add("hidden");
  cartDrawer.classList.add("translate-x-full");
  document.body.style.overflow = "";
}

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

function showConfirmationModal(title, message) {
  document.querySelector("#confirmModal h3").textContent = title;
  document.getElementById("confirmModalText").textContent = message;
  const modal = document.getElementById("confirmModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function buildWhatsAppOrderUrl({
  name,
  phone,
  email,
  items,
  subtotal,
  vat,
  total,
}) {
  const lines = [
    "Hello Elkadi Refreshers, I'd like to place an Ututuóma™ order:",
    "",
    ...items.map(
      (item) =>
        `• ${item.name} x${item.qty} (${formatNaira(item.price * item.qty)})`,
    ),
    "",
    `Subtotal: ${formatNaira(subtotal)}`,
    `VAT (7.5%): ${formatNaira(vat)}`,
    `Total: ${formatNaira(total)}`,
    `Name: ${name}`,
    `Phone/WhatsApp: ${phone}`,
  ];

  if (email) {
    lines.push(`Email: ${email}`);
  }

  const encodedText = encodeURIComponent(lines.join("\n"));
  const number = WHATSAPP_CONFIG.merchantNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodedText}`;
}

// ---------- 4b. Paystack Cart Checkout Template ----------
function payWithPaystack() {
  if (cart.length === 0) {
    showToast("Add at least one pack to your bag first");
    return;
  }

  const nameInput = document.getElementById("customerName");
  const phoneInput = document.getElementById("customerPhone");
  const emailInput = document.getElementById("customerEmail");

  const customerName = nameInput.value.trim();
  const customerPhone = phoneInput.value.trim();
  const customerEmail = emailInput ? emailInput.value.trim() : "";

  if (!customerName || !customerPhone || !customerEmail) {
    showToast("Please fill in your name, phone, and email for Paystack");
    if (!customerName) nameInput.focus();
    else if (!customerPhone) phoneInput.focus();
    else if (emailInput) emailInput.focus();
    return;
  }

  const subtotalNaira = getCartSubtotal();
  const vatNaira = getCartVat(subtotalNaira);
  const totalNaira = subtotalNaira + vatNaira;
  const amountInKobo = totalNaira * 100; // Paystack expects amount in kobo
  const txRef = `UTU_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

  // Guard if Paystack Inline SDK is not loaded or public key is still a placeholder
  if (
    typeof PaystackPop === "undefined" ||
    PAYSTACK_CONFIG.publicKey.includes("xxxx")
  ) {
    showConfirmationModal(
      "Paystack Template Ready",
      `Template configured for ${customerName} (${customerEmail}) — Subtotal: ${formatNaira(subtotalNaira)}, VAT (7.5%): ${formatNaira(vatNaira)}, Total: ${formatNaira(totalNaira)} (Ref: ${txRef}). Replace PAYSTACK_CONFIG.publicKey in script.js with your Paystack public key to launch live/test checkout.`,
    );
    return;
  }

  const handler = PaystackPop.setup({
    key: PAYSTACK_CONFIG.publicKey,
    email: customerEmail,
    amount: amountInKobo,
    currency: PAYSTACK_CONFIG.currency,
    ref: txRef,
    metadata: {
      custom_fields: [
        {
          display_name: "Customer Name",
          variable_name: "customer_name",
          value: customerName,
        },
        {
          display_name: "Phone / WhatsApp",
          variable_name: "customer_phone",
          value: customerPhone,
        },
        {
          display_name: "Subtotal",
          variable_name: "subtotal",
          value: formatNaira(subtotalNaira),
        },
        {
          display_name: "VAT (7.5%)",
          variable_name: "vat",
          value: formatNaira(vatNaira),
        },
        {
          display_name: "Cart Items",
          variable_name: "cart_items",
          value: cart.map((i) => `${i.name} x${i.qty}`).join(", "),
        },
      ],
    },
    callback: function (response) {
      // TODO: Verify response.reference on your backend server before fulfilling order
      cart = [];
      updateCartUI();
      document.getElementById("orderForm").reset();
      closeCart();
      showConfirmationModal(
        "Payment Successful!",
        `Thank you, ${customerName}! Your Paystack payment (Ref: ${response.reference}) for ${formatNaira(totalNaira)} (incl. 7.5% VAT) was received.`,
      );
    },
    onClose: function () {
      showToast("Paystack payment window closed");
    },
  });

  handler.openIframe();
}

const paystackCheckoutBtn = document.getElementById("paystackCheckoutBtn");
if (paystackCheckoutBtn) {
  paystackCheckoutBtn.addEventListener("click", payWithPaystack);
}

// Order Request Submission -> Opens WhatsApp with pre-filled order details
document.getElementById("orderForm").addEventListener("submit", function (e) {
  e.preventDefault();
  if (cart.length === 0) return;

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const email = document.getElementById("customerEmail")?.value.trim() || "";
  const itemsSnapshot = cart.map((item) => ({ ...item }));
  const subtotal = getCartSubtotal();
  const vat = getCartVat(subtotal);
  const total = subtotal + vat;

  const waUrl = buildWhatsAppOrderUrl({
    name,
    phone,
    email,
    items: itemsSnapshot,
    subtotal,
    vat,
    total,
  });

  window.open(waUrl, "_blank", "noopener,noreferrer");

  cart = [];
  updateCartUI();
  this.reset();
  closeCart();

  showConfirmationModal(
    "WhatsApp Order Ready!",
    `We opened WhatsApp with your order for ${formatNaira(total)} (incl. 7.5% VAT). Please tap Send in WhatsApp so Elkadi Refreshers receives it.`,
  );
});

document.getElementById("closeModalBtn").addEventListener("click", () => {
  const modal = document.getElementById("confirmModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
});

// ---------- 5. Interactive Recipe Tabs ----------
function renderRecipe(key) {
  const recipe = RECIPES[key];
  if (!recipe) return;

  document.getElementById("recipeTitle").textContent = recipe.title;
  document.getElementById("recipeBadge").textContent = recipe.badge;
  document.getElementById("recipeDesc").textContent = recipe.desc;

  document.getElementById("recipeIngredients").innerHTML = recipe.ingredients
    .map((ing) => `<li>${ing}</li>`)
    .join("");

  document.getElementById("recipeSteps").innerHTML = recipe.steps
    .map(
      (step, i) => `
      <li class="flex items-start gap-4">
        <span class="w-8 h-8 rounded-full bg-terracotta text-cream font-display font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
        <p class="text-sm sm:text-base text-espresso-mid leading-relaxed">${step}</p>
      </li>
    `,
    )
    .join("");

  document.querySelectorAll(".recipe-tab").forEach((btn) => {
    if (btn.dataset.recipe === key) {
      btn.className =
        "recipe-tab px-5 py-3 rounded-full text-sm font-bold transition-all bg-terracotta text-cream shadow-warm";
    } else {
      btn.className =
        "recipe-tab px-5 py-3 rounded-full text-sm font-bold transition-all bg-cream-dark text-espresso hover:bg-amber-gold/40";
    }
  });
}

document.querySelectorAll(".recipe-tab").forEach((btn) => {
  btn.addEventListener("click", () => renderRecipe(btn.dataset.recipe));
});

// ---------- 6. Handy 2-Minute Timer ----------
let timerSeconds = 120;
let timerInterval = null;
const timerDisplay = document.getElementById("timerDisplay");
const timerToggleBtn = document.getElementById("timerToggleBtn");

function updateTimerText() {
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const secs = String(timerSeconds % 60).padStart(2, "0");
  timerDisplay.textContent = `${mins}:${secs}`;
}

timerToggleBtn.addEventListener("click", () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerToggleBtn.textContent = "Resume Timer";
  } else {
    timerToggleBtn.textContent = "Pause Timer";
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds -= 1;
        updateTimerText();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        timerToggleBtn.textContent = "Start Timer";
        showToast("Your Ututuóma™ pap is ready to enjoy!");
      }
    }, 1000);
  }
});

document.getElementById("timerResetBtn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 120;
  updateTimerText();
  timerToggleBtn.textContent = "Start Timer";
});

// ---------- 7. Mobile Navigation Toggle ----------
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const menuIconOpen = document.getElementById("menuIconOpen");
const menuIconClose = document.getElementById("menuIconClose");

mobileMenuBtn.addEventListener("click", () => {
  const isHidden = mobileMenu.classList.toggle("hidden");
  menuIconOpen.classList.toggle("hidden", !isHidden);
  menuIconClose.classList.toggle("hidden", isHidden);
});

document.querySelectorAll(".mobile-nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.add("hidden");
    menuIconOpen.classList.remove("hidden");
    menuIconClose.classList.add("hidden");
  });
});

// ---------- 8. Newsletter Inline Feedback ----------
document
  .getElementById("newsletterForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();
    const msg = document.getElementById("newsletterMsg");
    msg.textContent =
      "Welcome! You are subscribed for morning recipes and updates.";
    msg.classList.remove("hidden");
    this.reset();
  });

// ---------- 9. Scroll Reveal Animations ----------
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// ---------- 10. Initialize ----------
renderProducts();
renderRecipe("classic");
updateCartUI();
initScrollReveal();
