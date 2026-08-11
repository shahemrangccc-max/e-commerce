/* ============================================================
   Wishlist — shared across index.html and product.html
   ============================================================ */
(function () {
  "use strict";

  var KEY = "sgi_wishlist";
  var wishlist = load();

  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(wishlist));
  }

  function isWishlisted(id) {
    return wishlist.some(function (w) {
      return w.id === id;
    });
  }

  function findProductInfo(id) {
    var card = document.querySelector('.product-card[data-id="' + id + '"]');
    if (card) {
      return {
        id: id,
        name: card.dataset.name,
        price: parseFloat(card.dataset.price),
      };
    }
    var p = window.SGI && SGI.getProduct ? SGI.getProduct(id) : null;
    if (p) return { id: id, name: p.name, price: Number(p.price) || 0 };
    return null;
  }

  function money(n) {
    return "৳" + Math.round(Number(n) || 0).toLocaleString("en-US");
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(function () {
      toast.classList.add("show");
    });
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () {
        toast.hidden = true;
      }, 300);
    }, 2200);
  }

  function updateBadge() {
    var badge = document.getElementById("wishlistBadge");
    if (!badge) return;
    badge.hidden = wishlist.length === 0;
    badge.textContent = wishlist.length;
  }

  function syncButtons() {
    document.querySelectorAll("[data-wishlist]").forEach(function (btn) {
      var active = isWishlisted(btn.dataset.wishlist);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.setAttribute("aria-label", active ? "Remove from wishlist" : "Add to wishlist");
    });
  }

  function renderDrawer() {
    var items = document.getElementById("wishlistItems");
    var empty = document.getElementById("wishlistEmpty");
    var footer = document.getElementById("wishlistFooter");
    if (!items) return;
    items.innerHTML = "";

    wishlist.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        '<div class="cart-item-info">' +
        '<span class="cart-item-name">' + SGI.escapeHtml(item.name) + "</span>" +
        '<span class="cart-item-price">' + money(item.price) + "</span>" +
        "</div>" +
        '<div class="cart-item-controls">' +
        '<button class="btn btn-sm btn-cart" data-wish-move="' + SGI.escapeHtml(item.id) + '">Move to Cart</button>' +
        '<button class="remove-btn" data-wish-remove="' + SGI.escapeHtml(item.id) + '" aria-label="Remove item">✕</button>' +
        "</div>";
      items.appendChild(row);
    });

    var isEmpty = wishlist.length === 0;
    if (empty) empty.style.display = isEmpty ? "flex" : "none";
    if (footer) footer.hidden = isEmpty;
  }

  function openDrawer() {
    var cartDrawer = document.getElementById("cartDrawer");
    var cartOverlay = document.getElementById("cartOverlay");
    if (cartDrawer) {
      cartDrawer.classList.remove("open");
      cartDrawer.setAttribute("aria-hidden", "true");
    }
    if (cartOverlay) cartOverlay.classList.remove("show");

    var drawer = document.getElementById("wishlistDrawer");
    var overlay = document.getElementById("wishlistOverlay");
    if (!drawer) return;
    renderDrawer();
    drawer.classList.add("open");
    if (overlay) overlay.classList.add("show");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    var drawer = document.getElementById("wishlistDrawer");
    var overlay = document.getElementById("wishlistOverlay");
    if (drawer) drawer.classList.remove("open");
    if (overlay) overlay.classList.remove("show");
    if (drawer) drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function toggle(id) {
    var idx = wishlist.findIndex(function (w) {
      return w.id === id;
    });
    if (idx >= 0) {
      wishlist.splice(idx, 1);
      showToast("Removed from wishlist");
    } else {
      var info = findProductInfo(id);
      if (!info) return;
      wishlist.push(info);
      showToast(info.name + " added to wishlist");
    }
    save();
    updateBadge();
    syncButtons();
    renderDrawer();
  }

  function moveToCart(id) {
    var item = wishlist.find(function (w) {
      return w.id === id;
    });
    if (!item) return;
    document.dispatchEvent(
      new CustomEvent("sgi:addtocart", {
        detail: { id: item.id, name: item.name, price: item.price },
      })
    );
    wishlist = wishlist.filter(function (w) {
      return w.id !== id;
    });
    save();
    updateBadge();
    syncButtons();
    renderDrawer();
  }

  function moveAllToCart() {
    wishlist.forEach(function (item) {
      document.dispatchEvent(
        new CustomEvent("sgi:addtocart", {
          detail: { id: item.id, name: item.name, price: item.price },
        })
      );
    });
    wishlist = [];
    save();
    updateBadge();
    syncButtons();
    renderDrawer();
  }

  document.addEventListener("click", function (e) {
    var wishBtn = e.target.closest("[data-wishlist]");
    if (wishBtn) {
      toggle(wishBtn.dataset.wishlist);
      return;
    }
    var move = e.target.closest("[data-wish-move]");
    if (move) {
      moveToCart(move.dataset.wishMove);
      return;
    }
    var remove = e.target.closest("[data-wish-remove]");
    if (remove) {
      toggle(remove.dataset.wishRemove);
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    var openBtn = document.getElementById("wishlistBtn");
    var closeBtn = document.getElementById("wishlistClose");
    var overlay = document.getElementById("wishlistOverlay");
    var emptyShop = document.getElementById("wishlistEmptyShop");
    var moveAll = document.getElementById("wishlistMoveAll");

    if (openBtn) openBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);
    if (emptyShop) emptyShop.addEventListener("click", closeDrawer);
    if (moveAll) moveAll.addEventListener("click", moveAllToCart);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
    });

    updateBadge();
    syncButtons();
  });

  window.SGI_WISH = {
    toggle: toggle,
    isWishlisted: isWishlisted,
    refresh: function () {
      updateBadge();
      syncButtons();
    },
  };
})();
