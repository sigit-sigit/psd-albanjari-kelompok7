/* =========================================================
   Interaksi Website Kelompok 7 — PSD Al-Banjari (v5)
   ========================================================= */

const TRACKS = {
  asli: {
    title: "Rekaman Asli (Acuan)",
    desc: "Sinyal asli BANJARI 3.mp4 (mono 22.050 Hz, bebas DC offset, normalisasi RMS) sebelum pemrosesan.",
    src: "assets/audio/asli.wav",
    kontras: "9,232 dB",
    pita: "22,244 dB",
    tilt: "0,000 dB",
    cd: "0,000",
    skor: "0,000"
  },
  kombinasi: {
    title: "1. Kombinasi BPF FIR + HPSS (Kandidat Terbaik)",
    desc: "Tahap 1: BPF FIR Hann 1.501 tap (40–8.000 Hz) membuang gemuruh/desis luar pita; Tahap 2: HPSS soft (Kt=17, Kf=17, μ=1,5) menipiskan riuh di dalam pita.",
    src: "assets/audio/kombinasi.wav",
    kontras: "9,949 dB",
    pita: "26,576 dB",
    tilt: "0,207 dB",
    cd: "0,002",
    skor: "+0,047"
  },
  bpf_fir: {
    title: "2. BPF FIR (Hann, 1.501 tap, 40–8.000 Hz)",
    desc: "Filter bandpass berfase linear (kompensasi group delay 750 sampel). Rasio pita target naik +4,2 dB tanpa mengubah warna suara vokal (Tilt 0,000 dB).",
    src: "assets/audio/bpf_fir.wav",
    kontras: "9,248 dB",
    pita: "26,449 dB",
    tilt: "0,000 dB",
    cd: "0,000",
    skor: "+0,016"
  },
  hpss: {
    title: "3. HPSS Tunggal (Soft Mask, Kt=17, Kf=17, μ=1,5)",
    desc: "Pemisahan harmonik (vokal) dan perkusif (rebana) di domain waktu–frekuensi STFT (2048/512) dengan soft mask bergaya Wiener (p=2).",
    src: "assets/audio/hpss.wav",
    kontras: "9,880 dB",
    pita: "23,157 dB",
    tilt: "0,207 dB",
    cd: "0,002",
    skor: "−0,020"
  },
  bpf_iir: {
    title: "4. BPF IIR Butterworth (Orde 4, sosfiltfilt, 40–8.000 Hz)",
    desc: "Filter Butterworth SOS dua arah (zero-phase). Orde 4 jauh lebih baik dari orde 2 karena transisi lebih curam sehingga bas rebana 70 Hz terjaga.",
    src: "assets/audio/bpf_iir.wav",
    kontras: "9,200 dB",
    pita: "26,347 dB",
    tilt: "0,000 dB",
    cd: "0,000",
    skor: "−0,032"
  }
};

