// ===== Dompet Bijak - logika game =====
// Isi kartu ada di kartu.json, jadi kartu bisa ditambah tanpa mengubah kode ini.

// Lima indikator dari maqashid syariah (urutan sama dengan makalah)
const INDIKATOR = [
  { kunci: "nilai",      nama: "Nilai",      maqashid: "Hifzh ad-Din" },
  { kunci: "ketenangan", nama: "Ketenangan", maqashid: "Hifzh an-Nafs" },
  { kunci: "ilmu",       nama: "Ilmu",       maqashid: "Hifzh al-'Aql" },
  { kunci: "keluarga",   nama: "Keluarga",   maqashid: "Hifzh an-Nasl" },
  { kunci: "harta",      nama: "Harta",      maqashid: "Hifzh al-Mal" },
];

const SKOR_AWAL = 50;
const BATAS_LULUS = 40;
const BATAS_PERINGATAN = 30;

// Saran aksi nyata untuk indikator yang paling rendah
const SARAN = {
  nilai: "Sisihkan sedikit untuk infak tiap minggu, dan jauhi segala bentuk taruhan sekecil apa pun.",
  ketenangan: "Hindari utang konsumtif, atur jam tidur, dan siapkan dana darurat kecil.",
  ilmu: "Sebelum memutuskan, biasakan cek 3 hal: legal? logis? memang butuh?",
  keluarga: "Telepon orang tua minggu ini dan ceritakan kondisi keuanganmu dengan terbuka.",
  harta: "Sisihkan 10% uang saku di awal bulan ke tabungan terpisah.",
};

// ----- Status permainan -----
let data = null;        // isi kartu.json
let daftarKartu = [];   // 20 kartu sesuai urutan minggu
let posisi = 0;         // kartu ke berapa (0-19)
let skor = {};          // { nilai: 50, ... }
let riwayat = [];       // pilihan yang sudah diambil
let tes = { mode: "awal", nomor: 0, jawaban: [], skorAwal: null };
let setelahTes = null;  // layar tujuan sesudah hasil tes

const $ = (id) => document.getElementById(id);

// ----- Utilitas -----
function tampilkan(idLayar) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(idLayar).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function batasi(angka) {
  return Math.max(0, Math.min(100, angka)); // skor selalu 0-100
}

function acak(array) {
  // Fisher-Yates: urutan pilihan diacak supaya jawaban baik tidak selalu di posisi yang sama
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let timerToast;
function toast(pesan) {
  const t = $("toast");
  t.innerHTML = pesan;
  t.classList.add("tampil");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => t.classList.remove("tampil"), 4200);
}

// ----- Indikator -----
function gambarIndikator(idWadah) {
  const wadah = $(idWadah);
  if (!wadah.children.length) {
    wadah.innerHTML = INDIKATOR.map((ind) => `
      <div class="ind" data-k="${ind.kunci}" title="${ind.maqashid}">
        <span>${ind.nama}</span>
        <div class="bar"><div class="isi" style="background:var(--${ind.kunci})"></div></div>
        <span class="angka"></span>
      </div>`).join("");
  }
  // jeda kecil agar animasi lebar bar terlihat
  requestAnimationFrame(() => {
    INDIKATOR.forEach((ind) => {
      const baris = wadah.querySelector(`[data-k="${ind.kunci}"]`);
      const nilai = skor[ind.kunci];
      baris.querySelector(".isi").style.width = nilai + "%";
      baris.querySelector(".angka").textContent = nilai;
      baris.classList.toggle("bahaya", nilai < BATAS_PERINGATAN);
    });
  });
}

// ----- Alur game -----
function mulaiBulan() {
  posisi = 0;
  riwayat = [];
  skor = {};
  INDIKATOR.forEach((ind) => (skor[ind.kunci] = SKOR_AWAL));
  tampilkanKartu();
}

function tampilkanKartu() {
  const kartu = daftarKartu[posisi];
  const minggu = Math.floor(posisi / 5) + 1;

  $("label-minggu").textContent = `Minggu ${minggu}`;
  $("label-kartu").textContent = `Kartu ${posisi + 1}/${daftarKartu.length}`;
  $("bar-progress").style.width = (posisi / daftarKartu.length) * 100 + "%";
  $("kartu-tema").textContent = `${kartu.id} · ${kartu.tema}`;
  $("kartu-judul").textContent = kartu.judul;
  $("kartu-teks").textContent = kartu.teks;

  // animasi ulang kartu
  const el = $("kartu");
  el.style.animation = "none";
  el.offsetHeight;
  el.style.animation = "";

  const huruf = ["A", "B", "C"];
  const wadah = $("pilihan");
  wadah.innerHTML = "";
  acak(kartu.pilihan).forEach((p, i) => {
    const tombol = document.createElement("button");
    tombol.className = "opsi";
    tombol.innerHTML = `<span class="huruf">${huruf[i]}</span><span>${p.label}</span>`;
    tombol.onclick = () => pilih(kartu, p);
    wadah.appendChild(tombol);
  });

  gambarIndikator("indikator");
  tampilkan("layar-kartu");
}

