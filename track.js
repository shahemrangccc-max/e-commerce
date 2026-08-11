const ORDERS_KEY = "sgi_orders";

document.addEventListener("DOMContentLoaded", () => {
  /* ================= NAV SEARCH ================= */
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  let searchDebounce = null;

  function getAllProducts() {
    try {
      const data = JSON.parse(localStorage.getItem("sgi_products"));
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

    const money = n => "৳" + Math.round(Number(n) || 0).toLocaleString("en-US");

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

  const params = new URLSearchParams(window.location.search);
  const qOrder = params.get("order");
  const qPhone = params.get("phone");

  const trackForm = document.getElementById("trackForm");
  const trackOrder = document.getElementById("trackOrder");
  const trackPhone = document.getElementById("trackPhone");
  const trackError = document.getElementById("trackError");
  const trackResult = document.getElementById("trackResult");
  const trackOrderId = document.getElementById("trackOrderId");
  const trackStatusBadge = document.getElementById("trackStatusBadge");
  const timeline = document.getElementById("timeline");
  const trackSummary = document.getElementById("trackSummary");

  const STEPS = [
    { label: "Order Placed" },
    { label: "Confirmed" },
    { label: "Shipped" },
    { label: "Delivered" },
  ];

  if (qOrder && qPhone) {
    trackOrder.value = qOrder;
    trackPhone.value = qPhone;
    findOrder(qOrder, qPhone);
  }

  trackForm.addEventListener("submit", (e) => {
    e.preventDefault();
    findOrder(trackOrder.value.trim(), trackPhone.value.trim());
  });

  function getOrders() {
    try {
      const data = JSON.parse(localStorage.getItem(ORDERS_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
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

  function stepIndex(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("pending")) return 0;
    if (s === "confirmed") return 1;
    if (s === "shipped") return 2;
    if (s === "delivered") return 3;
    if (s === "cancelled") return -1;
    return 0;
  }

  function findOrder(id, phone) {
    trackError.hidden = true;
    const order = getOrders().find(
      (o) =>
        String(o.id || "").toLowerCase() === String(id).toLowerCase() &&
        String(o.phone || "") === String(phone)
    );
    if (!order) {
      trackResult.hidden = true;
      trackError.hidden = false;
      return;
    }
    renderResult(order);
  }

  function renderResult(order) {
    trackOrderId.textContent = order.id;
    trackStatusBadge.textContent = order.status || "unknown";
    trackStatusBadge.className = "status " + statusClass(order.status);
    renderTimeline(order.status);
    renderSummary(order);
    trackResult.hidden = false;
  }

  function renderTimeline(status) {
    const idx = stepIndex(status);
    const cancelled = idx === -1;

    timeline.innerHTML = STEPS.map((step, i) => {
      const done = !cancelled && i <= idx;
      const current = !cancelled && i === idx;
      return `
        <div class="tl-step ${done ? "done" : ""} ${current ? "current" : ""}">
          <span class="tl-dot"></span>
          <span class="tl-label">${step.label}</span>
        </div>`;
    }).join("");

    if (cancelled) {
      timeline.innerHTML += `<p class="cancelled-banner">This order was cancelled.</p>`;
    }
  }

  function renderSummary(order) {
    const items = (order.items || [])
      .map(
        (it) =>
          `<div class="order-row"><span>${escapeHtml(it.name)} × ${it.qty}</span><span>${money(it.price * it.qty)}</span></div>`
      )
      .join("");

    trackSummary.innerHTML =
      items +
      `<div class="order-row"><span>Delivery (${escapeHtml(order.deliveryArea || "—")})</span><span>৳${Number(order.deliveryFee) || 0}</span></div>` +
      `<div class="order-row order-total"><span>Total</span><strong>${money(order.total)}</strong></div>` +
      `<div class="order-row"><span>Payment</span><strong>${escapeHtml(order.payment || "—")}</strong></div>` +
      (order.trxid ? `<div class="order-row"><span>TrxID</span><strong>${escapeHtml(order.trxid)}</strong></div>` : "") +
      (order.address ? `<div class="order-row"><span>Address</span><strong>${escapeHtml(order.address)}</strong></div>` : "") +
      `<div class="order-row"><span>Placed</span><strong>${order.placedAt ? new Date(order.placedAt).toLocaleString() : "—"}</strong></div>`;
  }
});