const METHODS = {
  fir: {
    title: "BPF FIR — Perbandingan 5 Jenis Window (20 Konfigurasi)",
    points: [
      "Dirancang dengan <code>scipy.signal.firwin</code> sepanjang <code>1.501 tap</code> pada 4 pasang cutoff: (40,8000), (45,8000), (50,8000), dan (50,6000) Hz.",
      "Membandingkan 5 window: <strong>Hann, Hamming, Blackman, Bartlett, dan Kaiser (&beta;=8)</strong>.",
      "Fase linear penuh dengan kompensasi <em>group delay</em> tepat <code>D = (M &minus; 1)/2 = 750 sampel</code> agar selaras waktu dengan rekaman asli.",
      "Rata-rata skor per window: <strong>Hann &amp; Hamming (0,019)</strong> &gt; Kaiser (&minus;0,105) &gt; Blackman (&minus;0,134) &gt; Bartlett (&minus;0,167)."
    ],
    bestTitle: "KONFIGURASI TERBAIK BPF FIR",
    bestVal: "Hann • 1.501 tap • 40–8.000 Hz (Skor Seleksi 0,067)",
    bestNote: "Hann dan Hamming unggul karena pita transisinya lebih sempit daripada Blackman/Kaiser pada jumlah tap yang sama, sehingga bas rebana 70 Hz tidak ikut teredam."
  },
  iir: {
    title: "BPF IIR — Butterworth Format SOS (8 Konfigurasi)",
    points: [
      "Menggunakan Butterworth format <em>Second-Order Sections</em> (SOS) orde <code>2</code> dan <code>4</code> pada 4 pasang cutoff yang sama.",
      "Diterapkan dengan <code>sosfiltfilt</code> (maju–mundur, <em>zero-phase</em>) agar adil terhadap FIR, sekaligus mengkuadratkan respons magnitudo (redaman dB berlipat dua).",
      "Orde 4 selalu mengalahkan orde 2 di setiap cutoff (skor orde 2 berkisar <code>&minus;0,42</code> hingga <code>&minus;1,11</code>)."
    ],
    bestTitle: "MENGAPA ORDE 2 KALAH TELAK?",
    bestVal: "Butterworth Orde 4 • 40–8.000 Hz (Skor Seleksi −0,00)",
    bestNote: "Karena sosfiltfilt mengkuadratkan magnitudo, orde 2 yang transisinya landai sudah meredam bas rebana (−0,9 dB di 70 Hz; orde 4 hanya −0,1 dB) dan sisi atas pita (−2,0 dB di 7.000 Hz)."
  },
  hpss: {
    title: "HPSS — Tuning Mode, Kt, Kf, dan Margin (28 Konfigurasi)",
    points: [
      "Menggunakan STFT <code>N_FFT=2048</code>, <code>HOP=512</code>, window Hann (<em>overlap</em> 75%), lalu filter median 2D: <code>Kt</code> (waktu &rarr; vokal/harmonik) dan <code>Kf</code> (frekuensi &rarr; rebana/perkusif) &isin; {17, 31}.",
      "Membandingkan <strong>mask biner</strong> (&mu; &isin; {2, 3, 4, 6}) dan <strong>soft mask bergaya Wiener</strong> p=2 (&mu; &isin; {1,2; 1,5; 2}).",
      "Seluruh <strong>11 peringkat teratas adalah soft mask</strong>; biner terbaik hanya di peringkat 12 (&minus;0,35). Pada biner &mu;=6, hanya 8–9% bin tersisa dan Tilt melonjak ke 2,05 dB."
    ],
    bestTitle: "KONFIGURASI TERBAIK HPSS",
    bestVal: "Soft Mask • Kt=17 • Kf=17 • μ=1,5 (Skor Seleksi 0,10)",
    bestNote: "Bobot mask rata-rata 72,2% dengan Tilt rendah (0,23 dB). Bobot kontinu soft mask menghindari pemotongan keras antar-bin STFT yang memicu musical noise."
  },
  kombinasi: {
    title: "Kombinasi Berjenjang BPF Terbaik → HPSS (28 Konfigurasi)",
    points: [
      "Tahap 1 memilih BPF terbaik secara otomatis (<strong>BPF FIR Hann 1.501 tap, 40–8.000 Hz</strong>) untuk membersihkan gemuruh &lt;40 Hz dan desis &gt;8.000 Hz.",
      "Tahap 2 menjalankan seluruh grid tuning HPSS (28 konfigurasi) pada keluaran BPF, lalu menerapkan mekanisme <code>sorot</code> yang sama.",
      "Pada seluruh sapuan <code>&Delta;dB &ge; 5 dB</code>, kombinasi selalu berada di atas HPSS maupun FIR tunggal."
    ],
    bestTitle: "KONFIGURASI TERBAIK KOMBINASI",
    bestVal: "FIR Hann (40–8000 Hz) → HPSS Soft 17/17/1,5 (Skor 0,11)",
    bestNote: "Bobot mask rata-rata turun dari 72,2% (HPSS tunggal) menjadi 53,3% dengan Tilt tetap 0,23 dB—menunjukkan pembersihan luar pita membantu HPSS bekerja lebih selektif."
  }
};