function pilih(kartu, pilihan) {
  const sebelum = { ...skor };

  // Terapkan dampak lalu batasi ke 0-100 (sama seperti Terapkan() di makalah)
  INDIKATOR.forEach((ind) => {
    skor[ind.kunci] = batasi(skor[ind.kunci] + (pilihan.dampak[ind.kunci] || 0));
  });
  riwayat.push({ kartu, pilihan });

  // Isi layar hikmah
  $("label-kartu-2").textContent = `Kartu ${posisi + 1}/${daftarKartu.length}`;
  $("hikmah-pilihan").textContent = pilihan.label;
  $("hikmah-akibat").textContent = pilihan.akibat;
  $("hikmah-teks").textContent = kartu.hikmah;
  $("hikmah-sumber").textContent = kartu.sumber;

  $("hikmah-delta").innerHTML = INDIKATOR
    .filter((ind) => skor[ind.kunci] !== sebelum[ind.kunci])
    .map((ind, i) => {
      const beda = skor[ind.kunci] - sebelum[ind.kunci];
      const kelas = beda > 0 ? "naik" : "turun";
      return `<span class="${kelas}" style="animation-delay:${i * 80}ms">${ind.nama} ${beda > 0 ? "+" : ""}${beda}</span>`;
    }).join("") || `<span class="naik">Tidak ada perubahan</span>`;

  $("btn-lanjut").textContent = posisi === daftarKartu.length - 1 ? "Lihat rapor bulan ini" : "Lanjut";

  // tampilkan dulu skor lama, lalu animasikan ke skor baru
  const skorBaru = { ...skor };
  skor = sebelum;
  gambarIndikator("indikator-2");
  tampilkan("layar-hikmah");
  setTimeout(() => {
    skor = skorBaru;
    gambarIndikator("indikator-2");
    peringatanDini(sebelum);
  }, 350);
}

function peringatanDini(sebelum) {
  // muncul jika ada indikator yang BARU turun di bawah 30
  const bahaya = INDIKATOR.filter(
    (ind) => skor[ind.kunci] < BATAS_PERINGATAN && sebelum[ind.kunci] >= BATAS_PERINGATAN
  );
  if (bahaya.length) {
    const nama = bahaya.map((i) => i.nama).join(" dan ");
    toast(`<b>Peringatan dini:</b> ${nama} di bawah ${BATAS_PERINGATAN}. ${SARAN[bahaya[0].kunci]}`);
  }
}

function lanjut() {
  posisi++;
  if (posisi < daftarKartu.length) tampilkanKartu();
  else tampilkanRapor();
}

// Lulus bulan jika semua indikator minimal 40 (sama seperti LulusBulan() di makalah)
function lulusBulan() {
  return INDIKATOR.every((ind) => skor[ind.kunci] >= BATAS_LULUS);
}

function tampilkanRapor() {
  const lulus = lulusBulan();
  const rataRata = Math.round(INDIKATOR.reduce((t, i) => t + skor[i.kunci], 0) / INDIKATOR.length);

  $("rapor-head").classList.toggle("gagal", !lulus);
  $("rapor-status").textContent = lulus ? "Lulus bulan ini!" : "Belum lulus";
  $("rapor-sub").textContent = lulus
    ? `Semua indikator minimal ${BATAS_LULUS}. Rata-rata kemashlahatanmu ${rataRata}. Keputusanmu seimbang, bukan sekadar hemat.`
    : `Masih ada indikator di bawah ${BATAS_LULUS}. Ingat, yang dinilai keseimbangan, bukan banyaknya uang. Coba lagi bulan depan!`;

  gambarIndikator("indikator-rapor");

  // 3 saran untuk indikator terendah
  const terendah = INDIKATOR.slice()
    .sort((a, b) => skor[a.kunci] - skor[b.kunci])
    .filter((ind) => skor[ind.kunci] < 70)
    .slice(0, 3);
  $("rapor-saran").innerHTML = terendah.length
    ? terendah.map((ind) => `<li><b style="color:var(--${ind.kunci})">${ind.nama} (${skor[ind.kunci]})</b>${SARAN[ind.kunci]}</li>`).join("")
    : `<li><b style="color:var(--hijau)">Pertahankan!</b>Semua indikatormu tinggi. Coba terapkan satu kebiasaan dari game ini di dunia nyata minggu ini, misalnya menyisihkan 10% uang saku di awal bulan.</li>`;

  $("rapor-riwayat").innerHTML = riwayat
    .map((r) => `<li><b>${r.kartu.judul}:</b> ${r.pilihan.label}</li>`)
    .join("");

  $("bar-progress").style.width = "100%";
  tampilkan("layar-rapor");
}

