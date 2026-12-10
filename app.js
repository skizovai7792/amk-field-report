/* ============================================================================
 * AMK Vehicle Field Inspection Report (Universal CBPLC & BBPLC Format)
 * - Every option row includes an "Other" choice with custom text input
 * - Strict validation: blocks PDF generation if ANY required field/tick is missing
 * - Generates a crisp, selectable-text A4 vector PDF (ideal for @amkcarvalue_bot!)
 * ============================================================================ */

const SESSION_DRAFT_KEY = "amk_active_session_draft";

const FORM_SCHEMA = [
  {
    id: "vehicle_details",
    title: "1. Vehicle Details",
    badge: "Annexure-I",
    fields: [
      { id: "mfg_company", label: "Manufacturing Company", type: "text", required: true, placeholder: "e.g. Toyota Motor Corporation" },
      { id: "vehicle_brand", label: "Vehicle Brand / Model", type: "text", required: true, placeholder: "e.g. Toyota Land Cruiser Prado" },
      { id: "country_origin", label: "Country of Origin", type: "text", required: true, placeholder: "e.g. Japan" },
      { id: "trim_package", label: "TRIM (X, G, F etc.)", type: "text", required: true, placeholder: "e.g. TX, G, Z-Leather, or -" },
      { id: "mfg_year", label: "Manufacturing Year", type: "text", required: true, placeholder: "e.g. 2021", inputMode: "numeric" },
      { id: "cubic_capacity", label: "Cubic Capacity (CC)", type: "text", required: true, placeholder: "e.g. 1500 cc / 2690 cc" },
      { id: "color", label: "Color", type: "text", required: true, placeholder: "e.g. Pearl White / Brown" },
      { id: "type_of_vehicle", label: "Type of vehicle", type: "radio", required: true, options: ["Non-Hybrid", "Hybrid", "Electric"] },
      { id: "fuel_used", label: "Fuel used", type: "checkbox", required: true, options: ["Octane", "Diesel", "CNG", "LPG"] },
    ],
  },
  {
    id: "interior",
    title: "2. Vehicle Inspection Details — Interior",
    badge: "15 Items",
    fields: [
      { id: "transmission", label: "Transmission (Gear)", type: "radio", required: true, options: ["Auto", "Manual"] },
      { id: "ignition", label: "Ignition (Start)", type: "radio", required: true, options: ["Push", "Key"] },
      { id: "power_window", label: "Power window", type: "radio", required: true, options: ["Auto", "Manual"] },
      { id: "power_steering", label: "Power Steering", type: "radio", required: true, options: ["Auto", "Manual"] },
      { id: "power_side_mirror", label: "Power Side Mirror", type: "radio", required: true, options: ["Auto", "Manual"] },
      { id: "power_door_locks", label: "Power Door Locks", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "sound_system", label: "Sound System", type: "radio", required: true, options: ["Built-in", "Modified"] },
      { id: "wooden_panel", label: "Wooden Panel", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "leather_interior", label: "Leather Interior", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "airbag", label: "Airbag", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "back_camera", label: "Back Camera", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "ambient_lighting", label: "Ambient Lighting", type: "radio", required: true, options: ["Built-in", "Modified"] },
      { id: "int_accessories", label: "Additional Accessories (Interior)", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "no_of_seats", label: "No. of Seats", type: "text", required: true, placeholder: "e.g. 05 or 07", inputMode: "numeric" },
      { id: "total_mileage", label: "Total Mileage (as per Dashboard)", type: "text", required: true, placeholder: "e.g. 36,037 Kilometers" },
    ],
  },
  {
    id: "exterior",
    title: "3. Vehicle Inspection Details — Exterior",
    badge: "15 Items",
    fields: [
      { id: "body_condition", label: "Body Condition", type: "radio", required: true, options: ["Good", "Fair", "Moderate", "Poor"] },
      { id: "engine_condition", label: "Engine Condition", type: "radio", required: true, options: ["Good", "Fair", "Moderate", "Poor"] },
      { id: "tires_condition", label: "Tires Condition", type: "radio", required: true, options: ["Good", "Fair", "Moderate", "Poor"] },
      { id: "tire_years", label: "Tire Year (Tier 1 – Tier 4)", type: "tires", required: false },
      { id: "major_defects", label: "Major Defects", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "chassis_repaired", label: "Chassis Repaired", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "alloy_rim", label: "Alloy Rim", type: "radio", required: true, options: ["Built-in", "Modified"] },
      { id: "sunroof", label: "Sunroof", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "glass", label: "Glass", type: "radio", required: true, options: ["Original", "Repaired"] },
      { id: "fog_light", label: "Fog Light", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "dimension", label: "Dimension", type: "radio", required: true, options: ["Long", "Hatchback", "Saloon", "SUV"] },
      { id: "paint_condition", label: "Paint Condition", type: "radio", required: true, options: ["Good", "Fair", "Moderate", "Poor"] },
      { id: "major_accidental", label: "Major Accidental History", type: "radio", required: true, options: ["Yes", "No"] },
      { id: "hid_lights", label: "HID lights", type: "radio", required: true, options: ["Good", "Fair", "Moderate", "Poor"] },
      { id: "ext_accessories", label: "Additional Accessories (Exterior)", type: "radio", required: true, options: ["Yes", "No"] },
    ],
  },
  {
    id: "overall",
    title: "4. Overall Assessment",
    badge: "4 Items",
    fields: [
      { id: "ov_interior", label: "Interior Condition", type: "radio", required: true, options: ["Good", "Average", "Poor"] },
      { id: "ov_exterior", label: "Exterior Condition", type: "radio", required: true, options: ["Good", "Average", "Poor"] },
      { id: "ov_ac", label: "AC Condition", type: "radio", required: true, options: ["Good", "Fair", "Moderate", "Poor"] },
      { id: "ov_defaults", label: "Any known defaults", type: "radio", required: true, options: ["Yes", "No"] },
    ],
  },
  {
    id: "particulars",
    title: "5. Inspection Particulars",
    badge: "5 Items",
    fields: [
      { id: "inspection_date", label: "Date of Inspection", type: "date", required: true },
      { id: "inspection_time", label: "Inspection Time", type: "text", required: true, placeholder: "e.g. 12:40 PM" },
      { id: "location", label: "Location", type: "text", required: true, placeholder: "e.g. Plot #1, Road #2/1, Banani, Dhaka" },
      { id: "contact_person", label: "Contact person presented", type: "text", required: true, placeholder: "e.g. Mr. Mahfuz Haider (01686-639654)" },
      { id: "verification_agent", label: "Name of Verification Agent", type: "text", required: true, defaultValue: "AMK Associates Limited", placeholder: "e.g. AMK Associates Limited (Mr. Roknuzzaman)" },
    ],
  },
  {
    id: "valuation_remarks",
    title: "6. Price & Remarks",
    badge: "Optional",
    fields: [
      { id: "prices", label: "Estimated Price (BDT)", type: "prices", required: false },
      { id: "remarks", label: "Remarks / Notes", type: "textarea", required: false, placeholder: "Any scratches, observations, extra accessories, or special notes..." },
    ],
  },
];

