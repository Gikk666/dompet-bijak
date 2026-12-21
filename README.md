# Dompet Bijak

Game edukasi simulasi keputusan keuangan bagi mahasiswa, berbasis prinsip kemashlahatan (maqashid syariah).

Pemain menjalani satu bulan sebagai anak kos: 4 minggu x 5 kartu = 20 kartu situasi (pinjol, judi online, dana darurat, infak, investasi bodong, dan lainnya). Setiap pilihan memengaruhi lima indikator:

| Maqashid | Indikator |
|---|---|
| Hifzh ad-Din | Nilai |
| Hifzh an-Nafs | Ketenangan |
| Hifzh al-'Aql | Ilmu |
| Hifzh an-Nasl | Keluarga |
| Hifzh al-Mal | Harta |

**Aturan:** semua indikator mulai dari 50 (batas 0-100). Lulus bulan jika semua indikator minimal 40 di akhir kartu ke-20. Peringatan dini muncul jika indikator turun di bawah 30. Yang menang bukan yang paling kaya, tapi yang paling seimbang.

## Fitur
- 20 kartu keputusan dengan hikmah dan sumber rujukan
- Rapor akhir bulan dan saran aksi nyata
- Cek pemahaman 5 soal sebelum dan sesudah bermain (tanpa kirim data)
- Halaman sumber, disclaimer, dan kredit
- Tanpa login, tanpa iklan, tanpa data pribadi

## Struktur
- `index.html` - kerangka layar
- `style.css` - tampilan
- `app.js` - logika game (skor, lulus, rapor, tes)
- `kartu.json` - isi 20 kartu dan soal tes (tambah kartu di sini tanpa mengubah kode)

## Menjalankan
Online lewat GitHub Pages, atau di komputer sendiri:
```
python -m http.server 8000
```
lalu buka http://localhost:8000

---
Irgi Riandi - Informatika Universitas Islam Riau, angkatan 2025. Tugas Rancangan Ide Proyek Sistem/Aplikasi Berprinsip Kemashlahatan.

Disclaimer: media belajar, bukan fatwa maupun nasihat investasi. Angka rupiah hanya ilustrasi.
