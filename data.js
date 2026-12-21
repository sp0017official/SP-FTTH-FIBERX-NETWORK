constconst STORAGE_KEY = "sp_fiberx_state_v2";

const defaultState = {
  session: { role: "admin", id: "admin" },
  coreRouters: {
    onu: "http://192.168.1.1",
    r15: "http://192.168.1.254"
  },
  clients: [
    {
      id: "c1", name: "Ramesh Das", phone: "919800000001",
      plan: "100 Mbps", fee: 599, status: "paid",
      routerIp: "http://192.168.1.101",
      userId: "sp101", pass: "1234",
      usageGb: 412, mbps: 68
    },
    {
      id: "c2", name: "Ananya Roy", phone: "919800000002",
      plan: "50 Mbps", fee: 449, status: "due",
      routerIp: "http://192.168.1.102",
      userId: "sp102", pass: "1234",
      usageGb: 289, mbps: 24
    }
  ],
  issues: [
    { id: "i1", client: "Ananya Roy", text: "AP needs reboot.", time: "Today" }
  ],
  selectedClientId: "c1"
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[m]));
}
 STORAGE_KEY = "sp_fiberx_state_v2";

const defaultState = {
  session: { role: "admin", id: "admin" },
  coreRouters: {
    onu: "http://192.168.1.1",
    r15: "http://192.168.1.254"
  },
  clients: [
    {
      id: "c1", name: "Ramesh Das", phone: "919800000001",
      plan: "100 Mbps", fee: 599, status: "paid",
      routerIp: "http://192.168.1.101",
      userId: "sp101", pass: "1234",
      usageGb: 412, mbps: 68
    },
    {
      id: "c2", name: "Ananya Roy", phone: "919800000002",
      plan: "50 Mbps", fee: 449, status: "due",
      routerIp: "http://192.168.1.102",
      userId: "sp102", pass: "1234",
      usageGb: 289, mbps: 24
    }
  ],
  issues: [
    { id: "i1", client: "Ananya Roy", text: "AP needs reboot.", time: "Today" }
  ],
  selectedClientId: "c1"
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[m]));
}
