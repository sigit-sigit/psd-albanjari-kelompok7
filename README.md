# Analisis Komparatif BPF FIR/IIR, HPSS, dan Kombinasi BPF–HPSS pada Rekaman Festival Al-Banjari

Proyek Akhir Mata Kuliah **Pengolahan Sinyal Digital (PSD) 2026**  
Program Studi S1 Sains Data — FMIPA — Universitas Negeri Surabaya

## Identitas Kelompok 7

| Nama Anggota | NIM |
|---|---|
| Anugerah Sigit Hadinata | 25031554032 |
| Athallah Putra Ramadhani Singgih | 25031554067 |
| Muhammad Syihabudin Ibrahim | 25031554188 |
| Achmad Wahab Abdullah | 25031554222 |

**Dosen Pengampu:** Kartika Chandra Dewi, M.Si.

---

## Ringkasan Penelitian

Rekaman lapangan Festival Al-Banjari (MUFI UIN Maulana Malik Ibrahim Malang, `BANJARI 3.mp4` / `BANJARI 3.wav`, durasi `26,26 detik`, mono `22.050 Hz`, `579.040` sampel) mengandung tumpang tindih antara vokal, rebana (bas ~70 Hz), dan riuh penonton di pita `45–8.000 Hz`.

Penelitian ini membandingkan **4 metode** dengan total **84 konfigurasi** melalui *grid search* pada paruh awal rekaman (`0–13,13 s`) dan evaluasi jujur pada data uji *hold-out* (`13,13–26,26 s`) dengan mekanisme penonjolan `sorot` (`10 dB` dan sapuan `0–20 dB`):

1. **BPF FIR (20 konfigurasi):** `firwin`, `1.501 tap`, 5 window (*Hann, Hamming, Blackman, Bartlett, Kaiser $\beta=8$*), 4 cutoff, fase linear dengan kompensasi *group delay* `(M-1)/2 = 750` sampel.
2. **BPF IIR (8 konfigurasi):** Butterworth SOS orde `2` dan `4`, 4 cutoff, diterapkan dua arah dengan `sosfiltfilt` (*zero-phase*).
3. **HPSS (28 konfigurasi):** STFT (`N_FFT=2048, HOP=512`, Hann, *overlap* 75%), median filter 2D `Kt` (waktu/harmonik) & `Kf` (frekuensi/perkusif) $\in \{17, 31\}$, *mask* biner vs *soft mask* bergaya Wiener ($p=2$).
4. **Kombinasi BPF Terbaik + HPSS (28 konfigurasi):** BPF FIR terbaik sebagai Tahap 1 diikuti grid HPSS penuh sebagai Tahap 2.

---

## Hasil Evaluasi Utama (Hold-Out 10 dB)

| Peringkat & Metode | Kontras (dB) | Rasio Pita (dB) | Cosine Dist. | NMSE (dB) | Tilt (dB) | Skor Internal |
|---|---:|---:|---:|---:|---:|---:|
| Rekaman asli (acuan) | 9,232 | 22,244 | 0,000 | — | 0,000 | 0,000 |
| **1. BPF FIR + HPSS** | **9,949** | **26,576** | 0,002 | −20,643 | 0,207 | **+0,047** |
| 2. BPF FIR (Hann, 1.501 tap) | 9,248 | 26,449 | 0,000 | −28,111 | 0,000 | +0,016 |
| 3. HPSS (Soft, Kt=17, Kf=17, μ=1,5) | 9,880 | 23,157 | 0,002 | −21,659 | 0,207 | −0,020 |
| 4. BPF IIR (Butterworth Orde 4) | 9,200 | 26,347 | 0,000 | −28,178 | 0,000 | −0,032 |

> **Catatan Metodologis:** Tanpa sinyal referensi bersih (*clean reference*), skor yang dihitung adalah metrik proxy internal (`Skor = min(ΔKontras, 6) − 20·CD − 3·Tilt`), bukan ODG/PEAQ resmi (ITU-R BS.1387). Karena seluruh skor uji berada di bawah ambang praktis `0,5`, keputusan akhir perlu dikonfirmasi melalui **uji dengar**.

---

## Struktur Repository

- `Analisis_AlBanjari_v5.ipynb` — Notebook utama eksperimen, tuning 84 konfigurasi, visualisasi lengkap, dan evaluasi.
- `BANJARI 3.wav` — Audio rekaman Festival Al-Banjari (studi kasus).
- `docs/` — Website interaktif (demo uji dengar 4 metode + galeri grafik v5, siap diaktifkan via GitHub Pages).
- `requirements.txt` — Daftar pustaka Python yang diperlukan.

## Cara Menjalankan

```bash
pip install -r requirements.txt
jupyter notebook Analisis_AlBanjari_v5.ipynb
```

Atau unggah `Analisis_AlBanjari_v5.ipynb` dan `BANJARI 3.wav` ke Google Colab lalu jalankan semua sel (*Run all*).
