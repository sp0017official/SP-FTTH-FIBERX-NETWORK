const tabs = [
  { id: "admin", label: "Admin", adminOnly: true },
  { id: "server", label: "Server Roadmap", adminOnly: true },
  { id: "clients", label: "Clients & Billing", adminOnly: true },
  { id: "profile", label: "Client Profile", adminOnly: true },
  { id: "portal", label: "User Portal", adminOnly: false },
  { id: "contact", label: "Contact", adminOnly: false }
];

let activeTab = "admin";

function renderNav() {
  const isAdmin = state.session?.role === "admin";
  const visibleTabs = tabs.filter(t => isAdmin || !t.adminOnly);
  const current = visibleTabs.find(t => t.id === activeTab) || visibleTabs[0];
  if (current) {
    activeTab = current.id;
    document.getElementById("currentPageTitle").textContent = current.label;
  }
  document.getElementById("nav").innerHTML = visibleTabs
    .map(t => {
      const cls = t.id === activeTab ? "active" : "";
      return `<button class="${cls}" onclick="switchTab('${t.id}')">${t.label}</button>`;
    })
    .join("");
  document.getElementById("sessionLabel").textContent =
    state.session ? `${state.session.role.toUpperCase()}: ${state.session.id}` : "Guest";
  document.getElementById("authBtn").textContent = state.session ? "Logout" : "Login";
}

function renderAll() {
  renderAdmin();
  renderServer();
  renderClients();
  renderProfile();
  renderPortal();
}

function renderAdmin() {
  const total = state.clients.length;
  const paid = state.clients.filter(c => c.status === "paid").length;
  const dueAmt = state.clients
    .filter(c => c.status !== "paid")
    .reduce((sum, c) => sum + Number(c.fee || 0), 0);
  const liveMbps = state.clients.reduce((sum, c) => sum + Number(c.mbps || 0), 0);

  document.getElementById("kpis").innerHTML = `
    <div class="stat-box"><div class="muted">Total Clients</div><div class="kpi-val">${total}</div></div>
    <div class="stat-box"><div class="muted">Paid / Due</div><div class="kpi-val">${paid} / ${total - paid}</div></div>
    <div class="stat-box"><div class="muted">Pending Dues</div><div class="kpi-val">₹${dueAmt}</div></div>
    <div class="stat-box"><div class="muted">Live Load</div><div class="kpi-val">${liveMbps} Mbps</div></div>
  `;

  document.getElementById("liveUsageList").innerHTML = state.clients.map(c => `
    <div>
      <div class="modal-head" style="margin-bottom:2px">
        <strong>${esc(c.name)}</strong>
        <span class="muted">${c.mbps} Mbps · ${c.usageGb} GB</span>
      </div>
      <div class="meter"><div style="width:${Math.min(100, c.mbps)}%"></div></div>
    </div>
  `).join("");

  document.getElementById("issuesList").innerHTML = state.issues.length
    ? state.issues.map(i =>
        `<div class="stat-box">
          <strong>${esc(i.client)}</strong>
          <span class="muted">(${esc(i.time)})</span>
          <div style="margin-top:4px">${esc(i.text)}</div>
        </div>`
      ).join("")
    : `<p class="muted">No open issues.</p>`;
}

function renderServer() {
  document.getElementById("onuUrl").value = state.coreRouters.onu;
  document.getElementById("r15Url").value = state.coreRouters.r15;
  document.getElementById("apCount").textContent = state.clients.length;
  document.getElementById("serverClientRows").innerHTML = state.clients.map(c => `
    <tr>
      <td><strong>${esc(c.name)}</strong></td>
      <td><code>${esc(c.routerIp || "Not set")}</code></td>
      <td>${c.mbps} Mbps</td>
      <td><button class="btn-secondary" onclick="openRouter('${esc(c.name)}', '${esc(c.routerIp)}')">Open</button></td>
    </tr>
  `).join("");
  if (typeof fxSyncServerTelemetry === "function") fxSyncServerTelemetry();
}

