const views = {
  dashboard: { title: "Përmbledhja", subtitle: "Një pamje e qartë e marrëdhënieve dhe punëve të tua." },
  businesses: {
    title: "Bizneset",
    subtitle: "Menaxho organizatat dhe klientët potencialë.",
    endpoint: "/api/Business",
    singular: "biznesin",
    add: "Shto biznes",
    fields: [
      { key: "name", label: "Emri i biznesit", required: true, maxLength: 150, full: true },
      { key: "fiscalNumber", label: "Numri fiskal", maxLength: 50 },
      { key: "municipality", label: "Komuna", maxLength: 100 },
      { key: "sector", label: "Sektori", maxLength: 100 },
      { key: "status", label: "Statusi", type: "select", options: ["Potential", "Active", "Inactive"] }
    ],
    columns: [
      { label: "Biznesi", primary: "name", secondary: "sector" },
      { label: "Numri fiskal", key: "fiscalNumber" },
      { label: "Komuna", key: "municipality" },
      { label: "Statusi", key: "status", badge: true }
    ]
  },
  contacts: {
    title: "Kontaktet",
    subtitle: "Mbaji afër personat kryesorë të çdo biznesi.",
    endpoint: "/api/Contacts",
    singular: "kontaktin",
    add: "Shto kontakt",
    fields: [
      { key: "firstName", label: "Emri", required: true, maxLength: 100 },
      { key: "lastName", label: "Mbiemri", required: true, maxLength: 100 },
      { key: "email", label: "Email", type: "email", maxLength: 150 },
      { key: "phone", label: "Telefoni", type: "tel", maxLength: 30 },
      { key: "position", label: "Pozita", maxLength: 100 },
      { key: "businessId", label: "Biznesi", type: "business", required: true, full: true }
    ],
    columns: [
      { label: "Kontakti", primary: "fullName", secondary: "position" },
      { label: "Biznesi", key: "businessName" },
      { label: "Email", key: "email" },
      { label: "Telefoni", key: "phone" }
    ]
  },
  activities: {
    title: "Aktivitetet",
    subtitle: "Organizo detyrat, telefonatat dhe takimet e ekipit.",
    endpoint: "/api/Activities",
    singular: "aktivitetin",
    add: "Shto aktivitet",
    fields: [
      { key: "title", label: "Titulli", required: true, maxLength: 150, full: true },
      { key: "type", label: "Lloji", type: "select", options: ["Task", "Call", "Meeting", "Email"] },
      { key: "status", label: "Statusi", type: "select", options: ["Pending", "In Progress", "Completed"] },
      { key: "dueDate", label: "Afati", type: "date", required: true },
      { key: "businessId", label: "Biznesi", type: "business" },
      { key: "description", label: "Përshkrimi", type: "textarea", maxLength: 500, full: true }
    ],
    columns: [
      { label: "Aktiviteti", primary: "title", secondary: "description" },
      { label: "Biznesi", key: "businessName" },
      { label: "Lloji", key: "type" },
      { label: "Afati", key: "dueDate", date: true },
      { label: "Statusi", key: "status", badge: true }
    ]
  },
  grants: {
    title: "Grantet",
    subtitle: "Ndiq mundësitë e financimit dhe afatet e aplikimit.",
    endpoint: "/api/Grants",
    singular: "grantin",
    add: "Shto grant",
    fields: [
      { key: "title", label: "Titulli i grantit", required: true, maxLength: 150, full: true },
      { key: "fundingOrganization", label: "Organizata financuese", maxLength: 150 },
      { key: "amount", label: "Shuma (€)", type: "number", min: 0, step: "0.01", required: true },
      { key: "applicationDeadline", label: "Afati i aplikimit", type: "date" },
      { key: "status", label: "Statusi", type: "select", options: ["Open", "Submitted", "Closed"] },
      { key: "description", label: "Përshkrimi", type: "textarea", maxLength: 500, full: true }
    ],
    columns: [
      { label: "Granti", primary: "title", secondary: "fundingOrganization" },
      { label: "Financimi", key: "amount", money: true },
      { label: "Afati", key: "applicationDeadline", date: true },
      { label: "Statusi", key: "status", badge: true }
    ]
  }
};

const state = { view: "dashboard", records: [], businesses: [], editingId: null, toastTimer: null };
const content = document.querySelector("#content");
const dialog = document.querySelector("#record-dialog");
const form = document.querySelector("#record-form");
const notice = document.querySelector("#notice");
const searchInput = document.querySelector("#search-input");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  if (!response.ok) {
    const body = await response.text();
    let message = body;
    try {
      const parsed = JSON.parse(body);
      message = parsed.message || parsed.title || body;
    } catch { }
    throw new Error(message || `Kërkesa dështoi (${response.status}).`);
  }
  if (response.status === 204) return null;
  return response.json();
}

