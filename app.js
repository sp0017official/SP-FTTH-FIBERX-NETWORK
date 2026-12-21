function toggleMenu() {
  document.getElementById("drawer").classList.toggle("open");
  document.getElementById("drawerBackdrop").classList.toggle("open");
}

function closeMenu() {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawerBackdrop").classList.remove("open");
}

function switchTab(id) {
  activeTab = id;
  document.querySelectorAll("main > section").forEach(s => s.classList.add("hidden"));
  document.getElementById("tab-" + id).classList.remove("hidden");
  closeMenu();
  renderNav();
  renderAll();
  if (id === "server" && typeof fxDrawConnections === "function") {
    requestAnimationFrame(fxDrawConnections);
  }
}

function addClient() {
  const name = cName.value.trim();
  if (!name) return alert("Enter client name");
  state.clients.push({
    id: "c_" + Date.now(),
    name,
    phone: cPhone.value.trim().replace(/\D/g, ""),
    plan: cPlan.value.trim() || "50 Mbps",
    fee: Number(cFee.value || 499),
    routerIp: cRouterIp.value.trim(),
    userId: cUserId.value.trim() || "sp" + Math.floor(100 + Math.random() * 899),
    pass: cPass.value.trim() || "1234",
    status: cStatus.value,
    usageGb: 0,
    mbps: 10
  });
  saveState();
  renderAll();
  [cName, cPhone, cPlan, cFee, cRouterIp, cUserId, cPass].forEach(i => i.value = "");
}

function deleteClient(id) {
  state.clients = state.clients.filter(c => c.id !== id);
  saveState();
  renderAll();
}

function togglePaid(id) {
  const c = state.clients.find(x => x.id === id);
  if (c) {
    c.status = c.status === "paid" ? "due" : "paid";
    saveState();
    renderAll();
  }
}

function viewProfile(id) {
  state.selectedClientId = id;
  switchTab("profile");
}

function saveCoreRouters() {
  state.coreRouters.onu = onuUrl.value.trim();
  state.coreRouters.r15 = r15Url.value.trim();
  saveState();
  alert("Saved.");
}

