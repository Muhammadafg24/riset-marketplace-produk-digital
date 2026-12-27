// Logika murni buat matriks keputusan marketplace produk digital.
// Skor platform di sini DATA CONTOH untuk demonstrasi metode, bukan riset
// harga/fee terkini. Fee dan kebijakan tiap platform berubah, jadi sebelum
// benar-benar jualan, cek halaman resmi masing-masing platform.

const CRITERIA = [
  { key: "traffic", label: "Traffic & penemuan produk", hint: "Seberapa besar peluang pembeli menemukan produk tanpa promosi sendiri" },
  { key: "fee", label: "Ramah fee", hint: "Makin tinggi makin ringan potongannya (skor contoh)" },
  { key: "setup", label: "Kemudahan mulai", hint: "Cepat tidaknya toko bisa tayang dari nol" },
  { key: "payout", label: "Payout & jangkauan global", hint: "Kemudahan menerima pembayaran dari pembeli luar negeri" },
  { key: "delivery", label: "Pengiriman file digital", hint: "Otomatis tidaknya file terkirim setelah pembayaran" },
  { key: "branding", label: "Kontrol brand", hint: "Seberapa bebas tampilan toko diatur sendiri" },
];

// type: "marketplace" = ada traffic bawaan, "storefront" = toko sendiri,
// promosi hampir sepenuhnya dari penjual.
const PLATFORMS = [
  {
    id: "etsy", name: "Etsy", type: "marketplace",
    note: "Marketplace besar, coloring pages sudah banyak dicari di sini, tapi persaingan juga paling ramai.",
    bestFor: "Pemula yang belum punya audiens dan butuh traffic bawaan.",
    watchOut: "Persaingan tinggi, judul/tag harus rapi supaya ketemu pencarian.",
    scores: { traffic: 5, fee: 3, setup: 4, payout: 4, delivery: 5, branding: 2 },
  },
  {
    id: "gumroad", name: "Gumroad", type: "storefront",
    note: "Storefront simpel buat produk digital, halaman produk cepat jadi, promosi dari kanal sendiri.",
    bestFor: "Yang sudah punya audiens sosmed dan mau halaman jualan cepat.",
    watchOut: "Traffic bawaan kecil, penjualan sangat tergantung promosi sendiri.",
    scores: { traffic: 2, fee: 3, setup: 5, payout: 4, delivery: 5, branding: 3 },
  },
  {
    id: "payhip", name: "Payhip", type: "storefront",
    note: "Storefront produk digital dengan toko sendiri, cocok buat katalog yang mulai banyak.",
    bestFor: "Yang mau toko sendiri tapi belum mau ribet urus website.",
    watchOut: "Tetap harus bawa traffic sendiri, SEO toko perlu dibangun pelan-pelan.",
    scores: { traffic: 2, fee: 4, setup: 4, payout: 3, delivery: 5, branding: 4 },
  },
  {
    id: "kofi", name: "Ko-fi", type: "storefront",
    note: "Awalnya platform dukungan kreator, sekarang juga bisa jualan produk digital ke pendukung.",
    bestFor: "Kreator yang audiensnya sudah loyal dan mau jualan sambil terima dukungan.",
    watchOut: "Pembeli yang murni cari coloring pages jarang mulai dari sini.",
    scores: { traffic: 2, fee: 4, setup: 5, payout: 3, delivery: 4, branding: 3 },
  },
  {
    id: "creative-market", name: "Creative Market", type: "marketplace",
    note: "Marketplace khusus aset desain, pembelinya cenderung kreator/desainer, bukan pembeli hobi umum.",
    bestFor: "Coloring pages yang posisinya aset desain, bukan produk hobi santai.",
    watchOut: "Kurasi dan standar presentasi lebih ketat, tidak semua produk cocok.",
    scores: { traffic: 3, fee: 2, setup: 3, payout: 3, delivery: 5, branding: 2 },
  },
  {
    id: "lemon-squeezy", name: "Lemon Squeezy", type: "storefront",
    note: "Storefront produk digital yang menonjolkan urusan pembayaran dan pajak global.",
    bestFor: "Yang fokus jualan global dan mau urusan pembayaran ditangani platform.",
    watchOut: "Traffic tetap dari promosi sendiri, fitur toko perlu dipelajari dulu.",
    scores: { traffic: 1, fee: 3, setup: 3, payout: 5, delivery: 5, branding: 4 },
  },
];