const RESULT_TABLES = {
  holdout: {
    headers: ["Metode", "Kontras (dB)", "Rasio Pita (dB)", "Cosine Dist.", "NMSE (dB)", "Tilt (dB)", "Skor Hold-Out"],
    rows: [
      ["Rekaman asli (acuan)", "9,232", "22,244", "0,000", "—", "0,000", "0,000"],
      ["1. BPF FIR + HPSS ★", "9,949", "26,576", "0,002", "−20,643", "0,207", "+0,047"],
      ["2. BPF FIR", "9,248", "26,449", "0,000", "−28,111", "0,000", "+0,016"],
      ["3. HPSS", "9,880", "23,157", "0,002", "−21,659", "0,207", "−0,020"],
      ["4. BPF IIR", "9,200", "26,347", "0,000", "−28,178", "0,000", "−0,032"]
    ],
    winnerIdx: 1,
    note: "Dievaluasi pada separuh akhir rekaman (13,13–26,26 s) yang tidak dipakai memilih parameter. Semua skor masih di bawah ambang praktis 0,5."
  },
  full: {
    headers: ["Metode", "Kontras (dB)", "Rasio Pita (dB)", "Tilt (dB)", "Skor Penuh (10 dB)"],
    rows: [
      ["Rekaman asli (acuan)", "10,083", "22,019", "0,00", "0,000"],
      ["1. BPF FIR + HPSS ★", "11,039", "26,080", "0,21", "+0,280"],
      ["2. HPSS", "10,979", "23,039", "0,21", "+0,221"],
      ["3. BPF FIR", "10,137", "25,927", "0,00", "+0,054"],
      ["4. BPF IIR", "10,057", "25,857", "0,00", "−0,028"]
    ],
    winnerIdx: 1,
    note: "Catatan: tabel seluruh rekaman memuat paruh awal yang dipakai saat seleksi parameter sehingga angkanya cenderung lebih optimistis daripada data hold-out."
  },
  sweep: {
    headers: ["Metode", "0 dB", "5 dB", "10 dB", "15 dB", "20 dB"],
    rows: [
      ["BPF FIR + HPSS ★", "0,00", "+0,16", "+0,28", "+0,30", "+0,29"],
      ["HPSS", "0,00", "+0,08", "+0,22", "+0,20", "+0,18"],
      ["BPF FIR", "0,00", "+0,03", "+0,05", "+0,06", "+0,07"],
      ["BPF IIR", "0,00", "−0,02", "−0,03", "−0,03", "−0,03"]
    ],
    winnerIdx: 0,
    note: "Kombinasi FIR + HPSS unggul konsisten pada sapuan 5–20 dB (puncak 0,30 pada 15 dB). HPSS memuncak di 10 dB lalu menurun akibat penalti Tilt yang membesar."
  }
};

const GALLERY = [
  { cat: "sinyal", img: "assets/img/v5_fig_01_cell06_out00.png", tag: "Prapemrosesan", title: "Waveform Sinyal Asli", desc: "Sinyal diskrit mono 22.050 Hz (26,26 s) setelah penghapusan DC offset dan normalisasi puncak 0,95." },
  { cat: "sinyal", img: "assets/img/v5_fig_02_cell08_out00.png", tag: "Eksplorasi Awal", title: "PSD Welch & Spektrogram Asli", desc: "Terlihat puncak bas rebana di ~70 Hz serta tumpang tindih vokal (horizontal), rebana (vertikal), dan riuh difus." },
  { cat: "tuning", img: "assets/img/v5_fig_06_cell20_out00.png", tag: "Tuning BPF", title: "Respons Frekuensi 5 Window FIR & IIR", desc: "Perbandingan transisi 5 window FIR (1.501 tap) dan IIR Butterworth orde 2 vs orde 4 (sosfiltfilt)." },
  { cat: "tuning", img: "assets/img/v5_fig_04_cell16_out01.png", tag: "Tuning HPSS", title: "Perbandingan Mode Soft vs Biner", desc: "Soft mask unggul jauh atas mask biner pada seluruh pasangan ukuran median Kt–Kf." },
  { cat: "tuning", img: "assets/img/v5_fig_05_cell16_out02.png", tag: "Tuning HPSS", title: "Heatmap Tuning HPSS (Soft Mask)", desc: "Kombinasi Kt=17 dan Kf=17 memberikan skor internal tertinggi (0,10) pada segmen seleksi." },
  { cat: "banding", img: "assets/img/v5_fig_09_cell20_out03.png", tag: "Dekomposisi HPSS", title: "Komponen HPSS Terbaik (4 Panel)", desc: "Spektrogram input, median harmonik (vokal), median perkusif (rebana), dan soft mask gabungan." },
  { cat: "banding", img: "assets/img/v5_fig_07_cell20_out01.png", tag: "Domain Frekuensi", title: "PSD Keempat Metode (10 dB)", desc: "FIR & IIR hanya memotong luar pita 40–8.000 Hz; HPSS & kombinasi bekerja di dalam pita." },
  { cat: "banding", img: "assets/img/v5_fig_08_cell20_out02.png", tag: "Visual Lengkap", title: "Waveform & Spektrogram Keempat Metode", desc: "Perbandingan visual menyeluruh antara rekaman asli dan keempat metode pada penonjolan 10 dB." },
  { cat: "banding", img: "assets/img/v5_fig_10_sweep_db.png", tag: "Sapuan dB", title: "Kurva Sapuan Penonjolan 0–20 dB", desc: "Kombinasi BPF FIR + HPSS konsisten tertinggi pada 5–20 dB (puncak 0,30 di 15 dB)." }
];

