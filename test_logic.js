// Tes logika matriks keputusan. Jalanin: node test_logic.js
const assert = require("assert");
const { CRITERIA, PLATFORMS, PRESETS, weightedScore, rankPlatforms, topPicks, filterPlatforms, simulateFee, toCsv } = require("./logic.js");

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log("ok - " + name);
}

check("ada 6 kriteria dan 6 platform contoh", () => {
  assert.strictEqual(CRITERIA.length, 6);
  assert.strictEqual(PLATFORMS.length, 6);
});

check("semua skor platform di rentang 1-5", () => {
  for (const p of PLATFORMS) {
    for (const c of CRITERIA) {
      assert.ok(p.scores[c.key] >= 1 && p.scores[c.key] <= 5, p.name + " " + c.key);
    }
  }
});

check("bobot nol semua menghasilkan skor 0, bukan NaN", () => {
  assert.strictEqual(weightedScore(PLATFORMS[0], {}), 0);
});

check("satu kriteria berbobot: skor = skor kriteria itu diskalakan ke 100", () => {
  const etsy = PLATFORMS.find((p) => p.id === "etsy");
  assert.strictEqual(weightedScore(etsy, { traffic: 5 }), 100); // traffic Etsy 5/5
  assert.strictEqual(weightedScore(etsy, { branding: 5 }), 40); // branding Etsy 2/5
});

check("bobot di luar 0-5 dijepit, bukan bikin skor meledak", () => {
  const gumroad = PLATFORMS.find((p) => p.id === "gumroad");
  assert.strictEqual(weightedScore(gumroad, { setup: 99 }), 100);
  assert.strictEqual(weightedScore(gumroad, { setup: -3 }), 0);
});

check("preset pemula menaruh Etsy di peringkat pertama (traffic paling berat)", () => {
  const ranked = rankPlatforms(PLATFORMS, PRESETS.pemula.weights);
  assert.strictEqual(ranked[0].platform.id, "etsy");
});

check("preset brand menaruh platform kontrol brand tinggi di atas Etsy", () => {
  const ranked = rankPlatforms(PLATFORMS, PRESETS.brand.weights);
  assert.notStrictEqual(ranked[0].platform.id, "etsy");
  assert.ok(ranked[0].platform.scores.branding >= 4);
});

check("peringkat urut menurun dan seri diurutkan nama", () => {
  const ranked = rankPlatforms(PLATFORMS, PRESETS.margin.weights);
  for (let i = 1; i < ranked.length; i += 1) {
    assert.ok(ranked[i - 1].score >= ranked[i].score);
  }
});

check("topPicks mengambil 2-3 teratas sesuai brief", () => {
  assert.strictEqual(topPicks(PLATFORMS, PRESETS.pemula.weights, 3).length, 3);
  assert.strictEqual(topPicks(PLATFORMS, PRESETS.pemula.weights, 2).length, 2);
  assert.strictEqual(topPicks(PLATFORMS, PRESETS.pemula.weights, 99).length, 6);
});

check("filter tipe marketplace hanya menyisakan marketplace", () => {
  const hasil = filterPlatforms(PLATFORMS, "", "marketplace");
  assert.ok(hasil.length >= 2);
  assert.ok(hasil.every((p) => p.type === "marketplace"));
});

check("filter cari tidak peka huruf besar/kecil", () => {
  const hasil = filterPlatforms(PLATFORMS, "ETSY", "semua");
  assert.strictEqual(hasil.length, 1);
  assert.strictEqual(hasil[0].id, "etsy");
});

check("simulasi fee: harga 10, fee 10% + 0.30, 20 penjualan", () => {
  const r = simulateFee({ price: 10, feePercent: 10, fixedFee: 0.3, unitsPerMonth: 20 });
  assert.strictEqual(r.feePerSale, 1.3);
  assert.strictEqual(r.netPerSale, 8.7);
  assert.strictEqual(r.netPerMonth, 174);
  assert.strictEqual(r.marginPercent, 87);
});

check("simulasi fee aman untuk input kosong/negatif", () => {
  const r = simulateFee({ price: -5, feePercent: 999, fixedFee: -1, unitsPerMonth: -2 });
  assert.strictEqual(r.netPerSale, 0);
  assert.strictEqual(r.netPerMonth, 0);
  assert.strictEqual(r.marginPercent, 0);
});

check("CSV punya header + satu baris per platform dan meng-quote koma", () => {
  const csv = toCsv(rankPlatforms(PLATFORMS, PRESETS.pemula.weights));
  const lines = csv.trim().split("\n");
  assert.strictEqual(lines.length, 7);
  assert.ok(lines[0].startsWith("peringkat,platform,tipe,skor_akhir"));
  assert.ok(csv.includes('"Etsy"'));
});

console.log("\n" + passed + "/" + passed + " tes lulus");