function getAllFields() {
  return FORM_SCHEMA.flatMap((sec) => sec.fields);
}

function getTodayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function getCurrentTime12h() {
  const d = new Date();
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m} ${ampm}`;
}

function formatDateLong(iso) {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const mIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (mIdx < 0 || mIdx > 11 || Number.isNaN(day)) return iso;
  return `${months[mIdx]} ${String(day).padStart(2, "0")}, ${parts[0]}`;
}

function getDefaultFieldValue(f) {
  if (f.defaultValue) return f.defaultValue;
  if (f.type === "date") return getTodayISO();
  if (f.id === "inspection_time") return getCurrentTime12h();
  return "";
}

const _SESSION_NONCE = Math.random().toString(36).slice(2, 8);
// Per-session randomized `name` + autocomplete="off" blocks browser form-history dropdowns
// while keeping 1-tap virtual keyboard & mobile "Next" key navigation 100% smooth on Android & iOS!
const _NO_AUTOFILL_TEXT_ATTRS =
  'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-autocomplete="none"';
const _NO_AUTOFILL_DATE_ATTRS = 'autocomplete="off"';

function renderForm() {
  const container = document.getElementById("formSections");
  container.innerHTML = "";

  FORM_SCHEMA.forEach((sec) => {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="card-header">
        <h2>${sec.title}</h2>
        <span class="card-badge">${sec.badge}</span>
      </div>
      <div class="card-body"></div>
    `;
    const body = card.querySelector(".card-body");

    sec.fields.forEach((f) => {
      const row = document.createElement("div");
      row.className = "field-row";
      row.id = `row_${f.id}`;
      row.dataset.fieldId = f.id;

      const reqMark = f.required
        ? `<span class="req-star">*</span>`
        : `<span class="opt-tag">(Optional)</span>`;

      let controlHtml = "";

      if (f.type === "text" || f.type === "date") {
        const inputType = f.type === "date" ? "date" : "text";
        const imode = f.inputMode ? `inputmode="${f.inputMode}"` : "";
        const extraAttrs = f.type === "date" ? _NO_AUTOFILL_DATE_ATTRS : _NO_AUTOFILL_TEXT_ATTRS;
        const val = getDefaultFieldValue(f);
        controlHtml = `<input type="${inputType}" id="inp_${f.id}" name="nofill_${f.id}_${_SESSION_NONCE}" class="text-input" placeholder="${f.placeholder || ""}" value="${val}" ${imode} ${extraAttrs} />`;
      } else if (f.type === "textarea") {
        controlHtml = `<textarea id="inp_${f.id}" name="nofill_${f.id}_${_SESSION_NONCE}" class="textarea-input" placeholder="${f.placeholder || ""}" ${_NO_AUTOFILL_TEXT_ATTRS}></textarea>`;
      } else if (f.type === "radio" || f.type === "checkbox") {
        const isMulti = f.type === "checkbox";
        const allOpts = [...f.options, "Other"];
        const pills = allOpts
          .map((opt) => {
            const safeVal = opt.replace(/"/g, "&quot;");
            return `
              <label class="opt-btn ${isMulti ? "checkbox-pill" : ""}" data-field="${f.id}" data-val="${safeVal}">
                <input type="${isMulti ? "checkbox" : "radio"}" name="${f.id}" value="${safeVal}" autocomplete="off" />
                <span class="opt-dot"></span>
                <span>${opt}</span>
              </label>
            `;
          })
          .join("");
        controlHtml = `
          <div class="options-grid" role="${isMulti ? "group" : "radiogroup"}" aria-label="${f.label}">
            ${pills}
          </div>
          <div class="other-input-wrap" id="other_wrap_${f.id}">
            <input type="text" id="other_inp_${f.id}" name="nofill_other_${f.id}_${_SESSION_NONCE}" class="text-input other-input" placeholder="Specify other value for ${f.label}..." ${_NO_AUTOFILL_TEXT_ATTRS} />
          </div>
        `;
      } else if (f.type === "tires") {
        controlHtml = `
          <div class="tire-grid">
            ${[1, 2, 3, 4]
              .map(
                (n) => `
              <div class="tire-box">
                <label for="inp_tire_${n}">Tier ${n}</label>
                <input type="text" id="inp_tire_${n}" name="nofill_tire_${n}_${_SESSION_NONCE}" class="text-input" placeholder="e.g. 2023" inputmode="numeric" ${_NO_AUTOFILL_TEXT_ATTRS} />
              </div>
            `
              )
              .join("")}
          </div>
        `;
      } else if (f.type === "prices") {
        controlHtml = `
          <div class="price-grid">
            <div>
              <label class="opt-tag" style="display:block;margin:0 0 4px 0;font-weight:600;color:#334155;" for="inp_max_price">Maximum Price (BDT)</label>
              <input type="text" id="inp_max_price" name="nofill_max_price_${_SESSION_NONCE}" class="text-input" placeholder="e.g. 35,00,000" ${_NO_AUTOFILL_TEXT_ATTRS} />
            </div>
            <div>
              <label class="opt-tag" style="display:block;margin:0 0 4px 0;font-weight:600;color:#334155;" for="inp_assessed_price">Assessed Price (BDT)</label>
              <input type="text" id="inp_assessed_price" name="nofill_assessed_price_${_SESSION_NONCE}" class="text-input" placeholder="e.g. 33,50,000" ${_NO_AUTOFILL_TEXT_ATTRS} />
            </div>
          </div>
        `;
      }

      row.innerHTML = `
        <div class="field-label-line">
          <label class="field-label" for="inp_${f.id}">${f.label}${reqMark}</label>
          <span class="err-pill" id="err_${f.id}">Required</span>
        </div>
        ${controlHtml}
      `;
      body.appendChild(row);
    });

    container.appendChild(card);
  });

  // Purge permanent localStorage so closed apps NEVER keep old cars;
  // restore ONLY active `sessionStorage` so temporarily switching to Camera/WhatsApp never loses work!
  try {
    localStorage.clear();
  } catch (_) {}
  bindEvents();
  restoreActiveSession();
  updateProgress();
}

