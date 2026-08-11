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

  function getAllProducts() {
    const cards = document.querySelectorAll(".product-card");
    const products = [];
    cards.forEach(card => {
      products.push({
        id: card.dataset.id,
        name: card.dataset.name,
        price: parseFloat(card.dataset.price),
        cat: card.dataset.cat,
        img: card.querySelector(".product-media img, .product-media svg")
      });
    });
    return products;
  }

  function renderSearchResults(query) {
    const products = getAllProducts();
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6);

    if (filtered.length === 0) {
      searchResults.innerHTML = '<div class="search-result-empty">No products found</div>';
      return;
    }

    searchResults.innerHTML = filtered.map(p => `
      <a href="product.html?id=${p.id}" class="search-result-item">
        ${p.img ? p.img.outerHTML.replace(/width="\d+"/, 'width="40"').replace(/height="\d+"/, 'height="40"') : ''}
        <div class="search-result-info">
          <span class="search-result-name">${p.name}</span>
          <span class="search-result-price">৳${Math.round(p.price).toLocaleString()}</span>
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
      const productsSection = document.getElementById("products");
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: "smooth" });
      }
      const filterBtn = document.querySelector(`.filter-btn[data-filter="${cat}"]`);
      if (filterBtn) filterBtn.click();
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

  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ================= ADMIN CUSTOM PRODUCTS ================= */
  const PRODUCTS_KEY = "sgi_products";

  function getCustomProducts() {
    try {
      const data = JSON.parse(localStorage.getItem(PRODUCTS_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  (function renderCustomProducts() {
    const products = getCustomProducts();
    if (products.length === 0) return;
    const grid = document.querySelector(".product-grid");
    if (!grid) return;
    const cards = products.map((p) => SGI.cardHTML(p)).join("");
    grid.insertAdjacentHTML("beforeend", cards);
  })();

  const filterBtns = document.querySelectorAll(".filter-btn");
  const filterSearch = document.getElementById("filterSearch");
  const productCards = document.querySelectorAll(".product-card");

  let currentCategory = "all";
  let currentSearch = "";

  function applyFilters() {
    productCards.forEach((card) => {
      const catMatch = currentCategory === "all" || card.dataset.cat === currentCategory;
      const name = (card.dataset.name || "").toLowerCase();
      const searchMatch = name.includes(currentSearch);
      card.classList.toggle("hidden", !(catMatch && searchMatch));
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.filter;
      applyFilters();
    });
  });

  filterSearch?.addEventListener("input", (e) => {
    currentSearch = e.target.value.toLowerCase().trim();
    applyFilters();
  });

  const ctaForm = document.getElementById("ctaForm");
  const formNote = document.getElementById("formNote");
  ctaForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = ctaForm.querySelector("input").value;
    if (!email) return;
    formNote.hidden = false;
    ctaForm.reset();
    formNote.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* ================= CART ================= */
  const CART_KEY = "sgi_cart";
  const ORDERS_KEY = "sgi_orders";

  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartItems = document.getElementById("cartItems");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartFooter = document.getElementById("cartFooter");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const cartBadge = document.getElementById("cartBadge");
  const cartBtn = document.getElementById("cartBtn");
  const cartClose = document.getElementById("cartClose");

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

  const toast = document.getElementById("toast");

  const DELIVERY_FEES = { inside: 80, outside: 120 };
  let deliveryFee = DELIVERY_FEES.inside;

  let cart = loadCart();
  let toastTimer = null;

  function loadCart() {
    try {
      const data = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function findProduct(id) {
    return document.querySelector(`.product-card[data-id="${id}"]`);
  }

  function formatMoney(n) {
    return "৳" + Math.round(Number(n)).toLocaleString("en-US");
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

  function renderCart() {
    cartItems.innerHTML = "";
    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        `<div class="cart-item-info">` +
        `<span class="cart-item-name">${item.name}</span>` +
        `<span class="cart-item-price">${formatMoney(item.price)}</span>` +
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
    cartSubtotal.textContent = formatMoney(subtotal());
    updateBadge();
  }

  function addToCart(id, openCartAfter) {
    const product = findProduct(id);
    if (!product) return;
    const name = product.dataset.name;
    const price = parseFloat(product.dataset.price);
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, name, price, qty: 1 });
    saveCart();
    renderCart();
    showToast(`${name} added to cart`);
    if (openCartAfter) openCart();
  }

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
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== id);
    }
    saveCart();
    renderCart();
  }

  function removeItem(id) {
    cart = cart.filter((i) => i.id !== id);
    saveCart();
    renderCart();
  }

  document.querySelectorAll("[data-add-to-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(btn.closest(".product-card").dataset.id, false);
    });
  });

  document.querySelectorAll("[data-buy-now]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(btn.closest(".product-card").dataset.id, true);
    });
  });

  document.addEventListener("sgi:addtocart", (e) => {
    const d = e.detail || {};
    const existing = cart.find((item) => item.id === d.id);
    if (existing) existing.qty += 1;
    else cart.push({ id: d.id, name: d.name, price: Number(d.price), qty: 1 });
    saveCart();
    renderCart();
    showToast(`${d.name} added to cart`);
  });

  cartBtn.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
  cartEmpty.querySelector("#cartEmptyShop").addEventListener("click", closeCart);

  cartItems.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-qty-inc]");
    const dec = e.target.closest("[data-qty-dec]");
    const rem = e.target.closest("[data-remove]");
    if (inc) changeQty(inc.dataset.qtyInc, 1);
    else if (dec) changeQty(dec.dataset.qtyDec, -1);
    else if (rem) removeItem(rem.dataset.remove);
  });

  /* ================= CHECKOUT ================= */
  function currentDeliveryArea() {
    return document.querySelector('input[name="delivery"]:checked').value;
  }

  function renderOrderSummary() {
    const area = currentDeliveryArea();
    const fee = DELIVERY_FEES[area];
    const rows = cart
      .map(
        (item) =>
          `<div class="order-row"><span>${item.name} × ${item.qty}</span><span>${formatMoney(item.price * item.qty)}</span></div>`
      )
      .join("");
    orderSummary.innerHTML =
      rows +
      `<div class="order-row"><span>Delivery (${area === "inside" ? "Inside Dhaka" : "Outside Dhaka"})</span><span>৳${fee}</span></div>` +
      `<div class="order-row order-total"><span>Total to pay</span><strong>${formatMoney(subtotal() + fee)}</strong></div>`;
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
    const user = currentUser();
    if (user) {
      const full = getUserByPhone(user.phone) || user;
      document.getElementById("bkashPhone").value = user.phone;
      document.getElementById("codPhone").value = user.phone;
      if (full.shippingAddress) {
        document.getElementById("codAddress").value = full.shippingAddress;
      }
    }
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
    const user = currentUser();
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
    if (user) {
      order.account = user.phone;
      order.customerName = user.name;
    }

    try {
      const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
      orders.push(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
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
    closeAccount();
    closeProfile();
    ordersModal.hidden = true;
    document.body.style.overflow = "";
  });

  /* ================= ACCOUNT ================= */
  const USERS_KEY = "sgi_users";
  const SESSION_KEY = "sgi_session";

  const accountBtn = document.getElementById("accountBtn");
  const accountModal = document.getElementById("accountModal");
  const accountClose = document.getElementById("accountClose");
  const accountTabs = document.getElementById("accountTabs");
  const accountAuth = document.getElementById("accountAuth");
  const accountMenu = document.getElementById("accountMenu");
  const accountName = document.getElementById("accountName");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginError = document.getElementById("loginError");
  const regError = document.getElementById("regError");
  const logoutBtn = document.getElementById("logoutBtn");
  const myOrdersBtn = document.getElementById("myOrdersBtn");
  const ordersModal = document.getElementById("ordersModal");
  const ordersClose = document.getElementById("ordersClose");
  const myOrdersList = document.getElementById("myOrdersList");
  const profileBtn = document.getElementById("profileBtn");
  const profileModal = document.getElementById("profileModal");
  const profileClose = document.getElementById("profileClose");
  const profileForm = document.getElementById("profileForm");
  const passForm = document.getElementById("passForm");
  const passError = document.getElementById("passError");
  const passSuccess = document.getElementById("passSuccess");

  function getUsers() {
    try {
      const data = JSON.parse(localStorage.getItem(USERS_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function hashPassword(pw) {
    let h = 5381;
    for (let i = 0; i < pw.length; i++) h = (h * 33) ^ pw.charCodeAt(i);
    return (h >>> 0).toString(36);
  }

  function currentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
    } catch {
      return null;
    }
  }

  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getUserByPhone(phone) {
    return getUsers().find((u) => u.phone === phone) || null;
  }

  function showAuthTab(name) {
    accountTabs.querySelectorAll(".tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === name);
    });
    loginForm.hidden = name !== "login";
    registerForm.hidden = name !== "register";
    loginError.hidden = true;
    regError.hidden = true;
  }

  function updateAccountUI() {
    const user = currentUser();
    accountAuth.hidden = !!user;
    accountMenu.hidden = !user;
    if (user) accountName.textContent = user.name;
  }

  function openAccount() {
    if (currentUser()) {
      updateAccountUI();
    } else {
      updateAccountUI();
      showAuthTab("login");
    }
    accountModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeAccount() {
    accountModal.hidden = true;
    document.body.style.overflow = "";
  }

  accountBtn.addEventListener("click", openAccount);
  accountClose.addEventListener("click", closeAccount);
  accountModal.addEventListener("click", (e) => {
    if (e.target === accountModal) closeAccount();
  });

  accountTabs.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      showAuthTab(tab.dataset.tab);
    });
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = document.getElementById("loginPhone").value.trim();
    const password = document.getElementById("loginPassword").value;
    const user = getUsers().find(
      (u) => u.phone === phone && u.pass === hashPassword(password)
    );
    if (!user) {
      loginError.hidden = false;
      return;
    }
    setSession({ name: user.name, phone: user.phone });
    updateAccountUI();
    showToast(`Welcome back, ${user.name}!`);
  });

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const password = document.getElementById("regPassword").value;

    if (!name) {
      showToast("Please enter your name");
      return;
    }
    if (!/^01\d{9}$/.test(phone)) {
      showToast("Enter a valid 11-digit phone number");
      return;
    }
    if (password.length < 6) {
      showToast("Password must be at least 6 characters");
      return;
    }
    const users = getUsers();
    if (users.some((u) => u.phone === phone)) {
      regError.textContent = "An account already exists with this phone number.";
      regError.hidden = false;
      return;
    }
    users.push({ name, phone, pass: hashPassword(password), createdAt: new Date().toISOString() });
    saveUsers(users);
    setSession({ name, phone });
    updateAccountUI();
    showToast(`Account created. Welcome, ${name}!`);
  });

  logoutBtn.addEventListener("click", () => {
    clearSession();
    updateAccountUI();
    showToast("Logged out");
  });

  function statusClass(status) {
    return "status-" + String(status || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }

  function renderMyOrders() {
    const user = currentUser();
    if (!user) return;
    let orders = [];
    try {
      orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    } catch {
      orders = [];
    }
    const mine = orders.filter(
      (o) => o.account === user.phone || o.phone === user.phone
    );

    if (mine.length === 0) {
      myOrdersList.innerHTML = `<p class="no-orders">You have no orders yet.</p>`;
      return;
    }

    myOrdersList.innerHTML = mine
      .map((o) => {
        const items = (o.items || [])
          .map((it) => `${it.name} × ${it.qty}`)
          .join(", ");
        const date = o.placedAt ? new Date(o.placedAt).toLocaleString() : "—";
        return `
          <article class="order-card">
            <div class="order-card-head">
              <div>
                <strong class="order-id">${o.id}</strong>
                <span class="order-date">${date}</span>
              </div>
              <span class="status ${statusClass(o.status)}">${o.status}</span>
            </div>
            <div class="order-grid">
              <div class="order-cell"><span>Items</span><strong>${items}</strong></div>
              <div class="order-cell"><span>Payment</span><strong>${o.payment}</strong></div>
              <div class="order-cell"><span>Total</span><strong>${formatMoney(o.total)}</strong></div>
            </div>
            <div class="order-actions">
              <a class="btn btn-sm btn-cart" href="track.html?order=${encodeURIComponent(o.id)}&phone=${encodeURIComponent(o.phone || "")}" target="_blank" rel="noopener">Track</a>
            </div>
          </article>`;
      })
      .join("");
  }

  myOrdersBtn.addEventListener("click", () => {
    closeAccount();
    renderMyOrders();
    ordersModal.hidden = false;
    document.body.style.overflow = "hidden";
  });

  ordersClose.addEventListener("click", () => {
    ordersModal.hidden = true;
    document.body.style.overflow = "";
  });

  ordersModal.addEventListener("click", (e) => {
    if (e.target === ordersModal) {
      ordersModal.hidden = true;
      document.body.style.overflow = "";
    }
  });

  function openProfile() {
    const user = currentUser();
    if (!user) return;
    const full = getUserByPhone(user.phone) || user;
    document.getElementById("pfName").value = full.name || "";
    document.getElementById("pfPhone").value = full.phone || "";
    document.getElementById("pfEmail").value = full.email || "";
    document.getElementById("pfBilling").value = full.billingAddress || "";
    document.getElementById("pfShipping").value = full.shippingAddress || "";
    document.getElementById("pfCurrent").value = "";
    document.getElementById("pfNew").value = "";
    passError.hidden = true;
    passSuccess.hidden = true;
    closeAccount();
    profileModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProfile() {
    profileModal.hidden = true;
    document.body.style.overflow = "";
  }

  profileBtn.addEventListener("click", openProfile);
  profileClose.addEventListener("click", closeProfile);
  profileModal.addEventListener("click", (e) => {
    if (e.target === profileModal) closeProfile();
  });

  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = currentUser();
    if (!user) return;
    const users = getUsers();
    const idx = users.findIndex((u) => u.phone === user.phone);
    if (idx === -1) return;
    users[idx].name = document.getElementById("pfName").value.trim();
    users[idx].email = document.getElementById("pfEmail").value.trim();
    users[idx].billingAddress = document.getElementById("pfBilling").value.trim();
    users[idx].shippingAddress = document.getElementById("pfShipping").value.trim();
    saveUsers(users);
    setSession({ name: users[idx].name, phone: users[idx].phone, email: users[idx].email });
    updateAccountUI();
    showToast("Profile saved");
  });

  passForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = currentUser();
    if (!user) return;
    const users = getUsers();
    const idx = users.findIndex((u) => u.phone === user.phone);
    if (idx === -1) return;
    const current = document.getElementById("pfCurrent").value;
    const next = document.getElementById("pfNew").value;
    if (hashPassword(current) !== users[idx].pass) {
      passSuccess.hidden = true;
      passError.hidden = false;
      return;
    }
    users[idx].pass = hashPassword(next);
    saveUsers(users);
    passError.hidden = true;
    passSuccess.hidden = false;
    document.getElementById("pfCurrent").value = "";
    document.getElementById("pfNew").value = "";
    showToast("Password updated");
  });

  document.querySelectorAll(".pass-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.eye);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.classList.toggle("on", show);
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });

  updateAccountUI();

  renderCart();
});