/* ---------- Audio Studio Logic ---------- */
const audioEl = document.getElementById("audioEl");
const playPauseBtn = document.getElementById("playPauseBtn");
const seekBar = document.getElementById("seekBar");
const curTimeEl = document.getElementById("curTime");
const durTimeEl = document.getElementById("durTime");
const eqBarsWrap = document.getElementById("eqBars");

// Build 48 equalizer bars
const BAR_COUNT = 48;
const barHeightsBase = Array.from({ length: BAR_COUNT }, (_, i) =>
  22 + Math.round(48 * Math.abs(Math.sin(i * 0.42) * Math.cos(i * 0.17)))
);
for (let i = 0; i < BAR_COUNT; i++) {
  const b = document.createElement("div");
  b.className = "eq-bar";
  b.style.height = barHeightsBase[i] + "%";
  eqBarsWrap.appendChild(b);
}
const eqBars = Array.from(document.querySelectorAll(".eq-bar"));

let eqTimer = null;
function formatTime(sec) {
  if (!isFinite(sec)) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateEqVisual() {
  const dur = audioEl.duration || 26.26;
  const ratio = audioEl.currentTime / dur;
  const playedCount = Math.floor(ratio * BAR_COUNT);
  const isPlaying = !audioEl.paused;
  eqBars.forEach((b, idx) => {
    b.classList.toggle("played", idx <= playedCount);
    if (isPlaying) {
      const jitter = (Math.random() - 0.5) * 38;
      const h = Math.max(14, Math.min(98, barHeightsBase[idx] + jitter));
      b.style.height = h + "%";
    } else {
      b.style.height = barHeightsBase[idx] + "%";
    }
  });
}

function startEq() {
  if (!eqTimer) eqTimer = setInterval(updateEqVisual, 120);
}
function stopEq() {
  clearInterval(eqTimer);
  eqTimer = null;
  updateEqVisual();
}

playPauseBtn.addEventListener("click", () => {
  if (audioEl.paused) {
    audioEl.play();
  } else {
    audioEl.pause();
  }
});

audioEl.addEventListener("play", () => {
  playPauseBtn.innerHTML = "&#9646;&#9646; Jeda";
  startEq();
});
audioEl.addEventListener("pause", () => {
  playPauseBtn.innerHTML = "&#9654; Putar";
  stopEq();
});
audioEl.addEventListener("ended", () => {
  playPauseBtn.innerHTML = "&#9654; Putar";
  stopEq();
});
audioEl.addEventListener("loadedmetadata", () => {
  seekBar.max = audioEl.duration;
  durTimeEl.textContent = formatTime(audioEl.duration);
});
audioEl.addEventListener("timeupdate", () => {
  seekBar.value = audioEl.currentTime;
  curTimeEl.textContent = formatTime(audioEl.currentTime);
  if (audioEl.paused) updateEqVisual();
});
seekBar.addEventListener("input", () => {
  audioEl.currentTime = parseFloat(seekBar.value);
  updateEqVisual();
});

document.getElementById("jumpSel").addEventListener("click", () => {
  audioEl.currentTime = 0;
  audioEl.play();
});
document.getElementById("jumpUji").addEventListener("click", () => {
  audioEl.currentTime = 13.13;
  audioEl.play();
});

// Seamless track switching preserving playback time
document.querySelectorAll(".track-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.track;
    const t = TRACKS[key];
    if (!t) return;

    document.querySelectorAll(".track-btn").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");

    const wasPlaying = !audioEl.paused;
    const prevTime = audioEl.currentTime;

    document.getElementById("activeTrackTitle").textContent = t.title;
    document.getElementById("activeTrackDesc").textContent = t.desc;
    document.getElementById("mKontras").textContent = t.kontras;
    document.getElementById("mPita").textContent = t.pita;
    document.getElementById("mTilt").textContent = t.tilt;
    document.getElementById("mCd").textContent = t.cd;
    document.getElementById("mSkor").textContent = t.skor;

    audioEl.src = t.src;
    audioEl.addEventListener(
      "loadedmetadata",
      () => {
        audioEl.currentTime = Math.min(prevTime, audioEl.duration || prevTime);
        if (wasPlaying) audioEl.play();
      },
      { once: true }
    );
  });
});

