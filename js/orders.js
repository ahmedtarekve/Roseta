/* ==========================================================
   Roseta — owner dashboard (/orders)
   Reads the orders through the Apps Script web app (JSONP) and
   writes status / deposit changes back to the Sheet.
   No secret lives in this file: the passcode is typed by the owner.
   ========================================================== */
(function () {
  "use strict";

  var CFG = (typeof STORE_CONFIG !== "undefined") ? STORE_CONFIG : null;
  var ENDPOINT = (CFG && CFG.ordersEndpoint) || "";
  var KEY_STORE = "roseta_dash_key";
  var STATUSES = ["New", "In progress", "Delivered", "Canceled", "Return"];
  var CLOSED = ["Canceled", "Return"];

  var key = readStorage(KEY_STORE) || "";
  var orders = [];
  var filter = "All";

  var $ = function (id) { return document.getElementById(id); };

  function readStorage(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function writeStorage(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function dropStorage(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* ---------- reading the orders (script tag, so no CORS setup) ---------- */
  var seq = 0;
  function read() {
    return new Promise(function (resolve, reject) {
      if (!ENDPOINT) { reject(new Error("no-endpoint")); return; }
      var name = "rosetaDashCallback" + (++seq);
      var s = document.createElement("script");
      var done = false;
      var timer = setTimeout(function () { finish(); reject(new Error("timeout")); }, 20000);
      function finish() {
        clearTimeout(timer);
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
      }
      window[name] = function (data) { if (done) return; done = true; finish(); resolve(data); };
      s.onerror = function () { if (done) return; done = true; finish(); reject(new Error("network")); };
      s.src = ENDPOINT + "?action=orders&callback=" + name +
        "&key=" + encodeURIComponent(key) + "&_=" + Date.now();
      document.body.appendChild(s);
    });
  }

  /* ---------- writing one change back to the Sheet ---------- */
  function postUpdate(payload) {
    var body = JSON.stringify(Object.assign({ action: "update", key: key }, payload));
    return fetch(ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: body
    }).catch(function () { /* the read-back below decides if it worked */ });
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* apply a change, then re-read until the Sheet shows it (or give up) */
  async function saveChange(payload, ok) {
    await postUpdate(payload);
    for (var i = 0; i < 8; i++) {
      await wait(700);
      try {
        var data = await read();
        if (data && data.ok) {
          orders = data.orders || [];
          if (ok(orders)) { render(); return true; }
        }
      } catch (e) { /* keep trying */ }
    }
    render();
    return false;
  }

  /* ------------------------------ helpers ------------------------------ */
  function money(n) {
    n = Number(n) || 0;
    return n.toLocaleString("en-US") + " EGP";
  }
  function waLink(phone) {
    var d = String(phone || "").replace(/\D/g, "");
    if (!d) return "";
    if (d.length === 11 && d.charAt(0) === "0") d = "20" + d.slice(1);
    return "https://wa.me/" + d;
  }
  var MONTHS = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
    Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
  /* The sheet can hand back a real date, which arrives as "Mon Dec 07 2026 07:13:00 GMT-0800 (...)".
     Show the same wall clock the sheet shows, without shifting time zones. */
  function fmtAt(s) {
    s = String(s || "");
    var m = /^[A-Za-z]{3} ([A-Za-z]{3}) (\d{2}) (\d{4}) (\d{2}:\d{2})/.exec(s);
    if (m && MONTHS[m[1]]) return m[3] + "-" + MONTHS[m[1]] + "-" + m[2] + " " + m[4];
    return s;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  /* ------------------------------ gate ------------------------------ */
  function showGate(message) {
    $("board").hidden = true;
    $("gate").hidden = false;
    if (message) { $("gateError").textContent = message; $("gateError").hidden = false; }
  }

  async function openWithKey(candidate) {
    key = candidate;
    var data = await read();
    if (!data || !data.ok) {
      if (data && data.error === "unauthorized") throw new Error("unauthorized");
      throw new Error(data && data.error ? data.error : "failed");
    }
    if (!Array.isArray(data.orders)) throw new Error("needs-update");
    writeStorage(KEY_STORE, key);
    orders = data.orders || [];
    $("gate").hidden = true;
    $("board").hidden = false;
    render(data.at);
  }

  $("gateForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var value = $("passcode").value.trim();
    if (!value) return;
    $("gateBtn").disabled = true;
    $("gateError").hidden = true;
    try {
      await openWithKey(value);
      $("passcode").value = "";
    } catch (err) {
      dropStorage(KEY_STORE);
      showGate(err.message === "unauthorized"
        ? "That passcode is not right. Try again."
        : err.message === "needs-update"
          ? "The orders script still needs its new version. Paste the latest Code.gs into Apps Script, deploy it as a New version, then try again."
          : "Could not read the orders. Check your connection and try again, and if the new Code.gs has not been deployed yet, deploy it first.");
    } finally {
      $("gateBtn").disabled = false;
    }
  });

  $("signOutBtn").addEventListener("click", function () {
    dropStorage(KEY_STORE);
    key = "";
    orders = [];
    showGate("");
  });

  $("refreshBtn").addEventListener("click", function () { load(); });

  /* ------------------------------ render ------------------------------ */
  async function load() {
    $("refreshBtn").disabled = true;
    try {
      var data = await read();
      if (!data || !data.ok) {
        if (data && data.error === "unauthorized") { dropStorage(KEY_STORE); showGate("Your passcode is no longer accepted. Enter it again."); return; }
        throw new Error("failed");
      }
      if (!Array.isArray(data.orders)) { dropStorage(KEY_STORE); showGate("The orders script still needs its new version. Paste the latest Code.gs into Apps Script, deploy it as a New version, then try again."); return; }
      orders = data.orders || [];
      render(data.at);
    } catch (e) {
      $("updated").textContent = "Could not refresh. Showing the last list you loaded.";
    } finally {
      $("refreshBtn").disabled = false;
    }
  }

  function active() { return orders.filter(function (o) { return CLOSED.indexOf(o.status) < 0; }); }

  function render(stamp) {
    var act = active();
    var sales = act.reduce(function (s, o) { return s + (Number(o.total) || 0); }, 0);
    var deposits = act.reduce(function (s, o) { return s + (o.depositReceived ? Number(o.deposit) || 0 : 0); }, 0);
    var onDelivery = act.reduce(function (s, o) { return s + Math.max(0, (Number(o.total) || 0) - (Number(o.deposit) || 0)); }, 0);
    var closed = orders.length - act.length;

    $("updated").textContent = stamp ? "Updated " + stamp : "";

    var stats = $("stats");
    stats.innerHTML = "";
    [
      { label: "Orders", value: String(orders.length), sub: closed ? closed + " canceled / return" : "all orders" },
      { label: "Total sales", value: money(sales), sub: "website prices" },
      { label: "Deposits received", value: money(deposits), sub: "ticked orders" },
      { label: "Balance on delivery", value: money(onDelivery), sub: "to collect" }
    ].forEach(function (s) {
      var box = el("div", "stat");
      box.appendChild(el("span", "stat-label", s.label));
      box.appendChild(el("strong", "stat-value", s.value));
      box.appendChild(el("span", "stat-sub", s.sub));
      stats.appendChild(box);
    });

    var counts = { All: orders.length };
    STATUSES.forEach(function (s) { counts[s] = orders.filter(function (o) { return o.status === s; }).length; });
    var filters = $("filters");
    filters.innerHTML = "";
    ["All"].concat(STATUSES).forEach(function (name) {
      var b = el("button", "chip" + (filter === name ? " chip-on" : ""), name + " " + (counts[name] || 0));
      b.type = "button";
      b.addEventListener("click", function () { filter = name; render(stamp); });
      filters.appendChild(b);
    });

    var list = $("list");
    list.innerHTML = "";
    var shown = orders.filter(function (o) { return filter === "All" || o.status === filter; });
    $("empty").hidden = shown.length > 0;
    shown.forEach(function (o) { list.appendChild(card(o)); });
  }

  function card(o) {
    var art = el("article", "order-card status-" + o.status.toLowerCase().replace(/\s+/g, "-"));

    var top = el("div", "oc-top");
    top.appendChild(el("strong", "oc-id", o.id));
    top.appendChild(el("span", "pill", o.status));
    art.appendChild(top);
    art.appendChild(el("div", "oc-date", fmtAt(o.at)));

    var who = el("div", "oc-who");
    who.appendChild(el("span", "oc-name", o.name || "-"));
    if (o.phone) {
      var tel = el("a", "oc-phone", o.phone);
      tel.href = "tel:" + String(o.phone).replace(/\s+/g, "");
      who.appendChild(tel);
      var wa = waLink(o.phone);
      if (wa) {
        var w = el("a", "oc-wa", "WhatsApp");
        w.href = wa; w.target = "_blank"; w.rel = "noopener";
        who.appendChild(w);
      }
    }
    art.appendChild(who);

    art.appendChild(el("div", "oc-meta", [o.gov, o.address].filter(Boolean).join(" · ")));
    if (o.items) art.appendChild(el("div", "oc-items", o.items));
    if (o.notes) art.appendChild(el("div", "oc-notes", "Note: " + o.notes));

    var moneyRow = el("div", "oc-money");
    moneyRow.appendChild(el("span", null, "Total " + money(o.total)));
    moneyRow.appendChild(el("span", null, "Deposit " + money(o.deposit)));
    moneyRow.appendChild(el("span", null, "Balance " + money(Math.max(0, (Number(o.total) || 0) - (Number(o.deposit) || 0)))));
    art.appendChild(moneyRow);

    var actions = el("div", "oc-actions");

    var statusWrap = el("label", "oc-status");
    statusWrap.appendChild(el("span", "oc-status-label", "Status"));
    var sel = document.createElement("select");
    STATUSES.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s; opt.textContent = s;
      if (s === o.status) opt.selected = true;
      sel.appendChild(opt);
    });
    statusWrap.appendChild(sel);
    actions.appendChild(statusWrap);

    var depWrap = el("label", "oc-dep");
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!o.depositReceived;
    depWrap.appendChild(cb);
    depWrap.appendChild(el("span", null, "Deposit received"));
    actions.appendChild(depWrap);

    art.appendChild(actions);

    var saved = el("div", "oc-saved", "");
    saved.hidden = true;
    art.appendChild(saved);

    function note(text, bad) {
      saved.textContent = text;
      saved.className = "oc-saved" + (bad ? " oc-saved-bad" : "");
      saved.hidden = false;
    }

    sel.addEventListener("change", async function () {
      var wanted = sel.value;
      sel.disabled = true; cb.disabled = true;
      note("Saving…");
      var ok = await saveChange({ id: o.id, status: wanted }, function (list) {
        var found = list.filter(function (x) { return x.id === o.id; })[0];
        return found && found.status === wanted;
      });
      if (ok) { note("Saved ✓"); } else { note("Not saved. Check the connection and try again.", true); sel.value = o.status; sel.disabled = false; cb.disabled = false; }
    });

    cb.addEventListener("change", async function () {
      var wanted = cb.checked;
      sel.disabled = true; cb.disabled = true;
      note("Saving…");
      var ok = await saveChange({ id: o.id, depositReceived: wanted }, function (list) {
        var found = list.filter(function (x) { return x.id === o.id; })[0];
        return found && found.depositReceived === wanted;
      });
      if (ok) { note("Saved ✓"); } else { note("Not saved. Check the connection and try again.", true); cb.checked = !wanted; sel.disabled = false; cb.disabled = false; }
    });

    return art;
  }

  /* ------------------------------ start ------------------------------ */
  if (!ENDPOINT) {
    showGate("The order endpoint is not configured yet.");
  } else if (key) {
    load().catch(function () { showGate(""); });
  } else {
    showGate("");
  }
})();
