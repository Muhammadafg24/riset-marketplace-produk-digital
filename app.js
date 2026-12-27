// UI matriks keputusan marketplace. Logika hitungnya ada di logic.js.
(function () {
  const STORAGE_KEY = "riset-marketplace-weights-v1";
  const MAX_COMPARE = 3;

  let weights = loadWeights();
  let compareIds = [];

  function loadWeights() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const out = {};
        for (const c of CRITERIA) out[c.key] = Math.min(5, Math.max(0, Number(parsed[c.key]) || 0));
        return out;
      }
    } catch (e) { /* localStorage tidak tersedia, pakai preset pemula */ }
    return Object.assign({}, PRESETS.pemula.weights);
  }

  function saveWeights() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(weights)); } catch (e) { /* abaikan */ }
  }

  function esc(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch]));
  }

  // --- Preset + slider bobot ---
  const presetRow = document.getElementById("preset-row");
  for (const [key, preset] of Object.entries(PRESETS)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = preset.label;
    btn.dataset.preset = key;
    btn.addEventListener("click", () => {
      weights = Object.assign({}, preset.weights);
      saveWeights();
      renderWeights();
      renderRanking();
    });
    presetRow.appendChild(btn);
  }

  const weightsEl = document.getElementById("weights");
  function renderWeights() {
    weightsEl.innerHTML = "";
    for (const c of CRITERIA) {
      const wrap = document.createElement("div");
      wrap.className = "weight";
      wrap.innerHTML =
        '<label for="w-' + c.key + '">' + esc(c.label) +
        ' <span class="val" id="wv-' + c.key + '">' + weights[c.key] + "/5</span></label>" +
        '<input type="range" id="w-' + c.key + '" min="0" max="5" step="1" value="' + weights[c.key] + '">' +
        "<small>" + esc(c.hint) + "</small>";
      weightsEl.appendChild(wrap);
      wrap.querySelector("input").addEventListener("input", (ev) => {
        weights[c.key] = Number(ev.target.value);
        document.getElementById("wv-" + c.key).textContent = weights[c.key] + "/5";
        saveWeights();
        markActivePreset();
        renderRanking();
      });
    }
    markActivePreset();
  }

  function markActivePreset() {
    for (const btn of presetRow.querySelectorAll("button")) {
      const preset = PRESETS[btn.dataset.preset];
      const same = CRITERIA.every((c) => preset.weights[c.key] === weights[c.key]);
      btn.classList.toggle("active", same);
    }
  }

  // --- Peringkat ---
  const searchEl = document.getElementById("search");
  const typeEl = document.getElementById("type-filter");
  const rankingEl = document.getElementById("ranking");

  function currentRanking() {
    const visible = filterPlatforms(PLATFORMS, searchEl.value, typeEl.value);
    return rankPlatforms(visible, weights);
  }

  function renderRanking() {
    const ranked = currentRanking();
    if (ranked.length === 0) {
      rankingEl.innerHTML = '<p class="empty">Tidak ada platform yang cocok dengan pencarian/filter ini.</p>';
      renderCompare();
      return;
    }
    rankingEl.innerHTML = ranked.map((row, i) => {
      const p = row.platform;
      const checked = compareIds.includes(p.id) ? " checked" : "";
      const disabled = !checked && compareIds.length >= MAX_COMPARE ? " disabled" : "";
      return '<div class="rank-row' + (i < 3 ? " top" : "") + '">' +
        '<div class="rank-num">' + (i + 1) + "</div>" +
        '<div><span class="rank-name">' + esc(p.name) + '</span>' +
        '<span class="badge">' + esc(p.type) + "</span>" +
        '<p class="rank-note">' + esc(p.note) + "</p></div>" +
        '<div class="rank-score">' + row.score.toFixed(1) + "<small>skor akhir / 100</small></div>" +
        '<div class="bar" role="img" aria-label="Skor ' + esc(p.name) + " " + row.score.toFixed(1) + ' dari 100">' +
        '<div style="width:' + row.score + '%"></div></div>' +
        '<label class="compare-check"><input type="checkbox" data-compare="' + p.id + '"' + checked + disabled +
        "> Bandingkan (maks. " + MAX_COMPARE + ")</label>" +
        "</div>";
    }).join("");

    for (const box of rankingEl.querySelectorAll("[data-compare]")) {
      box.addEventListener("change", () => {
        if (box.checked) {
          if (compareIds.length < MAX_COMPARE) compareIds.push(box.dataset.compare);
        } else {
          compareIds = compareIds.filter((id) => id !== box.dataset.compare);
        }
        renderRanking();
      });
    }
    renderCompare();
  }

  searchEl.addEventListener("input", renderRanking);
  typeEl.addEventListener("change", renderRanking);

  document.getElementById("export-csv").addEventListener("click", () => {
    const csv = toCsv(rankPlatforms(PLATFORMS, weights));
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "peringkat-marketplace-produk-digital.csv";
    a.click();
    URL.revokeObjectURL(url);
  });

  // --- Perbandingan ---
  const compareEl = document.getElementById("compare");
  function renderCompare() {
    if (compareIds.length === 0) {
      compareEl.innerHTML = '<p class="empty">Belum ada yang dipilih. Rekomendasi briefnya 2&ndash;3 platform, ' +
        "jadi bandingkan segitu saja biar keputusannya fokus.</p>";
      return;
    }
    const ranked = rankPlatforms(PLATFORMS, weights);
    const byId = {};
    for (const row of ranked) byId[row.platform.id] = row;
    compareEl.innerHTML = '<div class="compare-grid">' + compareIds.map((id) => {
      const row = byId[id];
      const p = row.platform;
      const rows = CRITERIA.map((c) =>
        "<tr><td>" + esc(c.label) + "</td><td>" + p.scores[c.key] + "/5</td></tr>").join("");
      return '<div class="compare-col"><h3>' + esc(p.name) +
        '<span class="badge">' + esc(p.type) + "</span></h3>" +
        '<div class="score-big">' + row.score.toFixed(1) + "</div>" +
        "<table>" + rows + "</table>" +
        "<p><strong>Cocok buat:</strong> " + esc(p.bestFor) + "</p>" +
        "<p><strong>Perlu diwaspadai:</strong> " + esc(p.watchOut) + "</p></div>";
    }).join("") + "</div>";
  }

  // --- Simulasi fee ---
  const feeInputs = ["fee-price", "fee-percent", "fee-fixed", "fee-units"]
    .map((id) => document.getElementById(id));
  const feeResult = document.getElementById("fee-result");

  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderFee() {
    const r = simulateFee({
      price: feeInputs[0].value,
      feePercent: feeInputs[1].value,
      fixedFee: feeInputs[2].value,
      unitsPerMonth: feeInputs[3].value,
    });
    feeResult.innerHTML =
      '<div class="stat"><b>' + money(r.feePerSale) + "</b><span>potongan per penjualan</span></div>" +
      '<div class="stat"><b>' + money(r.netPerSale) + "</b><span>bersih per penjualan</span></div>" +
      '<div class="stat"><b>' + money(r.netPerMonth) + "</b><span>bersih per bulan (sesuai asumsi)</span></div>" +
      '<div class="stat"><b>' + r.marginPercent.toFixed(1) + "%</b><span>margin dari harga jual</span></div>";
  }

  for (const input of feeInputs) input.addEventListener("input", renderFee);

  renderWeights();
  renderRanking();
  renderFee();
})();