function setConnection(online) {
  const dot = document.querySelector(".status-dot");
  dot.classList.toggle("online", online);
  dot.classList.toggle("offline", !online);
  document.querySelector("#connection-label").textContent = online ? "Serveri është online" : "Lidhja me serverin dështoi";
}

function showError(error) {
  notice.textContent = `Nuk u krye veprimi: ${error.message}`;
  notice.hidden = false;
  setConnection(false);
}

function clearError() {
  notice.hidden = true;
  notice.textContent = "";
  setConnection(true);
}

function toast(message, error = false) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.toggle("error", error);
  element.classList.add("visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => element.classList.remove("visible"), 2800);
}

function displayDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("sq-AL", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function displayMoney(value) {
  return new Intl.NumberFormat("sq-AL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Number(value || 0));
}

function localDateValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function badge(value) {
  const text = String(value || "—");
  const className = text.toLowerCase().replace(/\s+/g, "-");
  const labels = {
    active: "Aktiv", potential: "Potencial", inactive: "Joaktiv",
    open: "I hapur", submitted: "Aplikuar", closed: "Mbyllur",
    pending: "Në pritje", "in-progress": "Në proces", completed: "Përfunduar",
    cancelled: "Anuluar"
  };
  return `<span class="badge badge-${escapeHtml(className)}">${escapeHtml(labels[className] || text)}</span>`;
}

function recordValue(record, key) {
  if (key === "fullName") return `${record.firstName || ""} ${record.lastName || ""}`.trim();
  if (key === "businessName") return record.business?.name || "—";
  return record[key];
}

function renderCell(record, column) {
  if (column.primary) {
    const primary = recordValue(record, column.primary);
    const secondary = recordValue(record, column.secondary);
    return `<td><span class="primary-cell">${escapeHtml(primary || "—")}</span>${secondary ? `<span class="sub-cell">${escapeHtml(secondary)}</span>` : ""}</td>`;
  }
  const value = recordValue(record, column.key);
  if (column.badge) return `<td>${badge(value)}</td>`;
  if (column.date) return `<td>${escapeHtml(displayDate(value))}</td>`;
  if (column.money) return `<td>${escapeHtml(displayMoney(value))}</td>`;
  return `<td>${escapeHtml(value || "—")}</td>`;
}

function renderTable(records, view) {
  const config = views[view];
  const query = document.querySelector("#search-input")?.value.trim().toLocaleLowerCase("sq") || "";
  const filtered = query
    ? records.filter(record => JSON.stringify(record).toLocaleLowerCase("sq").includes(query))
    : records;
  const headings = config.columns.map(column => `<th>${escapeHtml(column.label)}</th>`).join("");
  const rows = filtered.map(record => `<tr>
    ${config.columns.map(column => renderCell(record, column)).join("")}
    <td><div class="row-actions">
      <button class="button button-edit" type="button" data-action="edit" data-id="${Number(record.id)}">Ndrysho</button>
      <button class="button button-danger" type="button" data-action="delete" data-id="${Number(record.id)}">Fshi</button>
    </div></td>
  </tr>`).join("");

  content.innerHTML = `<section class="table-panel">
    <div class="table-toolbar">
      <div class="table-title-block"><h2 class="table-title">${escapeHtml(config.title)}</h2><span class="record-count">${filtered.length} gjithsej</span></div>
      <div class="search-box"><input id="search-input" type="search" placeholder="Kërko..." aria-label="Kërko në ${escapeHtml(config.title)}"></div>
    </div>
    <div class="table-wrap">
      ${filtered.length
        ? `<table><thead><tr>${headings}<th style="text-align:right">Veprimet</th></tr></thead><tbody>${rows}</tbody></table>`
        : `<div class="table-empty">${query ? "Nuk u gjet asnjë rezultat." : `Ende nuk ka ${escapeHtml(config.title.toLocaleLowerCase("sq"))}. Shto të parin me butonin lart.`}</div>`}
    </div>
  </section>`;
  document.querySelector("#search-input").value = query;
  document.querySelector("#search-input").addEventListener("input", () => renderTable(state.records, state.view));
}

function renderDashboard(dashboard) {
  const metrics = [
    { label: "Biznese", value: dashboard.totalBusinesses, icon: "▦", tint: "#edf2ff", color: "#3368e8" },
    { label: "Kontakte", value: dashboard.totalContacts, icon: "♙", tint: "#e8f6ef", color: "#17865b" },
    { label: "Aktivitete në pritje", value: dashboard.pendingActivities, icon: "◷", tint: "#fff4df", color: "#a76d16" },
    { label: "Grante të hapura", value: dashboard.openGrants, icon: "✳", tint: "#f2edff", color: "#7551c8" }
  ];
  const metricHtml = metrics.map(metric => `<article class="metric-card" style="--metric-tint:${metric.tint};--metric-color:${metric.color}">
    <div class="metric-top"><span class="metric-label">${escapeHtml(metric.label)}</span><span class="metric-icon">${metric.icon}</span></div>
    <p class="metric-value">${Number(metric.value || 0)}</p><p class="metric-note">Të dhëna nga sistemi</p>
  </article>`).join("");
  const recent = (dashboard.recentActivities || []).map(activity => `<div class="activity-row">
    <span class="activity-symbol">${activity.type === "Call" ? "☎" : activity.type === "Meeting" ? "▣" : "✓"}</span>
    <div class="activity-copy"><strong>${escapeHtml(activity.title)}</strong><small>${escapeHtml(activity.type || "Aktivitet")} · ${escapeHtml(displayDate(activity.dueDate))}</small></div>
    ${badge(activity.status)}
  </div>`).join("");

  content.innerHTML = `<div class="metrics-grid">${metricHtml}</div>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-heading"><div><h2>Aktivitetet e fundit</h2><p>Detyrat me afatin më të afërt</p></div><button class="text-link" type="button" data-view-link="activities">Shiko të gjitha →</button></div>
        <div class="activity-list">${recent || `<div class="empty-state"><strong>Gjithçka është e qetë</strong>Aktivitetet e reja do të shfaqen këtu.</div>`}</div>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><h2>Veprime të shpejta</h2><p>Fillo me një hap të vogël</p></div></div>
        <div class="quick-actions">
          <button class="quick-action" type="button" data-quick-add="businesses"><span class="quick-action-icon">＋</span><span><strong>Shto biznes</strong><small>Regjistro një klient të ri</small></span></button>
          <button class="quick-action" type="button" data-quick-add="contacts"><span class="quick-action-icon">＋</span><span><strong>Shto kontakt</strong><small>Lidh një person me biznesin</small></span></button>
          <button class="quick-action" type="button" data-quick-add="activities"><span class="quick-action-icon">＋</span><span><strong>Shto aktivitet</strong><small>Planifiko detyrën e radhës</small></span></button>
        </div>
      </section>
    </div>`;
}

async function loadView(view = state.view) {
  state.view = view;
  clearError();
  const config = views[view];
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === view));
  document.querySelector("#breadcrumb-current").textContent = config.title;
  document.querySelector("#page-title").textContent = view === "dashboard" ? "Mirë se erdhe" : config.title;
  document.querySelector("#page-subtitle").textContent = config.subtitle;
  const addButton = document.querySelector("#add-button");
  addButton.hidden = view === "dashboard";
  document.querySelector("#add-button-label").textContent = config.add || "Shto";
  content.innerHTML = `<div class="loading">Po ngarkohen të dhënat...</div>`;

  try {
    if (view === "dashboard") {
      renderDashboard(await request("/api/Dashboard"));
    } else {
      state.records = await request(config.endpoint);
      renderTable(state.records, view);
    }
    setConnection(true);
  } catch (error) {
    content.innerHTML = "";
    showError(error);
  }
}

