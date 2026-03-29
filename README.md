# Guitar Tuner - Struktur Modular

Project ini sudah dipecah dari satu file HTML menjadi struktur modular agar mudah dipelajari.

## Struktur Folder

- `guitar_tuner.html`
- `css/styles.css`
- `js/config.js`
- `js/audio-input.js`
- `js/preprocessing.js`
- `js/denoising.js`
- `js/pitch-detection.js`
- `js/music-theory.js`
- `js/ui.js`
- `js/app.js`

## Penjelasan Tiap Modul

### 1) Audio Input
File: `js/audio-input.js`

Tanggung jawab:
- Akses mikrofon via browser.
- Membuat AudioContext dan AnalyserNode.
- Menyediakan buffer domain waktu dan domain frekuensi.
- Menutup stream/audio context saat stop.

API browser yang dipakai:
- `navigator.mediaDevices.getUserMedia`
- `AudioContext`
- `AnalyserNode`

### 2) Preprocessing
File: `js/preprocessing.js`

Tanggung jawab:
- Hitung RMS untuk level sinyal.
- Transient gate (serangan awal petikan) untuk skip beberapa frame yang tidak stabil.
- Smoothing nilai (weighted average).

Manfaat:
- Mengurangi noise pergerakan awal sinyal.
- Membuat tampilan cents lebih halus.

### 3) Denoising / Stabilization
File: `js/denoising.js`

Tanggung jawab:
- Menstabilkan frekuensi terdeteksi dengan moving average.

Catatan:
- Ini denoising ringan di domain nilai pitch, bukan filter DSP kompleks di level sinyal mentah.

### 4) Pitch Detection
File: `js/pitch-detection.js`

Tanggung jawab:
- Implementasi algoritma YIN.
- Implementasi Harmonic Product Spectrum (HPS).
- Consensus pitch: jika hasil YIN dan HPS konsisten (selisih kecil), ambil rata-rata.

Kenapa dua algoritma?
- YIN kuat di domain waktu.
- HPS kuat untuk pola harmonik di domain frekuensi.
- Kombinasi keduanya meningkatkan robust-ness.

### 5) Teori Musik / Mapping
File: `js/music-theory.js`

Tanggung jawab:
- Hitung frekuensi target berdasarkan string terpilih dan referensi A4.
- Konversi frekuensi ke cents.
- Konversi frekuensi ke nama nada (note + octave).

### 6) UI
File: `js/ui.js`

Tanggung jawab:
- Render tombol string.
- Binding event UI (start, A4 naik/turun, pilih string).
- Update tampilan note, cents, needle, dan indikator sinyal.
- Reset tampilan saat idle.

### 7) App Orchestrator
File: `js/app.js`

Tanggung jawab:
- Menyatukan semua modul.
- Menyimpan state aplikasi (running, A4 ref, string terpilih, frame animation).
- Menjalankan loop deteksi per frame.
- Mengatur urutan pipeline:
  1. Ambil audio frame
  2. Preprocess (RMS, transient gate)
  3. Pitch detection (YIN + HPS)
  4. Denoising pitch
  5. Konversi ke cents/note
  6. Update UI

### 8) Konfigurasi
File: `js/config.js`

Tanggung jawab:
- Data string gitar standar.
- Daftar nama nada kromatik.
- Nilai batas/konstanta tuner.

## CSS
File: `css/styles.css`

Semua styling dipindah dari HTML inline style block ke 1 file CSS agar:
- HTML fokus pada struktur.
- Tampilan mudah diubah tanpa sentuh logic JS.

## Library dan Teknologi yang Digunakan

Project ini tidak memakai library JS eksternal.

Yang digunakan:
- Browser Web APIs (native): getUserMedia, AudioContext, AnalyserNode, requestAnimationFrame.
- Google Fonts (DM Mono, Instrument Serif) untuk tipografi.

## Cara Menjalankan

- Buka `guitar_tuner.html` melalui local server (disarankan) agar module import stabil di semua browser.
- Izinkan akses mikrofon.
- Klik Start Tuning lalu petik string sesuai pilihan.
