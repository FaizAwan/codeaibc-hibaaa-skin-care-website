/* app.js — menu rendering, cart (localStorage), checkout → WhatsApp message,
   reveal-on-scroll, animated counters, toasts. */
(function () {
  const KEY = "crumb_cart_v1";
  const $ = (id) => document.getElementById(id);
  const money = (n) => "PKR " + Number(n || 0).toLocaleString();

  function toast(msg, err) {
    const t = document.createElement("div");
    t.className = "toast" + (err ? " err" : "");
    t.textContent = msg;
    $("toastRoot").appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  /* ---------- small SVG thumb per menu item (offline, no images) ---------- */
  function thumb(hue) {
    const svg = '<svg viewBox="0 0 200 120" role="img" aria-hidden="true">' +
      '<rect width="200" height="120" fill="hsl(' + hue + ',45%,92%)"/>' +
      '<path d="M40 85 q12 -38 60 -44 q48 6 60 44 q-30 14 -60 14 q-30 0 -60 -14 z" fill="hsl(' + hue + ',50%,45%)"/>' +
      '<path d="M52 80 q12 -28 48 -33 q36 5 48 33" stroke="hsl(' + hue + ',45%,28%)" stroke-width="3" fill="none" opacity=".5"/>' +
      '<ellipse cx="100" cy="100" rx="70" ry="8" fill="hsl(' + hue + ',30%,75%)"/></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------- menu ---------- */
  $("menuGrid").innerHTML = CONFIG.items.map((it) =>
    '<article class="mcard"><div class="thumb"><img src="' + thumb(it.hue) + '" alt="' + it.name + '" width="200" height="120" loading="lazy"></div>' +
    "<h3>" + it.name + "</h3><p>" + it.desc + "</p>" +
    '<div class="row"><span class="price">' + money(it.price) + '</span><button class="btn btn-primary" data-add="' + it.id + '">Add</button></div></article>').join("");

  /* ---------- cart ---------- */
  function cart() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function setCart(c) { localStorage.setItem(KEY, JSON.stringify(c)); drawCart(); }
  function count() { return cart().reduce((t, l) => t + l.qty, 0); }

  function totals() {
    const sub = cart().reduce((t, l) => t + l.price * l.qty, 0);
    const del = sub === 0 ? 0 : (sub >= CONFIG.freeDeliveryAbove ? 0 : CONFIG.deliveryFee);
    return { sub: sub, del: del, total: sub + del };
  }

  function drawCart() {
    const c = cart(), t = totals();
    $("cartCount").textContent = count();
    $("cartCount").hidden = count() === 0;
    $("cartLines").innerHTML = c.length ? c.map((l) =>
      '<div class="cart-line"><span class="nm">' + l.name + '</span><span>' + money(l.price * l.qty) + "</span>" +
      '<span class="pr">' + money(l.price) + " each</span>" +
      '<span class="qty"><button data-dec="' + l.id + '" aria-label="Decrease ' + l.name + '">−</button><span>' + l.qty + '</span><button data-inc="' + l.id + '" aria-label="Increase ' + l.name + '">+</button></span></div>').join("")
      : '<p class="cart-empty">Your cart is empty — add something warm from the menu.</p>';
    $("cartSubtotal").textContent = money(t.sub);
    $("cartDelivery").textContent = t.del === 0 && t.sub > 0 ? "Free" : money(t.del);
    $("cartTotal").textContent = money(t.total);
    $("freeShipHint").textContent = t.sub > 0 && t.sub < CONFIG.freeDeliveryAbove
      ? "Add " + money(CONFIG.freeDeliveryAbove - t.sub) + " more for free delivery."
      : "Free delivery above " + money(CONFIG.freeDeliveryAbove) + ".";
  }

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const it = CONFIG.items.find((x) => x.id === add.dataset.add);
      const c = cart(); const line = c.find((l) => l.id === it.id);
      if (line) line.qty++; else c.push({ id: it.id, name: it.name, price: it.price, qty: 1 });
      setCart(c); toast(it.name + " added to cart."); openCart();
      return;
    }
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc || dec) {
      const id = (inc || dec).dataset.inc || (inc || dec).dataset.dec;
      const c = cart(); const line = c.find((l) => l.id === id);
      if (line) { line.qty += inc ? 1 : -1; setCart(c.filter((l) => l.qty > 0)); }
    }
  });

  /* ---------- drawer ---------- */
  function openCart() { $("cartDrawer").hidden = false; $("cartBackdrop").hidden = false; }
  function closeCart() { $("cartDrawer").hidden = true; $("cartBackdrop").hidden = true; }
  $("cartOpenBtn").onclick = openCart;
  $("cartCloseBtn").onclick = closeCart;
  $("cartBackdrop").onclick = closeCart;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

  /* ---------- checkout → WhatsApp ---------- */
  function waLink(text) { return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text); }
  $("waOrderBtn").href = waLink("Assalam-o-alaikum! I would like to place an order at " + CONFIG.name + ".");
  $("waFooterBtn").href = waLink("Assalam-o-alaikum! I have a question about " + CONFIG.name + ".");

  $("checkoutForm").onsubmit = (e) => {
    e.preventDefault();
    const c = cart();
    if (!c.length) { toast("Your cart is empty.", true); return; }
    const g = (id) => $(id).value.trim();
    const name = g("ckName"), phone = g("ckPhone"), addr = g("ckAddr"), pay = $("ckPay").value;
    let ok = true;
    [["ckName", !!name], ["ckPhone", /^0\d{3}-?\d{7}$/.test(phone.replace(/\s/g, ""))], ["ckAddr", !!addr]].forEach(([id, valid]) => {
      const f = $(id).closest(".field");
      f.classList.toggle("invalid", !valid);
      f.querySelector(".err").textContent = valid ? "" : id === "ckPhone" ? "Enter a phone like 0300-1234567." : "This field is required.";
      if (!valid) ok = false;
    });
    if (!ok) { toast("Please fix the highlighted fields.", true); return; }
    const t = totals();
    const orderNo = "CC-" + Date.now().toString().slice(-6);
    const msg = "Order " + orderNo + " — " + CONFIG.name + "\n" +
      "Name: " + name + "\nPhone: " + phone + "\nAddress: " + addr + "\nPayment: " + pay + "\n\n" +
      c.map((l) => "• " + l.qty + " x " + l.name + " — " + money(l.price * l.qty)).join("\n") +
      "\n\nSubtotal: " + money(t.sub) + "\nDelivery: " + (t.del === 0 ? "Free" : money(t.del)) + "\nTotal: " + money(t.total);
    setCart([]);
    closeCart();
    toast("Order " + orderNo + " ready — opening WhatsApp.");
    window.open(waLink(msg), "_blank", "noopener");
  };

  /* ---------- reveal on scroll + counters ---------- */
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    document.querySelectorAll(".reveal,.mcard").forEach((el) => el.classList.add("in"));
    document.querySelectorAll(".num").forEach((el) => el.textContent = el.dataset.count);
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: .15 });
    document.querySelectorAll(".reveal,.mcard").forEach((el, i) => {
      el.style.transitionDelay = (el.classList.contains("mcard") ? (i % 3) * 90 : 0) + "ms";
      io.observe(el);
    });
    const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const end = Number(en.target.dataset.count), t0 = performance.now();
      (function tick(now) {
        const p = Math.min(1, (now - t0) / 1400);
        en.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }), { threshold: .4 });
    document.querySelectorAll(".num").forEach((el) => cio.observe(el));
  }

  $("year").textContent = new Date().getFullYear();
  drawCart();
})();