function saveActiveSession() {
  const data = {};
  getAllFields().forEach((f) => {
    data[f.id] = readFieldValue(f);
  });
  try {
    sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(data));
  } catch (_) {}
}

function restoreActiveSession() {
  let raw = null;
  try {
    raw = sessionStorage.getItem(SESSION_DRAFT_KEY);
  } catch (_) {}
  if (!raw) return;
  let data = null;
  try {
    data = JSON.parse(raw);
  } catch (_) {
    return;
  }
  if (!data || typeof data !== "object") return;

  getAllFields().forEach((f) => {
    const v = data[f.id];
    if (v === undefined || v === null) return;
    if (f.type === "text" || f.type === "date" || f.type === "textarea") {
      const el = document.getElementById(`inp_${f.id}`);
      if (el && typeof v === "string") el.value = v;
    } else if (f.type === "radio" && v.selected) {
      const inp = document.querySelector(`input[name="${f.id}"][value="${CSS.escape(v.selected)}"]`);
      if (inp) inp.checked = true;
      const oi = document.getElementById(`other_inp_${f.id}`);
      if (oi && v.otherText) oi.value = v.otherText;
      syncOptionVisuals(f.id);
    } else if (f.type === "checkbox" && Array.isArray(v.selected)) {
      v.selected.forEach((s) => {
        const inp = document.querySelector(`input[name="${f.id}"][value="${CSS.escape(s)}"]`);
        if (inp) inp.checked = true;
      });
      const oi = document.getElementById(`other_inp_${f.id}`);
      if (oi && v.otherText) oi.value = v.otherText;
      syncOptionVisuals(f.id);
    } else if (f.type === "tires" && Array.isArray(v)) {
      v.forEach((yr, idx) => {
        const el = document.getElementById(`inp_tire_${idx + 1}`);
        if (el && yr) el.value = yr;
      });
    } else if (f.type === "prices" && typeof v === "object") {
      if (v.max) document.getElementById("inp_max_price").value = v.max;
      if (v.assessed) document.getElementById("inp_assessed_price").value = v.assessed;
    }
  });
}

