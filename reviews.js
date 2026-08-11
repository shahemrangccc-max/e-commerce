/* ============================================================
   Product reviews — shown to all visitors on product.html,
   submission allowed only after a delivered order.
   ============================================================ */
(function () {
  "use strict";

  var REVIEWS_KEY = "sgi_reviews";
  var ORDERS_KEY = "sgi_orders";
  var SESSION_KEY = "sgi_session";

  function loadReviews() {
    try {
      var d = JSON.parse(localStorage.getItem(REVIEWS_KEY));
      return Array.isArray(d) ? d : [];
    } catch (e) {
      return [];
    }
  }

  function saveReviews(reviews) {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  }

  function currentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
    } catch (e) {
      return null;
    }
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function starString(n) {
    var r = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    return "★".repeat(r) + "☆".repeat(5 - r);
  }

  function hasDeliveredOrderFor(productId, productName, phone) {
    var orders = [];
    try {
      orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    } catch (e) {
      orders = [];
    }
    return orders.some(function (o) {
      if (String(o.status || "").toLowerCase() !== "delivered") return false;
      if (o.account !== phone && o.phone !== phone) return false;
      return (o.items || []).some(function (it) {
        return it.id === productId || it.name === productName;
      });
    });
  }

  function alreadyReviewed(productId, phone) {
    return loadReviews().some(function (r) {
      return r.productId === productId && r.phone === phone;
    });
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

  function reviewCard(r) {
    var date = r.createdAt
      ? new Date(r.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
      : "";
    return (
      '<article class="review-card">' +
      '<div class="review-avatar">' + escapeHtml((r.name || "C").charAt(0).toUpperCase()) + "</div>" +
      '<div class="review-body">' +
      '<div class="review-head">' +
      "<strong>" + escapeHtml(r.name || "Customer") + "</strong>" +
      '<span class="review-stars">' + starString(r.rating) + "</span>" +
      "</div>" +
      "<p>" + escapeHtml(r.comment) + "</p>" +
      '<span class="review-date">' + escapeHtml(date) + "</span>" +
      "</div>" +
      "</article>"
    );
  }

  function reviewsFor(productId) {
    return loadReviews()
      .filter(function (r) {
        return r.productId === productId;
      })
      .sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }

  function average(reviews) {
    if (!reviews.length) return 0;
    return (
      reviews.reduce(function (s, r) {
        return s + Number(r.rating);
      }, 0) / reviews.length
    );
  }

  function renderAll(product, id) {
    var reviews = reviewsFor(id);
    var avg = average(reviews);

    if (reviews.length) {
      var pdpStars = document.getElementById("pdpStars");
      var pdpReviews = document.getElementById("pdpReviews");
      if (pdpStars) pdpStars.textContent = starString(Math.round(avg));
      if (pdpReviews) {
        pdpReviews.textContent =
          avg.toFixed(1) + " · " + reviews.length + (reviews.length === 1 ? " review" : " reviews");
      }
    }

    document.getElementById("reviewsAvg").textContent = avg ? avg.toFixed(1) : "0";
    document.getElementById("reviewsStars").textContent = starString(Math.round(avg));
    document.getElementById("reviewsCount").textContent =
      reviews.length + (reviews.length === 1 ? " review" : " reviews");

    var list = document.getElementById("reviewsList");
    if (reviews.length === 0) {
      list.innerHTML = '<p class="no-orders">No reviews yet. Be the first to review this product!</p>';
    } else {
      list.innerHTML = reviews.map(reviewCard).join("");
    }

    var note = document.getElementById("reviewNote");
    var form = document.getElementById("reviewForm");
    var user = currentUser();

    if (!user) {
      note.textContent = "Please login to review a product you've ordered.";
      note.hidden = false;
      form.hidden = true;
    } else if (alreadyReviewed(id, user.phone)) {
      note.textContent = "You've already reviewed this product. Thank you!";
      note.hidden = false;
      form.hidden = true;
    } else if (!hasDeliveredOrderFor(id, product.name, user.phone)) {
      note.textContent = "You can review this product after your order is delivered.";
      note.hidden = false;
      form.hidden = true;
    } else {
      note.hidden = true;
      form.hidden = false;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var id = new URLSearchParams(window.location.search).get("id");
    var product = window.SGI ? SGI.getProduct(id) : null;
    var section = document.getElementById("pdpReviewsSection");
    if (!product || !section) return;

    renderAll(product, id);
    section.hidden = false;

    /* ================= REVIEW FORM ================= */
    var picker = document.getElementById("reviewStarPicker");
    var stars = picker.querySelectorAll(".review-star");
    var comment = document.getElementById("reviewComment");
    var chosen = 0;

    function paint() {
      stars.forEach(function (s) {
        s.classList.toggle("on", Number(s.dataset.star) <= chosen);
      });
    }

    stars.forEach(function (s) {
      s.addEventListener("click", function () {
        chosen = Number(s.dataset.star);
        paint();
      });
    });

    document.getElementById("reviewSubmit").addEventListener("click", function () {
      if (!chosen) {
        showToast("Please select a star rating");
        return;
      }
      var text = comment.value.trim();
      if (!text) {
        showToast("Please write a short review");
        return;
      }

      var user = currentUser();
      var reviewsNow = loadReviews();
      reviewsNow.push({
        id: "rv-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        productId: id,
        phone: user.phone,
        name: user.name || "Customer",
        rating: chosen,
        comment: text,
        createdAt: new Date().toISOString(),
      });
      saveReviews(reviewsNow);

      showToast("Thanks! Your review has been posted.");
      chosen = 0;
      paint();
      comment.value = "";
      renderAll(product, id);
    });
  });
})();
