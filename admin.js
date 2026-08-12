const ORDERS_KEY = "sgi_orders";
const PRODUCTS_KEY = "sgi_products";
const USERS_KEY = "sgi_users";
const MSGS_KEY = "sgi_messages";
const ADMIN_PASSWORD = "admin123";
const SESSION_KEY = "sgi_admin_auth";

const CATEGORIES = {
  watch: "Smart Watches",
  neck: "Neckbands",
  speaker: "Speakers",
  phone: "Phones",
  buds: "Earbuds",
  headphones: "Headphones",
  powerbank: "Power Banks",
  charger: "Chargers",
  keyboard: "Keyboards",
  mouse: "Mice",
};

document.addEventListener("DOMContentLoaded", () => {
  /* ================= NAV SEARCH ================= */
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  let searchDebounce = null;

  function getAllProducts() {
    try {
      const data = JSON.parse(localStorage.getItem(PRODUCTS_KEY));
      return Array.isArray(data) ? data : [];
    } catch { return []; }
  }

  function renderSearchResults(query) {
    const customProducts = getAllProducts();
    const allProducts = (window.SGI?.DEFAULT_PRODUCTS || []).concat(customProducts);
    const filtered = allProducts.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6);

    if (filtered.length === 0) {
      searchResults.innerHTML = '<div class="search-result-empty">No products found</div>';
      return;
    }

    const catSvg = {
      watch: '<svg viewBox="0 0 40 40"><rect x="10" y="3" width="20" height="34" rx="5" fill="#1a1f33"/><rect x="12" y="9" width="16" height="24" rx="3" fill="#0e1220" stroke="#2563eb"/><circle cx="20" cy="21" r="3" fill="none" stroke="#2563eb" stroke-width="1.5"/></svg>',
      neck: '<svg viewBox="0 0 40 40"><path d="M8 20 C8 12 16 8 20 8 C24 8 32 12 32 20" fill="none" stroke="#262c44" stroke-width="2" stroke-linecap="round"/><rect x="6" y="20" width="5" height="7" rx="2" fill="#facc15"/><rect x="29" y="20" width="5" height="7" rx="2" fill="#2563eb"/></svg>',
      speaker: '<svg viewBox="0 0 40 40"><rect x="10" y="3" width="20" height="32" rx="6" fill="#1a1f33" stroke="#2563eb"/><circle cx="20" cy="17" r="7" fill="#0e1220" stroke="#ef4444"/><circle cx="20" cy="17" r="1.3" fill="#facc15"/></svg>',
      phone: '<svg viewBox="0 0 40 40"><rect x="10" y="1" width="20" height="37" rx="5" fill="#1a1f33" stroke="#ef4444"/><rect x="12" y="6" width="16" height="28" rx="2" fill="#0e1220"/></svg>'
    };

    searchResults.innerHTML = filtered.map(p => `
      <a href="product.html?id=${p.id}" class="search-result-item">
        ${p.image ? `<img class="search-result-img" src="${escapeHtml(p.image)}" alt="">` : (catSvg[p.cat] || catSvg.watch)}
        <div class="search-result-info">
          <span class="search-result-name">${escapeHtml(p.name)}</span>
          <span class="search-result-price">${money(p.price)}</span>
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

  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const loginForm = document.getElementById("loginForm");
  const loginPass = document.getElementById("loginPass");
  const loginError = document.getElementById("loginError");
  const logoutBtn = document.getElementById("logoutBtn");
  const ordersList = document.getElementById("ordersList");
  const dashboardTitle = document.getElementById("dashboardTitle");
  const adminTabs = document.querySelectorAll(".admin-tab");
  const paneOrders = document.getElementById("paneOrders");
  const paneProducts = document.getElementById("paneProducts");
  const paneCustomers = document.getElementById("paneCustomers");
  const paneBanner = document.getElementById("paneBanner");
  const customerSearch = document.getElementById("customerSearch");
  const customerList = document.getElementById("customerList");
  const paneMessages = document.getElementById("paneMessages");
  const msgSearch = document.getElementById("msgSearch");
  const messageList = document.getElementById("messageList");
  const productForm = document.getElementById("productForm");
  const adminProductList = document.getElementById("adminProductList");
  const adminProductCount = document.getElementById("adminProductCount");
  const productFormTitle = document.getElementById("productFormTitle");
  const productSubmitBtn = document.getElementById("productSubmitBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  const pfImage = document.getElementById("pfImage");
  const pfImagePreview = document.getElementById("pfImagePreview");
  const pfImageClear = document.getElementById("pfImageClear");
  const pfImageUrl = document.getElementById("pfImageUrl");

  const isAuthed = () => sessionStorage.getItem(SESSION_KEY) === "1";

  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  toastEl.hidden = true;
  document.body.appendChild(toastEl);
  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
      setTimeout(() => (toastEl.hidden = true), 300);
    }, 2200);
  }

  function showView(authed) {
    console.log("showView:", authed);
    loginView.hidden = authed;
    dashboardView.hidden = !authed;
    if (authed) {
      render();
      renderMessageBadge();
    }
  }

  // Force login view visible immediately as fallback
  loginView.hidden = false;
  dashboardView.hidden = true;

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (loginPass.value === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "1");
      loginPass.value = "";
      loginError.hidden = true;
      showView(true);
    } else {
      loginError.hidden = false;
    }
  });

  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    showView(false);
  });

  function getOrders() {
    try {
      const data = JSON.parse(localStorage.getItem(ORDERS_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  function money(n) {
    return "৳" + Math.round(Number(n) || 0).toLocaleString("en-US");
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));
  }

  function statusClass(status) {
    return "status-" + String(status || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }

  function render() {
    const orders = getOrders();

    let pending = 0;
    let confirmed = 0;
    let delivered = 0;
    let revenue = 0;
    orders.forEach((o) => {
      const st = String(o.status || "").toLowerCase();
      if (st.includes("pending")) pending++;
      else if (st === "confirmed") confirmed++;
      else if (st === "delivered") delivered++;
      if (st === "delivered") revenue += Number(o.total) || 0;
    });

    document.getElementById("statTotal").textContent = orders.length;
    document.getElementById("statPending").textContent = pending;
    document.getElementById("statConfirmed").textContent = confirmed;
    document.getElementById("statDelivered").textContent = delivered;
    document.getElementById("statRevenue").textContent = money(revenue);

    if (orders.length === 0) {
      ordersList.innerHTML = `<p class="no-orders">No orders yet.</p>`;
      return;
    }

    const options = ["pending verification", "confirmed", "shipped", "delivered", "cancelled"];

    ordersList.innerHTML = orders
      .map((o, i) => {
        const items = (o.items || [])
          .map((it) => `${escapeHtml(it.name)} × ${it.qty}`)
          .join(", ");
        const date = o.placedAt ? new Date(o.placedAt).toLocaleString() : "—";
        const statusSelect = options
          .map(
            (s) =>
              `<option value="${s}" ${String(o.status || "") === s ? "selected" : ""}>${s}</option>`
          )
          .join("");
        return `
          <article class="order-card">
            <div class="order-card-head">
              <div>
                <strong class="order-id">${escapeHtml(o.id || "SG-?")}</strong>
                <span class="order-date">${escapeHtml(date)}</span>
              </div>
              <span class="status ${statusClass(o.status)}">${escapeHtml(o.status || "unknown")}</span>
            </div>
            <div class="order-grid">
              <div class="order-cell"><span>Items</span><strong>${items || "—"}</strong></div>
              <div class="order-cell"><span>Customer</span><strong>${escapeHtml(o.customerName ? o.customerName + " · " : "")}${escapeHtml(o.phone || "—")}</strong></div>
              <div class="order-cell"><span>Payment</span><strong>${escapeHtml(o.payment || "—")}</strong></div>
              <div class="order-cell"><span>TrxID / Address</span><strong>${escapeHtml(o.trxid || o.address || "—")}</strong></div>
              <div class="order-cell"><span>Delivery</span><strong>${escapeHtml(o.deliveryArea || "—")} · ${money(o.deliveryFee)}</strong></div>
              <div class="order-cell"><span>Total</span><strong>${money(o.total)}</strong></div>
            </div>
            <div class="order-actions">
              <label class="status-field">
                <span>Status</span>
                <select class="status-select" data-idx="${i}">${statusSelect}</select>
              </label>
              <button class="delete-btn" data-del="${i}">Delete</button>
            </div>
          </article>`;
      })
      .join("");

    ordersList.querySelectorAll(".status-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        const list = getOrders();
        const order = list[Number(sel.dataset.idx)];
        if (!order) return;
        order.status = sel.value;
        saveOrders(list);
        render();
      });
    });

    ordersList.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this order?")) return;
        const list = getOrders();
        list.splice(Number(btn.dataset.del), 1);
        saveOrders(list);
        render();
      });
    });
  }

  /* ================= PRODUCTS ================= */
  const categoryIcon = (cat) => {
    const icons = {
      watch: `<svg viewBox="0 0 120 140"><rect x="35" y="10" width="50" height="120" rx="16" fill="#1a1f33"/><rect x="40" y="28" width="40" height="84" rx="10" fill="#0e1220" stroke="#2563eb"/><circle cx="60" cy="70" r="9" fill="none" stroke="#2563eb" stroke-width="2"/></svg>`,
      neck: `<svg viewBox="0 0 120 120"><path d="M25 60 C25 30 50 20 60 20 C70 20 95 30 95 60" fill="none" stroke="#262c44" stroke-width="7" stroke-linecap="round"/><rect x="18" y="61" width="14" height="22" rx="7" fill="#facc15"/><rect x="88" y="61" width="14" height="22" rx="7" fill="#2563eb"/></svg>`,
      speaker: `<svg viewBox="0 0 120 120"><rect x="30" y="10" width="60" height="95" rx="18" fill="#1a1f33" stroke="#2563eb"/><circle cx="60" cy="52" r="22" fill="#0e1220" stroke="#ef4444"/><circle cx="60" cy="52" r="4" fill="#facc15"/></svg>`,
      phone: `<svg viewBox="0 0 120 120"><rect x="30" y="4" width="60" height="112" rx="14" fill="#1a1f33" stroke="#ef4444"/><rect x="35" y="18" width="50" height="84" rx="6" fill="#0e1220"/></svg>`,
    };
    return icons[cat] || icons.watch;
  };

  function getProducts() {
    try {
      const data = JSON.parse(localStorage.getItem(PRODUCTS_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveProducts(products) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }

  let editingId = null;
  let pendingImage;

  function processImage(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const MAX = 600;
        let width = img.width;
        let height = img.height;
        if (width > MAX || height > MAX) {
          const scale = Math.min(MAX / width, MAX / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        cb(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => cb(null);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function showImagePreview(image) {
    const has = !!image;
    if (has) {
      pfImagePreview.src = image;
      pfImagePreview.hidden = false;
    } else {
      pfImagePreview.removeAttribute("src");
      pfImagePreview.hidden = true;
    }
    pfImageClear.hidden = !has;
  }

  function resetForm() {
    editingId = null;
    pendingImage = undefined;
    productForm.reset();
    pfImageUrl.value = "";
    showImagePreview(null);
    productFormTitle.textContent = "Add New Product";
    productSubmitBtn.textContent = "Add Product";
    cancelEditBtn.hidden = true;
  }

  function renderProducts() {
    const products = getProducts();
    adminProductCount.textContent = products.length;

    if (products.length === 0) {
      adminProductList.innerHTML = `<p class="no-orders">No custom products yet. Add your first product above.</p>`;
      return;
    }

    adminProductList.innerHTML = products
      .map((p, i) => {
        const cat = CATEGORIES[p.cat] || p.cat || "—";
        const media = p.image
          ? `<div class="admin-product-media"><img class="admin-product-img" src="${p.image}" alt=""></div>`
          : `<div class="admin-product-media" style="padding: 4px;">${categoryIcon(p.cat)}</div>`;
        return `
          <div class="admin-product">
            ${media}
            <div class="admin-product-info">
              <strong>${escapeHtml(p.name)}</strong>
              <span>${escapeHtml(cat)}${p.tag ? " · " + escapeHtml(p.tag) : ""}</span>
            </div>
            <span class="admin-product-price">${money(p.price)}</span>
            <div class="admin-product-btns">
              <button class="edit-btn" data-edit-product="${i}">Edit</button>
              <button class="delete-btn" data-del-product="${i}">Delete</button>
            </div>
          </div>`;
      })
      .join("");

    adminProductList.querySelectorAll("[data-del-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this product?")) return;
        const list = getProducts();
        list.splice(Number(btn.dataset.delProduct), 1);
        saveProducts(list);
        renderProducts();
      });
    });

    adminProductList.querySelectorAll("[data-edit-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const product = getProducts()[Number(btn.dataset.editProduct)];
        if (!product) return;
        editingId = product.id;
        document.getElementById("pfName").value = product.name || "";
        document.getElementById("pfCategory").value = product.cat || "watch";
        document.getElementById("pfPrice").value = product.price;
        document.getElementById("pfTag").value = product.tag || "";
        document.getElementById("pfDesc").value = product.desc || "";
        pendingImage = product.image;
        showImagePreview(pendingImage);
        pfImageUrl.value =
          product.image && !product.image.startsWith("data:") ? product.image : "";
        productFormTitle.textContent = "Edit Product";
        productSubmitBtn.textContent = "Update Product";
        cancelEditBtn.hidden = false;
        productForm.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  productForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("pfName").value.trim();
    const cat = document.getElementById("pfCategory").value;
    const price = parseFloat(document.getElementById("pfPrice").value);
    const tag = document.getElementById("pfTag").value.trim();
    const desc = document.getElementById("pfDesc").value.trim();

    if (!name || isNaN(price)) return;
    const products = getProducts();

    if (editingId) {
      const idx = products.findIndex((p) => p.id === editingId);
      if (idx !== -1) {
        products[idx].name = name;
        products[idx].cat = cat;
        products[idx].price = price;
        products[idx].tag = tag;
        products[idx].desc = desc;
        products[idx].image = pendingImage || null;
        saveProducts(products);
      }
      resetForm();
      renderProducts();
      return;
    }

    products.unshift({
      id: "prd-" + Date.now().toString(36).toUpperCase(),
      name,
      cat,
      price,
      tag,
      desc,
      image: pendingImage || null,
      addedAt: new Date().toISOString(),
    });
    saveProducts(products);
    resetForm();
    renderProducts();
  });

  pfImage.addEventListener("change", () => {
    const file = pfImage.files && pfImage.files[0];
    if (!file) return;
    processImage(file, (dataUrl) => {
      if (!dataUrl) return;
      pendingImage = dataUrl;
      showImagePreview(dataUrl);
    });
    pfImage.value = "";
    pfImageUrl.value = "";
    pfImageClear.hidden = false;
  });

  pfImageUrl.addEventListener("input", () => {
    const url = pfImageUrl.value.trim();
    if (!url) {
      pendingImage = null;
      showImagePreview(null);
      return;
    }
    if (!/^https?:\/\//i.test(url)) return;
    pendingImage = url;
    showImagePreview(url);
  });

  pfImageClear.addEventListener("click", () => {
    pendingImage = null;
    pfImage.value = "";
    pfImageUrl.value = "";
    showImagePreview(null);
  });

  cancelEditBtn.addEventListener("click", resetForm);

  /* ================= CUSTOMERS ================= */
  function getUsers() {
    try {
      const data = JSON.parse(localStorage.getItem(USERS_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function renderCustomers() {
    const users = getUsers();
    const orders = getOrders();
    const query = customerSearch.value.trim().toLowerCase();

    const perUser = users.map((u) => {
      const myOrders = orders.filter((o) => o.account === u.phone || o.phone === u.phone);
      const spent = myOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
      return { user: u, orders: myOrders, spent };
    });

    document.getElementById("custTotal").textContent = users.length;
    document.getElementById("custOrders").textContent = perUser.reduce((s, c) => s + c.orders.length, 0);
    document.getElementById("custSpend").textContent = money(
      perUser.reduce((s, c) => s + c.spent, 0)
    );

    const filtered = query
      ? perUser.filter(
          (c) =>
            (c.user.name || "").toLowerCase().includes(query) ||
            (c.user.phone || "").toLowerCase().includes(query)
        )
      : perUser;

    if (filtered.length === 0) {
      customerList.innerHTML = `<p class="no-orders">${
        users.length === 0 ? "No customers yet." : "No matching customers."
      }</p>`;
      return;
    }

    customerList.innerHTML = filtered
      .map((c) => {
        const u = c.user;
        const joined = u.createdAt
          ? new Date(u.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
          : "—";
        const count = c.orders.length;
        return `
          <article class="order-card customer-card">
            <div class="order-card-head">
              <div>
                <strong class="order-id">${escapeHtml(u.name || "—")}</strong>
                <span class="order-date">${escapeHtml(u.phone || "—")}</span>
              </div>
              <span class="customer-badge">${count} ${count === 1 ? "Order" : "Orders"}</span>
            </div>
            <div class="order-grid">
              <div class="order-cell"><span>Email</span><strong>${escapeHtml(u.email || "—")}</strong></div>
              <div class="order-cell"><span>Joined</span><strong>${joined}</strong></div>
              <div class="order-cell"><span>Billing Address</span><strong>${escapeHtml(u.billingAddress || "—")}</strong></div>
              <div class="order-cell"><span>Shipping Address</span><strong>${escapeHtml(u.shippingAddress || "—")}</strong></div>
              <div class="order-cell"><span>Total Orders</span><strong>${count}</strong></div>
              <div class="order-cell"><span>Total Spent</span><strong>${money(c.spent)}</strong></div>
            </div>
          </article>`;
      })
      .join("");
  }

  customerSearch.addEventListener("input", renderCustomers);

  /* ================= MESSAGES (live chat + complaints) ================= */
  function getMessages() {
    try {
      const data = JSON.parse(localStorage.getItem(MSGS_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveMessages(list) {
    localStorage.setItem(MSGS_KEY, JSON.stringify(list));
  }

  let msgFilter = "all";
  let msgQuery = "";

  function renderMessageBadge() {
    const newCount = getMessages().filter((m) => String(m.status || "").toLowerCase() === "new").length;
    const tab = document.querySelector('.admin-tab[data-pane="messages"]');
    if (!tab) return;
    let badge = tab.querySelector(".tab-badge");
    if (newCount > 0) {
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "tab-badge";
        tab.appendChild(badge);
      }
      badge.textContent = newCount;
    } else if (badge) {
      badge.remove();
    }
  }

  function renderMessages() {
    const list = getMessages();
    const query = msgQuery.toLowerCase();

    let total = list.length;
    let newCount = 0;
    let resolved = 0;
    list.forEach((m) => {
      const st = String(m.status || "").toLowerCase();
      if (st === "new") newCount++;
      if (st === "resolved") resolved++;
    });

    document.getElementById("msgTotal").textContent = total;
    document.getElementById("msgNew").textContent = newCount;
    document.getElementById("msgResolved").textContent = resolved;

    let filtered = list;
    if (msgFilter === "chat") filtered = filtered.filter((m) => m.type === "chat");
    else if (msgFilter === "complaint") filtered = filtered.filter((m) => m.type === "complaint");
    else if (msgFilter === "new") filtered = filtered.filter((m) => String(m.status || "").toLowerCase() === "new");
    if (query) {
      filtered = filtered.filter(
        (m) =>
          (m.name || "").toLowerCase().includes(query) ||
          (m.phone || "").toLowerCase().includes(query) ||
          (m.text || "").toLowerCase().includes(query) ||
          (m.topic || "").toLowerCase().includes(query)
      );
    }
    filtered = filtered.slice().reverse();

    if (filtered.length === 0) {
      messageList.innerHTML = `<p class="no-orders">${
        total === 0 ? "No messages yet. They will appear here when customers chat or submit a complaint." : "No matching messages."
      }</p>`;
      return;
    }

    const waNumber = "8801731277132";
    messageList.innerHTML = filtered
      .map((m, i) => {
        const isNew = String(m.status || "").toLowerCase() === "new";
        const date = m.createdAt ? new Date(m.createdAt).toLocaleString() : "—";
        const topic = m.topic ? `<span class="msg-meta"> · ${escapeHtml(m.topic)}</span>` : "";
        const name = m.name ? escapeHtml(m.name) : "Website visitor";
        const phone = m.phone ? ` · ${escapeHtml(m.phone)}` : "";
        const replyText = encodeURIComponent(
          (m.type === "complaint" ? "Re: your complaint about " + (m.topic || "") + "\n" : "Re: your message\n") +
            "Hi " + name + ", thanks for reaching out to Smart Gadget Item.\n"
        );
        return `
          <article class="msg-card ${isNew ? "is-new" : ""}">
            <div class="msg-card-head">
              <div>
                <span class="msg-type ${m.type === "complaint" ? "complaint" : "chat"}">${m.type === "complaint" ? "Complaint" : "Chat"}</span>
                <span class="msg-status ${!isNew ? "resolved" : ""}">${isNew ? "New" : "Resolved"}</span>
                <span class="msg-from">${name}${phone}</span>
                <span class="msg-meta">${escapeHtml(date)}${topic}</span>
              </div>
            </div>
            <p class="msg-text">${escapeHtml(m.text)}</p>
            <div class="msg-actions">
              <button class="btn btn-primary btn-sm" data-msg-reply="${i}">Reply via WhatsApp</button>
              <button class="btn btn-ghost btn-sm" data-msg-resolve="${i}">${isNew ? "Mark Resolved" : "Reopen"}</button>
              <button class="delete-btn" data-msg-del="${i}">Delete</button>
            </div>
          </article>`;
      })
      .join("");

    messageList.querySelectorAll("[data-msg-reply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = filtered[Number(btn.dataset.msgReply)];
        if (!m) return;
        const phone = (m.phone || "").replace(/[^0-9]/g, "");
        const target = phone ? phone.replace(/^0/, "880") : waNumber;
        const topic = m.type === "complaint" ? "Complaint: " + (m.topic || "") + "\n" : "";
        window.open(
          "https://wa.me/" + target + "?text=" +
            encodeURIComponent(topic + "Hi " + (m.name || "there") + ", thanks for reaching out to Smart Gadget Item — how can we help?\n\n" + (m.text || "")),
          "_blank",
          "noopener"
        );
        const listNow = getMessages();
        const real = listNow.find((x) => x.id === m.id);
        if (real && String(real.status || "").toLowerCase() === "new") {
          real.status = "replied";
          saveMessages(listNow);
          renderMessages();
          renderMessageBadge();
        }
      });
    });

    messageList.querySelectorAll("[data-msg-resolve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = filtered[Number(btn.dataset.msgResolve)];
        if (!m) return;
        const listNow = getMessages();
        const real = listNow.find((x) => x.id === m.id);
        if (!real) return;
        real.status = String(real.status || "").toLowerCase() === "resolved" ? "new" : "resolved";
        saveMessages(listNow);
        renderMessages();
        renderMessageBadge();
      });
    });

    messageList.querySelectorAll("[data-msg-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this message?")) return;
        const m = filtered[Number(btn.dataset.msgDel)];
        if (!m) return;
        const listNow = getMessages().filter((x) => x.id !== m.id);
        saveMessages(listNow);
        renderMessages();
        renderMessageBadge();
      });
    });
  }

  msgSearch.addEventListener("input", () => {
    msgQuery = msgSearch.value.trim();
    renderMessages();
  });

  document.querySelectorAll("[data-msg-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-msg-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      msgFilter = btn.dataset.msgFilter;
      renderMessages();
    });
  });

  /* ================= BANNER ================= */
  const BANNER_KEY = "sgi_banner";
  const bannerForm = document.getElementById("bannerForm");
  const bannerText = document.getElementById("bannerText");
  const bannerLink = document.getElementById("bannerLink");
  const bannerColor = document.getElementById("bannerColor");
  const bannerEnabled = document.getElementById("bannerEnabled");
  const bannerHideBtn = document.getElementById("bannerHideBtn");

  function getBanner() {
    try {
      const data = JSON.parse(localStorage.getItem(BANNER_KEY));
      return data && typeof data === "object" ? data : null;
    } catch {
      return null;
    }
  }

  function loadBannerForm() {
    const b = getBanner() || {};
    bannerText.value = b.text || "";
    bannerLink.value = b.link || "";
    bannerColor.value = b.color || "blue";
    bannerEnabled.checked = b.enabled !== false;
  }

  bannerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const banner = {
      enabled: bannerEnabled.checked,
      text: bannerText.value.trim(),
      link: bannerLink.value.trim(),
      color: bannerColor.value,
    };
    localStorage.setItem(BANNER_KEY, JSON.stringify(banner));
    showToast("Banner saved");
  });

  bannerHideBtn.addEventListener("click", () => {
    localStorage.setItem(BANNER_KEY, JSON.stringify({ enabled: false, text: "", link: "", color: "blue" }));
    loadBannerForm();
    showToast("Banner hidden");
  });

  /* ================= HERO SLIDER EDITOR ================= */
  const heroSlidesEditor = document.getElementById("heroSlidesEditor");
  const heroAddSlide = document.getElementById("heroAddSlide");
  const heroSaveBtn = document.getElementById("heroSaveBtn");

  function slideEditHTML(s, i, n) {
    return `
      <div class="hero-slide-edit" data-idx="${i}">
        <div class="hero-slide-head">
          <strong>Slide ${i + 1} of ${n}</strong>
          <div class="hero-slide-tools">
            <button type="button" class="edit-btn" data-move="-1" aria-label="Move slide up">↑</button>
            <button type="button" class="edit-btn" data-move="1" aria-label="Move slide down">↓</button>
            <button type="button" class="delete-btn" data-del-slide aria-label="Remove slide">✕</button>
          </div>
        </div>
        <div class="form-grid">
          <label class="form-field form-field-wide"><span>Image (path or URL)</span><input type="text" class="hs-img" value="${escapeHtml(s.image || "")}" placeholder="assets/images/banners/your-image.jpg"></label>
          <label class="form-field"><span>Kicker (small label)</span><input type="text" class="hs-kicker" value="${escapeHtml(s.kicker || "")}"></label>
          <label class="form-field"><span>Badge (discount)</span><input type="text" class="hs-badge" value="${escapeHtml(s.badge || "")}" placeholder="Up to 40% OFF"></label>
          <label class="form-field form-field-wide"><span>Title</span><input type="text" class="hs-title" value="${escapeHtml(s.title || "")}"></label>
          <label class="form-field form-field-wide"><span>Subtitle</span><input type="text" class="hs-sub" value="${escapeHtml(s.subtitle || "")}"></label>
          <label class="form-field"><span>Button Text</span><input type="text" class="hs-cta" value="${escapeHtml(s.cta || "")}"></label>
          <label class="form-field"><span>Button Link</span><input type="text" class="hs-link" value="${escapeHtml(s.link || "")}"></label>
        </div>
      </div>`;
  }

  function collectHeroSlides() {
    return Array.from(heroSlidesEditor.querySelectorAll(".hero-slide-edit")).map((el) => ({
      image: el.querySelector(".hs-img").value.trim(),
      kicker: el.querySelector(".hs-kicker").value.trim(),
      badge: el.querySelector(".hs-badge").value.trim(),
      title: el.querySelector(".hs-title").value.trim(),
      subtitle: el.querySelector(".hs-sub").value.trim(),
      cta: el.querySelector(".hs-cta").value.trim(),
      link: el.querySelector(".hs-link").value.trim(),
    }));
  }

  function renderHeroSlides(list) {
    heroSlidesEditor.innerHTML = list.map((s, i) => slideEditHTML(s, i, list.length)).join("");
    rebindSlideEvents();
  }

  function rebindSlideEvents() {
    heroSlidesEditor.querySelectorAll("[data-del-slide]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const list = collectHeroSlides();
        list.splice(Number(btn.closest(".hero-slide-edit").dataset.idx), 1);
        renderHeroSlides(list);
      });
    });
    heroSlidesEditor.querySelectorAll("[data-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const list = collectHeroSlides();
        const idx = Number(btn.closest(".hero-slide-edit").dataset.idx);
        const to = idx + Number(btn.dataset.move);
        if (to < 0 || to >= list.length) return;
        const tmp = list[idx];
        list[idx] = list[to];
        list[to] = tmp;
        renderHeroSlides(list);
      });
    });
  }

  function renderHeroEditor() {
    renderHeroSlides(window.SGI && SGI.getHeroSlides ? SGI.getHeroSlides() : []);
  }

  heroAddSlide.addEventListener("click", () => {
    const list = collectHeroSlides();
    list.push({
      image: "",
      kicker: "New Campaign",
      badge: "Up to 50% OFF",
      title: "Big Savings",
      subtitle: "Shop our best deals before they're gone.",
      cta: "Shop Now",
      link: "#products",
    });
    renderHeroSlides(list);
  });

  heroSaveBtn.addEventListener("click", () => {
    const slides = collectHeroSlides().filter((s) => s.title && s.image);
    if (slides.length === 0) {
      showToast("Add at least one slide with an image and a title");
      return;
    }
    localStorage.setItem(SGI.HERO_SLIDES_KEY, JSON.stringify({ slides }));
    showToast("Hero slider saved");
  });

  /* ================= PROMO STRIP ================= */
  const promoForm = document.getElementById("promoForm");
  const promoImage = document.getElementById("promoImage");
  const promoTitle = document.getElementById("promoTitle");
  const promoHighlight = document.getElementById("promoHighlight");
  const promoSub = document.getElementById("promoSub");
  const promoCta = document.getElementById("promoCta");
  const promoLink = document.getElementById("promoLink");
  const promoHideBtn = document.getElementById("promoHideBtn");

  function loadPromoForm() {
    const p = window.SGI && SGI.getPromo ? SGI.getPromo() : {};
    promoImage.value = p.image || "";
    promoTitle.value = p.title || "";
    promoHighlight.value = p.titleHighlight || "";
    promoSub.value = p.subtitle || "";
    promoCta.value = p.cta || "";
    promoLink.value = p.link || "";
  }

  promoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    localStorage.setItem(SGI.PROMO_KEY, JSON.stringify({
      enabled: true,
      image: promoImage.value.trim(),
      title: promoTitle.value.trim(),
      titleHighlight: promoHighlight.value.trim(),
      subtitle: promoSub.value.trim(),
      cta: promoCta.value.trim(),
      link: promoLink.value.trim(),
    }));
    showToast("Promo strip saved");
  });

  promoHideBtn.addEventListener("click", () => {
    const current = window.SGI && SGI.getPromo ? SGI.getPromo() : {};
    localStorage.setItem(SGI.PROMO_KEY, JSON.stringify({ ...current, enabled: false }));
    showToast("Promo strip hidden");
  });

  /* ================= FLASH SALE PRODUCTS ================= */
  const flashProductList = document.getElementById("flashProductList");
  const flashSaveBtn = document.getElementById("flashSaveBtn");

  function renderFlashProducts() {
    const all = SGI.getProducts();
    const ids = SGI.getFlashProductIds();
    const selected = ids ? new Set(ids) : new Set(all.map((p) => p.id));
    flashProductList.innerHTML = all
      .map(
        (p) => `
          <label class="flash-prod-row">
            <input type="checkbox" class="flash-prod-check" value="${escapeHtml(p.id)}" ${selected.has(p.id) ? "checked" : ""}>
            <span class="flash-prod-name">${escapeHtml(p.name)}</span>
            <span class="flash-prod-price">${money(p.price)}</span>
          </label>`
      )
      .join("");
  }

  flashSaveBtn.addEventListener("click", () => {
    const ids = Array.from(flashProductList.querySelectorAll(".flash-prod-check:checked")).map(
      (c) => c.value
    );
    localStorage.setItem(SGI.FLASH_KEY, JSON.stringify({ ids }));
    showToast("Flash sale updated");
  });

  /* ================= TABS ================= */
  function switchPane(name) {
    const titles = { orders: "Orders", products: "Products", customers: "Customers", messages: "Messages", banner: "Banner" };
    dashboardTitle.textContent = titles[name] || "Dashboard";
    adminTabs.forEach((t) => t.classList.toggle("active", t.dataset.pane === name));
    paneOrders.hidden = name !== "orders";
    paneProducts.hidden = name !== "products";
    paneCustomers.hidden = name !== "customers";
    paneMessages.hidden = name !== "messages";
    paneBanner.hidden = name !== "banner";
    if (name === "products") renderProducts();
    if (name === "customers") renderCustomers();
    if (name === "messages") renderMessages();
    if (name === "banner") {
      loadBannerForm();
      renderHeroEditor();
      loadPromoForm();
      renderFlashProducts();
    }
  }

  adminTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchPane(tab.dataset.pane));
  });

console.log("Admin init - isAuthed:", isAuthed(), "loginView:", !!loginView, "dashboardView:", !!dashboardView);
  
  if (!loginView || !dashboardView) {
    console.error("Admin elements not found!");
    return;
  }
  
  showView(isAuthed());
 });