function clearAllFormInputs() {
  try {
    localStorage.clear();
    sessionStorage.removeItem(SESSION_DRAFT_KEY);
  } catch (_) {}
  const fEl = document.getElementById("fieldReportForm");
  if (fEl) {
    fEl.reset();
    fEl.querySelectorAll("input, textarea").forEach((el) => {
      if (el.type === "radio" || el.type === "checkbox") {
        el.checked = false;
      } else {
        el.value = "";
      }
    });
    // Restore the 3 permanent defaults (Today's Date, Current Time, AMK Associates Limited)
    getAllFields().forEach((f) => {
      if (f.type === "text" || f.type === "date") {
        const defVal = getDefaultFieldValue(f);
        if (defVal) {
          const el = document.getElementById(`inp_${f.id}`);
          if (el) el.value = defVal;
        }
      }
    });
    fEl.querySelectorAll(".opt-btn.selected").forEach((el) => el.classList.remove("selected"));
    fEl.querySelectorAll(".other-input-wrap.visible").forEach((el) => el.classList.remove("visible"));
    fEl.querySelectorAll(".field-row.invalid").forEach((el) => el.classList.remove("invalid"));
  }
  updateProgress();
}

function syncOptionVisuals(fieldId) {
  const inputs = document.querySelectorAll(`input[name="${fieldId}"]`);
  let otherSelected = false;
  inputs.forEach((inp) => {
    const lbl = inp.closest(".opt-btn");
    if (lbl) lbl.classList.toggle("selected", inp.checked);
    if (inp.value === "Other" && inp.checked) otherSelected = true;
  });
  const wrap = document.getElementById(`other_wrap_${fieldId}`);
  if (wrap) {
    wrap.classList.toggle("visible", otherSelected);
  }
}

let _eventsBound = false;