const PRESETS = {
  pemula: { label: "Pemula, belum punya audiens", weights: { traffic: 5, fee: 2, setup: 4, payout: 3, delivery: 3, branding: 1 } },
  margin: { label: "Margin maksimal", weights: { traffic: 2, fee: 5, setup: 2, payout: 4, delivery: 3, branding: 2 } },
  brand: { label: "Bangun brand sendiri", weights: { traffic: 2, fee: 3, setup: 3, payout: 3, delivery: 3, branding: 5 } },
  cepat: { label: "Cepat launching minggu ini", weights: { traffic: 3, fee: 2, setup: 5, payout: 3, delivery: 5, branding: 1 } },
};

function clampWeight(w) {
  const n = Number(w);
  if (!Number.isFinite(n)) return 0;
  return Math.min(5, Math.max(0, n));
}

// Skor akhir 0-100: rata-rata berbobot dari skor 1-5, diskalakan ke 100.
function weightedScore(platform, weights) {
  let totalWeight = 0;
  let total = 0;
  for (const c of CRITERIA) {
    const w = clampWeight(weights ? weights[c.key] : 0);
    const s = platform && platform.scores ? Number(platform.scores[c.key]) || 0 : 0;
    totalWeight += w;
    total += w * s;
  }
  if (totalWeight === 0) return 0;
  return Math.round((total / (totalWeight * 5)) * 1000) / 10;
}

function rankPlatforms(platforms, weights) {
  return platforms
    .map((p) => ({ platform: p, score: weightedScore(p, weights) }))
    .sort((a, b) => b.score - a.score || a.platform.name.localeCompare(b.platform.name));
}

function topPicks(platforms, weights, count) {
  const n = Math.max(1, Math.min(count || 3, platforms.length));
  return rankPlatforms(platforms, weights).slice(0, n);
}

function filterPlatforms(platforms, query, type) {
  const q = String(query || "").trim().toLowerCase();
  return platforms.filter((p) => {
    if (type && type !== "semua" && p.type !== type) return false;
    if (!q) return true;
    const hay = (p.name + " " + p.note + " " + p.bestFor).toLowerCase();
    return hay.includes(q);
  });
}

// Simulasi fee: semua angka asumsi dari input pengguna, bukan fee resmi platform.
function simulateFee({ price, feePercent, fixedFee, unitsPerMonth }) {
  const p = Math.max(0, Number(price) || 0);
  const pct = Math.min(100, Math.max(0, Number(feePercent) || 0));
  const fixed = Math.max(0, Number(fixedFee) || 0);
  const units = Math.max(0, Math.floor(Number(unitsPerMonth) || 0));
  const feePerSale = Math.round((p * (pct / 100) + fixed) * 100) / 100;
  const netPerSale = Math.round((p - feePerSale) * 100) / 100;
  return {
    feePerSale,
    netPerSale,
    netPerMonth: Math.round(netPerSale * units * 100) / 100,
    marginPercent: p === 0 ? 0 : Math.round((netPerSale / p) * 1000) / 10,
  };
}

function toCsv(ranked) {
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const header = ["peringkat", "platform", "tipe", "skor_akhir", ...CRITERIA.map((c) => c.key), "catatan"];
  const lines = [header.join(",")];
  ranked.forEach((row, i) => {
    const p = row.platform;
    lines.push([
      i + 1, esc(p.name), p.type, row.score,
      ...CRITERIA.map((c) => p.scores[c.key]),
      esc(p.note),
    ].join(","));
  });
  return lines.join("\n") + "\n";
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CRITERIA, PLATFORMS, PRESETS, weightedScore, rankPlatforms, topPicks, filterPlatforms, simulateFee, toCsv };
}