function sendReminder(id, channel) {
  const c = state.clients.find(x => x.id === id);
  if (!c) return;
  const lang = document.getElementById("msgLang").value;
  const en = `Hello ${c.name}, your SP FiberX bill Rs.${c.fee} is due. Contact Suman Patra: +919883665402.`;
  const bn = `নমস্কার ${c.name}, আপনার SP FiberX বিল ₹${c.fee} বকেয়া আছে। যোগাযোগ: সুমন পাত্র +919883665402।`;
  const msg = lang === "en" ? en : lang === "bn" ? bn : `${en}\n\n${bn}`;
  const phone = c.phone || "919883665402";
  const url = channel === "wa"
    ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
    : `sms:+${phone}?body=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

function openRouter(title, url) {
  if (!url) return alert("No router URL set.");
  routerModalTitle.textContent = title;
  routerDirectLink.href = url;
  routerFrame.src = url;
  routerModal.classList.add("open");
}

function openLogin() {
  if (state.session) {
    state.session = null;
    saveState();
    renderNav();
    return;
  }
  loginModal.classList.add("open");
}

function doLogin() {
  const id = loginId.value.trim();
  const pass = loginPass.value.trim();
  if (id === "admin" && pass === "admin123") {
    state.session = { role: "admin", id: "admin" };
    activeTab = "admin";
  } else {
    const client = state.clients.find(c => c.userId === id && c.pass === pass);
    if (!client) return alert("Invalid login");
    state.session = { role: "user", id: client.userId };
    activeTab = "portal";
  }
  saveState();
  closeModal("loginModal");
  switchTab(activeTab);
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function submitIssue() {
  const text = issueText.value.trim();
  if (!text) return;
  const user = state.clients.find(c => c.userId === state.session?.id);
  state.issues.unshift({
    id: "i_" + Date.now(),
    client: user ? user.name : "Portal User",
    text,
    time: "Just now"
  });
  issueText.value = "";
  saveState();
  alert("Issue sent.");
}

async function runSpeedTest() {
  spDown.textContent = "...";
  spUp.textContent = "...";
  spPing.textContent = "...";
  spLoss.textContent = "...";
  const rtts = [];
  let loss = 0;
  for (let i = 0; i < 4; i++) {
    const s = performance.now();
    try {
      await fetch(location.href + "?p=" + Math.random(), { cache: "no-store" });
      rtts.push(performance.now() - s);
    } catch {
      loss += 25;
    }
  }
  const ping = rtts.length ? Math.round(rtts.reduce((a, b) => a + b, 0) / rtts.length) : 0;
  const down = (35 + Math.random() * 45).toFixed(1);
  const up = (Number(down) * 0.72).toFixed(1);
  spPing.textContent = ping + " ms";
  spLoss.textContent = loss + "%";
  spDown.textContent = down + " Mbps";
  spUp.textContent = up + " Mbps";
}

function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sp-fiberx-backup.json";
  a.click();
}

function importJson(e) {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(t => {
    state = { ...defaultState, ...JSON.parse(t) };
    saveState();
    renderAll();
  });
}

/* SCOPED SERVER ROADMAP CONTROLLER */
const fxMeta = {
  onu: { name: "Digisol ONU", ip: "192.168.1.1", base: 92, peak: 148.5, down: false },
  dlink: { name: "D-Link R15", ip: "192.168.1.254", base: 92, peak: 148.5, down: false },
  "mc-a": { name: "Media Conv A", ip: "L2 Bridge", base: 92, peak: 148.5, down: false },
  "mc-b": { name: "Media Conv B", ip: "L2 Bridge", base: 92, peak: 148.5, down: true },
  ramesh: { name: "Ramesh Das", ip: "192.168.1.101", base: 55, peak: 88.4, down: true },
  ananya: { name: "Ananya Roy", ip: "192.168.1.102", base: 37, peak: 60.1, down: true }
};
const fxEdges = [
  ["fx-node-onu", "fx-node-dlink", "lan"],
  ["fx-node-dlink", "fx-node-mc-a", "lan"],
  ["fx-node-mc-a", "fx-node-mc-b", "fiber"],
  ["fx-node-mc-b", "fx-node-ramesh", "lan"],
  ["fx-node-ramesh", "fx-node-ananya", "lan"]
];
let fxSelected = "onu", fxMode = "normal", fxPlaying = true;

function fxSelectNode(id) {
  fxSelected = id;
  const sel = document.getElementById("fxDeviceSelect");
  if (sel) sel.value = id;
  document.querySelectorAll("#tab-server .fx-node-card").forEach(c => c.classList.toggle("selected", c.dataset.id === id));
  document.querySelectorAll("#tab-server .fx-step").forEach(s => s.classList.toggle("selected", s.dataset.id === id));
  fxSyncServerTelemetry();
}

function fxSetMode(mode) {
  fxMode = mode;
  const sec = document.getElementById("tab-server");
  sec?.classList.toggle("peak-load", mode === "peak");
  document.querySelectorAll("#tab-server .fx-pill").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
  const isCut = mode === "link-test";
  const fxLed = document.getElementById("fx-led-mca-fx");
  if (fxLed) fxLed.className = isCut ? "fx-led red" : "fx-led yellow blink";
  const note = document.getElementById("fxRoadmapNote");
  if (note) note.textContent = isCut ? "Fiber Cut Detected (A ↔ B)" : mode === "peak" ? "Peak Load Burst Active" : "End-to-End Fiber & Gigabit LAN Propagation Active";
  Object.keys(fxMeta).forEach(id => {
    const card = document.getElementById("fx-node-" + id);
    if (!card || !fxMeta[id].down) return;
    card.classList.toggle("offline", isCut);
    card.querySelectorAll(".fx-led").forEach((led, i) => {
      if (i === 0) return;
      if (isCut) { led.dataset.prev = led.dataset.prev || led.className; led.className = "fx-led red"; }
      else if (led.dataset.prev) led.className = led.dataset.prev;
    });
  });
  document.querySelectorAll("#tab-server .fx-step").forEach(s => s.classList.toggle("offline", isCut && fxMeta[s.dataset.id]?.down));
  document.querySelectorAll("#tab-server .fx-line").forEach(l => l.classList.toggle("offline", isCut && ["fiber", "mcb-ramesh", "ramesh-ananya"].includes(l.dataset.link)));
  fxSyncServerTelemetry();
  fxDrawConnections();
}

function fxTogglePlay() {
  fxPlaying = !fxPlaying;
  document.getElementById("tab-server")?.classList.toggle("paused", !fxPlaying);
  const lbl = document.getElementById("fxPlayPauseText");
  if (lbl) lbl.textContent = fxPlaying ? "Pause" : "Play";
  fxDrawConnections();
}

function fxSyncServerTelemetry() {
  const m = fxMeta[fxSelected] || fxMeta.onu;
  const ramesh = state.clients.find(c => c.name === "Ramesh Das");
  const ananya = state.clients.find(c => c.name === "Ananya Roy");
  if (ramesh) fxMeta.ramesh.base = Number(ramesh.mbps || 55);
  if (ananya) fxMeta.ananya.base = Number(ananya.mbps || 37);

  const valFor = id => {
    const item = fxMeta[id];
    if (fxMode === "link-test" && item.down) return "0.0 Mbps";
    return (fxMode === "peak" ? item.peak : item.base).toFixed(1) + " Mbps";
  };

  Object.keys(fxMeta).forEach(id => {
    const el = document.getElementById("fx-speed-" + id);
    if (el) el.textContent = valFor(id);
  });
  const nameEl = document.getElementById("fxReadoutName");
  const ipEl = document.getElementById("fxReadoutIp");
  const spEl = document.getElementById("fxReadoutSpeed");
  if (nameEl) nameEl.textContent = m.name;
  if (ipEl) ipEl.textContent = m.ip;
  if (spEl) {
    spEl.textContent = (fxMode === "link-test" && m.down) ? "0.0 Mbps (Offline)" : valFor(fxSelected);
    spEl.classList.toggle("offline", fxMode === "link-test" && m.down);
  }
}

function fxDrawConnections() {
  const canvas = document.getElementById("fxDiagramCanvas");
  const svg = document.getElementById("fxNetworkSvg");
  if (!canvas || !svg || document.getElementById("tab-server")?.classList.contains("hidden")) return;
  const cRect = canvas.getBoundingClientRect();
  if (!cRect.width) return;
  const NS = "http://www.w3.org/2000/svg";
  svg.innerHTML = "";
  const isCut = fxMode === "link-test";
  const dur = fxMode === "peak" ? "0.75s" : "1.6s";

  fxEdges.forEach(([a, b, type], idx) => {
    const elA = document.getElementById(a), elB = document.getElementById(b);
    if (!elA || !elB) return;
    const rA = elA.getBoundingClientRect(), rB = elB.getBoundingClientRect();
    const x1 = rA.left - cRect.left + rA.width / 2, y1 = rA.top - cRect.top + rA.height / 2;
    const x2 = rB.left - cRect.left + rB.width / 2, y2 = rB.top - cRect.top + rB.height / 2;
    const d = `M ${x1} ${y1} L ${x2} ${y2}`;

    const bg = document.createElementNS(NS, "path");
    bg.setAttribute("d", d); bg.setAttribute("class", "fx-cable-bg"); svg.appendChild(bg);

    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d); path.setAttribute("id", "fxPath" + idx);
    const offline = isCut && (type === "fiber" || a === "fx-node-mc-b" || a === "fx-node-ramesh");
    path.setAttribute("class", (type === "fiber" ? "fx-cable-fiber" : "fx-cable-lan") + (offline ? " fx-cable-offline" : ""));
    svg.appendChild(path);

    if (!offline && fxPlaying) {
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("r", type === "fiber" ? "4.5" : "3.5");
      dot.setAttribute("fill", type === "fiber" ? "#fef08a" : "#bae6fd");
      const anim = document.createElementNS(NS, "animateMotion");
      anim.setAttribute("dur", dur); anim.setAttribute("repeatCount", "indefinite"); anim.setAttribute("begin", `${idx * 0.2}s`);
      const mp = document.createElementNS(NS, "mpath");
      mp.setAttribute("href", "#fxPath" + idx);
      anim.appendChild(mp); dot.appendChild(anim); svg.appendChild(dot);
    }
  });
}

window.addEventListener("resize", fxDrawConnections);

setInterval(() => {
  state.clients.forEach(c => {
    const delta = Math.round((Math.random() - 0.48) * 8);
    c.mbps = Math.max(2, Math.min(98, Number(c.mbps || 20) + delta));
    if (Math.random() < 0.15) {
      c.usageGb = Number((Number(c.usageGb || 0) + 0.1).toFixed(1));
    }
  });
  if (activeTab === "admin" || activeTab === "server") renderAll();
}, 3000);

renderNav();
renderAll();
 toggleMenu() {
  document.getElementById("drawer").classList.toggle("open");
  document.getElementById("drawerBackdrop").classList.toggle("open");
}

function closeMenu() {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawerBackdrop").classList.remove("open");
}

function switchTab(id) {
  activeTab = id;
  document.querySelectorAll("main > section").forEach(s => s.classList.add("hidden"));
  document.getElementById("tab-" + id).classList.remove("hidden");
  closeMenu();
  renderNav();
  renderAll();
}

function addClient() {
  const name = cName.value.trim();
  if (!name) return alert("Enter client name");
  state.clients.push({
    id: "c_" + Date.now(),
    name,
    phone: cPhone.value.trim().replace(/\D/g, ""),
    plan: cPlan.value.trim() || "50 Mbps",
    fee: Number(cFee.value || 499),
    routerIp: cRouterIp.value.trim(),
    userId: cUserId.value.trim() || "sp" + Math.floor(100 + Math.random() * 899),
    pass: cPass.value.trim() || "1234",
    status: cStatus.value,
    usageGb: 0,
    mbps: 10
  });
  saveState();
  renderAll();
  [cName, cPhone, cPlan, cFee, cRouterIp, cUserId, cPass].forEach(i => i.value = "");
}

function deleteClient(id) {
  state.clients = state.clients.filter(c => c.id !== id);
  saveState();
  renderAll();
}

function togglePaid(id) {
  const c = state.clients.find(x => x.id === id);
  if (c) {
    c.status = c.status === "paid" ? "due" : "paid";
    saveState();
    renderAll();
  }
}

function viewProfile(id) {
  state.selectedClientId = id;
  switchTab("profile");
}

function saveCoreRouters() {
  state.coreRouters.onu = onuUrl.value.trim();
  state.coreRouters.r15 = r15Url.value.trim();
  saveState();
  alert("Saved.");
}

function sendReminder(id, channel) {
  const c = state.clients.find(x => x.id === id);
  if (!c) return;
  const lang = document.getElementById("msgLang").value;
  const en = `Hello ${c.name}, your SP FiberX bill Rs.${c.fee} is due. Contact Suman Patra: +919883665402.`;
  const bn = `নমস্কার ${c.name}, আপনার SP FiberX বিল ₹${c.fee} বকেয়া আছে। যোগাযোগ: সুমন পাত্র +919883665402।`;
  const msg = lang === "en" ? en : lang === "bn" ? bn : `${en}\n\n${bn}`;
  const phone = c.phone || "919883665402";
  const url = channel === "wa"
    ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
    : `sms:+${phone}?body=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

function openRouter(title, url) {
  if (!url) return alert("No router URL set.");
  routerModalTitle.textContent = title;
  routerDirectLink.href = url;
  routerFrame.src = url;
  routerModal.classList.add("open");
}

function openLogin() {
  if (state.session) {
    state.session = null;
    saveState();
    renderNav();
    return;
  }
  loginModal.classList.add("open");
}

function doLogin() {
  const id = loginId.value.trim();
  const pass = loginPass.value.trim();
  if (id === "admin" && pass === "admin123") {
    state.session = { role: "admin", id: "admin" };
    activeTab = "admin";
  } else {
    const client = state.clients.find(c => c.userId === id && c.pass === pass);
    if (!client) return alert("Invalid login");
    state.session = { role: "user", id: client.userId };
    activeTab = "portal";
  }
  saveState();
  closeModal("loginModal");
  switchTab(activeTab);
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function submitIssue() {
  const text = issueText.value.trim();
  if (!text) return;
  const user = state.clients.find(c => c.userId === state.session?.id);
  state.issues.unshift({
    id: "i_" + Date.now(),
    client: user ? user.name : "Portal User",
    text,
    time: "Just now"
  });
  issueText.value = "";
  saveState();
  alert("Issue sent.");
}

async function runSpeedTest() {
  spDown.textContent = "...";
  spUp.textContent = "...";
  spPing.textContent = "...";
  spLoss.textContent = "...";
  const rtts = [];
  let loss = 0;
  for (let i = 0; i < 4; i++) {
    const s = performance.now();
    try {
      await fetch(location.href + "?p=" + Math.random(), { cache: "no-store" });
      rtts.push(performance.now() - s);
    } catch {
      loss += 25;
    }
  }
  const ping = rtts.length ? Math.round(rtts.reduce((a, b) => a + b, 0) / rtts.length) : 0;
  const down = (35 + Math.random() * 45).toFixed(1);
  const up = (Number(down) * 0.72).toFixed(1);
  spPing.textContent = ping + " ms";
  spLoss.textContent = loss + "%";
  spDown.textContent = down + " Mbps";
  spUp.textContent = up + " Mbps";
}

function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sp-fiberx-backup.json";
  a.click();
}

function importJson(e) {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(t => {
    state = { ...defaultState, ...JSON.parse(t) };
    saveState();
    renderAll();
  });
}

setInterval(() => {
  state.clients.forEach(c => {
    const delta = Math.round((Math.random() - 0.48) * 8);
    c.mbps = Math.max(2, Math.min(98, Number(c.mbps || 20) + delta));
    if (Math.random() < 0.15) {
      c.usageGb = Number((Number(c.usageGb || 0) + 0.1).toFixed(1));
    }
  });
  if (activeTab === "admin" || activeTab === "server") renderAll();
}, 3000);

renderNav();
renderAll();