function bindEvents() {
  if (_eventsBound) return;
  _eventsBound = true;
  const form = document.getElementById("fieldReportForm");

  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.type === "radio" || t.type === "checkbox") {
      syncOptionVisuals(t.name);
      if (t.value === "Other" && t.checked) {
        const oi = document.getElementById(`other_inp_${t.name}`);
        if (oi) setTimeout(() => oi.focus(), 40);
      }
      clearRowInvalid(t.name);
    } else {
      const row = t.closest(".field-row");
      if (row && row.dataset.fieldId) {
        clearRowInvalid(row.dataset.fieldId);
      }
    }
    saveActiveSession();
    updateProgress();
  });

  form.addEventListener("input", (e) => {
    const t = e.target;
    const row = t.closest(".field-row");
    if (row && row.dataset.fieldId) {
      clearRowInvalid(row.dataset.fieldId);
    }
    saveActiveSession();
    updateProgress();
  });

  form.addEventListener("submit", handleSubmit);

  document.getElementById("resetBtn").addEventListener("click", () => {
    document.getElementById("errorBanner").classList.add("hidden");
    document.getElementById("successBanner").classList.add("hidden");
    clearAllFormInputs();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("closeErrorBtn").addEventListener("click", () => {
    document.getElementById("errorBanner").classList.add("hidden");
  });
  document.getElementById("closeSuccessBtn").addEventListener("click", () => {
    document.getElementById("successBanner").classList.add("hidden");
  });
}

function clearRowInvalid(fieldId) {
  const row = document.getElementById(`row_${fieldId}`);
  if (row) row.classList.remove("invalid");
}

function readFieldValue(f) {
  if (f.type === "text" || f.type === "date" || f.type === "textarea") {
    const el = document.getElementById(`inp_${f.id}`);
    return (el ? el.value : "").trim();
  }
  if (f.type === "radio") {
    const checked = document.querySelector(`input[name="${f.id}"]:checked`);
    if (!checked) return { selected: null, otherText: "" };
    const otherEl = document.getElementById(`other_inp_${f.id}`);
    return {
      selected: checked.value,
      otherText: (otherEl ? otherEl.value : "").trim(),
    };
  }
  if (f.type === "checkbox") {
    const checked = Array.from(document.querySelectorAll(`input[name="${f.id}"]:checked`)).map((i) => i.value);
    const otherEl = document.getElementById(`other_inp_${f.id}`);
    return {
      selected: checked,
      otherText: (otherEl ? otherEl.value : "").trim(),
    };
  }
  if (f.type === "tires") {
    return [1, 2, 3, 4].map((n) => (document.getElementById(`inp_tire_${n}`)?.value || "").trim());
  }
  if (f.type === "prices") {
    return {
      max: (document.getElementById("inp_max_price")?.value || "").trim(),
      assessed: (document.getElementById("inp_assessed_price")?.value || "").trim(),
    };
  }
  return "";
}

function validateAll() {
  const missing = [];
  getAllFields().forEach((f) => {
    if (!f.required) return;
    const val = readFieldValue(f);
    let ok = true;
    let reason = "Required";

    if (f.type === "text" || f.type === "date" || f.type === "textarea") {
      if (!val) ok = false;
    } else if (f.type === "radio") {
      if (!val.selected) {
        ok = false;
        reason = "Select an option";
      } else if (val.selected === "Other" && !val.otherText) {
        ok = false;
        reason = "Enter Other value";
      }
    } else if (f.type === "checkbox") {
      if (!val.selected.length) {
        ok = false;
        reason = "Select at least 1";
      } else if (val.selected.includes("Other") && !val.otherText) {
        ok = false;
        reason = "Enter Other value";
      }
    }

    if (!ok) {
      missing.push({ id: f.id, label: f.label, reason });
    }
  });
  return missing;
}

function updateProgress() {
  const reqFields = getAllFields().filter((f) => f.required);
  const missing = validateAll();
  const done = reqFields.length - missing.length;
  const pct = reqFields.length ? Math.round((done / reqFields.length) * 100) : 100;
  document.getElementById("progressLabel").textContent = `${done} / ${reqFields.length} Required Completed`;
  document.getElementById("progressPct").textContent = `${pct}%`;
  const bar = document.getElementById("progressBar");
  bar.style.width = `${pct}%`;
  bar.style.background = pct === 100 ? "#22c55e" : "#38bdf8";
}

function handleSubmit(e) {
  e.preventDefault();
  document.querySelectorAll(".field-row.invalid").forEach((r) => r.classList.remove("invalid"));

  const missing = validateAll();
  const errBanner = document.getElementById("errorBanner");
  const okBanner = document.getElementById("successBanner");

  if (missing.length > 0) {
    okBanner.classList.add("hidden");
    document.getElementById("missingCount").textContent = String(missing.length);
    const listEl = document.getElementById("missingList");
    listEl.innerHTML = "";

    missing.forEach((item) => {
      const row = document.getElementById(`row_${item.id}`);
      if (row) {
        row.classList.add("invalid");
        const pill = document.getElementById(`err_${item.id}`);
        if (pill) pill.textContent = item.reason;
      }
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${item.label} (${item.reason})`;
      btn.addEventListener("click", () => {
        const targetRow = document.getElementById(`row_${item.id}`);
        if (targetRow) {
          targetRow.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
      li.appendChild(btn);
      listEl.appendChild(li);
    });

    errBanner.classList.remove("hidden");
    const firstRow = document.getElementById(`row_${missing[0].id}`);
    if (firstRow) {
      firstRow.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }

  errBanner.classList.add("hidden");
  try {
    const filename = generateFieldReportPDF();
    clearAllFormInputs();
    document.getElementById("successMsg").textContent = `Downloaded "${filename}" — Form automatically cleared and ready for the next vehicle.`;
    okBanner.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    alert("PDF generation failed: " + err.message);
  }
}

/* Build structured option items for crisp vector checkbox + checkmark (✓) drawing in jsPDF */
function getOptionItems(f, valObj) {
  const isSelected = (opt) =>
    f.type === "checkbox" ? valObj.selected.includes(opt) : valObj.selected === opt;

  const items = f.options.map((opt) => ({
    label: opt,
    checked: isSelected(opt),
  }));
  if (isSelected("Other") && valObj.otherText) {
    items.push({
      label: `Other: ${valObj.otherText}`,
      checked: true,
    });
  }
  return items;
}

/* Draw crisp vector checkboxes with real checkmarks (✓) inside AutoTable option cells */
function drawOptionCheckboxes(doc, cell, items) {
  const boxSize = 3.0;
  const gapAfterBox = 1.4;
  const gapBetweenItems = 5.0;
  const padLeft = 2.4;
  const padRight = 2.0;
  const maxX = cell.x + cell.width - padRight;

  // Compute line layout first so multi-line rows center vertically without overlap
  const maxItemTextW = cell.width - padLeft - padRight - boxSize - gapAfterBox;
  const lines = [[]];
  let testX = cell.x + padLeft;
  items.forEach((it) => {
    doc.setFont("helvetica", it.checked ? "bold" : "normal");
    doc.setFontSize(8.4);
    let dispLabel = it.label;
    let textW = doc.getTextWidth(dispLabel);
    if (textW > maxItemTextW) {
      while (dispLabel.length > 6 && doc.getTextWidth(dispLabel + "...") > maxItemTextW) {
        dispLabel = dispLabel.slice(0, -1);
      }
      dispLabel = dispLabel.trimEnd() + "...";
      textW = doc.getTextWidth(dispLabel);
    }
    const itemW = boxSize + gapAfterBox + textW;
    if (testX + itemW > maxX && lines[lines.length - 1].length > 0) {
      lines.push([]);
      testX = cell.x + padLeft;
    }
    lines[lines.length - 1].push({ it: { ...it, label: dispLabel }, itemW });
    testX += itemW + gapBetweenItems;
  });

  const lineH = 4.4;
  const totalH = lines.length * lineH;
  const startY = cell.y + (cell.height - totalH) / 2;

  lines.forEach((lineItems, li) => {
    let curX = cell.x + padLeft;
    const centerY = startY + li * lineH + lineH / 2;
    const boxY = centerY - boxSize / 2;

    lineItems.forEach(({ it, itemW }) => {
      doc.setFont("helvetica", it.checked ? "bold" : "normal");
      doc.setFontSize(8.4);

      if (it.checked) {
        // Ink-saver clean white outlined box + crisp dark vector checkmark (✓)
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(15, 23, 42);
        doc.setLineWidth(0.32);
        doc.roundedRect(curX, boxY, boxSize, boxSize, 0.45, 0.45, "FD");

        doc.setDrawColor(15, 23, 42);
        doc.setLineWidth(0.52);
        doc.line(curX + 0.62, boxY + 1.55, curX + 1.22, boxY + 2.25);
        doc.line(curX + 1.22, boxY + 2.25, curX + 2.42, boxY + 0.72);

        doc.setTextColor(15, 23, 42);
      } else {
        // Clean empty checkbox border
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(148, 163, 184);
        doc.setLineWidth(0.2);
        doc.roundedRect(curX, boxY, boxSize, boxSize, 0.45, 0.45, "FD");

        doc.setTextColor(71, 85, 105);
      }

      doc.text(it.label, curX + boxSize + gapAfterBox, centerY + 0.95);
      curX += itemW + gapBetweenItems;
    });
  });
}

function generateFieldReportPDF() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    throw new Error("jsPDF library did not load. Please check internet connection and refresh.");
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const vals = {};
  getAllFields().forEach((f) => {
    vals[f.id] = readFieldValue(f);
  });

  const inkDark = [15, 23, 42];
  const marginX = 12;

  // Clean Ink-Saver Title Header (zero dark background bars!)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(...inkDark);
  doc.text("AMK ASSOCIATES / ADVISORY LIMITED", 105, 13, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text("Annexure-I — Vehicle Field Inspection Report", 105, 18.5, { align: "center" });
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.25);
  doc.line(marginX, 21, 210 - marginX, 21);

  const tableBase = {
    theme: "grid",
    margin: { left: marginX, right: marginX },
    styles: {
      font: "helvetica",
      fontSize: 8.4,
      cellPadding: { top: 1.6, right: 2.2, bottom: 1.6, left: 2.2 },
      textColor: [15, 23, 42],
      fillColor: [255, 255, 255],
      lineColor: [148, 163, 184],
      lineWidth: 0.18,
      valign: "middle",
      minCellHeight: 5.8,
    },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [15, 23, 42],
      fontStyle: "bold",
      fontSize: 8.8,
      lineColor: [100, 116, 139],
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { cellWidth: 56, fontStyle: "normal", fillColor: [255, 255, 255] },
      1: { cellWidth: 5, halign: "center", fillColor: [255, 255, 255] },
      2: { cellWidth: 125, fillColor: [255, 255, 255] },
    },
    didDrawCell: (data) => {
      if (data.section === "body" && data.column.index === 2) {
        const rawCell = data.cell.raw;
        if (rawCell && typeof rawCell === "object" && Array.isArray(rawCell._optItems)) {
          drawOptionCheckboxes(doc, data.cell, rawCell._optItems);
        }
      }
    },
  };

  const makeOptCell = (f, v) => {
    const items = getOptionItems(f, v);
    const approxLen = items.reduce((acc, it) => acc + it.label.length + 5, 0);
    return {
      content: "",
      _optItems: items,
      styles: approxLen > 52 ? { minCellHeight: 10.2 } : undefined,
    };
  };

  // 1. Vehicle Details
  const vehSec = FORM_SCHEMA[0];
  const vehRows = vehSec.fields.map((f) => {
    const v = vals[f.id];
    const display = f.type === "radio" || f.type === "checkbox" ? makeOptCell(f, v) : v;
    return [f.label, ":", display];
  });

  doc.autoTable({
    ...tableBase,
    startY: 24,
    head: [[{ content: "Vehicle Details", colSpan: 3 }]],
    body: vehRows,
  });

  // 2. Interior
  const intSec = FORM_SCHEMA[1];
  const intRows = intSec.fields.map((f) => {
    const v = vals[f.id];
    const display = f.type === "radio" || f.type === "checkbox" ? makeOptCell(f, v) : v;
    return [f.label.replace(" (Interior)", ""), ":", display];
  });

  doc.autoTable({
    ...tableBase,
    startY: doc.lastAutoTable.finalY + 3,
    head: [[{ content: "Vehicle Inspection Details — Interior", colSpan: 2 }, "Option"]],
    body: intRows,
  });

  // 3. Exterior (auto-flows cleanly onto Page 2 if needed)
  const extSec = FORM_SCHEMA[2];
  const extRows = extSec.fields.map((f) => {
    const v = vals[f.id];
    if (f.type === "tires") {
      const tStr = v.map((yr, i) => `Tier ${i + 1}: ${yr || "........"}`).join("    ");
      return ["Year (Tires)", ":", tStr];
    }
    const display = f.type === "radio" || f.type === "checkbox" ? makeOptCell(f, v) : v;
    return [f.label.replace(" (Exterior)", ""), ":", display];
  });

  doc.autoTable({
    ...tableBase,
    startY: doc.lastAutoTable.finalY + 3,
    head: [[{ content: "Vehicle Inspection Details — Exterior", colSpan: 2 }, "Option"]],
    body: extRows,
  });

  // 4. Overall Assessment
  const ovSec = FORM_SCHEMA[3];
  const ovRows = ovSec.fields.map((f) => [f.label, ":", makeOptCell(f, vals[f.id])]);

  doc.autoTable({
    ...tableBase,
    startY: doc.lastAutoTable.finalY + 3,
    head: [[{ content: "Overall Assessment", colSpan: 3 }]],
    body: ovRows,
  });

  // 5. Inspection Particulars
  const partSec = FORM_SCHEMA[4];
  const partRows = partSec.fields.map((f) => {
    const raw = vals[f.id];
    const disp = f.type === "date" ? formatDateLong(raw) : raw;
    return [f.label, ":", disp];
  });

  doc.autoTable({
    ...tableBase,
    startY: doc.lastAutoTable.finalY + 3,
    head: [[{ content: "Inspection Particulars", colSpan: 3 }]],
    body: partRows,
  });

  // 6. Valuation & Remarks
  const pr = vals.prices || { max: "", assessed: "" };
  const rem = vals.remarks || "";
  doc.autoTable({
    ...tableBase,
    startY: doc.lastAutoTable.finalY + 3,
    columnStyles: {
      0: { cellWidth: 93 },
      1: { cellWidth: 93 },
    },
    head: [["Maximum Price (BDT)", "Assessed Price (BDT)"]],
    body: [
      [pr.max || "—", pr.assessed || "—"],
      [{ content: `Remarks: ${rem || "—"}`, colSpan: 2, styles: { fillColor: [255, 255, 255], fontStyle: "normal" } }],
    ],
  });

  // Footer page numbers
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `AMK Digital Field Inspection Report  |  Page ${i} of ${totalPages}`,
      105,
      291,
      { align: "center" }
    );
  }

  const safeBrand = (vals.vehicle_brand || "Vehicle").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 32);
  const safeDate = (vals.inspection_date || getTodayISO()).replace(/[^0-9\-]/g, "");
  const filename = `Field_Report_${safeBrand}_${safeDate}.pdf`;
  if (isNativeApp()) {
    saveNativePdf(doc, filename);
  } else {
    doc.save(filename);
  }
  return filename;
}

/* Native APK (Capacitor WebView): browser download not work, so save file + open share sheet */
function isNativeApp() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function getNativePlugin(name) {
  const C = window.Capacitor;
  if (C.Plugins && C.Plugins[name]) return C.Plugins[name];
  return C.registerPlugin ? C.registerPlugin(name) : null;
}

async function saveNativePdf(doc, filename) {
  try {
    const FS = getNativePlugin("Filesystem");
    const Share = getNativePlugin("Share");
    const base64 = doc.output("datauristring").split(",")[1];

    // 1. Keep a copy in phone Documents folder (best effort)
    try {
      await FS.writeFile({ path: "AMK Field Reports/" + filename, data: base64, directory: "DOCUMENTS", recursive: true });
    } catch (e) {
      console.warn("[APK] Documents save failed:", e);
    }

    // 2. Open share sheet (Save to Files / Drive / WhatsApp / Email)
    const res = await FS.writeFile({ path: filename, data: base64, directory: "CACHE" });
    await Share.share({ title: filename, files: [res.uri], dialogTitle: "Save / Share PDF" });
  } catch (err) {
    console.error("[APK] PDF save failed:", err);
    alert("PDF save failed: " + (err && err.message ? err.message : err));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderForm();
  initPWA();
});

/* ============================================================================
 * 5. OFFLINE PWA ENGINE (Service Worker + Install App Button + Network Pill)
 * ============================================================================ */
function initPWA() {
  const statusPill = document.getElementById("offlineStatusPill");
  const installBtn = document.getElementById("installAppBtn");
  const modal = document.getElementById("installHelpModal");
  const closeModalBtn = document.getElementById("closeInstallModalBtn");
  const okModalBtn = document.getElementById("okInstallModalBtn");

  if (typeof window.__amkApplyAppMobileLock === "function") {
    window.__amkApplyAppMobileLock(true);
  }

  function isStandaloneApp() {
    return typeof window.__amkIsStandaloneApp === "function"
      ? window.__amkIsStandaloneApp()
      : window.matchMedia("(display-mode: standalone)").matches ||
          window.navigator.standalone === true;
  }

  function syncInstallButtonVisibility() {
    if (!installBtn) return;
    if (isStandaloneApp()) {
      installBtn.classList.add("hidden");
    } else {
      // ALWAYS keep Install App visible in Browser mode (never randomly disappear!)
      installBtn.classList.remove("hidden");
    }
  }

  function updateNetworkPill() {
    if (!statusPill) return;
    if (navigator.onLine) {
      statusPill.textContent = "🟢 Online · Offline Ready";
      statusPill.classList.remove("status-offline");
      statusPill.classList.add("status-online");
    } else {
      statusPill.textContent = "🟠 Offline Mode · Working Locally";
      statusPill.classList.remove("status-online");
      statusPill.classList.add("status-offline");
    }
  }

  updateNetworkPill();
  syncInstallButtonVisibility();
  window.addEventListener("online", updateNetworkPill);
  window.addEventListener("offline", updateNetworkPill);
  window.addEventListener("amk-install-ready", syncInstallButtonVisibility);

  // Register Offline Service Worker (relative path for GitHub Pages subpath compatibility)
  if ("serviceWorker" in navigator && !isNativeApp()) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js", { scope: "./" })
        .then((reg) => {
          if (navigator.onLine) reg.update().catch(() => {});
        })
        .catch((err) => console.warn("[PWA] ServiceWorker registration failed:", err));
    });
  }

  function closeHelpModal() {
    if (modal) modal.classList.add("hidden");
  }

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeHelpModal);
  if (okModalBtn) okModalBtn.addEventListener("click", closeHelpModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeHelpModal();
    });
  }

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      const promptEvent = window.__amkDeferredPrompt;
      if (promptEvent) {
        try {
          promptEvent.prompt();
          const { outcome } = await promptEvent.userChoice;
          window.__amkDeferredPrompt = null;
          if (outcome === "accepted" && isStandaloneApp()) {
            installBtn.classList.add("hidden");
          }
          return;
        } catch (_) {
          window.__amkDeferredPrompt = null;
        }
      }
      // Native prompt not available (already installed, iOS Safari, or Chrome Desktop-site mode) -> show clear guide modal!
      if (modal) {
        modal.classList.remove("hidden");
      }
    });
  }

  window.addEventListener("appinstalled", () => {
    window.__amkDeferredPrompt = null;
    if (modal) modal.classList.add("hidden");
    syncInstallButtonVisibility();
  });
}
