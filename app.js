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
