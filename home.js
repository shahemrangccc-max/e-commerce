/* ============================================================
   Homepage — hero slider, promo strip, flash sale row
   Content is driven by the admin-editable config exposed on SGI
   (products-data.js). Fallbacks are the bundled defaults.
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  if (!window.SGI) return;

  const arrowSvg =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';

  /* ================= HERO SLIDER ================= */
  const track = document.getElementById("heroTrack");
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  const dotsWrap = document.getElementById("heroDots");

  function renderSlides() {
    const slides = SGI.getHeroSlides();
    track.innerHTML = slides
      .map(
        (s) => `
        <div class="hs-slide" style="background-image: url('${SGI.escapeHtml(s.image)}');">
          <div class="hs-content">
            <span class="hs-kicker">${SGI.escapeHtml(s.kicker)}</span>
            <h2 class="hs-title">${SGI.escapeHtml(s.title)}</h2>
            <p class="hs-sub">${SGI.escapeHtml(s.subtitle)}</p>
            <span class="hs-badge">${SGI.escapeHtml(s.badge)}</span>
            <a class="hs-cta" href="${SGI.escapeHtml(s.link)}">${SGI.escapeHtml(s.cta)} ${arrowSvg}</a>
          </div>
        </div>`
      )
      .join("");
    return slides.length;
  }

  if (track) {
    const total = renderSlides();
    const slides = Array.from(track.children);
    let index = 0;
    let timer = null;
    const INTERVAL = 4500;

    // Build pagination dots
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "hs-dot";
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    const dots = Array.from(dotsWrap.children);

    function goTo(i) {
      index = (i + total) % total;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle("is-active", di === index));
      restart();
    }
    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }
    function start() { timer = setInterval(next, INTERVAL); }
    function stop() { clearInterval(timer); timer = null; }
    function restart() { stop(); start(); }

    nextBtn.addEventListener("click", next);
    prevBtn.addEventListener("click", prev);

    // Pause on hover / focus, resume on leave
    const viewport = track.parentElement;
    viewport.addEventListener("mouseenter", stop);
    viewport.addEventListener("mouseleave", start);
    viewport.addEventListener("focusin", stop);
    viewport.addEventListener("focusout", start);

    // Swipe support for touch devices
    let touchX = null;
    viewport.addEventListener("touchstart", (e) => {
      touchX = e.touches[0].clientX;
    }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) next(); else prev();
      }
      touchX = null;
    }, { passive: true });

    dots[0] && dots[0].classList.add("is-active");
    start();
  }

  /* ================= PROMO STRIP ================= */
  const promoBanner = document.getElementById("promoBanner");
  if (promoBanner) {
    const p = SGI.getPromo();
    if (p && p.enabled) {
      promoBanner.style.backgroundImage = `url('${SGI.escapeHtml(p.image)}')`;
      promoBanner.innerHTML =
        `<div class="promo-copy">` +
        `<h3 class="promo-title">${SGI.escapeHtml(p.title)}<span>${SGI.escapeHtml(p.titleHighlight)}</span></h3>` +
        `<p class="promo-sub">${SGI.escapeHtml(p.subtitle)}</p>` +
        `</div>` +
        `<a class="promo-cta" href="${SGI.escapeHtml(p.link)}">${SGI.escapeHtml(p.cta)} ${arrowSvg}</a>`;
    } else {
      promoBanner.style.display = "none";
    }
  }

  /* ================= FLASH SALE COUNTDOWN ================= */
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");

  if (cdHours && cdMins && cdSecs) {
    const END_KEY = "sgi_flash_end";
    const DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

    function getEndTime() {
      try {
        const stored = parseInt(localStorage.getItem(END_KEY), 10);
        if (stored && stored > Date.now()) return stored;
      } catch (e) { /* ignore */ }
      const end = Date.now() + DURATION_MS;
      try {
        localStorage.setItem(END_KEY, String(end));
      } catch (e) { /* ignore */ }
      return end;
    }

    const endTime = getEndTime();
    const pad = (n) => String(n).padStart(2, "0");

    function tick() {
      const diff = Math.max(0, endTime - Date.now());
      cdHours.textContent = pad(Math.floor(diff / 3600000));
      cdMins.textContent = pad(Math.floor((diff % 3600000) / 60000));
      cdSecs.textContent = pad(Math.floor((diff % 60000) / 1000));
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ================= FLASH SALE PRODUCTS ================= */
  const flashScroll = document.getElementById("flashScroll");

  if (flashScroll) {
    const DISCOUNTS = [40, 30, 25, 35, 20, 45, 30, 25];
    const RATINGS = [4.9, 4.7, 4.8, 4.6, 4.9, 4.5, 4.8, 4.7];

    const stars = (n) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));

    function flashCard(p, i) {
      const d = DISCOUNTS[i % DISCOUNTS.length];
      const price = Number(p.price) || 0;
      const old = Math.round(price / (1 - d / 100));
      const media = SGI.mediaHTML(p).replace("<img", '<img loading="lazy"');
      const rating = RATINGS[i % RATINGS.length];
      return `
        <article class="flash-card">
          <a class="flash-media" href="product.html?id=${encodeURIComponent(p.id)}">
            <span class="flash-badge">SALE</span>
            <span class="flash-badge-off">-${d}%</span>
            ${media}
          </a>
          <button class="flash-wish" data-wishlist="${encodeURIComponent(p.id)}" aria-label="Add to wishlist" aria-pressed="false">
            ${SGI.HEART_SVG}
          </button>
          <div class="flash-info">
            <h4 class="flash-name"><a href="product.html?id=${encodeURIComponent(p.id)}">${SGI.escapeHtml(p.name)}</a></h4>
            <div class="flash-rating">
              <span class="stars">${stars(rating)}</span>
              <span>${rating.toFixed(1)}</span>
            </div>
            <div class="flash-prices">
              <span class="flash-price">${SGI.formatMoney(price)}</span>
              <span class="flash-old">${SGI.formatMoney(old)}</span>
            </div>
            <button class="flash-add" data-flash-add="${encodeURIComponent(p.id)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              Add to Cart
            </button>
          </div>
        </article>`;
    }

    // Show only the products chosen in the admin panel (all if none chosen)
    const all = SGI.getProducts();
    const ids = SGI.getFlashProductIds();
    const products = ids ? all.filter((p) => ids.indexOf(p.id) !== -1) : all;

    if (products.length === 0) {
      flashScroll.innerHTML =
        '<p class="no-orders">No flash sale products selected. Add some in the Admin panel.</p>';
    } else {
      flashScroll.innerHTML = products.map(flashCard).join("");
    }

    // Add-to-cart via the shared custom event (keeps cart + badge in sync)
    flashScroll.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-flash-add]");
      if (!btn) return;
      const p = SGI.getProduct(decodeURIComponent(btn.dataset.flashAdd));
      if (!p) return;
      document.dispatchEvent(new CustomEvent("sgi:addtocart", {
        detail: { id: p.id, name: p.name, price: p.price },
      }));
    });

    // Sync wishlist button states (wishlist.js handles clicks via delegation)
    if (window.SGI_WISH && SGI_WISH.refresh) SGI_WISH.refresh();
  }
});