// ----- Cek pemahaman (pre-test dan post-test, tanpa kirim data) -----
function mulaiTes(mode) {
  tes.mode = mode;
  tes.nomor = 0;
  tes.jawaban = [];
  $("tes-judul").textContent = mode === "awal" ? "Cek pemahaman (sebelum)" : "Cek pemahaman (sesudah)";
  tampilkanSoal();
}

function tampilkanSoal() {
  const s = data.tes[tes.nomor];
  $("tes-nomor").textContent = `Soal ${tes.nomor + 1}/${data.tes.length}`;
  $("tes-soal").textContent = s.soal;
  const wadah = $("tes-opsi");
  wadah.innerHTML = "";
  s.opsi.forEach((teks, i) => {
    const tombol = document.createElement("button");
    tombol.className = "opsi";
    tombol.innerHTML = `<span class="huruf">${"ABCD"[i]}</span><span>${teks}</span>`;
    tombol.onclick = () => jawab(i);
    wadah.appendChild(tombol);
  });
  tampilkan("layar-tes");
}

function jawab(i) {
  const s = data.tes[tes.nomor];
  tes.jawaban.push(i);
  // tandai benar/salah sebentar
  const tombol = $("tes-opsi").querySelectorAll(".opsi");
  tombol.forEach((t) => (t.disabled = true));
  tombol[s.benar].classList.add("benar");
  if (i !== s.benar) tombol[i].classList.add("salah");

  setTimeout(() => {
    tes.nomor++;
    if (tes.nomor < data.tes.length) tampilkanSoal();
    else hasilTes();
  }, 700);
}

function hasilTes() {
  const benar = tes.jawaban.filter((j, i) => j === data.tes[i].benar).length;
  $("hasil-skor").textContent = `${benar}/${data.tes.length}`;

  if (tes.mode === "awal") {
    tes.skorAwal = benar;
    $("hasil-teks").textContent = "Ingat skor ini. Setelah bermain, coba lagi dan lihat apakah pemahamanmu naik.";
    setelahTes = mulaiBulan;
    $("btn-hasil-lanjut").textContent = "Mulai bulan ini";
  } else {
    let teks = "Jawabanmu sudah dibahas di bawah.";
    if (tes.skorAwal !== null) {
      const selisih = benar - tes.skorAwal;
      teks = selisih > 0
        ? `Naik ${selisih} soal dibanding sebelum bermain (${tes.skorAwal}/${data.tes.length}). Mantap!`
        : selisih === 0
          ? `Sama dengan sebelum bermain (${tes.skorAwal}/${data.tes.length}).`
          : `Turun dari sebelum bermain (${tes.skorAwal}/${data.tes.length}). Coba baca lagi hikmah tiap kartu.`;
    }
    $("hasil-teks").textContent = teks;
    setelahTes = () => tampilkan("layar-rapor");
    $("btn-hasil-lanjut").textContent = "Kembali ke rapor";
  }

  $("hasil-pembahasan").innerHTML = data.tes
    .map((s, i) => `<li>${tes.jawaban[i] === s.benar ? "✅" : "❌"} ${s.soal} <b>${s.opsi[s.benar]}</b></li>`)
    .join("");

  tampilkan("layar-hasil-tes");
}

// ----- Persiapan -----
async function siapkan() {
  $("chips-indikator").innerHTML = INDIKATOR
    .map((i) => `<span class="chip" style="background:var(--${i.kunci})">${i.nama}</span>`)
    .join("");

  try {
    const res = await fetch("kartu.json");
    data = await res.json();
  } catch (e) {
    toast("Gagal memuat kartu.json. Buka lewat server (misalnya GitHub Pages), bukan langsung dari file.");
    return;
  }

  // susun 20 kartu sesuai urutan 4 minggu x 5 kartu
  const peta = Object.fromEntries(data.kartu.map((k) => [k.id, k]));
  daftarKartu = data.urutan.flat().map((id) => peta[id]);
  $("versi").textContent = data.versi;
  $("diperbarui").textContent = data.diperbarui;

  let asal = "layar-mulai";
  $("btn-mulai").onclick = mulaiBulan;
  $("btn-tes-awal").onclick = () => mulaiTes("awal");
  $("btn-sumber").onclick = () => { asal = document.querySelector(".screen.active").id; tampilkan("layar-sumber"); };
  $("btn-kembali").onclick = () => tampilkan(asal);
  $("btn-lanjut").onclick = lanjut;
  $("btn-ulang").onclick = mulaiBulan;
  $("btn-tes-akhir").onclick = () => mulaiTes("akhir");
  $("btn-hasil-lanjut").onclick = () => setelahTes();
}

siapkan();
