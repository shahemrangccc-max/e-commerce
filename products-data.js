/* ============================================================
   Shared product catalog + card helpers
   Used by index.html and product.html
   ============================================================ */
(function () {
  "use strict";

  var PRODUCTS_KEY = "sgi_products";

  var HEART_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

  var CATEGORY_SVGS = {
    watch: `<svg viewBox="0 0 120 140" class="svg-product">
      <rect x="35" y="10" width="50" height="120" rx="16" fill="#1a1f33"/>
      <rect x="40" y="28" width="40" height="84" rx="10" fill="#0e1220"/>
      <rect x="40" y="28" width="40" height="84" rx="10" fill="none" stroke="#2563eb"/>
      <rect x="30" y="38" width="8" height="40" rx="4" fill="#262c44"/>
      <rect x="82" y="38" width="8" height="40" rx="4" fill="#262c44"/>
      <circle cx="60" cy="70" r="9" fill="none" stroke="#2563eb" stroke-width="2"/>
      <circle cx="49" cy="94" r="4" fill="#facc15"/>
    </svg>`,
    neck: `<svg viewBox="0 0 120 140" class="svg-product">
      <path d="M25 75 C25 45 50 30 60 30 C70 30 95 45 95 75" fill="none" stroke="#262c44" stroke-width="7" stroke-linecap="round"/>
      <path d="M25 75 C25 45 50 30 60 30 C70 30 95 45 95 75" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 8"/>
      <rect x="18" y="76" width="14" height="22" rx="7" fill="#facc15"/>
      <rect x="88" y="76" width="14" height="22" rx="7" fill="#2563eb"/>
      <rect x="23" y="72" width="4" height="30" rx="2" fill="#0e1220"/>
      <rect x="93" y="72" width="4" height="30" rx="2" fill="#0e1220"/>
    </svg>`,
    speaker: `<svg viewBox="0 0 120 140" class="svg-product">
      <rect x="30" y="20" width="60" height="95" rx="18" fill="#1a1f33"/>
      <rect x="30" y="20" width="60" height="95" rx="18" fill="none" stroke="#2563eb"/>
      <circle cx="60" cy="62" r="22" fill="#0e1220" stroke="#ef4444"/>
      <circle cx="60" cy="62" r="10" fill="none" stroke="#2563eb" stroke-width="2"/>
      <circle cx="60" cy="62" r="4" fill="#facc15"/>
    </svg>`,
    phone: `<svg viewBox="0 0 120 140" class="svg-product">
      <rect x="30" y="8" width="60" height="124" rx="14" fill="#1a1f33"/>
      <rect x="30" y="8" width="60" height="124" rx="14" fill="none" stroke="#ef4444"/>
      <rect x="52" y="16" width="16" height="5" rx="2.5" fill="#262c44"/>
      <rect x="35" y="26" width="50" height="92" rx="6" fill="#0e1220"/>
      <rect x="43" y="34" width="34" height="26" rx="4" fill="#262c44"/>
      <circle cx="60" cy="78" r="5" fill="#2563eb"/>
      <circle cx="74" cy="78" r="5" fill="#facc15"/>
    </svg>`,
    buds: `<svg viewBox="0 0 120 140" class="svg-product">
      <rect x="28" y="54" width="26" height="30" rx="11" fill="#1a1f33" stroke="#2563eb"/>
      <rect x="66" y="54" width="26" height="30" rx="11" fill="#1a1f33" stroke="#facc15"/>
      <rect x="34" y="62" width="14" height="14" rx="7" fill="#0e1220"/>
      <rect x="72" y="62" width="14" height="14" rx="7" fill="#0e1220"/>
      <rect x="38" y="44" width="12" height="16" rx="5" fill="#262c44"/>
      <path d="M58 58 C58 48 63 46 66 46" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    headphones: `<svg viewBox="0 0 120 140" class="svg-product">
      <path d="M32 74 V56 a28 28 0 0 1 56 0 V74" fill="none" stroke="#1a1f33" stroke-width="10" stroke-linecap="round"/>
      <path d="M32 74 V56 a28 28 0 0 1 56 0 V74" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/>
      <rect x="18" y="70" width="20" height="36" rx="9" fill="#262c44"/>
      <rect x="82" y="70" width="20" height="36" rx="9" fill="#262c44"/>
      <rect x="23" y="84" width="10" height="18" rx="5" fill="#0e1220"/>
      <rect x="87" y="84" width="10" height="18" rx="5" fill="#0e1220"/>
    </svg>`,
    powerbank: `<svg viewBox="0 0 120 140" class="svg-product">
      <rect x="30" y="20" width="60" height="102" rx="14" fill="#1a1f33" stroke="#2563eb"/>
      <rect x="52" y="12" width="16" height="8" rx="2" fill="#262c44"/>
      <circle cx="60" cy="50" r="4" fill="#facc15"/>
      <rect x="42" y="68" width="36" height="24" rx="8" fill="#0e1220" stroke="#2563eb"/>
      <rect x="37" y="102" width="4" height="7" rx="2" fill="#facc15"/>
      <rect x="79" y="102" width="4" height="7" rx="2" fill="#facc15"/>
    </svg>`,
    charger: `<svg viewBox="0 0 120 140" class="svg-product">
      <rect x="38" y="14" width="44" height="54" rx="8" fill="#1a1f33" stroke="#2563eb"/>
      <rect x="52" y="6" width="16" height="8" rx="3" fill="#262c44"/>
      <path d="M60 68 V118" stroke="#0e1220" stroke-width="7" stroke-linecap="round"/>
      <path d="M60 68 V118" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
      <rect x="50" y="116" width="20" height="16" rx="4" fill="#262c44"/>
    </svg>`,
    keyboard: `<svg viewBox="0 0 120 140" class="svg-product">
      <rect x="10" y="52" width="100" height="46" rx="9" fill="#1a1f33" stroke="#2563eb"/>
      <rect x="18" y="60" width="13" height="11" rx="2" fill="#262c44"/>
      <rect x="34" y="60" width="13" height="11" rx="2" fill="#262c44"/>
      <rect x="50" y="60" width="13" height="11" rx="2" fill="#262c44"/>
      <rect x="66" y="60" width="13" height="11" rx="2" fill="#262c44"/>
      <rect x="82" y="60" width="20" height="11" rx="2" fill="#facc15"/>
      <rect x="18" y="76" width="26" height="11" rx="2" fill="#2563eb"/>
      <rect x="48" y="76" width="13" height="11" rx="2" fill="#262c44"/>
      <rect x="64" y="76" width="13" height="11" rx="2" fill="#262c44"/>
      <rect x="80" y="76" width="22" height="11" rx="2" fill="#262c44"/>
    </svg>`,
    mouse: `<svg viewBox="0 0 120 140" class="svg-product">
      <path d="M42 54 h36 a20 20 0 0 1 0 40 h-7 l-5 13 h-12 l-5 -13 h-7 a20 20 0 0 1 0 -40 z" fill="#1a1f33" stroke="#2563eb"/>
      <rect x="55" y="6" width="10" height="34" rx="5" fill="#ef4444"/>
      <rect x="46" y="40" width="28" height="26" rx="7" fill="#0e1220"/>
      <rect x="58" y="38" width="5" height="12" rx="2.5" fill="#facc15"/>
    </svg>`,
  };

  var DEFAULT_PRODUCTS = [
    {
      id: "pulse-pro",
      cat: "watch",
      name: "Pulse Pro Smart Watch",
      price: 4999,
      image: "assets/images/products/pulse-pro.jpg",
      tag: "Wearables",
      desc: '1.85" AMOLED display, heart-rate & SpO2 tracking, 10-day battery.',
      longDesc:
        'Stay on top of every heartbeat. Pulse Pro pairs a vivid 1.85-inch AMOLED display with 24/7 heart-rate, SpO2 and sleep tracking, then backs it all up with a marathon 10-day battery. Take calls straight from your wrist, log 100+ workouts, and stay motivated with smart reminders that actually understand your day.',
      features: [
        '1.85" AMOLED display with silky 60Hz touch',
        "24/7 heart-rate, SpO2 & sleep monitoring",
        "10-day battery life on a single charge",
        "Bluetooth calling with built-in speaker & mic",
        "100+ sport modes & smart activity reminders",
        "IP68 water & dust resistance",
      ],
      specs: {
        Display: '1.85" AMOLED',
        Battery: "Up to 10 days",
        Connectivity: "Bluetooth 5.3",
        Sensors: "Heart-rate, SpO2, accelerometer",
        "Water Resistance": "IP68",
        Compatibility: "Android & iOS",
        Warranty: "1 year",
      },
      box: ["Pulse Pro watch", "Magnetic charging cable", "Quick start guide"],
    },
    {
      id: "bassflow",
      cat: "neck",
      name: "BassFlow Neckband",
      price: 1499,
      image: "assets/images/products/bassflow.jpg",
      tag: "Audio",
      desc: "Deep bass, ENC dual mics, 24-hour playtime and fast Type-C charging.",
      longDesc:
        "Big bass, zero compromise. BassFlow delivers deep, punchy sound through dual 12mm drivers, keeps your calls crystal-clear with ENC dual microphones, and plays for a marathon 24 hours on one charge. Quick-pair, Type-C fast charging and an IPX5 build — built for the way you actually live.",
      features: [
        "Dual 12mm drivers with deep, punchy bass",
        "24-hour playtime / 240-hour standby",
        "ENC dual-mic noise cancellation for calls",
        "Magnetic earbuds with auto pause / play",
        "IPX5 sweat & splash resistant",
        "10-minute charge = 3 hours of playback",
      ],
      specs: {
        Drivers: "12mm dynamic",
        Playtime: "Up to 24 hours",
        Charging: "Type-C fast charge",
        Microphone: "ENC dual mic",
        "Water Resistance": "IPX5",
        Bluetooth: "5.3",
        Warranty: "1 year",
      },
      box: ["BassFlow neckband", "Type-C charging cable", "Eartips (S/M/L)", "Quick start guide"],
    },
    {
      id: "boombox",
      cat: "speaker",
      name: "BoomBox Mini Speaker",
      price: 1999,
      image: "assets/images/products/boombox.jpg",
      tag: "Audio",
      desc: '360° sound, punchy bass, IPX7 waterproof and 12W of pure volume.',
      longDesc:
        "Room-filling sound that fits in your palm. BoomBox pumps 12W of punchy 360° audio through dual drivers and a passive radiator, shrugs off splashes with IPX7 waterproofing, and links two units together for true stereo. A 12-hour battery and Type-C charging keep the party going wherever you are.",
      features: [
        "12W 360° sound with deep, room-filling bass",
        "IPX7 waterproof — pool, beach & rain safe",
        "TWS pairing for true wireless stereo",
        "12-hour battery with Type-C charging",
        "Built-in mic for hands-free calls",
        "Compact, travel-friendly design",
      ],
      specs: {
        Output: "12W",
        "Water Resistance": "IPX7",
        Battery: "Up to 12 hours",
        Charging: "Type-C",
        Bluetooth: "5.3",
        Pairing: "TWS stereo link",
        Warranty: "1 year",
      },
      box: ["BoomBox speaker", "Type-C charging cable", "Quick start guide"],
    },
    {
      id: "nova-x",
      cat: "phone",
      name: "Nova X Smartphone",
      price: 14999,
      image: "assets/images/products/nova-x.jpg",
      tag: "Mobiles",
      desc: '6.7" 120Hz display, 50MP AI camera and 5000mAh fast-charge battery.',
      longDesc:
        "Flagship feel, real-world price. Nova X brings a 6.7-inch 120Hz display, a 50MP AI camera system and a big 5000mAh battery with 33W fast charging — all wrapped in a sleek glass body that looks like it costs twice as much. Powered by a 5G-ready octa-core chipset, it handles games, photos and multitasking without breaking a sweat.",
      features: [
        '6.7" FHD+ 120Hz AMOLED display',
        "50MP AI triple-camera system",
        "5000mAh battery with 33W fast charging",
        "8GB RAM + 128GB storage (expandable)",
        "5G-ready octa-core processor",
        "In-display fingerprint & face unlock",
      ],
      specs: {
        Display: '6.7" FHD+ 120Hz AMOLED',
        Camera: "50MP AI triple",
        Battery: "5000mAh, 33W fast charge",
        "RAM / Storage": "8GB / 128GB",
        Processor: "Octa-core, 5G-ready",
        Security: "In-display fingerprint",
        Warranty: "1 year",
      },
      box: ["Nova X smartphone", "33W fast charger", "Type-C cable", "Transparent case", "Quick start guide"],
    },
    {
      id: "apex-ultra",
      cat: "watch",
      name: "Apex Ultra Rugged Watch",
      price: 6499,
      image: "assets/images/products/apex-ultra.jpg",
      tag: "Wearables",
      desc: '1.43" AMOLED, built-in GPS, 5ATM waterproof and a 14-day military-grade battery.',
      longDesc:
        "Built for the extremes. Apex Ultra pairs a bright 1.43-inch AMOLED display with a military-grade body, 5ATM waterproofing and dual-band GPS so it keeps up anywhere — trails, gym or office. Track 120+ sports, monitor your heart around the clock, and go up to 14 days between charges.",
      features: [
        '1.43" AMOLED always-on display',
        "Dual-band GPS with route tracking",
        "5ATM waterproof, MIL-STD-810H build",
        "14-day battery / 25 days in power-save",
        "120+ sport modes & 24/7 heart-rate",
        "Bluetooth calling + smart notifications",
      ],
      specs: {
        Display: '1.43" AMOLED',
        Battery: "Up to 14 days",
        GPS: "Dual-band (L1 + L5)",
        "Water Resistance": "5ATM",
        Durability: "MIL-STD-810H",
        Connectivity: "Bluetooth 5.3",
        Warranty: "1 year",
      },
      box: ["Apex Ultra watch", "Magnetic charging dock", "Extra strap", "Quick start guide"],
    },
    {
      id: "aero-buds",
      cat: "buds",
      name: "AeroBuds Pro TWS",
      price: 2499,
      image: "assets/images/products/aero-buds.jpg",
      tag: "Audio",
      desc: "Active noise cancelling, 32-hour playtime and a wireless-charging case.",
      longDesc:
        "Silence the noise, keep the music. AeroBuds Pro pack hybrid active noise cancelling, rich 10mm drivers and a total of 32 hours of playback with the pocketable case that also charges wirelessly. Touch controls, IPX5 sweat resistance and low-latency game mode make them the only pair you need.",
      features: [
        "Hybrid ANC up to -35dB",
        "32-hour total playtime (ANC off)",
        "Wireless charging + fast Type-C",
        "Low-latency game mode (60ms)",
        "IPX5 sweat & splash resistant",
        "Transparency mode for calls & commute",
      ],
      specs: {
        Drivers: "10mm dynamic",
        ANC: "Hybrid, up to -35dB",
        Playtime: "8h buds / 32h with case",
        Charging: "Type-C + Qi wireless",
        Bluetooth: "5.3, dual-device",
        "Water Resistance": "IPX5",
        Warranty: "1 year",
      },
      box: ["AeroBuds Pro pair", "Charging case", "Eartips (S/M/L)", "Type-C cable", "Quick start guide"],
    },
    {
      id: "studio-max",
      cat: "headphones",
      name: "StudioMax ANC Headphones",
      price: 5999,
      image: "assets/images/products/studio-max.jpg",
      tag: "Audio",
      desc: "40mm drivers, hybrid ANC, 40-hour battery and plush memory-foam comfort.",
      longDesc:
        "Studio sound, anywhere. StudioMax uses 40mm dynamic drivers tuned for rich bass and clear highs, hybrid ANC to erase the world around you, and 40 hours of playback on a single charge. Plush memory-foam earcups and a foldable design keep all-day listening effortless.",
      features: [
        "40mm dynamic drivers, Hi-Res certified",
        "Hybrid ANC with ambient mode",
        "40-hour battery, 10-min charge = 5h",
        "Memory-foam earcups, foldable design",
        "Multipoint Bluetooth 5.3",
        "Built-in mic with ENC for calls",
      ],
      specs: {
        Drivers: "40mm dynamic",
        ANC: "Hybrid",
        Playtime: "Up to 40 hours",
        Charging: "Type-C fast charge",
        Bluetooth: "5.3 multipoint",
        Weight: "285g",
        Warranty: "1 year",
      },
      box: ["StudioMax headphones", "Carry pouch", "Audio cable", "Type-C cable", "Quick start guide"],
    },
    {
      id: "volt-bank",
      cat: "powerbank",
      name: "VoltBank 20000 Power Bank",
      price: 2299,
      image: "assets/images/products/volt-bank.jpg",
      tag: "Accessories",
      desc: "20000mAh capacity, 22.5W fast charge, dual output and LED digital display.",
      longDesc:
        "Charge everything, everywhere. VoltBank packs 20000mAh of real capacity into a slim shell, pushes up to 22.5W through two USB outputs, and shows exactly how much power is left on its LED display. Fully charge a smartphone 4-5 times or keep a laptop topped up on the go.",
      features: [
        "20000mAh high-density Li-Po battery",
        "22.5W fast charging (USB-C + USB-A)",
        "Dual-output: two devices at once",
        "LED digital display with real-time %",
        "Pass-through charging support",
        "Premium fabric finish, airline-safe",
      ],
      specs: {
        Capacity: "20000mAh",
        Output: "USB-C PD 22.5W + USB-A 22.5W",
        Input: "USB-C PD 18W",
        Display: "LED digital",
        Weight: "410g",
        Safety: "Over-charge / over-current",
        Warranty: "1 year",
      },
      box: ["VoltBank 20000 power bank", "USB-C cable", "Quick start guide"],
    },
    {
      id: "gan-charger",
      cat: "charger",
      name: "GaN 65W Fast Charger",
      price: 1299,
      image: "assets/images/products/gan-charger.jpg",
      tag: "Accessories",
      desc: "GaN technology, 65W power, 2x USB-C + USB-A for laptop, phone and tablet.",
      longDesc:
        "One charger for everything. Thanks to gallium-nitride (GaN) technology, this compact 65W charger is powerful enough for a laptop, yet small enough for your pocket. Charge a phone, tablet and earbuds at once with two USB-C ports and one USB-A — foldable pins travel with you.",
      features: [
        "65W total GaN output",
        "2x USB-C (PD) + 1x USB-A (QC)",
        "Powers laptops, tablets, phones & more",
        "Foldable plug, ultra-compact design",
        "Multi-protocol: PD 3.0, QC 4+, PPS",
        "Smart power distribution across ports",
      ],
      specs: {
        Output: "65W total (USB-C PD 3.0 + USB-A QC 4+)",
        Ports: "2x USB-C, 1x USB-A",
        Technology: "GaN (gallium nitride)",
        Input: "100-240V, global",
        Plug: "Foldable",
        Weight: "112g",
        Warranty: "1 year",
      },
      box: ["GaN 65W charger", "Type-C to Type-C cable", "Quick start guide"],
    },
    {
      id: "mech-key",
      cat: "keyboard",
      name: "MechKey TKL RGB Keyboard",
      price: 3499,
      image: "assets/images/products/mech-key.jpg",
      tag: "Gaming",
      desc: "Hot-swappable red switches, PBT keycaps, per-key RGB and a compact 87-key layout.",
      longDesc:
        "Type and game in style. MechKey TKL brings a hot-swappable mechanical feel with smooth red switches, premium PBT keycaps and vivid per-key RGB. The space-saving 87-key layout keeps your desk clean, while the aluminium plate and sturdy cable give it a rock-solid feel.",
      features: [
        "Hot-swappable mechanical red switches",
        "Per-key RGB with software customisation",
        "PBT double-shot keycaps, shine-proof",
        "87-key TKL layout, aluminium plate",
        "Anti-ghosting + full-key rollover",
        "Wired Type-C, detachable cable",
      ],
      specs: {
        Switches: "Hot-swappable linear red",
        Layout: "87 keys (TKL)",
        Keycaps: "PBT double-shot",
        Lighting: "Per-key RGB",
        Rollover: "NKRO / anti-ghosting",
        Connection: "Wired USB-C",
        Warranty: "1 year",
      },
      box: ["MechKey TKL keyboard", "Detachable Type-C cable", "Keycap puller", "Switch puller", "Quick start guide"],
    },
    {
      id: "rapid-glide",
      cat: "mouse",
      name: "RapidGlide Pro Mouse",
      price: 1899,
      image: "assets/images/products/rapid-glide.jpg",
      tag: "Gaming",
      desc: "26K DPI optical sensor, 1000Hz polling, 60g ultralight build and 70-hour battery.",
      longDesc:
        "Speed you can feel. RapidGlide Pro pairs a 26,000 DPI optical sensor with a feather-light 60g shell and 1000Hz polling for pixel-perfect tracking. Wireless freedom, 70-hour battery, five programmable buttons and skates that glide — engineered for fast, precise play.",
      features: [
        "26,000 DPI high-precision optical sensor",
        "1000Hz polling rate (1ms response)",
        "Ultralight 60g honeycomb-free shell",
        "70-hour battery, USB-C fast charging",
        "5 programmable buttons + on-board memory",
        "Low-latency 2.4GHz wireless + BT 5.2",
      ],
      specs: {
        Sensor: "26,000 DPI optical",
        Polling: "1000Hz / 1ms",
        Weight: "60g",
        Battery: "Up to 70 hours",
        Buttons: "5 programmable",
        Connection: "2.4GHz wireless / BT 5.2 / wired",
        Warranty: "1 year",
      },
      box: ["RapidGlide Pro mouse", "USB-C cable", "2.4GHz dongle", "Extra skates", "Quick start guide"],
    },
  ];

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ============================================================
     Homepage marketing config (editable from the admin panel)
     Keys: sgi_hero_slides, sgi_promo, sgi_flash_products
     ============================================================ */

  var HERO_SLIDES_KEY = "sgi_hero_slides";
  var PROMO_KEY = "sgi_promo";
  var FLASH_KEY = "sgi_flash_products";

  var DEFAULT_HERO_SLIDES = [
    {
      image: "assets/images/banners/tech-fest.svg",
      kicker: "Tech Fest",
      title: "Upgrade Your Lifestyle",
      subtitle:
        "Premium smart watches, headphones, earbuds, speakers, phones and accessories — engineered for everyday brilliance.",
      badge: "Up to 40% OFF",
      cta: "Shop Now",
      link: "#products",
    },
    {
      image: "assets/images/banners/smart-deals.svg",
      kicker: "Smart Deals",
      title: "Wearables Worth Watching",
      subtitle: "Track your health, take calls and stay connected — right from your wrist.",
      badge: "From ৳1,499",
      cta: "Shop Now",
      link: "#products",
    },
    {
      image: "assets/images/banners/audio-week.svg",
      kicker: "Audio Week",
      title: "Sound That Moves You",
      subtitle: "Deep-bass neckbands and 360° speakers that fill any room with big sound.",
      badge: "Extra 20% OFF",
      cta: "Shop Now",
      link: "#products",
    },
  ];

  var DEFAULT_PROMO = {
    image: "assets/images/banners/mega-sale.svg",
    title: "BIG DEALS ARE ",
    titleHighlight: "LIVE",
    subtitle: "Mega Sale · Up to 50% off",
    cta: "SHOP NOW",
    link: "#products",
    enabled: true,
  };

  function loadJSON(key) {
    try {
      var d = JSON.parse(localStorage.getItem(key));
      return d && typeof d === "object" ? d : null;
    } catch (e) {
      return null;
    }
  }

  function getHeroSlides() {
    var saved = loadJSON(HERO_SLIDES_KEY);
    if (saved && Array.isArray(saved.slides) && saved.slides.length) return saved.slides;
    return DEFAULT_HERO_SLIDES;
  }

  function getPromo() {
    var saved = loadJSON(PROMO_KEY);
    return saved || DEFAULT_PROMO;
  }

  function getFlashProductIds() {
    var saved = loadJSON(FLASH_KEY);
    if (saved && Array.isArray(saved.ids)) return saved.ids;
    return null; // null means "all products"
  }

  function formatMoney(n) {
    return "৳" + Math.round(Number(n) || 0).toLocaleString("en-US");
  }

  function getCustomProducts() {
    try {
      var data = JSON.parse(localStorage.getItem(PRODUCTS_KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function getProducts() {
    return DEFAULT_PRODUCTS.concat(getCustomProducts());
  }

  function getProduct(id) {
    return getProducts().find(function (p) {
      return p.id === id;
    }) || null;
  }

  function mediaHTML(p) {
    if (p.image) {
      return '<img class="product-img" src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '">';
    }
    return CATEGORY_SVGS[p.cat] || CATEGORY_SVGS.watch;
  }

  function cardHTML(p) {
    var price = formatMoney(p.price);
    var tag = p.tag || "New Arrival";
    var desc = p.desc || "";
    var url = "product.html?id=" + encodeURIComponent(p.id);
    return (
      '<article class="product-card" data-cat="' + escapeHtml(p.cat) + '" data-id="' + escapeHtml(p.id) +
      '" data-name="' + escapeHtml(p.name) + '" data-price="' + escapeHtml(p.price) + '">' +
      '<button class="wishlist-btn" data-wishlist="' + escapeHtml(p.id) + '" aria-label="Add to wishlist" aria-pressed="false">' + HEART_SVG + "</button>" +
      '<a class="product-media" href="' + url + '" aria-label="View ' + escapeHtml(p.name) + '">' + mediaHTML(p) + "</a>" +
      '<div class="product-info">' +
      '<span class="product-tag">' + escapeHtml(tag) + "</span>" +
      '<h3><a class="product-title" href="' + url + '">' + escapeHtml(p.name) + "</a></h3>" +
      "<p>" + escapeHtml(desc) + "</p>" +
      '<div class="product-bottom">' +
      '<span class="price">' + price + "</span>" +
      '<div class="product-actions">' +
      '<button class="btn btn-sm btn-cart" data-add-to-cart>Add to Cart</button>' +
      '<button class="btn btn-sm btn-buy" data-buy-now>Buy Now</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  var BANNER_KEY = "sgi_banner";
  var BANNER_COLORS = {
    blue: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    green: "linear-gradient(135deg, #10b981, #059669)",
    red: "linear-gradient(135deg, #ef4444, #dc2626)",
    orange: "linear-gradient(135deg, #f59e0b, #ea580c)",
    purple: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
  };

  function renderBanner() {
    var el = document.getElementById("topBanner");
    if (!el) return;
    if (sessionStorage.getItem("sgi_banner_dismissed") === "1") return;

    var banner = null;
    try {
      banner = JSON.parse(localStorage.getItem(BANNER_KEY));
    } catch (e) {
      banner = null;
    }

    var textEl = document.getElementById("topBannerText");
    if (!banner || !banner.enabled || !(banner.text || "").trim()) {
      el.hidden = true;
      document.body.classList.remove("has-banner");
      return;
    }

    textEl.textContent = banner.text;
    if (banner.link) {
      textEl.setAttribute("href", banner.link);
    } else {
      textEl.removeAttribute("href");
    }
    if (BANNER_COLORS[banner.color]) {
      el.style.background = BANNER_COLORS[banner.color];
    } else {
      el.style.background = "";
    }

    el.hidden = false;
    document.body.classList.add("has-banner");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var el = document.getElementById("topBanner");
    var closeBtn = document.getElementById("topBannerClose");
    if (!el) return;
    renderBanner();
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        el.hidden = true;
        document.body.classList.remove("has-banner");
        sessionStorage.setItem("sgi_banner_dismissed", "1");
      });
    }
  });

  window.SGI = {
    DEFAULT_PRODUCTS: DEFAULT_PRODUCTS,
    getProducts: getProducts,
    getProduct: getProduct,
    mediaHTML: mediaHTML,
    cardHTML: cardHTML,
    HEART_SVG: HEART_SVG,
    formatMoney: formatMoney,
    escapeHtml: escapeHtml,
    renderBanner: renderBanner,
    BANNER_KEY: BANNER_KEY,
    BANNER_COLORS: BANNER_COLORS,
    HERO_SLIDES_KEY: HERO_SLIDES_KEY,
    PROMO_KEY: PROMO_KEY,
    FLASH_KEY: FLASH_KEY,
    DEFAULT_HERO_SLIDES: DEFAULT_HERO_SLIDES,
    DEFAULT_PROMO: DEFAULT_PROMO,
    getHeroSlides: getHeroSlides,
    getPromo: getPromo,
    getFlashProductIds: getFlashProductIds,
  };
})();
