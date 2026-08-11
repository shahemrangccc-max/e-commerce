document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const backToTop = document.getElementById("backToTop");

  navbar.scrollHandler = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
    backToTop.classList.toggle("visible", window.scrollY > 500);
  };
  window.addEventListener("scroll", navbar.scrollHandler, { passive: true });
  navbar.scrollHandler();

  navToggle.addEventListener("click", () => {
    navToggle.classList.toggle("active");
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.classList.remove("active");
      navLinks.classList.remove("open");
    });
  });

  /* ================= NAV SEARCH ================= */
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  let searchDebounce = null;

  function renderSearchResults(query) {
    const products = SGI.getProducts();
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6);

    if (filtered.length === 0) {
      searchResults.innerHTML = '<div class="search-result-empty">No products found</div>';
      return;
    }

    searchResults.innerHTML = filtered.map(p => `
      <a href="product.html?id=${p.id}" class="search-result-item">
        ${SGI.mediaHTML(p).replace(/width="\d+"/, 'width="40"').replace(/height="\d+"/, 'height="40"')}
        <div class="search-result-info">
          <span class="search-result-name">${SGI.escapeHtml(p.name)}</span>
          <span class="search-result-price">${SGI.formatMoney(p.price)}</span>
        </div>
      </a>
    `).join("");
  }

  searchInput?.addEventListener("input", (e) => {
    const query = e.target.value.trim();
    clearTimeout(searchDebounce);
    if (query.length < 2) {
      searchResults.hidden = true;
      return;
    }
    searchDebounce = setTimeout(() => {
      renderSearchResults(query);
      searchResults.hidden = false;
    }, 150);
  });

  searchInput?.addEventListener("focus", () => {
    if (searchInput.value.trim().length >= 2) {
      renderSearchResults(searchInput.value.trim());
      searchResults.hidden = false;
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-search")) {
      searchResults.hidden = true;
    }
  });

  /* ================= NAV CATEGORY ================= */
  const categoryBtn = document.getElementById("categoryBtn");
  const categoryDropdown = document.getElementById("categoryDropdown");

  categoryBtn?.addEventListener("click", () => {
    const expanded = categoryBtn.getAttribute("aria-expanded") === "true";
    categoryBtn.setAttribute("aria-expanded", !expanded);
    categoryDropdown.hidden = expanded;
  });

  categoryDropdown?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const cat = link.dataset.cat;
      window.location.href = `index.html#products`;
      setTimeout(() => {
        const filterBtn = document.querySelector(`.filter-btn[data-filter="${cat}"]`);
        if (filterBtn) filterBtn.click();
      }, 100);
      categoryDropdown.hidden = true;
      categoryBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-category")) {
      categoryDropdown.hidden = true;
      categoryBtn?.setAttribute("aria-expanded", "false");
    }
  });

  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => (toast.hidden = true), 300);
    }, 2200);
  }

  const money = SGI.formatMoney;

  /* ================= LOAD PRODUCT ================= */
  const id = new URLSearchParams(window.location.search).get("id");
  const product = id ? SGI.getProduct(id) : null;

  const pdp = document.getElementById("pdp");
  const pdpDetails = document.getElementById("pdpDetails");
  const pdpRelated = document.getElementById("pdpRelated");
  const pdpNotFound = document.getElementById("pdpNotFound");

  if (!product) {
    pdpNotFound.hidden = false;
    document.getElementById("pdpNotFound").classList.remove("hidden");
    return;
  }

  /* ================= RENDER PRODUCT ================= */
  document.title = `${product.name} — Smart Gadget Item`;

  const crumbCat = document.getElementById("crumbCat");
  crumbCat.textContent = (product.tag || product.cat || "Products").charAt(0).toUpperCase() +
    (product.tag || product.cat || "Products").slice(1);
  document.getElementById("crumbName").textContent = product.name;

  document.getElementById("pdpMedia").innerHTML = SGI.mediaHTML(product);
  if (product.image) {
    document.getElementById("pdpMedia").querySelector("img").classList.add("product-img");
  }

  const badge = document.getElementById("pdpBadge");
  if (product.badge) {
    badge.textContent = product.badge;
    badge.hidden = false;
  }

  document.getElementById("pdpTag").textContent = product.tag || "New Arrival";
  document.getElementById("pdpName").textContent = product.name;

  const oldPrice = product.oldPrice || Math.ceil(Number(product.price) * 1.18);
  const savePct = Math.round((1 - Number(product.price) / oldPrice) * 100);
  const priceHtml =
    `<span>${money(product.price)}</span>` +
    (savePct >= 5 ? `<span class="price-old">${money(oldPrice)}</span>` : "") +
    (savePct >= 5 ? `<span class="price-save">-${savePct}%</span>` : "");
  document.getElementById("pdpPrice").innerHTML = priceHtml;

  document.getElementById("pdpDesc").textContent = product.desc || "";

  const features = Array.isArray(product.features) ? product.features : [];
  document.getElementById("pdpFeatures").innerHTML = features
    .map((f) => `<li>${SGI.escapeHtml(f)}</li>`)
    .join("");

  const longDesc = document.getElementById("pdpLongDesc");
  longDesc.textContent =
    product.longDesc ||
    (product.desc || "") +
      " This device is quality-checked before dispatch and covered by our 1-year warranty. Order today and enjoy fast delivery across the country.";

  const box = Array.isArray(product.box) ? product.box : [];
  const pdpBox = document.getElementById("pdpBox");
  if (box.length) {
    document.getElementById("pdpBoxList").innerHTML = box
      .map((b) => `<li>${SGI.escapeHtml(b)}</li>`)
      .join("");
    pdpBox.hidden = false;
  }

  const specs = product.specs && typeof product.specs === "object" ? product.specs : {};
  const specKeys = Object.keys(specs);
  if (specKeys.length) {
    document.getElementById("pdpSpecs").innerHTML = specKeys
      .map((k) => `<tr><th>${SGI.escapeHtml(k)}</th><td>${SGI.escapeHtml(specs[k])}</td></tr>`)
      .join("");
  } else {
    pdpDetails.classList.add("no-specs");
    pdpDetails.querySelector(".pdp-detail-block:nth-child(2)").style.display = "none";
  }

  pdp.hidden = false;
  pdpDetails.hidden = false;

  /* ================= QUANTITY ================= */
  let qty = 1;
  const qtyVal = document.getElementById("qtyVal");

  document.getElementById("qtyDec").addEventListener("click", () => {
    if (qty > 1) qty--;
    qtyVal.textContent = qty;
  });
  document.getElementById("qtyInc").addEventListener("click", () => {
    if (qty < 10) qty++;
    qtyVal.textContent = qty;
  });

  /* ================= CART ================= */
  const CART_KEY = "sgi_cart";
  const ORDERS_KEY = "sgi_orders";
  const DELIVERY_FEES = { inside: 80, outside: 120 };
  let deliveryFee = DELIVERY_FEES.inside;

  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartItems = document.getElementById("cartItems");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartFooter = document.getElementById("cartFooter");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const cartBadge = document.getElementById("cartBadge");
  const cartBtn = document.getElementById("cartBtn");
  const cartClose = document.getElementById("cartClose");

  let cart = loadCart();

  function loadCart() {
    try {
      const data = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function totalCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function subtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function updateBadge() {
    const count = totalCount();
    cartBadge.hidden = count === 0;
    cartBadge.textContent = count;
  }

  function renderCart() {
    cartItems.innerHTML = "";
    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        `<div class="cart-item-info">` +
        `<span class="cart-item-name">${item.name}</span>` +
        `<span class="cart-item-price">${money(item.price)}</span>` +
        `</div>` +
        `<div class="cart-item-controls">` +
        `<button class="qty-btn" data-qty-dec="${item.id}" aria-label="Decrease quantity">−</button>` +
        `<span class="qty-val">${item.qty}</span>` +
        `<button class="qty-btn" data-qty-inc="${item.id}" aria-label="Increase quantity">+</button>` +
        `<button class="remove-btn" data-remove="${item.id}" aria-label="Remove item">✕</button>` +
        `</div>`;
      cartItems.appendChild(row);
    });

    const isEmpty = cart.length === 0;
    cartEmpty.style.display = isEmpty ? "flex" : "none";
    cartFooter.hidden = isEmpty;
    cartSubtotal.textContent = money(subtotal());
    updateBadge();
  }

  function addToCart(id, count, openCheckoutAfter) {
    const name = product.name;
    const price = Number(product.price);
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.qty += count;
    else cart.push({ id, name, price, qty: count });
    saveCart();
    renderCart();
    showToast(`${name} added to cart`);
    if (openCheckoutAfter) openCheckout();
  }

  document.getElementById("pdpAddCart").addEventListener("click", () => {
    addToCart(product.id, qty, false);
  });

  document.getElementById("pdpBuyNow").addEventListener("click", () => {
    addToCart(product.id, qty, true);
  });

  /* ================= SHARE ================= */
  document.getElementById("pdpShare").addEventListener("click", async () => {
    const url = location.href;
    const text = `${product.name} — only ${money(product.price)} at Smart Gadget Item!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text, url });
      } catch (err) {
        if (err.name !== "AbortError") showToast("Sharing cancelled");
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      showToast("Link copied to clipboard");
    } catch {
      const el = document.createElement("textarea");
      el.value = url;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
      showToast("Link copied to clipboard");
    }
  });

  /* ================= WISHLIST ================= */
  const pdpWish = document.getElementById("pdpWish");
  if (pdpWish) {
    pdpWish.dataset.wishlist = product.id;
    if (window.SGI_WISH) SGI_WISH.refresh();
  }

  document.addEventListener("sgi:addtocart", (e) => {
    const d = e.detail || {};
    const existing = cart.find((item) => item.id === d.id);
    if (existing) existing.qty += 1;
    else cart.push({ id: d.id, name: d.name, price: d.price, qty: 1 });
    saveCart();
    renderCart();
    showToast(`${d.name} added to cart`);
  });

  function openCart() {
    renderCart();
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("show");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("show");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function changeQty(id, delta) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
    saveCart();
    renderCart();
  }

  function removeItem(id) {
    cart = cart.filter((i) => i.id !== id);
    saveCart();
    renderCart();
  }

  cartBtn.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
  document.getElementById("cartEmptyShop").addEventListener("click", closeCart);

  cartItems.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-qty-inc]");
    const dec = e.target.closest("[data-qty-dec]");
    const rem = e.target.closest("[data-remove]");
    if (inc) changeQty(inc.dataset.qtyInc, 1);
    else if (dec) changeQty(dec.dataset.qtyDec, -1);
    else if (rem) removeItem(rem.dataset.remove);
  });

  /* ================= CHECKOUT ================= */
  const checkoutModal = document.getElementById("checkoutModal");
  const checkoutView = document.getElementById("checkoutView");
  const checkoutSuccess = document.getElementById("checkoutSuccess");
  const checkoutClose = document.getElementById("checkoutClose");
  const successDone = document.getElementById("successDone");
  const successMsg = document.getElementById("successMsg");
  const successOrderId = document.getElementById("successOrderId");
  const successTrack = document.getElementById("successTrack");
  const orderSummary = document.getElementById("orderSummary");
  const bkashForm = document.getElementById("bkashForm");
  const bkashPanel = document.getElementById("bkashPanel");
  const codForm = document.getElementById("codForm");
  const codPanel = document.getElementById("codPanel");
  const deliveryOptions = document.getElementById("deliveryOptions");
  const paymentOptions = document.getElementById("paymentOptions");

  function currentDeliveryArea() {
    return document.querySelector('input[name="delivery"]:checked').value;
  }

  function renderOrderSummary() {
    const area = currentDeliveryArea();
    const fee = DELIVERY_FEES[area];
    const rows = cart
      .map(
        (item) =>
          `<div class="order-row"><span>${item.name} × ${item.qty}</span><span>${money(item.price * item.qty)}</span></div>`
      )
      .join("");
    orderSummary.innerHTML =
      rows +
      `<div class="order-row"><span>Delivery (${area === "inside" ? "Inside Dhaka" : "Outside Dhaka"})</span><span>৳${fee}</span></div>` +
      `<div class="order-row order-total"><span>Total to pay</span><strong>${money(subtotal() + fee)}</strong></div>`;
  }

  function resetCheckoutViews() {
    const selectedDelivery = document.querySelector('input[name="delivery"]:checked');
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    deliveryFee = DELIVERY_FEES[selectedDelivery.value];
    const isBkash = selectedPayment.value === "bkash";
    bkashPanel.hidden = !isBkash;
    codPanel.hidden = isBkash;
    renderOrderSummary();
  }

  function openCheckout() {
    if (cart.length === 0) return;
    closeCart();
    document.querySelector('input[name="delivery"][value="inside"]').checked = true;
    document.querySelector('input[name="payment"][value="bkash"]').checked = true;
    resetCheckoutViews();
    bkashForm.reset();
    codForm.reset();
    checkoutSuccess.hidden = true;
    checkoutView.hidden = false;
    checkoutModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCheckout() {
    checkoutModal.hidden = true;
    document.body.style.overflow = "";
  }

  function placeOrder(extra) {
    const area = currentDeliveryArea();
    const order = {
      id: "SG-" + Date.now().toString(36).toUpperCase(),
      items: cart.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })),
      subtotal: subtotal(),
      deliveryArea: area === "inside" ? "Inside Dhaka" : "Outside Dhaka",
      deliveryFee,
      total: subtotal() + deliveryFee,
      placedAt: new Date().toISOString(),
      ...extra,
    };

    try {
      const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
      orders.push(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (e) {
      /* ignore storage errors */
    }

    cart = [];
    saveCart();
    renderCart();
    successOrderId.textContent = order.id;
    successTrack.href = `track.html?order=${encodeURIComponent(order.id)}&phone=${encodeURIComponent(order.phone || "")}`;
    checkoutView.hidden = true;
    checkoutSuccess.hidden = false;
  }

  document.getElementById("checkoutBtn").addEventListener("click", openCheckout);
  checkoutClose.addEventListener("click", closeCheckout);
  successDone.addEventListener("click", closeCheckout);
  checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckout();
  });

  deliveryOptions.addEventListener("change", () => {
    deliveryFee = DELIVERY_FEES[currentDeliveryArea()];
    renderOrderSummary();
  });

  paymentOptions.addEventListener("change", () => {
    const isBkash = document.querySelector('input[name="payment"]:checked').value === "bkash";
    bkashPanel.hidden = !isBkash;
    codPanel.hidden = isBkash;
  });

  bkashForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = document.getElementById("bkashPhone").value.trim();
    const trxid = document.getElementById("bkashTrxid").value.trim();

    if (!/^01\d{9}$/.test(phone)) {
      showToast("Please enter a valid 11-digit bKash number");
      return;
    }
    if (!trxid) {
      showToast("Please enter your Transaction ID (TrxID)");
      return;
    }

    placeOrder({
      phone,
      trxid,
      payment: "bKash Personal",
      status: "pending verification",
    });
    successMsg.textContent =
      "We received your payment details. Once your bKash payment is verified, we'll confirm your order via SMS.";
  });

  codForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const address = document.getElementById("codAddress").value.trim();
    const phone = document.getElementById("codPhone").value.trim();

    if (!address) {
      showToast("Please enter your delivery address");
      return;
    }
    if (!/^01\d{9}$/.test(phone)) {
      showToast("Please enter a valid 11-digit phone number");
      return;
    }

    placeOrder({
      phone,
      address,
      payment: "Cash on Delivery",
      status: "confirmed",
    });
    successMsg.textContent =
      "Your order has been placed. We'll call you to confirm before shipping — pay in cash when your order arrives.";
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeCart();
    closeCheckout();
    document.body.style.overflow = "";
  });

  /* ================= RELATED PRODUCTS ================= */
  const all = SGI.getProducts();
  const sameCat = all.filter((p) => p.id !== product.id && p.cat === product.cat);
  const others = all.filter((p) => p.id !== product.id && p.cat !== product.cat);
  const related = sameCat.concat(others).slice(0, 4);

  if (related.length) {
    const grid = document.getElementById("relatedGrid");
    grid.innerHTML = related.map((p) => SGI.cardHTML(p)).join("");

    grid.querySelectorAll("[data-add-to-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".product-card");
        addRelatedToCart(card.dataset.id, card.dataset.name, card.dataset.price, false);
      });
    });
    grid.querySelectorAll("[data-buy-now]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".product-card");
        addRelatedToCart(card.dataset.id, card.dataset.name, card.dataset.price, true);
      });
    });

    pdpRelated.hidden = false;
  }

  function addRelatedToCart(id, name, price, openCheckoutAfter) {
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, name, price: parseFloat(price), qty: 1 });
    saveCart();
    renderCart();
    showToast(`${name} added to cart`);
    if (openCheckoutAfter) openCheckout();
  }

  renderCart();
});