function makeField(field, value) {
  const required = field.required ? " required" : "";
  const maxLength = field.maxLength ? ` maxlength="${field.maxLength}"` : "";
  const full = field.full ? " full-width" : "";
  let control;
  if (field.type === "select") {
    const options = field.options.map(option => `<option value="${escapeHtml(option)}"${String(value ?? field.options[0]) === option ? " selected" : ""}>${escapeHtml(option)}</option>`).join("");
    control = `<select name="${field.key}"${required}>${options}</select>`;
  } else if (field.type === "business") {
    const options = state.businesses.map(business => `<option value="${Number(business.id)}"${String(value ?? "") === String(business.id) ? " selected" : ""}>${escapeHtml(business.name)}</option>`).join("");
    control = `<select name="businessId"${required}><option value="">${field.required ? "Zgjidh biznesin" : "Pa biznes të lidhur"}</option>${options}</select>`;
  } else if (field.type === "textarea") {
    control = `<textarea name="${field.key}"${maxLength} placeholder="Shkruaj këtu...">${escapeHtml(value || "")}</textarea>`;
  } else {
    const type = field.type || "text";
    const inputValue = type === "date" ? localDateValue(value) : value ?? "";
    const min = field.min !== undefined ? ` min="${field.min}"` : "";
    const step = field.step ? ` step="${field.step}"` : "";
    control = `<input name="${field.key}" type="${type}" value="${escapeHtml(inputValue)}"${required}${maxLength}${min}${step}>`;
  }
  return `<div class="field${full}"><label for="field-${field.key}">${escapeHtml(field.label)}${field.required ? " *" : ""}</label>${control.replace(`name="${field.key}"`, `id="field-${field.key}" name="${field.key}"`)}</div>`;
}

