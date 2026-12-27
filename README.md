# Riset Marketplace Produk Digital

Web app matriks keputusan buat memilih 2–3 platform terbaik untuk menjual
*digital coloring pages*. Bobot kriterianya bisa saya geser-geser, jadi
rekomendasinya ngikutin prioritas penjualnya: pemula yang belum punya audiens
hasilnya beda dengan yang ngejar margin atau bangun brand sendiri.

## Jujur dulu soal proyek ini

Ini **proyek konsep buat portofolio**, berdasarkan brief Portolabs
"[Riset marketplace produk digital](https://portolabs.id/app/brief/riset-marketplace-produk-digital)".
Bukan klien berbayar, dan nama-nama platform di dalamnya saya sebut buat
keperluan riset perbandingan.

Skor tiap platform di aplikasi ini **data contoh** untuk demonstrasi metode.
Fee dan kebijakan platform berubah-ubah, jadi sebelum benar-benar jualan,
cek dulu halaman resmi masing-masing platform. Checklist verifikasinya saya
tulis di [`riset.md`](riset.md). Saya juga tidak mengklaim angka penjualan
atau pendapatan apa pun, karena memang belum ada penjualan yang terjadi.

## Fiturnya

- **4 preset skenario**: pemula belum punya audiens, margin maksimal, bangun
  brand sendiri, cepat launching minggu ini.
- **6 slider bobot kriteria**: traffic & penemuan produk, ramah fee,
  kemudahan mulai, payout global, pengiriman file digital, kontrol brand.
  Bobot tersimpan di `localStorage`, jadi pas halaman dibuka lagi tetap sama.
- **Peringkat 6 platform contoh** dengan skor akhir 0–100 dan bar visual,
  bisa dicari dan difilter marketplace vs storefront.
- **Bandingkan maksimal 3 platform** berdampingan: skor per kriteria, cocok
  buat siapa, dan apa yang perlu diwaspadai.
- **Simulasi fee**: isi harga, fee persen, fee tetap, dan penjualan per
  bulan, langsung keluar potongan, bersih per penjualan, bersih per bulan,
  dan marginnya. Angka fee-nya asumsi dari input sendiri, bukan fee resmi.
- **Ekspor CSV** peringkat buat diolah lagi di spreadsheet.

## Cara jalanin

Tidak perlu install apa-apa, ini HTML/CSS/JS biasa tanpa framework.

```bash
# cara paling gampang: buka index.html langsung di browser
# atau pakai server lokal:
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Tes

Logika hitungnya saya pisah di `logic.js` biar bisa dites tanpa browser:

```bash
node test_logic.js
```

Hasil terakhir: **14/14 tes lulus**, mencakup skor berbobot, penjepitan bobot
di luar 0–5, peringkat preset pemula dan brand, filter tipe/pencarian,
simulasi fee (termasuk input kosong/negatif), dan format ekspor CSV.

## Struktur file

| File | Isi |
| --- | --- |
| `index.html` | Halaman utama, SEO meta/OG/JSON-LD |
| `styles.css` | Tampilan responsif |
| `logic.js` | Data contoh platform + logika skor, peringkat, filter, simulasi fee, CSV |
| `app.js` | UI: preset, slider, peringkat, perbandingan, simulasi |
| `test_logic.js` | Tes logika pakai Node |
| `riset.md` | Metode riset dan checklist verifikasi fee resmi |
| `robots.txt`, `sitemap.xml` | SEO dasar |

## Skill yang kepakai

HTML/CSS/JS tanpa framework, pemisahan logika murni dari UI supaya bisa
dites, `localStorage`, ekspor CSV dari browser, desain responsif, dan SEO
dasar (meta description, Open Graph, JSON-LD).
