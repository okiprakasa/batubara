# Peta Produk Batubara: dari pembentukan, mutu, sampai produk hilir dan kode HS

Situs edukasi interaktif (bahasa Indonesia, untuk orang awam) tentang batubara: pembentukan dan peringkat, mutu dan basis analisis, sampling dan uji laboratorium, pohon industri produk hilir, sampai analisis kode HS (BTKI 2022). Tampilan dan cara bacanya mengikuti situs *Peta Produk Sawit*.

## Isi

| Bagian | Bab |
|---|---|
| Overview | Starter guide · Peta pikiran |
| A · Mengenal batubara | Pembentukan & peringkat (tangga peringkat, ASTM D388) · Komponen & mutu (proksimat, basis ar/adb/db/daf/dmmf) · Termal vs metalurgi |
| B · Pengolahan & produk | Pohon industri (5 klaster, bagan otomatis) · Katalog proses |
| C · Kode HS | Dasar HS Bab 27 · Kalkulator subpos 27.01 (rumus Parr) · Kamus HS · Tabel produk → HS |
| D · Sampling & pengujian | Sampling batubara · Uji laboratorium (ASTM/ISO) · Konversi basis & satuan |
| E · Latihan | Soal otomatis: konsep, kode HS produk, hitungan subpos, istilah |
| Tools · Appendix | Fokus satu produk (asal-usul, proses, mutu khas, kode HS, produk lanjutan) · Glosarium A–Z · Sumber & batasan · Ketentuan & penafian |

Situs 100% statis (HTML + CSS + JavaScript murni), tanpa build step dan tanpa dependensi luar. Buka `index.html` lewat server lokal, misalnya `python3 -m http.server` di folder ini lalu `http://localhost:8000`.

## Struktur

```
index.html               ← kerangka & isi bab (satu bab tampil per layar)
assets/css/style.css     ← gaya komponen (disalin dari situs sawit)
assets/css/shell.css     ← tata letak, menu, kartu istilah (disalin dari situs sawit)
assets/css/bb.css        ← warna batubara & komponen baru (bagan, kalkulator, kuis)
assets/js/bb-data.js     ← data: klaster, produk, proses, alur pohon industri, Kamus HS, glosarium, uji lab, peta pikiran
assets/js/bb-app.js      ← navigasi, pencarian, kartu istilah, bagan, kalkulator, kamus, tabel, latihan, fokus produk
assets/js/bb-dokumen.js  ← daftar isi "Di halaman ini", jejak lokasi, waktu baca, tombol pindah bab (dari situs sawit)
```

Tautan langsung: `#klaster/kokas`, `#kode/2701.12.10`, `#produk/coking`, `#fokus/pek`, `#subpos`, dll.

## Memperbarui data

- **Produk**: array `P` di `bb-data.js`, urutannya `[id, nama, nama lain, klaster, kode HS, uraian, kegunaan, alasan kode]`. Tabel, kamus, kartu istilah, pencarian, dan kuis otomatis mengikuti.
- **Bagan klaster**: objek `flows`, daftar panah `[asal, tujuan]`. `"@id_proses"` = kotak proses (tambahkan `#x` bila proses yang sama dipakai dua kali dalam satu bagan), `"!teks"` = sumber alam. Posisi kotak dihitung otomatis.
- **Kamus HS**: objek `hsDict` (kunci = kode, isi = uraian). Kode yang dipakai produk otomatis tertaut.
- **Mutu khas**: objek `specs` (kunci = id produk, isi `[parameter, nilai, catatan]`), tampil di Fokus produk.
- **Istilah**: array glosarium `[istilah, nama lain dipisah |, kategori, definisi]`; istilah otomatis bergaris titik-titik di seluruh situs.
- Setelah mengubah JS/CSS, naikkan angka `?v=` di `index.html`.

## Penafian

Materi edukasi, bukan penetapan klasifikasi barang dan bukan nasihat resmi. Kode 8 digit dicocokkan dengan BTKI 2022; kode 4/6 digit (ditandai `6d`) belum dicocokkan pada 8 digit. Disusun dengan bantuan AI dan perlu ditelaah sebelum digunakan.
