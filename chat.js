/* ============================================================
   Live Chat + Complaints widget — shared across store pages.
   - "Live Chat": your message is saved for the team (visible in
     the admin Messages tab) AND opened in WhatsApp so the store
     owner gets it instantly.
   - "Complaint": a structured complaint is saved for the admin
     and its details are opened in WhatsApp for direct follow-up.
   ============================================================ */
(function () {
  "use strict";

  var MSG_KEY = "sgi_messages";
  var LOCAL_KEY = "sgi_chat_local";
  var DEVICE_KEY = "sgi_chat_device";
  var WA_NUMBER = "8801731277132";

  function load(key) {
    try {
      var d = JSON.parse(localStorage.getItem(key));
      return Array.isArray(d) ? d : [];
    } catch (e) {
      return [];
    }
  }

  function save(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) { /* ignore storage errors */ }
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function currentUser() {
    try {
      return JSON.parse(localStorage.getItem("sgi_session")) || null;
    } catch (e) {
      return null;
    }
  }

  function deviceId() {
    var id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = "dev-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try {
        localStorage.setItem(DEVICE_KEY, id);
      } catch (e) { /* ignore */ }
    }
    return id;
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function timeLabel(iso) {
    try {
      return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  }

  function openWhatsApp(text) {
    window.open(
      "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text),
      "_blank",
      "noopener"
    );
  }

  function pushGlobal(msg) {
    var list = load(MSG_KEY);
    list.push(msg);
    save(MSG_KEY, list);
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

  var FAB_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';

  function buildUI() {
    if (document.getElementById("chatRoot")) return;

    var holder = document.createElement("div");
    holder.id = "chatRoot";
    holder.innerHTML =
      '<button class="chat-fab" id="chatFab" aria-label="Open live chat" aria-expanded="false">' +
      FAB_SVG + '<span class="chat-fab-dot"></span></button>' +
      '<div class="chat-overlay" id="chatOverlay"></div>' +
      '<aside class="chat-panel" id="chatPanel" aria-hidden="true">' +
      '<header class="chat-head">' +
      '<div class="chat-head-info">' +
      '<span class="chat-agent">SG</span>' +
      '<div><strong>Live Chat</strong><span class="chat-online">Online</span></div>' +
      '</div>' +
      '<button class="cart-close" id="chatClose" aria-label="Close chat">✕</button>' +
      '</header>' +
      '<div class="chat-tabs">' +
      '<button type="button" class="chat-tab on" data-chat-tab="chat">Live Chat</button>' +
      '<button type="button" class="chat-tab" data-chat-tab="complain">Complaint</button>' +
      '</div>' +
      '<div class="chat-body">' +
      '<div class="chat-view" id="chatView">' +
      '<div class="chat-msgs" id="chatMsgs"></div>' +
      '<form class="chat-form" id="chatForm">' +
      '<input type="text" id="chatText" placeholder="Type your message..." autocomplete="off" maxlength="1000" required>' +
      '<button type="submit" class="btn btn-primary btn-sm">Send</button>' +
      '</form>' +
      '<p class="chat-note">Saved for our team &amp; opened in WhatsApp for a direct reply.</p>' +
      '</div>' +
      '<form class="complain-form" id="complainForm" hidden>' +
      '<p class="complain-intro">Not happy with something? Tell us and we will fix it fast.</p>' +
      '<label>Your Name<input type="text" id="compName" placeholder="Full name" required></label>' +
      '<label>Phone<input type="tel" id="compPhone" placeholder="01XXXXXXXXX" required></label>' +
      '<label>Topic<select id="compTopic">' +
      '<option value="Delivery">Delivery</option>' +
      '<option value="Product issue">Product Issue</option>' +
      '<option value="Payment / bKash">Payment / bKash</option>' +
      '<option value="Refund / Return">Refund / Return</option>' +
      '<option value="Other">Other</option>' +
      '</select></label>' +
      '<label>Your Message<textarea id="compMsg" rows="4" placeholder="Describe the issue..." maxlength="2000" required></textarea></label>' +
      '<button type="submit" class="btn btn-primary btn-block">Submit Complaint</button>' +
      '<div class="complain-ok" id="compOk" hidden></div>' +
      '</form>' +
      '</div>' +
      '</aside>';

    document.body.appendChild(holder);
  }

  function renderChat() {
    var wrap = document.getElementById("chatMsgs");
    if (!wrap) return;
    var msgs = load(LOCAL_KEY);
    wrap.innerHTML = "";
    msgs.forEach(function (m) {
      var el = document.createElement("div");
      el.className = "chat-msg " + (m.role === "user" ? "me" : "bot");
      el.innerHTML =
        '<span class="chat-bubble">' + escapeHtml(m.text) + '</span>' +
        '<span class="chat-time">' + escapeHtml(timeLabel(m.createdAt)) + "</span>";
      wrap.appendChild(el);
    });
    wrap.scrollTop = wrap.scrollHeight;
  }

  function bind() {
    var fab = document.getElementById("chatFab");
    var panel = document.getElementById("chatPanel");
    var overlay = document.getElementById("chatOverlay");
    var closeBtn = document.getElementById("chatClose");
    if (!fab || !panel) return;

    function open() {
      panel.classList.add("open");
      panel.setAttribute("aria-hidden", "false");
      overlay.classList.add("show");
      fab.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      renderChat();
    }

    function closePanel() {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      overlay.classList.remove("show");
      fab.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }

    fab.addEventListener("click", function () {
      if (panel.classList.contains("open")) closePanel();
      else open();
    });
    closeBtn.addEventListener("click", closePanel);
    overlay.addEventListener("click", closePanel);

    document.querySelectorAll("[data-chat-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll("[data-chat-tab]").forEach(function (t) {
          t.classList.toggle("on", t === tab);
        });
        var mode = tab.dataset.chatTab;
        document.getElementById("chatView").hidden = mode !== "chat";
        document.getElementById("complainForm").hidden = mode !== "complain";
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closePanel();
    });

    /* ---- live chat ---- */
    var form = document.getElementById("chatForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = document.getElementById("chatText");
      var text = input.value.trim();
      if (!text) return;
      var local = load(LOCAL_KEY);
      local.push({ id: "m-" + Date.now().toString(36), role: "user", text: text, createdAt: nowISO() });
      save(LOCAL_KEY, local);
      var user = currentUser() || {};
      pushGlobal({
        id: "chat-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        type: "chat",
        device: deviceId(),
        name: user.name || "Website visitor",
        phone: user.phone || "",
        text: text,
        status: "new",
        createdAt: nowISO(),
      });
      input.value = "";
      renderChat();
      openWhatsApp(text);
    });

    /* ---- complaint ---- */
    var compForm = document.getElementById("complainForm");
    compForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("compName").value.trim();
      var phone = document.getElementById("compPhone").value.trim();
      var topic = document.getElementById("compTopic").value;
      var msg = document.getElementById("compMsg").value.trim();

      if (!name) {
        showToast("Please enter your name");
        return;
      }
      if (!/^01\d{9}$/.test(phone)) {
        showToast("Enter a valid 11-digit phone number");
        return;
      }
      if (!msg) {
        showToast("Please describe the issue");
        return;
      }

      pushGlobal({
        id: "comp-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        type: "complaint",
        name: name,
        phone: phone,
        topic: topic,
        text: msg,
        status: "new",
        createdAt: nowISO(),
      });

      var ok = document.getElementById("compOk");
      ok.innerHTML = "&#10004; Complaint received! Our team will get back to you within 1-2 hours.";
      ok.hidden = false;
      compForm.reset();

      openWhatsApp(
        "Complaint from " + name + " (" + phone + ")\nTopic: " + topic + "\n\n" + msg
      );
    });

    /* ---- welcome + prefill from logged-in user ---- */
    var local = load(LOCAL_KEY);
    if (local.length === 0) {
      local.push({
        id: "welcome",
        role: "bot",
        text: "Hi! 👋 Welcome to Smart Gadget Item. How can we help? Your messages open in WhatsApp so our team can reply instantly.",
        createdAt: nowISO(),
      });
      save(LOCAL_KEY, local);
    }
    var user = currentUser();
    if (user) {
      var cn = document.getElementById("compName");
      var cp = document.getElementById("compPhone");
      if (cn && !cn.value) cn.value = user.name || "";
      if (cp && !cp.value) cp.value = user.phone || "";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    buildUI();
    bind();
  });
})();