function renderClients() {
  document.getElementById("clientRows").innerHTML = state.clients.map(c => {
    const dueBtns = c.status !== "paid"
      ? `<button class="ok" onclick="sendReminder('${c.id}','wa')">WA</button>
         <button class="btn-secondary" onclick="sendReminder('${c.id}','sms')">SMS</button>`
      : "";
    return `
      <tr>
        <td><strong>${esc(c.name)}</strong><div class="muted">${esc(c.phone)}</div></td>
        <td>${esc(c.plan)}<div class="muted">₹${c.fee}/mo</div></td>
        <td><span class="badge ${c.status}">${c.status.toUpperCase()}</span></td>
        <td><code>${esc(c.userId)}</code> / <code>${esc(c.pass)}</code></td>
        <td class="row-actions">
          <button class="btn-secondary" onclick="togglePaid('${c.id}')">${c.status === "paid" ? "Due" : "Paid"}</button>
          <button class="btn-secondary" onclick="viewProfile('${c.id}')">View</button>
          ${dueBtns}
          <button class="danger" onclick="deleteClient('${c.id}')">Del</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderProfile() {
  const c = state.clients.find(x => x.id === state.selectedClientId) || state.clients[0];
  if (!c) return;
  document.getElementById("profileCard").innerHTML = `
    <h3>${esc(c.name)}</h3>
    <p>Phone: ${esc(c.phone)} | Plan: ${esc(c.plan)} (₹${c.fee})</p>
    <p>Status: <span class="badge ${c.status}">${c.status.toUpperCase()}</span></p>
    <p>Router: <code>${esc(c.routerIp)}</code></p>
    <p>Login: <code>${esc(c.userId)}</code> / <code>${esc(c.pass)}</code></p>
    <p>Usage: ${c.usageGb} GB (${c.mbps} Mbps now)</p>
  `;
}

function renderPortal() {
  const u = state.session?.role === "user"
    ? state.clients.find(c => c.userId === state.session.id)
    : state.clients[0];
  if (!u) return;
  document.getElementById("portalProfile").innerHTML = `
    <h3>My Subscription</h3>
    <p><strong>${esc(u.name)}</strong></p>
    <p>Plan: ${esc(u.plan)} (₹${u.fee}/mo)</p>
    <p>Status: <span class="badge ${u.status}">${u.status.toUpperCase()}</span></p>
    <p>Usage: ${u.usageGb} GB</p>
  `;
}
 tabs = [
  { id: "admin", label: "Admin", adminOnly: true },
  { id: "server", label: "Server Roadmap", adminOnly: true },
  { id: "clients", label: "Clients & Billing", adminOnly: true },
  { id: "profile", label: "Client Profile", adminOnly: true },
  { id: "portal", label: "User Portal", adminOnly: false },
  { id: "contact", label: "Contact", adminOnly: false }
];

let activeTab = "admin";

function renderNav() {
  const isAdmin = state.session?.role === "admin";
  const visibleTabs = tabs.filter(t => isAdmin || !t.adminOnly);
  const current = visibleTabs.find(t => t.id === activeTab) || visibleTabs[0];
  if (current) {
    activeTab = current.id;
    document.getElementById("currentPageTitle").textContent = current.label;
  }
  document.getElementById("nav").innerHTML = visibleTabs
    .map(t => {
      const cls = t.id === activeTab ? "active" : "";
      return `<button class="${cls}" onclick="switchTab('${t.id}')">${t.label}</button>`;
    })
    .join("");
  document.getElementById("sessionLabel").textContent =
    state.session ? `${state.session.role.toUpperCase()}: ${state.session.id}` : "Guest";
  document.getElementById("authBtn").textContent = state.session ? "Logout" : "Login";
}

function renderAll() {
  renderAdmin();
  renderServer();
  renderClients();
  renderProfile();
  renderPortal();
}

function renderAdmin() {
  const total = state.clients.length;
  const paid = state.clients.filter(c => c.status === "paid").length;
  const dueAmt = state.clients
    .filter(c => c.status !== "paid")
    .reduce((sum, c) => sum + Number(c.fee || 0), 0);
  const liveMbps = state.clients.reduce((sum, c) => sum + Number(c.mbps || 0), 0);

  document.getElementById("kpis").innerHTML = `
    <div class="stat-box"><div class="muted">Total Clients</div><div class="kpi-val">${total}</div></div>
    <div class="stat-box"><div class="muted">Paid / Due</div><div class="kpi-val">${paid} / ${total - paid}</div></div>
    <div class="stat-box"><div class="muted">Pending Dues</div><div class="kpi-val">₹${dueAmt}</div></div>
    <div class="stat-box"><div class="muted">Live Load</div><div class="kpi-val">${liveMbps} Mbps</div></div>
  `;

  document.getElementById("liveUsageList").innerHTML = state.clients.map(c => `
    <div>
      <div class="modal-head" style="margin-bottom:2px">
        <strong>${esc(c.name)}</strong>
        <span class="muted">${c.mbps} Mbps · ${c.usageGb} GB</span>
      </div>
      <div class="meter"><div style="width:${Math.min(100, c.mbps)}%"></div></div>
    </div>
  `).join("");

  document.getElementById("issuesList").innerHTML = state.issues.length
    ? state.issues.map(i =>
        `<div class="stat-box">
          <strong>${esc(i.client)}</strong>
          <span class="muted">(${esc(i.time)})</span>
          <div style="margin-top:4px">${esc(i.text)}</div>
        </div>`
      ).join("")
    : `<p class="muted">No open issues.</p>`;
}

function renderServer() {
  document.getElementById("onuUrl").value = state.coreRouters.onu;
  document.getElementById("r15Url").value = state.coreRouters.r15;
  document.getElementById("apCount").textContent = state.clients.length;
  document.getElementById("serverClientRows").innerHTML = state.clients.map(c => `
    <tr>
      <td><strong>${esc(c.name)}</strong></td>
      <td><code>${esc(c.routerIp || "Not set")}</code></td>
      <td>${c.mbps} Mbps</td>
      <td><button class="btn-secondary" onclick="openRouter('${esc(c.name)}', '${esc(c.routerIp)}')">Open</button></td>
    </tr>
  `).join("");
}

function renderClients() {
  document.getElementById("clientRows").innerHTML = state.clients.map(c => {
    const dueBtns = c.status !== "paid"
      ? `<button class="ok" onclick="sendReminder('${c.id}','wa')">WA</button>
         <button class="btn-secondary" onclick="sendReminder('${c.id}','sms')">SMS</button>`
      : "";
    return `
      <tr>
        <td><strong>${esc(c.name)}</strong><div class="muted">${esc(c.phone)}</div></td>
        <td>${esc(c.plan)}<div class="muted">₹${c.fee}/mo</div></td>
        <td><span class="badge ${c.status}">${c.status.toUpperCase()}</span></td>
        <td><code>${esc(c.userId)}</code> / <code>${esc(c.pass)}</code></td>
        <td class="row-actions">
          <button class="btn-secondary" onclick="togglePaid('${c.id}')">${c.status === "paid" ? "Due" : "Paid"}</button>
          <button class="btn-secondary" onclick="viewProfile('${c.id}')">View</button>
          ${dueBtns}
          <button class="danger" onclick="deleteClient('${c.id}')">Del</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderProfile() {
  const c = state.clients.find(x => x.id === state.selectedClientId) || state.clients[0];
  if (!c) return;
  document.getElementById("profileCard").innerHTML = `
    <h3>${esc(c.name)}</h3>
    <p>Phone: ${esc(c.phone)} | Plan: ${esc(c.plan)} (₹${c.fee})</p>
    <p>Status: <span class="badge ${c.status}">${c.status.toUpperCase()}</span></p>
    <p>Router: <code>${esc(c.routerIp)}</code></p>
    <p>Login: <code>${esc(c.userId)}</code> / <code>${esc(c.pass)}</code></p>
    <p>Usage: ${c.usageGb} GB (${c.mbps} Mbps now)</p>
  `;
}

function renderPortal() {
  const u = state.session?.role === "user"
    ? state.clients.find(c => c.userId === state.session.id)
    : state.clients[0];
  if (!u) return;
  document.getElementById("portalProfile").innerHTML = `
    <h3>My Subscription</h3>
    <p><strong>${esc(u.name)}</strong></p>
    <p>Plan: ${esc(u.plan)} (₹${u.fee}/mo)</p>
    <p>Status: <span class="badge ${u.status}">${u.status.toUpperCase()}</span></p>
    <p>Usage: ${u.usageGb} GB</p>
  `;
}