/* ---------- Method Tabs ---------- */
const methodPanel = document.getElementById("methodPanel");
function renderMethod(key) {
  const m = METHODS[key];
  methodPanel.innerHTML = `
    <div class="mp-grid">
      <div>
        <h3 class="accent-title">${m.title}</h3>
        <ul class="clean-list">
          ${m.points.map((p) => `<li>${p}</li>`).join("")}
        </ul>
      </div>
      <div class="mp-best-box">
        <h4>${m.bestTitle}</h4>
        <div class="mp-best-val">${m.bestVal}</div>
        <p>${m.bestNote}</p>
      </div>
    </div>
  `;
}
document.querySelectorAll(".m-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".m-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderMethod(btn.dataset.method);
  });
});
renderMethod("fir");

/* ---------- Result Tables ---------- */
const resultWrap = document.getElementById("resultTableWrap");
function renderResultTable(key) {
  const t = RESULT_TABLES[key];
  const thead = `<thead><tr>${t.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>`;
  const tbody = `<tbody>${t.rows
    .map((row, idx) => {
      const cls = idx === t.winnerIdx ? ' class="row-winner"' : "";
      const cells = row
        .map((cell, ci) => {
          let cellCls = "";
          if (ci > 0 && cell.startsWith("+")) cellCls = ' class="score-pos"';
          else if (ci === row.length - 1 && cell.startsWith("−")) cellCls = ' class="score-neg"';
          return `<td${cellCls}>${cell}</td>`;
        })
        .join("");
      return `<tr${cls}>${cells}</tr>`;
    })
    .join("")}</tbody>`;
  resultWrap.innerHTML = `<table class="data-table">${thead}${tbody}</table><div class="table-note">${t.note}</div>`;
}
document.querySelectorAll(".r-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".r-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderResultTable(btn.dataset.result);
  });
});
renderResultTable("holdout");

/* ---------- Gallery & Lightbox ---------- */
const galleryGrid = document.getElementById("galleryGrid");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");

function renderGallery(cat) {
  const items = cat === "all" ? GALLERY : GALLERY.filter((g) => g.cat === cat);
  galleryGrid.innerHTML = items
    .map(
      (g) => `
      <article class="fig-card" data-img="${g.img}" data-cap="${g.title} — ${g.desc}">
        <div class="fig-thumb"><img src="${g.img}" alt="${g.title}" loading="lazy" /></div>
        <div class="fig-meta">
          <div class="fig-tag">${g.tag}</div>
          <h4>${g.title}</h4>
          <p>${g.desc}</p>
        </div>
      </article>`
    )
    .join("");

  galleryGrid.querySelectorAll(".fig-card").forEach((card) => {
    card.addEventListener("click", () => {
      lightboxImg.src = card.dataset.img;
      lightboxImg.alt = card.dataset.cap;
      lightboxCaption.textContent = card.dataset.cap;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });
}

document.querySelectorAll(".g-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".g-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderGallery(btn.dataset.cat);
  });
});
renderGallery("all");

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}
document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
document.getElementById("lightboxBackdrop").addEventListener("click", closeLightbox);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});
