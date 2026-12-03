# Surat Rekomendasi Satu Persen — Web Form

Form mobile-friendly untuk klien pemerintahan: isi **2 bagian** dari HP → surat otomatis jadi
(beserta **kop resmi Satu Persen**) → bisa **diedit & ditandatangani** → **Download .doc / PDF**
→ **Kirim** ke `partnership@satupersen.net`.

Satu file saja: `index.html` (tanpa install/server/database).

---

## 1. Pertanyaan & alur

**Q1 — Data instansi & program**
- Nama instansi/unit
- Nama lengkap penanda tangan
- Jabatan
- **Produk Satu Persen yang dipakai** (bisa pilih lebih dari satu):
  In House Training · Psikotes · Konsultasi Pegawai · Mengundang Pembicara · **Lainnya** (isi sendiri)
- Tahun pelaksanaan program

**Q2 — Testimoni** (dipecah 3 pertanyaan supaya mudah dijawab):
- **2a.** Manfaat terbesar yang dirasakan *(wajib)*
- **2b.** Pengalaman bekerja sama dengan tim Satu Persen *(opsional)*
- **2c.** Rekomendasi dalam satu kalimat → jadi **kutipan landing page**

**Alur:** Isi → **Generate Surat** → ketuk untuk edit → **✍️ Tambah tanda tangan** →
Download .doc/.PDF → **Kirim**.

Surat otomatis memakai **kop Satu Persen** (logo + `PT. Satu Persen Edukasi` + alamat).

---

## 2. Tentang "kalimatnya dirapikan"

Jawaban klien **tidak disalin mentah**. Saat ini berlaku **perapian otomatis lokal**:
menghapus spasi berlebih, mengapitalkan awal kalimat, dan memastikan tanda baca akhir — jadi
suratnya sudah lebih rapi dari input mentah.

Untuk penulisan ulang penuh (mengubah kalimat tidak baku menjadi baku), perlu **langkah AI**.
Sudah disiapkan hook-nya: isi `CONFIG.aiEndpoint` di `index.html` dengan endpoint yang menerima
`{task, manfaat, pengalaman}` dan mengembalikan `{manfaat, pengalaman}`. Selama kosong, sistem
memakai perapian lokal di atas.

---

## 3. Mengirim email

Sudah memakai **Web3Forms** (access key sudah tertanam). Tombol **Kirim** mengirim email berisi
surat final + data + kutipan ke `partnership@satupersen.net`.

- Kalau `web3formsKey` dikosongkan, tombol Kirim otomatis membuka aplikasi email klien.
- Pastikan email verifikasi Web3Forms (kalau ada) sudah diklik pada `partnership@satupersen.net`.

---

## 4. Kustomisasi cepat (semua di `index.html`)

| Ingin ubah | Cari di file |
|---|---|
| Email tujuan | `targetEmail` di blok `CONFIG` |
| Kop (nama & alamat PT) | `CONFIG.kop.company` / `CONFIG.kop.address` |
| Logo kop | konstanta `LOGO` (PNG base64) |
| Daftar produk | blok `<label class="chk">` di Q1 |
| Kata/isi surat | fungsi `buildLetterHTML()` |
| Warna brand | variabel `--navy`, `--accent` di `:root` |

---

## 5. Hosting & update

Sudah live di GitHub Pages:
**https://harnum18.github.io/surat-rekomendasi-satu-persen/**

Setiap `git push` ke branch `main` → Pages otomatis memperbarui (link tetap sama).