async function openForm(view, record = null) {
  state.view = view;
  state.editingId = record?.id ?? null;
  const config = views[view];
  if (config.fields.some(field => field.type === "business")) {
    try {
      state.businesses = await request("/api/Business");
    } catch (error) {
      showError(error);
      return;
    }
  }
  if (config.fields.some(field => field.type === "business" && field.required) && state.businesses.length === 0) {
    showError(new Error("Shto fillimisht një biznes që të regjistrosh kontakte."));
    return;
  }
  document.querySelector("#dialog-title").textContent = record ? `Ndrysho ${config.singular}` : config.add;
  document.querySelector("#form-fields").innerHTML = config.fields.map(field => makeField(field, record?.[field.key])).join("");
  if (view === "activities" && !record) {
    const dateInput = document.querySelector("#field-dueDate");
    dateInput.value = new Date().toISOString().slice(0, 10);
  }
  if (view === "grants" && !record) document.querySelector("#field-amount").value = "0";
  dialog.showModal();
  document.querySelector("#field-" + config.fields[0].key)?.focus();
}

function serializeForm(view) {
  const config = views[view];
  const payload = {};
  for (const field of config.fields) {
    const raw = new FormData(form).get(field.key);
    if (field.key === "businessId") {
      payload.businessId = raw ? Number(raw) : null;
    } else if (field.type === "number") {
      payload[field.key] = Number(raw);
    } else if (field.type === "date") {
      payload[field.key] = raw ? `${raw}T12:00:00` : null;
    } else {
      payload[field.key] = String(raw ?? "").trim() || null;
    }
  }
  if (state.editingId !== null) payload.id = Number(state.editingId);
  return payload;
}

async function saveRecord(event) {
  event.preventDefault();
  const config = views[state.view];
  const saveButton = document.querySelector("#save-button");
  saveButton.disabled = true;
  try {
    const payload = serializeForm(state.view);
    const path = state.editingId === null ? config.endpoint : `${config.endpoint}/${state.editingId}`;
    await request(path, {
      method: state.editingId === null ? "POST" : "PUT",
      body: JSON.stringify(payload)
    });
    dialog.close();
    clearError();
    toast(state.editingId === null ? "Të dhënat u shtuan me sukses." : "Ndryshimet u ruajtën.");
    await loadView(state.view);
  } catch (error) {
    showError(error);
  } finally {
    saveButton.disabled = false;
  }
}

async function deleteRecord(id) {
  const config = views[state.view];
  const record = state.records.find(item => Number(item.id) === id);
  const title = record?.name || record?.title || `${record?.firstName || ""} ${record?.lastName || ""}`.trim() || config.singular;
  if (!window.confirm(`A dëshiron ta fshish "${title}"? Ky veprim nuk mund të zhbëhet.`)) return;
  try {
    await request(`${config.endpoint}/${id}`, { method: "DELETE" });
    toast("Të dhënat u fshinë.");
    await loadView(state.view);
  } catch (error) {
    showError(error);
  }
}

document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => loadView(button.dataset.view)));
document.querySelector("#add-button").addEventListener("click", () => openForm(state.view));
document.querySelectorAll("[data-close-dialog]").forEach(button => button.addEventListener("click", () => dialog.close()));
form.addEventListener("submit", saveRecord);
content.addEventListener("click", async event => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.dataset.viewLink) return loadView(target.dataset.viewLink);
  if (target.dataset.quickAdd) {
    const view = target.dataset.quickAdd;
    await loadView(view);
    return openForm(view);
  }
  const id = Number(target.dataset.id);
  if (!Number.isInteger(id) || id < 1) return;
  if (target.dataset.action === "delete") return deleteRecord(id);
  if (target.dataset.action === "edit") {
    const record = state.records.find(item => Number(item.id) === id);
    if (record) await openForm(state.view, record);
  }
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("sq-AL", { weekday: "short", day: "numeric", month: "short" }).format(new Date());
loadView("dashboard");
